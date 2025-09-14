import { randomUUID } from "crypto";

/**
 * Server-side user tracking generation utilities
 * SECURITY: These functions are server-only and should never be exposed to clients
 */

/**
 * Generates a unique referral code for a user
 * Format: REF_[8-char-substring] for easy sharing
 */
export function generateReferralCode(): string {
  const uuid = randomUUID();
  return `REF_${uuid.replace(/-/g, '').substring(0, 8).toUpperCase()}`;
}

/**
 * Generates a unique affiliate tracking ID for a user
 * Uses crypto.randomUUID() for secure generation
 */
export function generateAffiliateTrackingId(): string {
  return randomUUID();
}

/**
 * Generates default UTM source for a user based on their ID
 * Format: materialized_[8-char-user-id-prefix]
 */
export function generateDefaultUtmSource(userId: string): string {
  return `materialized_${userId.slice(0, 8)}`;
}

/**
 * Generates default UTM campaign template for a user
 * Format: user_[8-char-user-id-prefix]_content
 */
export function generateDefaultUtmCampaign(userId: string): string {
  return `user_${userId.slice(0, 8)}_content`;
}

/**
 * Creates a complete set of tracking fields for a new user
 * IMPORTANT: defaultUtmSource is now only stored in userCommissionTracking table
 */
export function generateUserTrackingFields(userId: string, userType: 'creator' | 'brand' | 'publisher' = 'creator') {
  return {
    referralCode: generateReferralCode(),
    affiliateTrackingId: generateAffiliateTrackingId(),
    // defaultUtmSource moved to userCommissionTracking table only
    defaultUtmMedium: 'video', // Default medium for video commerce
    defaultUtmCampaign: generateDefaultUtmCampaign(userId),
    totalReferralRewards: '0.00',
    referralRewardsBalance: '0.00',
    lastReferralRewardAt: null,
  };
}

/**
 * Creates commission tracking data for new users
 * This should be called alongside generateUserTrackingFields to create both records
 */
export function generateUserCommissionTracking(userId: string, userType: 'creator' | 'brand' | 'publisher' = 'creator') {
  return {
    userId,
    uniqueTrackingId: generateUserTrackingId(),
    defaultUtmSource: generateDefaultUtmSource(userId), // Only stored here now
    commissionRate: getDefaultCommissionRate(userType),
  };
}

/**
 * Get default commission rate based on user type
 */
function getDefaultCommissionRate(userType: 'creator' | 'brand' | 'publisher'): string {
  const rates = {
    creator: '0.1500', // 15%
    brand: '0.1000',   // 10%
    publisher: '0.0500' // 5%
  };
  return rates[userType];
}

/**
 * Generate a unique tracking ID using crypto
 */
function generateUserTrackingId(): string {
  return `user_${randomUUID()}`;
}

/**
 * Updates referral reward tracking for a user
 * SERVER-ONLY: This function manipulates monetary fields
 */
export function updateReferralRewardTracking(
  currentTotalRewards: string,
  currentBalance: string, 
  newRewardAmount: number
): {
  totalReferralRewards: string;
  referralRewardsBalance: string;
  lastReferralRewardAt: Date;
} {
  const currentTotal = parseFloat(currentTotalRewards);
  const currentBalanceNum = parseFloat(currentBalance);
  
  return {
    totalReferralRewards: (currentTotal + newRewardAmount).toFixed(2),
    referralRewardsBalance: (currentBalanceNum + newRewardAmount).toFixed(2),
    lastReferralRewardAt: new Date(),
  };
}

/**
 * Server-only schema types for tracking updates
 * These should only be used within server route handlers
 */
export interface ServerUserTrackingUpdate {
  referralCode?: string;
  affiliateTrackingId?: string;
  // defaultUtmSource removed - now only in userCommissionTracking table
  defaultUtmMedium?: string;
  defaultUtmCampaign?: string;
  totalReferralRewards?: string;
  referralRewardsBalance?: string;
  lastReferralRewardAt?: Date | null;
}

export interface ServerUserMonetaryUpdate {
  totalReferralRewards?: string;
  referralRewardsBalance?: string;
  lastReferralRewardAt?: Date | null;
}