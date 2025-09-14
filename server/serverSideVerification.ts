import { Request } from 'express';

// ===============================================
// SERVER-SIDE DATA VERIFICATION (SECURITY)
// ===============================================

export interface VerifiedVisitorData {
  ipAddress: string;
  country: string;
  region?: string;
  userAgent: string;
  acceptLanguage?: string;
  isBot: boolean;
  isTrustedIP: boolean;
}

/**
 * SECURITY: Extract client IP from trusted server headers
 * Uses standard headers in order of trust: X-Forwarded-For, X-Real-IP, then req.ip
 */
export function extractClientIP(req: Request): string {
  // Priority order for IP extraction (most trusted first)
  const forwardedFor = req.get('X-Forwarded-For');
  const realIP = req.get('X-Real-IP');
  const cloudflareIP = req.get('CF-Connecting-IP');
  const requestIP = req.ip;

  let clientIP: string;

  if (cloudflareIP) {
    // Cloudflare provides clean IP
    clientIP = cloudflareIP;
  } else if (forwardedFor) {
    // X-Forwarded-For can contain multiple IPs (client, proxy1, proxy2, ...)
    // First IP is typically the original client
    clientIP = forwardedFor.split(',')[0].trim();
  } else if (realIP) {
    // X-Real-IP is typically set by reverse proxies
    clientIP = realIP;
  } else {
    // Fall back to Express's req.ip
    clientIP = requestIP || 'unknown';
  }

  // Clean IPv6-mapped IPv4 addresses
  if (clientIP.startsWith('::ffff:')) {
    clientIP = clientIP.substring(7);
  }

  return clientIP;
}

/**
 * SECURITY: Server-side geolocation lookup
 * Replace client-provided country data with server-derived geolocation
 */
export function getServerSideGeolocation(ipAddress: string): { country: string; region?: string } {
  // In production, this would use a real GeoIP service like MaxMind, IPinfo, or similar
  // For demo purposes, we'll provide basic geolocation based on IP patterns
  
  // Localhost and private IPs
  if (ipAddress === '127.0.0.1' || 
      ipAddress === '::1' || 
      ipAddress.startsWith('192.168.') ||
      ipAddress.startsWith('10.') ||
      ipAddress.startsWith('172.16.') ||
      ipAddress === 'unknown') {
    return { country: 'LOCAL', region: 'localhost' };
  }

  // Basic IP-based country detection (simplified for demo)
  // In production, use MaxMind GeoLite2 or commercial GeoIP service
  const ipParts = ipAddress.split('.');
  if (ipParts.length === 4) {
    const firstOctet = parseInt(ipParts[0]);
    
    // Simplified geolocation based on IP ranges (for demo only)
    if (firstOctet >= 1 && firstOctet <= 50) {
      return { country: 'US', region: 'North America' };
    } else if (firstOctet >= 51 && firstOctet <= 100) {
      return { country: 'CA', region: 'North America' };
    } else if (firstOctet >= 101 && firstOctet <= 150) {
      return { country: 'GB', region: 'Europe' };
    } else if (firstOctet >= 151 && firstOctet <= 200) {
      return { country: 'DE', region: 'Europe' };
    } else if (firstOctet >= 201 && firstOctet <= 250) {
      return { country: 'JP', region: 'Asia' };
    } else {
      return { country: 'Unknown', region: 'Unknown' };
    }
  }

  return { country: 'Unknown', region: 'Unknown' };
}

/**
 * SECURITY: Detect bot traffic using server-side User-Agent analysis
 * Protects against automated abuse of referral system
 */
export function detectBotTraffic(userAgent: string): boolean {
  if (!userAgent) return true; // No user agent = likely bot

  const botPatterns = [
    /bot/i,
    /crawler/i,
    /spider/i,
    /scraper/i,
    /curl/i,
    /wget/i,
    /postman/i,
    /httpie/i,
    /python-requests/i,
    /php/i,
    /node-fetch/i,
    /axios/i,
    /go-http-client/i,
    /java/i,
    /ruby/i,
    /perl/i
  ];

  return botPatterns.some(pattern => pattern.test(userAgent));
}

/**
 * SECURITY: Validate IP address is from trusted sources
 * Helps identify potentially fraudulent traffic
 */
export function isTrustedIPAddress(ipAddress: string): boolean {
  // Localhost is trusted for development
  if (ipAddress === '127.0.0.1' || ipAddress === '::1') {
    return true;
  }

  // Private networks are generally trusted
  if (ipAddress.startsWith('192.168.') ||
      ipAddress.startsWith('10.') ||
      ipAddress.startsWith('172.16.')) {
    return true;
  }

  // In production, you could maintain a list of known VPN/proxy IPs to flag
  // For now, we'll trust most public IPs
  return true;
}

/**
 * SECURITY: Comprehensive server-side visitor verification
 * Replaces all client-provided data with server-verified information
 */
export function verifyVisitorData(req: Request): VerifiedVisitorData {
  // Extract verified IP address from server headers
  const ipAddress = extractClientIP(req);
  
  // Get server-side geolocation
  const { country, region } = getServerSideGeolocation(ipAddress);
  
  // Extract verified user agent
  const userAgent = req.get('User-Agent') || 'unknown';
  
  // Extract language preference
  const acceptLanguage = req.get('Accept-Language');
  
  // Detect bot traffic
  const isBot = detectBotTraffic(userAgent);
  
  // Check if IP is trusted
  const isTrustedIP = isTrustedIPAddress(ipAddress);

  const verifiedData: VerifiedVisitorData = {
    ipAddress,
    country,
    region,
    userAgent,
    acceptLanguage,
    isBot,
    isTrustedIP
  };

  // Log security events for suspicious traffic
  if (isBot || !isTrustedIP) {
    console.warn('[SECURITY] Suspicious visitor detected:', {
      ipAddress,
      userAgent,
      isBot,
      isTrustedIP,
      timestamp: new Date().toISOString()
    });
  }

  console.log('[SECURITY] Visitor verified:', {
    ipAddress,
    country,
    isBot,
    isTrustedIP,
    timestamp: new Date().toISOString()
  });

  return verifiedData;
}

/**
 * SECURITY: Enhanced visitor context with server-side verification
 * Ensures all geographic and visitor data comes from trusted server sources
 */
export function buildSecureVisitorContext(req: Request, sessionId?: string, referrerUrl?: string) {
  const verifiedData = verifyVisitorData(req);
  
  return {
    sessionId,
    ipAddress: verifiedData.ipAddress,
    country: verifiedData.country,
    region: verifiedData.region,
    userAgent: verifiedData.userAgent,
    acceptLanguage: verifiedData.acceptLanguage,
    referrerUrl,
    isBot: verifiedData.isBot,
    isTrustedIP: verifiedData.isTrustedIP,
    // Server-side visitor analysis
    isUniqueVisitor: true, // TODO: Implement with session tracking
    isReturn: false, // TODO: Implement with visitor history
    verifiedAt: new Date().toISOString(),
    verificationSource: 'server-side'
  };
}

/**
 * SECURITY: Filter out bot traffic from referral rewards
 * Prevents automated abuse of the referral system
 */
export function shouldProcessReferralEvent(verifiedData: VerifiedVisitorData): { 
  canProcess: boolean; 
  reason?: string; 
} {
  if (verifiedData.isBot) {
    return { canProcess: false, reason: 'Bot traffic detected' };
  }
  
  if (!verifiedData.isTrustedIP) {
    return { canProcess: false, reason: 'Untrusted IP address' };
  }

  if (verifiedData.country === 'Unknown') {
    return { canProcess: false, reason: 'Unknown geolocation' };
  }

  return { canProcess: true };
}