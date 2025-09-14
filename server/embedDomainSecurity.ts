import { Request } from 'express';
import { storage } from './storage';

// ===============================================
// EMBED DOMAIN ALLOWLIST SECURITY (SECURITY)
// ===============================================

export interface DomainValidationResult {
  isAllowed: boolean;
  reason?: string;
  matchedDomain?: string;
  allowEmbeds?: boolean;
  allowTracking?: boolean;
}

/**
 * SECURITY: Extract domain from URL or request origin
 * Normalizes domains for consistent matching
 */
export function extractDomainFromOrigin(origin: string): string {
  if (!origin) return '';
  
  try {
    // Handle cases where origin might not have protocol
    const url = origin.startsWith('http') ? origin : `https://${origin}`;
    const urlObj = new URL(url);
    return urlObj.hostname.toLowerCase();
  } catch (error) {
    // If URL parsing fails, try to extract domain manually
    const cleanOrigin = origin.replace(/^https?:\/\//, '').toLowerCase();
    const domain = cleanOrigin.split('/')[0].split(':')[0];
    return domain;
  }
}

/**
 * SECURITY: Check if domain matches wildcard pattern
 * Supports patterns like "*.example.com" for subdomain matching
 */
export function matchesDomainPattern(domain: string, pattern: string): boolean {
  if (!domain || !pattern) return false;
  
  domain = domain.toLowerCase();
  pattern = pattern.toLowerCase();
  
  // Exact match
  if (domain === pattern) return true;
  
  // Wildcard matching (*.example.com matches sub.example.com)
  if (pattern.startsWith('*.')) {
    const basePattern = pattern.slice(2); // Remove *.
    return domain.endsWith(basePattern) && 
           (domain === basePattern || domain.endsWith('.' + basePattern));
  }
  
  return false;
}

/**
 * SECURITY: Validate if domain is allowed for embed generation
 * Checks user's domain allowlist and global security policies
 */
export async function validateEmbedDomain(
  userId: string, 
  requestOrigin: string,
  operation: 'embed' | 'tracking' = 'embed'
): Promise<DomainValidationResult> {
  try {
    if (!requestOrigin) {
      return { 
        isAllowed: false, 
        reason: 'No origin provided' 
      };
    }

    const domain = extractDomainFromOrigin(requestOrigin);
    if (!domain) {
      return { 
        isAllowed: false, 
        reason: 'Invalid domain format' 
      };
    }

    // Get user's domain allowlist
    const allowedDomains = await storage.getEmbedDomainAllowlist(userId);
    
    // If no allowlist exists, use default policy (allow all for now, could be configured)
    if (!allowedDomains || allowedDomains.length === 0) {
      // In production, you might want to have stricter default policy
      console.warn(`[SECURITY] No domain allowlist found for user ${userId}, allowing domain ${domain}`);
      return { 
        isAllowed: true, 
        reason: 'No allowlist configured - using default policy',
        allowEmbeds: true,
        allowTracking: true
      };
    }

    // Check against each allowed domain pattern
    for (const allowlistEntry of allowedDomains) {
      if (!allowlistEntry.isActive) continue;
      
      if (matchesDomainPattern(domain, allowlistEntry.domain)) {
        const isOperationAllowed = operation === 'embed' ? 
          allowlistEntry.allowEmbeds : 
          allowlistEntry.allowTracking;
        
        if (isOperationAllowed) {
          console.log(`[SECURITY] Domain ${domain} allowed for ${operation} (matched pattern: ${allowlistEntry.domain})`);
          return {
            isAllowed: true,
            matchedDomain: allowlistEntry.domain,
            allowEmbeds: allowlistEntry.allowEmbeds,
            allowTracking: allowlistEntry.allowTracking
          };
        } else {
          console.warn(`[SECURITY] Domain ${domain} matched pattern ${allowlistEntry.domain} but ${operation} not allowed`);
          return {
            isAllowed: false,
            reason: `${operation} not permitted for this domain`,
            matchedDomain: allowlistEntry.domain
          };
        }
      }
    }

    // Domain not found in allowlist
    console.warn(`[SECURITY] Domain ${domain} not found in allowlist for user ${userId}`);
    return { 
      isAllowed: false, 
      reason: 'Domain not in allowlist' 
    };

  } catch (error) {
    console.error('[SECURITY] Error validating embed domain:', error);
    return { 
      isAllowed: false, 
      reason: 'Domain validation error' 
    };
  }
}

/**
 * SECURITY: Express middleware to validate embed domain
 * Blocks requests from unauthorized domains
 */
export function requireAuthorizedDomain(operation: 'embed' | 'tracking' = 'embed') {
  return async (req: Request, res: any, next: any) => {
    try {
      const user = (req as any).user;
      const userId = user?.claims?.sub || user?.id;
      
      if (!userId) {
        return res.status(401).json({
          error: 'Authentication required',
          message: 'Domain validation requires authentication',
          code: 'UNAUTHORIZED'
        });
      }

      const origin = req.get('origin') || req.get('referer') || req.get('host');
      
      if (!origin) {
        return res.status(400).json({
          error: 'Origin required',
          message: 'Request origin header is required for domain validation',
          code: 'ORIGIN_REQUIRED'
        });
      }
      
      const validation = await validateEmbedDomain(userId, origin, operation);
      
      if (!validation.isAllowed) {
        console.warn(`[SECURITY] Blocked ${operation} request from unauthorized domain`, {
          userId,
          origin,
          reason: validation.reason,
          timestamp: new Date().toISOString()
        });
        
        return res.status(403).json({
          error: 'Domain not authorized',
          message: `This domain is not authorized for ${operation} operations`,
          code: 'DOMAIN_NOT_AUTHORIZED',
          reason: validation.reason,
          domain: origin ? extractDomainFromOrigin(origin) : 'unknown'
        });
      }

      // Attach validation result to request for downstream use
      (req as any).domainValidation = validation;
      next();
    } catch (error) {
      console.error('[SECURITY] Domain validation middleware error:', error);
      return res.status(500).json({
        error: 'Domain validation failed',
        message: 'Unable to validate domain authorization',
        code: 'VALIDATION_ERROR'
      });
    }
  };
}

/**
 * SECURITY: Global domain security policies
 * Blocks known malicious or suspicious domains
 */
export function isGloballyBlockedDomain(domain: string): boolean {
  const blockedPatterns = [
    // Block suspicious/temporary domains
    'localhost',
    '127.0.0.1',
    '*.ngrok.io',
    '*.localtunnel.me',
    '*.serveo.net',
    // Add other suspicious patterns as needed
  ];

  // In development, allow localhost
  if (process.env.NODE_ENV === 'development' && 
      (domain === 'localhost' || domain.startsWith('127.0.0.1'))) {
    return false;
  }

  return blockedPatterns.some(pattern => matchesDomainPattern(domain, pattern));
}

/**
 * SECURITY: Generate secure domain validation report for admin
 * Provides insights into domain usage and potential security issues
 */
export async function generateDomainSecurityReport(userId?: string): Promise<{
  totalDomains: number;
  activeDomains: number;
  suspiciousDomains: string[];
  recentActivity: Array<{ domain: string; lastSeen: Date; eventCount: number }>;
}> {
  try {
    // This would be implemented with actual domain usage tracking
    // For now, return a basic structure
    return {
      totalDomains: 0,
      activeDomains: 0,
      suspiciousDomains: [],
      recentActivity: []
    };
  } catch (error) {
    console.error('[SECURITY] Error generating domain security report:', error);
    throw error;
  }
}