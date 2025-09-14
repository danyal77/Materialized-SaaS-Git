/**
 * Referral Rewards Calculation Engine
 * 
 * This module provides comprehensive reward calculation functionality for the referral system.
 * It handles different reward types, configurable rates, volume bonuses, fraud detection,
 * and automatic balance updates.
 */

import { randomUUID } from 'crypto';
import type { 
  ReferralEvent, InsertReferralEvent, 
  ReferralReward, InsertReferralReward,
  ReferralRewardConfig,
  ReferralEventTracking
} from '@shared/schema';
import { extractCommissionData, resolveUserFromUTMParams } from '@shared/utm-utils';
import { storage } from './storage';

// =====================================================
// REWARD CALCULATION TYPES AND INTERFACES
// =====================================================

export interface RewardCalculationResult {
  isEligible: boolean;
  rewardAmount: number;
  appliedRate: number;
  bonusMultiplier: number;
  qualityMultiplier: number;
  baseReward: number;
  reasonCode: string;
  metadata?: Record<string, any>;
}

export interface RewardCalculationContext {
  referrerUserId: string;
  eventType: 'view' | 'click' | 'conversion' | 'sale';
  transactionValue?: number;
  userType: 'creator' | 'brand' | 'publisher';
  tierLevel: 'standard' | 'premium' | 'enterprise';
  visitorContext: VisitorContext;
  historicalData: UserHistoricalData;
}

export interface VisitorContext {
  sessionId?: string;
  ipAddress: string; // SECURITY: Server-verified IP address
  userAgent: string; // SECURITY: Server-verified user agent
  country: string; // SECURITY: Server-side GeoIP lookup
  region?: string; // SECURITY: Server-side region lookup
  acceptLanguage?: string;
  referrerUrl?: string;
  isUniqueVisitor: boolean;
  isReturn: boolean;
  isBot: boolean; // SECURITY: Server-side bot detection
  isTrustedIP: boolean; // SECURITY: IP trust verification
  verifiedAt: string; // SECURITY: Verification timestamp
  verificationSource: string; // SECURITY: Data source verification
}

export interface UserHistoricalData {
  dailyEventCount: number;
  monthlyEventCount: number;
  dailyRewardTotal: number;
  monthlyRewardTotal: number;
  qualityScore: number;
  fraudScore: number;
  lastEventTime?: Date;
}

export interface BulkRewardResult {
  processedCount: number;
  successCount: number;
  failedCount: number;
  totalRewardAmount: number;
  errors: Array<{ eventId: string; error: string }>;
}

// =====================================================
// REFERRAL REWARD CALCULATION ENGINE
// =====================================================

export class ReferralRewardEngine {
  private fraudDetector: FraudDetector;
  private qualityCalculator: QualityScoreCalculator;
  
  constructor() {
    this.fraudDetector = new FraudDetector();
    this.qualityCalculator = new QualityScoreCalculator();
  }

  /**
   * Calculate reward for a single referral event
   */
  async calculateReward(
    event: ReferralEventTracking,
    context: RewardCalculationContext
  ): Promise<RewardCalculationResult> {
    try {
      // Get reward configuration for user type and tier
      const config = await this.getRewardConfig(context.userType, context.tierLevel);
      if (!config) {
        return {
          isEligible: false,
          rewardAmount: 0,
          appliedRate: 0,
          bonusMultiplier: 1.0,
          qualityMultiplier: 1.0,
          baseReward: 0,
          reasonCode: 'NO_CONFIG',
          metadata: { error: 'No reward configuration found' }
        };
      }

      // Check basic eligibility (fraud detection, rate limits, etc.)
      const eligibilityCheck = await this.checkEligibility(event, context, config);
      if (!eligibilityCheck.isEligible) {
        return {
          ...eligibilityCheck,
          appliedRate: 0,
          bonusMultiplier: 1.0,
          qualityMultiplier: 1.0,
          baseReward: 0
        };
      }

      // Calculate base reward amount based on event type
      const baseReward = this.calculateBaseReward(event, config);
      
      // Apply volume bonus multiplier if eligible
      const bonusMultiplier = this.calculateVolumeBonus(context.historicalData, config);
      
      // Apply quality score multiplier
      const qualityMultiplier = this.calculateQualityMultiplier(context.historicalData, config);
      
      // Calculate final reward amount
      const finalReward = baseReward * bonusMultiplier * qualityMultiplier;
      
      // Check against daily/monthly caps
      const cappedReward = this.applyCaps(finalReward, context.historicalData, config);

      return {
        isEligible: true,
        rewardAmount: cappedReward,
        appliedRate: this.getAppliedRate(event.eventType, config),
        bonusMultiplier,
        qualityMultiplier,
        baseReward,
        reasonCode: 'REWARD_CALCULATED',
        metadata: {
          configId: config.id,
          originalAmount: finalReward,
          wasCapped: finalReward !== cappedReward
        }
      };

    } catch (error) {
      console.error(`[REFERRAL REWARDS] Error calculating reward:`, error);
      return {
        isEligible: false,
        rewardAmount: 0,
        appliedRate: 0,
        bonusMultiplier: 1.0,
        qualityMultiplier: 1.0,
        baseReward: 0,
        reasonCode: 'CALCULATION_ERROR',
        metadata: { error: error.message }
      };
    }
  }

  /**
   * Process a referral event and create reward record if eligible
   */
  async processReferralEvent(eventData: ReferralEventTracking): Promise<{
    success: boolean;
    eventId?: string;
    rewardId?: string;
    rewardAmount?: number;
    error?: string;
  }> {
    try {
      // Resolve referrer user from UTM parameters
      const referrerUserId = await this.resolveReferrerFromUTM(eventData.utmSource);
      if (!referrerUserId) {
        return {
          success: false,
          error: 'Cannot resolve referrer from UTM source'
        };
      }

      // Get user context for reward calculation
      const user = await storage.getUser(referrerUserId);
      if (!user) {
        return {
          success: false,
          error: 'Referrer user not found'
        };
      }

      // Build calculation context
      const context = await this.buildCalculationContext(referrerUserId, eventData);

      // Calculate reward
      const rewardResult = await this.calculateReward(eventData, context);

      // Create referral event record
      const eventRecord = await this.createReferralEventRecord(referrerUserId, eventData, rewardResult);

      if (!rewardResult.isEligible) {
        return {
          success: true,
          eventId: eventRecord.id,
          rewardAmount: 0,
          error: `Not eligible for reward: ${rewardResult.reasonCode}`
        };
      }

      // Create reward record and update balances
      const rewardRecord = await this.createRewardRecord(referrerUserId, eventRecord, rewardResult);
      await this.updateUserBalance(referrerUserId, rewardResult.rewardAmount);

      return {
        success: true,
        eventId: eventRecord.id,
        rewardId: rewardRecord.id,
        rewardAmount: rewardResult.rewardAmount
      };

    } catch (error) {
      console.error(`[REFERRAL REWARDS] Error processing referral event:`, error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Bulk process multiple referral events
   */
  async processBulkReferralEvents(events: ReferralEventTracking[]): Promise<BulkRewardResult> {
    const result: BulkRewardResult = {
      processedCount: 0,
      successCount: 0,
      failedCount: 0,
      totalRewardAmount: 0,
      errors: []
    };

    for (const event of events) {
      result.processedCount++;
      
      try {
        const processed = await this.processReferralEvent(event);
        
        if (processed.success) {
          result.successCount++;
          result.totalRewardAmount += processed.rewardAmount || 0;
        } else {
          result.failedCount++;
          result.errors.push({
            eventId: `unknown-${result.processedCount}`,
            error: processed.error || 'Unknown error'
          });
        }
      } catch (error) {
        result.failedCount++;
        result.errors.push({
          eventId: `unknown-${result.processedCount}`,
          error: error.message
        });
      }
    }

    return result;
  }

  // =====================================================
  // PRIVATE CALCULATION METHODS
  // =====================================================

  private async getRewardConfig(userType: string, tierLevel: string): Promise<ReferralRewardConfig | null> {
    try {
      return await storage.getActiveRewardConfig(userType, tierLevel);
    } catch (error) {
      console.warn(`[REFERRAL REWARDS] Failed to get reward config for ${userType}/${tierLevel}:`, error);
      return null;
    }
  }

  private async checkEligibility(
    event: ReferralEventTracking,
    context: RewardCalculationContext,
    config: ReferralRewardConfig
  ): Promise<{ isEligible: boolean; reasonCode: string; metadata?: Record<string, any> }> {
    
    // Check if fraud detection is enabled and event passes fraud check
    if (config.fraudDetectionEnabled) {
      const fraudResult = await this.fraudDetector.checkEvent(event, context);
      if (!fraudResult.isPassing) {
        return {
          isEligible: false,
          reasonCode: 'FRAUD_DETECTED',
          metadata: fraudResult.details
        };
      }
    }

    // Check daily event limits per user
    if (context.historicalData.dailyEventCount >= config.maxEventsPerSession) {
      return {
        isEligible: false,
        reasonCode: 'DAILY_LIMIT_EXCEEDED',
        metadata: { dailyCount: context.historicalData.dailyEventCount, limit: config.maxEventsPerSession }
      };
    }

    // Check daily reward caps
    if (context.historicalData.dailyRewardTotal >= Number(config.dailyRewardCap)) {
      return {
        isEligible: false,
        reasonCode: 'DAILY_REWARD_CAP_EXCEEDED',
        metadata: { dailyTotal: context.historicalData.dailyRewardTotal, cap: config.dailyRewardCap }
      };
    }

    // Check monthly reward caps
    if (context.historicalData.monthlyRewardTotal >= Number(config.monthlyRewardCap)) {
      return {
        isEligible: false,
        reasonCode: 'MONTHLY_REWARD_CAP_EXCEEDED',
        metadata: { monthlyTotal: context.historicalData.monthlyRewardTotal, cap: config.monthlyRewardCap }
      };
    }

    // Check cooldown period between events
    if (config.cooldownPeriodHours > 0 && context.historicalData.lastEventTime) {
      const cooldownMs = config.cooldownPeriodHours * 60 * 60 * 1000;
      const timeSinceLastEvent = Date.now() - context.historicalData.lastEventTime.getTime();
      
      if (timeSinceLastEvent < cooldownMs) {
        return {
          isEligible: false,
          reasonCode: 'COOLDOWN_PERIOD',
          metadata: { 
            remainingCooldown: cooldownMs - timeSinceLastEvent,
            cooldownPeriodHours: config.cooldownPeriodHours 
          }
        };
      }
    }

    // Check unique visitor requirement
    if (config.requireUniqueVisitors && !context.visitorContext.isUniqueVisitor) {
      return {
        isEligible: false,
        reasonCode: 'NON_UNIQUE_VISITOR',
        metadata: { requireUniqueVisitors: true }
      };
    }

    return {
      isEligible: true,
      reasonCode: 'ELIGIBLE'
    };
  }

  private calculateBaseReward(event: ReferralEventTracking, config: ReferralRewardConfig): number {
    switch (event.eventType) {
      case 'view':
        return Number(config.viewRewardRate);
      
      case 'click':
        return Number(config.clickRewardRate);
      
      case 'conversion':
        return Number(config.conversionRewardRate);
      
      case 'sale':
        if (event.transactionValue && event.transactionValue > 0) {
          return event.transactionValue * Number(config.saleCommissionRate);
        }
        return 0;
      
      default:
        return 0;
    }
  }

  private calculateVolumeBonus(historicalData: UserHistoricalData, config: ReferralRewardConfig): number {
    if (historicalData.monthlyEventCount >= config.volumeBonusThreshold) {
      return Number(config.volumeBonusMultiplier);
    }
    return 1.0;
  }

  private calculateQualityMultiplier(historicalData: UserHistoricalData, config: ReferralRewardConfig): number {
    // Use quality score to apply multiplier (quality score is 0.0 - 2.0, where 1.0 is average)
    const baseMultiplier = Number(config.qualityScoreMultiplier);
    return baseMultiplier * historicalData.qualityScore;
  }

  private applyCaps(amount: number, historicalData: UserHistoricalData, config: ReferralRewardConfig): number {
    // Apply daily cap
    const remainingDailyCap = Number(config.dailyRewardCap) - historicalData.dailyRewardTotal;
    const dailyCappedAmount = Math.min(amount, Math.max(0, remainingDailyCap));

    // Apply monthly cap  
    const remainingMonthlyCap = Number(config.monthlyRewardCap) - historicalData.monthlyRewardTotal;
    const monthlyCappedAmount = Math.min(dailyCappedAmount, Math.max(0, remainingMonthlyCap));

    return monthlyCappedAmount;
  }

  private getAppliedRate(eventType: string, config: ReferralRewardConfig): number {
    switch (eventType) {
      case 'view': return Number(config.viewRewardRate);
      case 'click': return Number(config.clickRewardRate);
      case 'conversion': return Number(config.conversionRewardRate);
      case 'sale': return Number(config.saleCommissionRate);
      default: return 0;
    }
  }

  private async resolveReferrerFromUTM(utmSource: string): Promise<string | null> {
    try {
      // Use existing UTM utility to resolve user from UTM source
      const trackingData = await resolveUserFromUTMParams({ source: utmSource });
      return trackingData?.userId || null;
    } catch (error) {
      console.warn(`[REFERRAL REWARDS] Failed to resolve referrer from UTM source ${utmSource}:`, error);
      return null;
    }
  }

  private async buildCalculationContext(
    referrerUserId: string, 
    eventData: ReferralEventTracking
  ): Promise<RewardCalculationContext> {
    // Get user data
    const user = await storage.getUser(referrerUserId);
    const userType = (user?.userType as any) || 'creator';
    const tierLevel = this.mapSubscriptionTierToLevel(user?.subscriptionTier);

    // Get historical data for the user
    const historicalData = await this.getUserHistoricalData(referrerUserId);

    // Build visitor context
    const visitorContext: VisitorContext = {
      sessionId: eventData.visitorSessionId,
      country: eventData.visitorCountry,
      referrerUrl: eventData.referrerUrl,
      isUniqueVisitor: true, // TODO: Implement visitor uniqueness check
      isReturn: false, // TODO: Implement return visitor check
    };

    return {
      referrerUserId,
      eventType: eventData.eventType,
      transactionValue: eventData.transactionValue,
      userType,
      tierLevel,
      visitorContext,
      historicalData
    };
  }

  private mapSubscriptionTierToLevel(subscriptionTier?: string): 'standard' | 'premium' | 'enterprise' {
    switch (subscriptionTier) {
      case 'premium': return 'premium';
      case 'enterprise': return 'enterprise';
      default: return 'standard';
    }
  }

  private async getUserHistoricalData(userId: string): Promise<UserHistoricalData> {
    try {
      // Get user's historical reward data for rate limiting and bonuses
      const today = new Date();
      const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
      const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);

      const [dailyStats, monthlyStats, qualityScore] = await Promise.all([
        storage.getUserReferralEventStats(userId, startOfDay, today),
        storage.getUserReferralEventStats(userId, startOfMonth, today),
        this.qualityCalculator.calculateUserQualityScore(userId)
      ]);

      return {
        dailyEventCount: dailyStats.eventCount || 0,
        monthlyEventCount: monthlyStats.eventCount || 0,
        dailyRewardTotal: dailyStats.rewardTotal || 0,
        monthlyRewardTotal: monthlyStats.rewardTotal || 0,
        qualityScore: qualityScore || 1.0,
        fraudScore: 0, // TODO: Implement fraud scoring
        lastEventTime: dailyStats.lastEventTime || undefined
      };
    } catch (error) {
      console.warn(`[REFERRAL REWARDS] Failed to get historical data for user ${userId}:`, error);
      
      // Return safe defaults
      return {
        dailyEventCount: 0,
        monthlyEventCount: 0,
        dailyRewardTotal: 0,
        monthlyRewardTotal: 0,
        qualityScore: 1.0,
        fraudScore: 0
      };
    }
  }

  private async createReferralEventRecord(
    referrerUserId: string,
    eventData: ReferralEventTracking,
    rewardResult: RewardCalculationResult
  ): Promise<ReferralEvent> {
    const eventRecord: InsertReferralEvent = {
      referrerUserId,
      videoId: eventData.videoId,
      productId: eventData.productId,
      eventType: eventData.eventType,
      eventSource: eventData.eventSource,
      utmSource: eventData.utmSource,
      utmMedium: eventData.utmMedium,
      utmCampaign: eventData.utmCampaign,
      utmContent: eventData.utmContent,
      transactionValue: eventData.transactionValue?.toString(),
      currency: eventData.currency,
      visitorSessionId: eventData.visitorSessionId,
      visitorCountry: eventData.visitorCountry,
      referrerUrl: eventData.referrerUrl,
      destinationUrl: eventData.destinationUrl,
      embedWebsiteDomain: eventData.embedWebsiteDomain,
      isEligibleForReward: rewardResult.isEligible,
      rewardAmount: rewardResult.rewardAmount.toString(),
      metadata: {
        ...eventData.metadata,
        rewardCalculation: rewardResult.metadata
      }
    };

    return await storage.createReferralEvent(eventRecord);
  }

  private async createRewardRecord(
    userId: string,
    eventRecord: ReferralEvent,
    rewardResult: RewardCalculationResult
  ): Promise<ReferralReward> {
    const now = new Date();
    const rewardRecord: InsertReferralReward = {
      userId,
      rewardType: eventRecord.eventType as any,
      calculationPeriod: 'real_time',
      periodStartDate: now,
      periodEndDate: now,
      baseRewardRate: rewardResult.appliedRate.toString(),
      eventCount: 1,
      grossRewardAmount: rewardResult.rewardAmount.toString(),
      deductions: '0.00',
      netRewardAmount: rewardResult.rewardAmount.toString(),
      sourceVideoIds: eventRecord.videoId ? [eventRecord.videoId] : [],
      sourceProductIds: eventRecord.productId ? [eventRecord.productId] : [],
      sourceEventIds: [eventRecord.id],
      calculationMetadata: {
        bonusMultiplier: rewardResult.bonusMultiplier,
        qualityMultiplier: rewardResult.qualityMultiplier,
        baseReward: rewardResult.baseReward,
        reasonCode: rewardResult.reasonCode,
        calculatedAt: now.toISOString(),
        ...rewardResult.metadata
      }
    };

    return await storage.createReferralReward(rewardRecord);
  }

  private async updateUserBalance(userId: string, rewardAmount: number): Promise<void> {
    try {
      await storage.updateUserReferralBalance(userId, rewardAmount);
    } catch (error) {
      console.error(`[REFERRAL REWARDS] Failed to update user balance for ${userId}:`, error);
      throw error;
    }
  }
}

// =====================================================
// FRAUD DETECTION SERVICE
// =====================================================

class FraudDetector {
  async checkEvent(
    event: ReferralEventTracking,
    context: RewardCalculationContext
  ): Promise<{ isPassing: boolean; details: Record<string, any> }> {
    const checks: Array<{ name: string; passed: boolean; reason?: string }> = [];

    // Check for suspicious patterns
    checks.push({
      name: 'ip_check',
      passed: await this.checkIPReputation(context.visitorContext.ipAddress),
      reason: 'Suspicious IP address detected'
    });

    checks.push({
      name: 'session_check', 
      passed: await this.checkSessionPatterns(event, context),
      reason: 'Unusual session patterns detected'
    });

    checks.push({
      name: 'velocity_check',
      passed: await this.checkEventVelocity(context.referrerUserId),
      reason: 'Too many events in short timeframe'
    });

    const failedChecks = checks.filter(check => !check.passed);
    const isPassing = failedChecks.length === 0;

    return {
      isPassing,
      details: {
        checks,
        failedChecks: failedChecks.map(check => ({
          name: check.name,
          reason: check.reason
        })),
        fraudScore: this.calculateFraudScore(checks)
      }
    };
  }

  private async checkIPReputation(ipAddress?: string): Promise<boolean> {
    // TODO: Implement IP reputation checking
    // For now, return true (passing)
    return true;
  }

  private async checkSessionPatterns(
    event: ReferralEventTracking,
    context: RewardCalculationContext
  ): Promise<boolean> {
    // TODO: Implement session pattern analysis
    // Check for bot-like behavior, too many events per session, etc.
    return true;
  }

  private async checkEventVelocity(userId: string): Promise<boolean> {
    try {
      // Check if user has generated too many events recently
      const recentEvents = await storage.getRecentReferralEvents(userId, 3600000); // Last hour
      return recentEvents.length < 100; // Max 100 events per hour
    } catch (error) {
      console.warn(`[FRAUD DETECTOR] Failed to check event velocity for ${userId}:`, error);
      return true; // Default to passing on error
    }
  }

  private calculateFraudScore(checks: Array<{ name: string; passed: boolean }>): number {
    const failedCount = checks.filter(check => !check.passed).length;
    return failedCount / checks.length;
  }
}

// =====================================================
// QUALITY SCORE CALCULATOR
// =====================================================

class QualityScoreCalculator {
  async calculateUserQualityScore(userId: string): Promise<number> {
    try {
      // Get user's referral performance metrics
      const metrics = await storage.getUserReferralMetrics(userId);
      
      if (!metrics) {
        return 1.0; // Default quality score
      }

      // Calculate quality based on conversion rates, engagement, etc.
      let qualityScore = 1.0;

      // Conversion rate factor (higher conversion = higher quality)
      if (metrics.totalClicks > 0) {
        const conversionRate = metrics.totalConversions / metrics.totalClicks;
        qualityScore *= Math.min(2.0, 1 + conversionRate);
      }

      // Revenue per click factor
      if (metrics.totalClicks > 0 && metrics.totalRevenue > 0) {
        const revenuePerClick = metrics.totalRevenue / metrics.totalClicks;
        const revenueMultiplier = Math.min(1.5, 1 + (revenuePerClick / 10)); // Normalize to reasonable range
        qualityScore *= revenueMultiplier;
      }

      // Engagement consistency factor (consistent performance over time)
      // TODO: Implement temporal analysis of performance

      // Cap quality score between 0.1 and 2.0
      return Math.max(0.1, Math.min(2.0, qualityScore));
      
    } catch (error) {
      console.warn(`[QUALITY CALCULATOR] Failed to calculate quality score for ${userId}:`, error);
      return 1.0; // Default on error
    }
  }
}

// =====================================================
// SINGLETON INSTANCE
// =====================================================

export const referralRewardEngine = new ReferralRewardEngine();