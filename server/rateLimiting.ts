/**
 * Rate Limiting Middleware for Security Protection
 * 
 * Implements comprehensive rate limiting to prevent DoS attacks, 
 * reward inflation abuse, and other malicious activities.
 */

import rateLimit from 'express-rate-limit';
import { Request, Response } from 'express';

// Rate limiting configuration for different endpoint types
export const RATE_LIMITS = {
  // Strict limits for public tracking endpoints (most vulnerable)
  REFERRAL_TRACKING: {
    windowMs: 60 * 1000, // 1 minute
    max: 30, // 30 requests per minute per IP
    message: {
      error: 'Too many tracking requests from this IP',
      code: 'RATE_LIMIT_EXCEEDED',
      retryAfter: 60
    },
    standardHeaders: true,
    legacyHeaders: false,
  },
  
  // Tighter limits for bulk tracking (higher abuse potential)
  BULK_TRACKING: {
    windowMs: 5 * 60 * 1000, // 5 minutes
    max: 5, // 5 bulk requests per 5 minutes per IP
    message: {
      error: 'Too many bulk tracking requests from this IP',
      code: 'BULK_RATE_LIMIT_EXCEEDED',
      retryAfter: 300
    },
    standardHeaders: true,
    legacyHeaders: false,
  },
  
  // Medium limits for authenticated endpoints
  AUTHENTICATED_API: {
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // 100 requests per 15 minutes per IP
    message: {
      error: 'Too many API requests from this IP',
      code: 'API_RATE_LIMIT_EXCEEDED',
      retryAfter: 900
    },
    standardHeaders: true,
    legacyHeaders: false,
  },
  
  // Strict limits for sensitive operations (payouts, admin)
  SENSITIVE_OPERATIONS: {
    windowMs: 60 * 60 * 1000, // 1 hour
    max: 10, // 10 requests per hour per IP
    message: {
      error: 'Too many sensitive operation requests from this IP',
      code: 'SENSITIVE_RATE_LIMIT_EXCEEDED',
      retryAfter: 3600
    },
    standardHeaders: true,
    legacyHeaders: false,
  }
};

/**
 * Enhanced rate limiter with custom key generation and logging
 */
function createSecureRateLimiter(config: any, endpointName: string) {
  return rateLimit({
    ...config,
    // Use default key generation to avoid IPv6 issues
    // The default keyGenerator handles IPv6 properly
    keyGenerator: undefined, // Let express-rate-limit use its default IPv6-safe keyGenerator
    
    // Handler for when rate limit is reached (replaces deprecated onLimitReached)
    handler: (req: Request, res: Response) => {
      const clientIP = req.get('X-Forwarded-For')?.split(',')[0]?.trim() || 
                      req.get('X-Real-IP') || 
                      req.ip;
      const userAgent = req.get('User-Agent') || 'unknown';
      const referer = req.get('Referer') || 'none';
      
      console.warn(`[SECURITY] Rate limit exceeded for ${endpointName}`, {
        endpoint: endpointName,
        clientIP,
        userAgent,
        referer,
        path: req.path,
        method: req.method,
        timestamp: new Date().toISOString(),
        requestBody: req.method === 'POST' ? 
          JSON.stringify(req.body).slice(0, 200) + '...' : 
          'N/A'
      });
      
      // Send the configured rate limit error response
      res.status(429).json(config.message);
    },
    
    // Skip rate limiting for localhost in development
    skip: (req: Request) => {
      // Skip rate limiting for local development
      if (process.env.NODE_ENV === 'development' && 
          (req.ip === '127.0.0.1' || req.ip === '::1' || req.ip?.startsWith('::ffff:127.'))) {
        return true;
      }
      return false;
    }
  });
}

// Create rate limiters for different endpoint categories
export const referralTrackingLimiter = createSecureRateLimiter(
  RATE_LIMITS.REFERRAL_TRACKING, 
  'referral-tracking'
);

export const bulkTrackingLimiter = createSecureRateLimiter(
  RATE_LIMITS.BULK_TRACKING, 
  'bulk-tracking'
);

export const authenticatedApiLimiter = createSecureRateLimiter(
  RATE_LIMITS.AUTHENTICATED_API, 
  'authenticated-api'
);

export const sensitiveOperationsLimiter = createSecureRateLimiter(
  RATE_LIMITS.SENSITIVE_OPERATIONS, 
  'sensitive-operations'
);

/**
 * Progressive rate limiting based on user tier
 */
export function createTierBasedLimiter(baseLimiter: any, tierMultipliers: Record<string, number>) {
  return (req: any, res: any, next: any) => {
    // Get user tier from request (if authenticated)
    const userTier = req.dbUser?.subscriptionTier || 'basic';
    const multiplier = tierMultipliers[userTier] || 1;
    
    // Adjust rate limit based on user tier
    const originalMax = baseLimiter.options.max;
    baseLimiter.options.max = Math.floor(originalMax * multiplier);
    
    baseLimiter(req, res, (err: any) => {
      // Restore original limit
      baseLimiter.options.max = originalMax;
      next(err);
    });
  };
}

/**
 * Emergency rate limiting for detected abuse patterns
 */
export const emergencyLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 5, // Very strict: 5 requests per minute
  message: {
    error: 'Emergency rate limiting activated due to suspicious activity',
    code: 'EMERGENCY_RATE_LIMIT',
    contact: 'Please contact support if you believe this is an error'
  },
  standardHeaders: true,
  legacyHeaders: false,
});

/**
 * Middleware to apply rate limiting based on endpoint sensitivity
 */
export function applyRateLimitByEndpoint(endpointType: keyof typeof RATE_LIMITS) {
  switch (endpointType) {
    case 'REFERRAL_TRACKING':
      return referralTrackingLimiter;
    case 'BULK_TRACKING':
      return bulkTrackingLimiter;
    case 'AUTHENTICATED_API':
      return authenticatedApiLimiter;
    case 'SENSITIVE_OPERATIONS':
      return sensitiveOperationsLimiter;
    default:
      return authenticatedApiLimiter;
  }
}