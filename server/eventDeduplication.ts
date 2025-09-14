/**
 * Event Deduplication Service
 * 
 * Implements robust event fingerprinting and deduplication to prevent
 * duplicate reward processing and reward inflation attacks.
 */

import { createHash } from 'crypto';
import { storage } from './storage';

// Time bucket size for deduplication (5 minutes)
const DEDUPLICATION_BUCKET_SIZE_MS = 5 * 60 * 1000;

// How long to store fingerprints (24 hours)
const FINGERPRINT_RETENTION_MS = 24 * 60 * 60 * 1000;

// In-memory fingerprint cache for performance
const fingerprintCache = new Map<string, number>();

export interface EventFingerprint {
  userId: string;
  videoId: string;
  eventType: string;
  sessionId: string;
  timeBucket: number;
  ipAddress?: string;
  userAgent?: string;
}

/**
 * Generate a unique fingerprint for an event
 */
export function generateEventFingerprint(event: EventFingerprint): string {
  // Create time bucket to group events within a small time window
  const timeBucket = Math.floor(Date.now() / DEDUPLICATION_BUCKET_SIZE_MS);
  
  // Include essential identifying information
  const fingerprintData = {
    userId: event.userId,
    videoId: event.videoId,
    eventType: event.eventType,
    sessionId: event.sessionId,
    timeBucket,
    // Include partial IP and User-Agent for additional verification
    ipHash: event.ipAddress ? createHash('md5').update(event.ipAddress).digest('hex').slice(0, 8) : '',
    uaHash: event.userAgent ? createHash('md5').update(event.userAgent).digest('hex').slice(0, 8) : ''
  };
  
  // Create deterministic hash from fingerprint data
  const fingerprintString = JSON.stringify(fingerprintData);
  return createHash('sha256').update(fingerprintString).digest('hex');
}

/**
 * Check if an event has already been processed (is duplicate)
 */
export async function isEventDuplicate(event: EventFingerprint): Promise<{
  isDuplicate: boolean;
  fingerprint: string;
  reason?: string;
}> {
  const fingerprint = generateEventFingerprint(event);
  
  try {
    // First check in-memory cache for recent events (fastest)
    const cachedTimestamp = fingerprintCache.get(fingerprint);
    if (cachedTimestamp) {
      const age = Date.now() - cachedTimestamp;
      if (age < FINGERPRINT_RETENTION_MS) {
        return {
          isDuplicate: true,
          fingerprint,
          reason: 'Found in memory cache'
        };
      } else {
        // Remove expired entry
        fingerprintCache.delete(fingerprint);
      }
    }
    
    // Check database for longer-term deduplication
    const existingFingerprint = await storage.getEventFingerprint(fingerprint);
    if (existingFingerprint) {
      const age = Date.now() - existingFingerprint.timestamp.getTime();
      if (age < FINGERPRINT_RETENTION_MS) {
        // Cache for future lookups
        fingerprintCache.set(fingerprint, existingFingerprint.timestamp.getTime());
        return {
          isDuplicate: true,
          fingerprint,
          reason: 'Found in database'
        };
      }
      // Expired fingerprint, will be cleaned up later
    }
    
    return {
      isDuplicate: false,
      fingerprint
    };
    
  } catch (error) {
    console.error('[DEDUPLICATION] Error checking event duplicate:', error);
    // Fail safe - if we can't check, assume not duplicate but log error
    return {
      isDuplicate: false,
      fingerprint,
      reason: `Check failed: ${error.message}`
    };
  }
}

/**
 * Record an event fingerprint as processed
 */
export async function recordEventFingerprint(event: EventFingerprint): Promise<{
  success: boolean;
  fingerprint: string;
  error?: string;
}> {
  const fingerprint = generateEventFingerprint(event);
  const timestamp = Date.now();
  
  try {
    // Store in memory cache for fast access
    fingerprintCache.set(fingerprint, timestamp);
    
    // Store in database for persistence
    await storage.createEventFingerprint({
      fingerprint,
      userId: event.userId,
      videoId: event.videoId,
      eventType: event.eventType,
      sessionId: event.sessionId,
      timestamp: new Date(timestamp),
      metadata: {
        timeBucket: Math.floor(timestamp / DEDUPLICATION_BUCKET_SIZE_MS),
        ipHash: event.ipAddress ? createHash('md5').update(event.ipAddress).digest('hex').slice(0, 8) : null,
        userAgentHash: event.userAgent ? createHash('md5').update(event.userAgent).digest('hex').slice(0, 8) : null
      }
    });
    
    return {
      success: true,
      fingerprint
    };
    
  } catch (error) {
    console.error('[DEDUPLICATION] Error recording event fingerprint:', error);
    return {
      success: false,
      fingerprint,
      error: error.message
    };
  }
}

/**
 * Clean up expired fingerprints from memory cache
 */
export function cleanupExpiredFingerprints(): void {
  const now = Date.now();
  const expiredKeys: string[] = [];
  
  for (const [fingerprint, timestamp] of fingerprintCache.entries()) {
    if (now - timestamp > FINGERPRINT_RETENTION_MS) {
      expiredKeys.push(fingerprint);
    }
  }
  
  expiredKeys.forEach(key => fingerprintCache.delete(key));
  
  if (expiredKeys.length > 0) {
    console.log(`[DEDUPLICATION] Cleaned up ${expiredKeys.length} expired fingerprints from cache`);
  }
}

/**
 * Middleware for event deduplication in API endpoints
 */
export async function deduplicationMiddleware(eventData: any, visitorContext: any): Promise<{
  canProcess: boolean;
  fingerprint: string;
  reason?: string;
}> {
  // Extract fingerprint data from request
  const fingerprintData: EventFingerprint = {
    userId: eventData.userId || eventData.utmSource, // Use verified user ID
    videoId: eventData.videoId,
    eventType: eventData.eventType,
    sessionId: eventData.sessionId || visitorContext.visitorSessionId,
    ipAddress: visitorContext.visitorIpAddress,
    userAgent: visitorContext.visitorUserAgent
  };
  
  // Check for duplicates
  const duplicateCheck = await isEventDuplicate(fingerprintData);
  
  if (duplicateCheck.isDuplicate) {
    console.warn('[DEDUPLICATION] Blocked duplicate event', {
      fingerprint: duplicateCheck.fingerprint,
      reason: duplicateCheck.reason,
      userId: fingerprintData.userId,
      videoId: fingerprintData.videoId,
      eventType: fingerprintData.eventType,
      sessionId: fingerprintData.sessionId
    });
    
    return {
      canProcess: false,
      fingerprint: duplicateCheck.fingerprint,
      reason: duplicateCheck.reason
    };
  }
  
  // Record the fingerprint for future deduplication
  const recordResult = await recordEventFingerprint(fingerprintData);
  if (!recordResult.success) {
    console.warn('[DEDUPLICATION] Failed to record fingerprint:', recordResult.error);
  }
  
  return {
    canProcess: true,
    fingerprint: duplicateCheck.fingerprint
  };
}

/**
 * Initialize periodic cleanup of expired fingerprints
 */
export function initializeDeduplicationCleanup(): void {
  // Clean up expired fingerprints every hour
  setInterval(() => {
    cleanupExpiredFingerprints();
  }, 60 * 60 * 1000);
  
  console.log('[DEDUPLICATION] Initialized periodic fingerprint cleanup');
}

/**
 * Get deduplication statistics for monitoring
 */
export function getDeduplicationStats(): {
  cacheSize: number;
  oldestEntry: number | null;
  newestEntry: number | null;
} {
  const timestamps = Array.from(fingerprintCache.values());
  return {
    cacheSize: fingerprintCache.size,
    oldestEntry: timestamps.length > 0 ? Math.min(...timestamps) : null,
    newestEntry: timestamps.length > 0 ? Math.max(...timestamps) : null
  };
}