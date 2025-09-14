/**
 * Secure Tracking Token Service
 * 
 * Implements HMAC-based signed tracking tokens to prevent attribution spoofing.
 * Tokens are time-limited and include userId, videoId, and timestamp for verification.
 */

import { createHmac, timingSafeEqual } from 'crypto';
import { randomUUID } from 'crypto';

// Get signing secret from environment or generate a default (NOT for production)
const TRACKING_TOKEN_SECRET = process.env.TRACKING_TOKEN_SECRET || 'default-secret-change-in-production';

// Token validity period (1 hour)
const TOKEN_VALIDITY_MINUTES = 60;

export interface TrackingTokenPayload {
  userId: string;
  videoId: string;
  embedDomain?: string;
  timestamp: number;
  sessionId: string;
}

export interface SignedTrackingToken {
  token: string;
  payload: TrackingTokenPayload;
  expiresAt: number;
}

/**
 * Generate a signed tracking token for secure referral attribution
 */
export function generateTrackingToken(payload: {
  userId: string;
  videoId: string;
  embedDomain?: string;
}): SignedTrackingToken {
  const timestamp = Date.now();
  const sessionId = randomUUID();
  
  const tokenPayload: TrackingTokenPayload = {
    ...payload,
    timestamp,
    sessionId
  };
  
  // Create token data string for signing
  const tokenData = JSON.stringify({
    userId: payload.userId,
    videoId: payload.videoId,
    embedDomain: payload.embedDomain || null,
    timestamp,
    sessionId
  });
  
  // Generate HMAC signature
  const hmac = createHmac('sha256', TRACKING_TOKEN_SECRET);
  hmac.update(tokenData);
  const signature = hmac.digest('hex');
  
  // Create final token (base64 encoded payload + signature)
  const token = Buffer.from(tokenData).toString('base64') + '.' + signature;
  
  const expiresAt = timestamp + (TOKEN_VALIDITY_MINUTES * 60 * 1000);
  
  return {
    token,
    payload: tokenPayload,
    expiresAt
  };
}

/**
 * Verify and decode a tracking token
 */
export function verifyTrackingToken(token: string): {
  isValid: boolean;
  payload?: TrackingTokenPayload;
  error?: string;
} {
  try {
    // Split token into payload and signature
    const [encodedPayload, providedSignature] = token.split('.');
    
    if (!encodedPayload || !providedSignature) {
      return { isValid: false, error: 'Invalid token format' };
    }
    
    // Decode payload
    const tokenData = Buffer.from(encodedPayload, 'base64').toString('utf8');
    const payload = JSON.parse(tokenData) as TrackingTokenPayload;
    
    // Verify signature
    const hmac = createHmac('sha256', TRACKING_TOKEN_SECRET);
    hmac.update(tokenData);
    const expectedSignature = hmac.digest('hex');
    
    // Use timing-safe comparison to prevent timing attacks
    const providedBuffer = Buffer.from(providedSignature, 'hex');
    const expectedBuffer = Buffer.from(expectedSignature, 'hex');
    
    if (providedBuffer.length !== expectedBuffer.length || 
        !timingSafeEqual(providedBuffer, expectedBuffer)) {
      return { isValid: false, error: 'Invalid signature' };
    }
    
    // Check token expiration
    const now = Date.now();
    const tokenAge = now - payload.timestamp;
    const maxAge = TOKEN_VALIDITY_MINUTES * 60 * 1000;
    
    if (tokenAge > maxAge) {
      return { isValid: false, error: 'Token expired' };
    }
    
    // Validate payload structure
    if (!payload.userId || !payload.videoId || !payload.timestamp || !payload.sessionId) {
      return { isValid: false, error: 'Invalid payload structure' };
    }
    
    return { isValid: true, payload };
    
  } catch (error) {
    return { 
      isValid: false, 
      error: `Token verification failed: ${error.message}` 
    };
  }
}

/**
 * Generate embed-safe tracking parameters with signed token
 */
export function generateSecureEmbedParams(userId: string, videoId: string, embedDomain?: string): {
  trackingToken: string;
  trackingData: TrackingTokenPayload;
} {
  const { token, payload } = generateTrackingToken({ userId, videoId, embedDomain });
  
  return {
    trackingToken: token,
    trackingData: payload
  };
}

/**
 * Security middleware to validate tracking tokens in requests
 */
export function validateTrackingTokenMiddleware(req: any, res: any, next: any) {
  const trackingToken = req.body.trackingToken || req.query.trackingToken;
  
  if (!trackingToken) {
    return res.status(400).json({ 
      error: 'Missing required tracking token',
      code: 'MISSING_TOKEN'
    });
  }
  
  const verification = verifyTrackingToken(trackingToken);
  
  if (!verification.isValid) {
    return res.status(401).json({ 
      error: `Invalid tracking token: ${verification.error}`,
      code: 'INVALID_TOKEN'
    });
  }
  
  // Attach verified payload to request
  req.trackingPayload = verification.payload;
  next();
}

/**
 * Extract and validate referrer from verified tracking token
 */
export function extractVerifiedReferrer(trackingPayload: TrackingTokenPayload): {
  userId: string;
  videoId: string;
  embedDomain?: string;
  sessionId: string;
} {
  return {
    userId: trackingPayload.userId,
    videoId: trackingPayload.videoId,
    embedDomain: trackingPayload.embedDomain,
    sessionId: trackingPayload.sessionId
  };
}