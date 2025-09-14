// Using crypto.randomUUID() to avoid external dependencies
import { randomUUID } from 'crypto';

export interface UTMParameters {
  source: string;
  medium: string;
  campaign: string;
  term?: string;
  content?: string;
}

export interface GenerateUTMOptions {
  userId: string;
  productId: string;
  urlType: 'purchase' | 'affiliate' | 'direct' | 'compare' | 'review';
  baseUrl: string;
  userTrackingSource: string; // From userCommissionTracking.defaultUtmSource
  customCampaign?: string;
  term?: string;
  content?: string;
}

/**
 * Generates a unique tracking ID for a user
 * Format: user_[full-uuid] for guaranteed uniqueness
 */
export function generateUserTrackingId(): string {
  return `user_${randomUUID()}`;
}

/**
 * Generates UTM parameters for commission tracking
 */
export function generateUTMParameters(options: GenerateUTMOptions): UTMParameters {
  const { productId, urlType, userTrackingSource, customCampaign, term, content } = options;
  
  // Use the stored user tracking source for proper attribution
  const utmSource = userTrackingSource;
  
  // Normalize medium values based on URL type
  const mediumMap = {
    purchase: 'video',
    affiliate: 'video', 
    direct: 'video',
    compare: 'video',
    review: 'video'
  };
  const utmMedium = mediumMap[urlType];
  
  // Generate campaign identifier with URL type context
  const timestamp = new Date().toISOString().slice(0, 10); // YYYY-MM-DD
  const utmCampaign = customCampaign || `${urlType}_${productId.slice(0, 8)}_${timestamp}`;
  
  return {
    source: utmSource,
    medium: utmMedium,
    campaign: utmCampaign,
    term,
    content
  };
}

/**
 * Builds a complete URL with UTM parameters
 */
export function buildUTMUrl(baseUrl: string, utmParams: UTMParameters): string {
  const url = new URL(baseUrl);
  
  // Add UTM parameters to the URL
  url.searchParams.set('utm_source', utmParams.source);
  url.searchParams.set('utm_medium', utmParams.medium);
  url.searchParams.set('utm_campaign', utmParams.campaign);
  
  if (utmParams.term) {
    url.searchParams.set('utm_term', utmParams.term);
  }
  
  if (utmParams.content) {
    url.searchParams.set('utm_content', utmParams.content);
  }
  
  return url.toString();
}

/**
 * Complete URL generation with UTM tracking
 */
export function generateTrackingUrl(options: GenerateUTMOptions): {
  utmParams: UTMParameters;
  fullUrl: string;
} {
  const utmParams = generateUTMParameters(options);
  const fullUrl = buildUTMUrl(options.baseUrl, utmParams);
  
  return {
    utmParams,
    fullUrl
  };
}

/**
 * Validates if a URL contains proper UTM parameters for tracking
 */
export function validateTrackingUrl(url: string): {
  isValid: boolean;
  missingParams: string[];
  utmParams?: UTMParameters;
} {
  try {
    const urlObj = new URL(url);
    const requiredParams = ['utm_source', 'utm_medium', 'utm_campaign'];
    const missingParams: string[] = [];
    
    const utmParams: Partial<UTMParameters> = {};
    
    requiredParams.forEach(param => {
      const value = urlObj.searchParams.get(param);
      if (!value) {
        missingParams.push(param);
      } else {
        const key = param.replace('utm_', '') as keyof UTMParameters;
        utmParams[key] = value;
      }
    });
    
    // Check optional parameters
    const term = urlObj.searchParams.get('utm_term');
    const content = urlObj.searchParams.get('utm_content');
    
    if (term) utmParams.term = term;
    if (content) utmParams.content = content;
    
    return {
      isValid: missingParams.length === 0,
      missingParams,
      utmParams: missingParams.length === 0 ? utmParams as UTMParameters : undefined
    };
  } catch (error) {
    return {
      isValid: false,
      missingParams: ['Invalid URL format']
    };
  }
}

/**
 * Extracts commission-relevant data from UTM parameters
 * Note: userId should be resolved using userCommissionTracking table lookup
 */
export function extractCommissionData(utmParams: UTMParameters): {
  trackingSource: string;
  medium: string;
  campaign: string;
  isVideoCommerce: boolean;
} {
  // Return the tracking source for lookup in userCommissionTracking table
  const trackingSource = utmParams.source;
  
  // Check if this is a video commerce transaction
  const isVideoCommerce = utmParams.medium === 'video';
  
  return {
    trackingSource,
    medium: utmParams.medium,
    campaign: utmParams.campaign,
    isVideoCommerce
  };
}

/**
 * Helper function to resolve userId from tracking source
 * This should be used with database lookup to userCommissionTracking table
 */
export function createTrackingSourceLookupQuery(trackingSource: string) {
  return {
    defaultUtmSource: trackingSource
  };
}

/**
 * Complete attribution resolver - extract and resolve user from UTM parameters
 * Note: This requires database access to userCommissionTracking table
 */
export async function resolveUserFromUTMParams(
  utmParams: UTMParameters,
  lookupFunction: (source: string) => Promise<{ userId: string; commissionRate: string } | null>
): Promise<{
  userId: string | null;
  commissionRate: number;
  isEligible: boolean;
  trackingData: ReturnType<typeof extractCommissionData>;
}> {
  const trackingData = extractCommissionData(utmParams);
  
  if (!trackingData.isVideoCommerce) {
    return {
      userId: null,
      commissionRate: 0,
      isEligible: false,
      trackingData
    };
  }
  
  try {
    const userTracking = await lookupFunction(trackingData.trackingSource);
    
    if (!userTracking) {
      return {
        userId: null,
        commissionRate: 0,
        isEligible: false,
        trackingData
      };
    }
    
    return {
      userId: userTracking.userId,
      commissionRate: parseFloat(userTracking.commissionRate),
      isEligible: true,
      trackingData
    };
  } catch (error) {
    console.error('Failed to resolve user from UTM params:', error);
    return {
      userId: null,
      commissionRate: 0,
      isEligible: false,
      trackingData
    };
  }
}

/**
 * Calculates commission based on sale amount and user commission rate
 */
export function calculateCommission(
  saleAmount: number,
  commissionRate: number,
  utmParams: UTMParameters
): {
  commissionAmount: number;
  isEligible: boolean;
  reason?: string;
} {
  const { isVideoCommerce } = extractCommissionData(utmParams);
  
  if (!isVideoCommerce) {
    return {
      commissionAmount: 0,
      isEligible: false,
      reason: 'Not a video commerce transaction'
    };
  }
  
  if (saleAmount <= 0) {
    return {
      commissionAmount: 0,
      isEligible: false,
      reason: 'Invalid sale amount'
    };
  }
  
  if (commissionRate < 0 || commissionRate > 1) {
    return {
      commissionAmount: 0,
      isEligible: false,
      reason: 'Invalid commission rate'
    };
  }
  
  const commissionAmount = saleAmount * commissionRate;
  
  return {
    commissionAmount,
    isEligible: true
  };
}

/**
 * Creates default commission tracking entry for new users
 */
export function createDefaultCommissionTracking(userId: string, userType: 'creator' | 'brand' | 'publisher') {
  const uniqueTrackingId = generateUserTrackingId();
  const defaultUtmSource = `materialized_${userId.slice(0, 8)}`;
  
  // Set default commission rates based on user type
  const commissionRateMap = {
    creator: 0.15, // 15% for creators
    brand: 0.10,   // 10% for brands
    publisher: 0.05 // 5% for publishers
  };
  
  return {
    userId,
    uniqueTrackingId,
    defaultUtmSource,
    commissionRate: commissionRateMap[userType].toString()
  };
}