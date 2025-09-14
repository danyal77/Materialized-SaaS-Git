import { Request, Response, NextFunction } from 'express';
import { storage } from './storage';

// ===============================================
// ENHANCED AUTHORIZATION & AUDIT LOGGING (SECURITY)
// ===============================================

export interface AuditLogEntry {
  id: string;
  userId: string;
  action: string;
  resource: string;
  clientIP: string;
  userAgent: string;
  timestamp: Date;
  success: boolean;
  errorMessage?: string;
  metadata?: Record<string, any>;
}

// In-memory audit log storage (could be moved to persistent storage)
const auditLogs: AuditLogEntry[] = [];

/**
 * SECURITY: Audit logging middleware for security-sensitive operations
 * Logs all access attempts to financial and admin endpoints
 */
export function auditLogger(action: string, resource: string) {
  return (req: Request, res: Response, next: NextFunction) => {
    const originalSend = res.send;
    const user = (req as any).user;
    const userId = user?.claims?.sub || user?.id || 'anonymous';
    
    const clientIP = req.get('X-Forwarded-For')?.split(',')[0]?.trim() || 
                     req.get('X-Real-IP') || 
                     req.ip || 'unknown';
    const userAgent = req.get('User-Agent') || 'unknown';

    // Override res.send to capture response status
    res.send = function(body: any) {
      const success = res.statusCode >= 200 && res.statusCode < 400;
      
      const auditEntry: AuditLogEntry = {
        id: `audit_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        userId,
        action,
        resource,
        clientIP,
        userAgent,
        timestamp: new Date(),
        success,
        errorMessage: success ? undefined : (typeof body === 'string' ? body : JSON.stringify(body)),
        metadata: {
          method: req.method,
          path: req.path,
          statusCode: res.statusCode,
          requestBody: req.method === 'POST' || req.method === 'PUT' ? 
            JSON.stringify(req.body).slice(0, 500) : undefined
        }
      };

      // Add to audit log
      auditLogs.push(auditEntry);
      
      // Keep only last 10000 entries to prevent memory leaks
      if (auditLogs.length > 10000) {
        auditLogs.splice(0, auditLogs.length - 10000);
      }

      // Log security events
      if (!success) {
        console.warn(`[SECURITY AUDIT] Failed ${action} on ${resource}`, {
          userId,
          clientIP,
          userAgent,
          path: req.path,
          statusCode: res.statusCode,
          timestamp: auditEntry.timestamp.toISOString()
        });
      } else {
        console.log(`[SECURITY AUDIT] Successful ${action} on ${resource}`, {
          userId,
          clientIP,
          path: req.path,
          timestamp: auditEntry.timestamp.toISOString()
        });
      }

      return originalSend.call(this, body);
    };

    next();
  };
}

/**
 * SECURITY: Admin role authorization middleware
 * Ensures only admin users can access admin-only endpoints
 */
export async function requireAdminRole(req: Request, res: Response, next: NextFunction) {
  try {
    const user = (req as any).user;
    
    if (!user || !user.claims?.sub) {
      return res.status(401).json({ 
        error: "Authentication required",
        message: "Admin access requires authentication",
        code: "UNAUTHORIZED"
      });
    }

    const userId = user.claims.sub;
    const dbUser = await storage.getUser(userId);
    
    if (!dbUser) {
      return res.status(404).json({ 
        error: "User not found",
        message: "Admin account not found",
        code: "USER_NOT_FOUND"
      });
    }

    // Check for admin role (multiple ways to be admin)
    const isAdmin = dbUser.userType === 'admin' || 
                   dbUser.profileType === 'admin' ||
                   dbUser.username === 'admin' ||
                   (dbUser.email && dbUser.email.includes('admin'));

    if (!isAdmin) {
      return res.status(403).json({ 
        error: "Insufficient privileges",
        message: "Admin access required. Only administrators can perform this action.",
        code: "FORBIDDEN_ADMIN_REQUIRED",
        required: "Admin role",
        current: {
          userType: dbUser.userType,
          profileType: dbUser.profileType,
          username: dbUser.username
        }
      });
    }

    // Attach user to request for downstream use
    (req as any).dbUser = dbUser;
    (req as any).adminUser = true;
    
    next();
  } catch (error) {
    console.error("[SECURITY] Admin authorization error:", error);
    return res.status(500).json({ 
      error: "Authorization failed",
      message: "Unable to verify admin privileges",
      code: "INTERNAL_ERROR"
    });
  }
}

/**
 * SECURITY: Financial operations authorization middleware  
 * Ensures only authorized users can access payout and financial endpoints
 */
export async function requireFinancialAccess(req: Request, res: Response, next: NextFunction) {
  try {
    const user = (req as any).user;
    
    if (!user || !user.claims?.sub) {
      return res.status(401).json({ 
        error: "Authentication required",
        message: "Financial access requires authentication",
        code: "UNAUTHORIZED"
      });
    }

    const userId = user.claims.sub;
    const dbUser = await storage.getUser(userId);
    
    if (!dbUser) {
      return res.status(404).json({ 
        error: "User not found",
        message: "User account not found",
        code: "USER_NOT_FOUND"
      });
    }

    // Check for financial access privileges
    const hasFinancialAccess = dbUser.userType === 'admin' || 
                              dbUser.userType === 'brand' ||
                              dbUser.profileType === 'admin' ||
                              dbUser.profileType?.includes('brand') ||
                              dbUser.username === 'admin';

    if (!hasFinancialAccess) {
      return res.status(403).json({ 
        error: "Insufficient privileges",
        message: "Financial operations require brand or admin privileges.",
        code: "FORBIDDEN_FINANCIAL_REQUIRED",
        required: "Brand or admin role",
        current: {
          userType: dbUser.userType,
          profileType: dbUser.profileType
        }
      });
    }

    // For payout operations, extra validation
    if (req.path.includes('/payout') && req.method !== 'GET') {
      // Ensure user has sufficient privileges for payout modifications
      const canModifyPayouts = dbUser.userType === 'admin' || 
                              dbUser.profileType === 'admin' ||
                              dbUser.username === 'admin';
      
      if (!canModifyPayouts) {
        return res.status(403).json({ 
          error: "Insufficient privileges",
          message: "Payout modifications require admin privileges.",
          code: "FORBIDDEN_PAYOUT_ADMIN_REQUIRED",
          required: "Admin role for payout modifications"
        });
      }
    }

    // Attach user to request for downstream use
    (req as any).dbUser = dbUser;
    (req as any).financialUser = true;
    
    next();
  } catch (error) {
    console.error("[SECURITY] Financial authorization error:", error);
    return res.status(500).json({ 
      error: "Authorization failed",
      message: "Unable to verify financial privileges",
      code: "INTERNAL_ERROR"
    });
  }
}

/**
 * Get audit logs for security monitoring (admin only)
 */
export function getAuditLogs(filters?: {
  userId?: string;
  action?: string;
  startDate?: Date;
  endDate?: Date;
  limit?: number;
}): AuditLogEntry[] {
  let filtered = [...auditLogs];

  if (filters?.userId) {
    filtered = filtered.filter(log => log.userId === filters.userId);
  }
  
  if (filters?.action) {
    filtered = filtered.filter(log => log.action.includes(filters.action!));
  }
  
  if (filters?.startDate) {
    filtered = filtered.filter(log => log.timestamp >= filters.startDate!);
  }
  
  if (filters?.endDate) {
    filtered = filtered.filter(log => log.timestamp <= filters.endDate!);
  }

  // Sort by timestamp (newest first)
  filtered.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());

  // Apply limit
  const limit = filters?.limit || 1000;
  return filtered.slice(0, limit);
}

/**
 * SECURITY: Enhanced auth middleware combining subscription + role checks
 * For endpoints that need both active subscription AND specific roles
 */
export function requireSubscriptionAndRole(requiredRole: 'admin' | 'financial') {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      // First check authentication and subscription
      const user = (req as any).user;
      
      if (!user || !user.claims?.sub) {
        return res.status(401).json({ 
          error: "Authentication required",
          code: "UNAUTHORIZED"
        });
      }

      const userId = user.claims.sub;
      const dbUser = await storage.getUser(userId);
      
      if (!dbUser) {
        return res.status(404).json({ 
          error: "User not found",
          code: "USER_NOT_FOUND"
        });
      }

      // Check subscription status
      const { checkSubscriptionStatus } = await import("@shared/subscription-utils");
      const subscriptionStatus = checkSubscriptionStatus(dbUser);
      
      if (!subscriptionStatus.hasActiveSubscription) {
        return res.status(403).json({ 
          error: "Active subscription required",
          code: "SUBSCRIPTION_REQUIRED",
          subscriptionStatus
        });
      }

      // Check role requirements
      if (requiredRole === 'admin') {
        const isAdmin = dbUser.userType === 'admin' || 
                       dbUser.profileType === 'admin' ||
                       dbUser.username === 'admin';
        
        if (!isAdmin) {
          return res.status(403).json({ 
            error: "Admin privileges required",
            code: "ADMIN_REQUIRED"
          });
        }
      } else if (requiredRole === 'financial') {
        const hasFinancialAccess = dbUser.userType === 'admin' || 
                                  dbUser.userType === 'brand' ||
                                  dbUser.profileType === 'admin' ||
                                  dbUser.profileType?.includes('brand');
        
        if (!hasFinancialAccess) {
          return res.status(403).json({ 
            error: "Financial privileges required",
            code: "FINANCIAL_REQUIRED"
          });
        }
      }

      // Attach user to request
      (req as any).dbUser = dbUser;
      next();
    } catch (error) {
      console.error("[SECURITY] Enhanced auth error:", error);
      return res.status(500).json({ 
        error: "Authorization failed",
        code: "INTERNAL_ERROR"
      });
    }
  };
}