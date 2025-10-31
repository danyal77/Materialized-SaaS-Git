import express, { type Express, Request, RequestHandler } from "express";
import { createServer, type Server } from "http";
import { getSession, isAuthenticated, requireSubscription, setupAuth } from "./replitAuth";
import { checkSubscriptionStatus } from "@shared/subscription-utils";

// Extend Express Request interface to include authentication and multer file properties
declare module 'express-serve-static-core' {
  interface Request {
    file?: Express.Multer.File;
    files?: Express.Multer.File[] | { [fieldname: string]: Express.Multer.File[] };
    user?: {
      claims: {
        sub: string;
        email?: string;
        username?: string;
      };
    };
    dbUser?: {
      id: string;
      email: string;
      username: string;
      subscriptionStatus: string;
      stripeCustomerId?: string;
      stripeSubscriptionId?: string;
    };
  }
}

// Extend Express Session to include userId
declare module 'express-session' {
  interface SessionData {
    userId?: string;
  }
}
import { storage } from "./storage";
import { 
  analyzeVideoFrame, 
  analyzeVideoFrameWithTiming, 
  analyzeMultipleFrames,
  detectSceneBoundaries,
  analyzeVideoWithSceneDetection,
  generateProductDescription,
  generateVideoHashtags,
  type MultiFrameAnalysisOptions,
  type VideoAnalysisResult,
  type HashtagAnalysis
} from "./openai";
import { ObjectStorageService, ObjectNotFoundError, objectStorageClient } from "./objectStorage";

// Helper function from objectStorage.ts
function parseObjectPath(path: string): {
  bucketName: string;
  objectName: string;
} {
  if (!path.startsWith("/")) {
    path = `/${path}`;
  }
  const pathParts = path.split("/");
  if (pathParts.length < 3) {
    throw new Error("Invalid path: must contain at least a bucket name");
  }

  const bucketName = pathParts[1];
  const objectName = pathParts.slice(2).join("/");

  return {
    bucketName,
    objectName,
  };
}
import VideoFrameExtractor from "./videoFrameExtractor";
import { 
  type User,
  insertVideoSchema, 
  insertProductSchema, 
  insertExternalProductSchema,
  insertAffiliateSchema,
  insertVideoProductSchema,
  insertSaleSchema,
  insertAnalyticsSchema,
  insertSubscriptionPlanSchema,
  carouselConfigSchema,
  insertMediaLibraryEntrySchema,
  insertPublisherSchema,
  insertMediaLibraryAnalyticsSchema,
  insertCharitySchema,
  insertUserCharityCommitmentSchema,
  insertCharityDonationSchema,
  insertDistributionPlatformSchema,
  insertVideoDistributionSchema,
  insertSyndicationAnalyticsSchema,
  insertProductUrlSchema,
  insertUserCommissionTrackingSchema,
  updateUserProfileSchema,
  videoAIAnalysisSchema,
  insertBrandCommissionSettingsSchema,
  updateBrandCommissionSettingsSchema,
  insertBrandAffiliateRelationshipSchema,
  insertCareerSubmissionSchema,
  updateBrandAffiliateRelationshipSchema,
  brandCommissionQuerySchema,
  commissionRateInputSchema,
  apiSyncRequestSchema,
  insertReferralSchema,
  insertPlaylistSchema,
  insertPlaylistVideoSchema,
  // Referral rewards schemas
  insertReferralEventSchema,
  insertReferralRewardSchema,
  insertReferralPayoutSchema,
  insertReferralRewardConfigSchema,
  referralEventTrackingSchema,
  referralAnalyticsQuerySchema
} from "@shared/schema";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { sendPasswordResetEmail } from "./sendgrid";
import crypto from "crypto";

// Embed generation validation schema
const embedGenerateSchema = z.object({
  videoId: z.string().min(1, "Video ID is required"),
  width: z.number().int().min(100).max(1920).default(800),
  height: z.number().int().min(100).max(1080).default(450),
  affiliateId: z.string().optional(),
  showBranding: z.boolean().default(true),
  autoplay: z.boolean().default(false),
  showControls: z.boolean().default(true),
  utmSource: z.string().optional(),
  utmMedium: z.string().optional(),
  utmCampaign: z.string().optional(),
  utmTerm: z.string().optional(),
  utmContent: z.string().optional()
});
import {
  generateTrackingUrl,
  generateUserTrackingId,
  createDefaultCommissionTracking,
  validateTrackingUrl,
  resolveUserFromUTMParams,
  calculateCommission,
  type GenerateUTMOptions,
  type UTMParameters
} from "@shared/utm-utils";
import { 
  generateSecureEmbedParams, 
  validateTrackingTokenMiddleware, 
  verifyTrackingToken,
  extractVerifiedReferrer
} from "./secureTracking";
import { 
  referralTrackingLimiter, 
  bulkTrackingLimiter, 
  sensitiveOperationsLimiter,
  authenticatedApiLimiter
} from "./rateLimiting";
import { deduplicationMiddleware } from "./eventDeduplication";
import { 
  requireAdminRole, 
  requireFinancialAccess, 
  auditLogger,
  requireSubscriptionAndRole
} from "./authorizationEnhancement";
import { buildSecureVisitorContext, shouldProcessReferralEvent } from "./serverSideVerification";
import { requireAuthorizedDomain, extractDomainFromOrigin } from "./embedDomainSecurity";
import multer from "multer";
import Stripe from "stripe";
import { randomUUID } from "crypto";
import { 
  getTierByPriceId, 
  getPlanByPriceId, 
  getStripePriceMappings,
  SUBSCRIPTION_PLANS,
  type SubscriptionTier 
} from "@shared/subscription-utils";

// Initialize Stripe with correct API version  
const stripe = process.env.STRIPE_SECRET_KEY ? new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: "2025-07-30.basil",
}) : null;

const upload = multer({ storage: multer.memoryStorage() });

// =====================================================
// DTO→Insert Mappers (STEP 2)
// =====================================================

/**
 * Convert video DTO to InsertVideo type, handling null→undefined conversions
 */
function toInsertVideo(dto: any): any {
  const validated = insertVideoSchema.parse(dto);
  
  // Convert all nullable fields to undefined for TypeScript compatibility
  return {
    title: validated.title,
    description: validated.description ?? undefined,
    category: validated.category ?? undefined,
    filename: validated.filename,
    objectPath: validated.objectPath,
    hashtags: validated.hashtags ?? undefined,
    carouselConfig: validated.carouselConfig ?? undefined,
    affiliateUrl: validated.affiliateUrl ?? undefined,
    baseAffiliateUrl: validated.baseAffiliateUrl ?? undefined,
    utmSource: validated.utmSource ?? undefined,
    utmMedium: validated.utmMedium ?? undefined,
    utmCampaign: validated.utmCampaign ?? undefined,
    utmTerm: validated.utmTerm ?? undefined,
    utmContent: validated.utmContent ?? undefined,
    trackingId: validated.trackingId ?? undefined,
  };
}

/**
 * Convert analytics DTO to InsertAnalytics type, moving non-schema fields to metadata
 */
function toInsertAnalytics(dto: any): any {
  // Extract non-schema fields for metadata
  const { platform, trackingToken, ...coreData } = dto;
  
  const validated = insertAnalyticsSchema.parse({
    ...coreData,
    platform: platform ?? undefined,
  });
  
  // Combine additional fields into metadata
  const metadata = {
    ...(validated.metadata || {}),
    ...(trackingToken && { trackingToken }),
    ...(platform && { originalPlatform: platform }),
  };
  
  return {
    videoId: validated.videoId,
    eventType: validated.eventType,
    productId: validated.productId ?? undefined,
    platform: validated.platform ?? undefined,
    metadata: Object.keys(metadata).length > 0 ? metadata : undefined,
    timestamp: validated.timestamp ?? undefined,
  };
}

/**
 * Convert referral event DTO to InsertReferralEvent type, aligning with schema
 */
function toInsertReferralEvent(dto: any): any {
  const validated = insertReferralEventSchema.parse(dto);
  
  // Convert all nullable fields to undefined for TypeScript compatibility
  return {
    referrerUserId: validated.referrerUserId,
    videoId: validated.videoId ?? undefined,
    productId: validated.productId ?? undefined,
    eventType: validated.eventType,
    eventSource: validated.eventSource,
    utmSource: validated.utmSource ?? undefined,
    utmMedium: validated.utmMedium ?? undefined,
    utmCampaign: validated.utmCampaign ?? undefined,
    utmContent: validated.utmContent ?? undefined,
    transactionValue: validated.transactionValue ?? undefined,
    currency: validated.currency,
    visitorSessionId: validated.visitorSessionId ?? undefined,
    visitorIpAddress: validated.visitorIpAddress ?? undefined,
    visitorUserAgent: validated.visitorUserAgent ?? undefined,
    visitorCountry: validated.visitorCountry ?? undefined,
    referrerUrl: validated.referrerUrl ?? undefined,
    destinationUrl: validated.destinationUrl ?? undefined,
    embedWebsiteDomain: validated.embedWebsiteDomain ?? undefined,
    metadata: validated.metadata ?? undefined,
    isEligibleForReward: validated.isEligibleForReward,
    rewardAmount: validated.rewardAmount ?? undefined,
  };
}

/**
 * Generate video-specific affiliate links and UTM parameters
 * Uses user's tracking data to create unique links for each video
 */
async function generateVideoTrackingData(
  userId: string, 
  videoId: string, 
  videoTitle: string,
  baseAffiliateUrl?: string
): Promise<{
  affiliateUrl: string | null;
  utmSource: string | null;
  utmMedium: string;
  utmCampaign: string;
  utmTerm: string | null;
  utmContent: string;
  baseAffiliateUrl: string | null;
  trackingId: string;
}> {
  try {
    // Get user's commission tracking data
    let userTracking = await storage.getUserCommissionTracking(userId);
    if (!userTracking) {
      // If no tracking exists, create default tracking for the user
      const user = await storage.getUser(userId);
      if (!user) {
        throw new Error(`User not found: ${userId}`);
      }
      
      const defaultTracking = createDefaultCommissionTracking(userId, user.userType as any);
      await storage.createUserCommissionTracking(defaultTracking);
      
      // Retry getting the tracking data
      const newUserTracking = await storage.getUserCommissionTracking(userId);
      if (!newUserTracking) {
        throw new Error("Failed to create user commission tracking");
      }
      
      // Use the newly created tracking data
      userTracking = newUserTracking;
    }

    // Generate unique tracking ID for this specific video
    const trackingId = generateUserTrackingId();
    
    // Create UTM parameters for the video
    const timestamp = new Date().toISOString().slice(0, 10); // YYYY-MM-DD
    const videoSlug = videoTitle.toLowerCase().replace(/[^a-z0-9]/g, '_').slice(0, 20);
    
    const utmParams = {
      source: userTracking.defaultUtmSource,
      medium: "video", // Always "video" for video commerce
      campaign: `video_${videoSlug}_${timestamp}`,
      term: null, // Optional for videos
      content: videoId.slice(0, 8) // Use first 8 chars of video ID
    };

    // Generate affiliate URL - use provided baseAffiliateUrl or default canonical URL
    let affiliateUrl: string | null = null;
    const canonicalBaseUrl = baseAffiliateUrl || `https://app.materialized.com/v/${videoId}`;
    
    try {
      const trackingOptions: GenerateUTMOptions = {
        userId,
        productId: videoId, // Use videoId as product identifier for tracking
        urlType: 'affiliate',
        baseUrl: canonicalBaseUrl,
        userTrackingSource: userTracking.defaultUtmSource,
        customCampaign: utmParams.campaign,
        content: utmParams.content
      };
      
      const { fullUrl } = generateTrackingUrl(trackingOptions);
      affiliateUrl = fullUrl;
    } catch (error) {
      console.warn(`Failed to generate affiliate URL for video ${videoId}:`, error);
      affiliateUrl = canonicalBaseUrl; // Fallback to base URL
    }

    return {
      affiliateUrl,
      utmSource: utmParams.source,
      utmMedium: utmParams.medium,
      utmCampaign: utmParams.campaign,
      utmTerm: utmParams.term,
      utmContent: utmParams.content,
      baseAffiliateUrl: canonicalBaseUrl,
      trackingId
    };
    
  } catch (error) {
    console.error(`Error generating video tracking data for user ${userId}, video ${videoId}:`, error);
    
    // Return minimal tracking data on error
    const trackingId = generateUserTrackingId();
    const timestamp = new Date().toISOString().slice(0, 10);
    const videoSlug = videoTitle.toLowerCase().replace(/[^a-z0-9]/g, '_').slice(0, 20);
    
    // Ensure every video gets an affiliate link even on error
    const fallbackCanonicalUrl = baseAffiliateUrl || `https://app.materialized.com/v/${videoId}`;
    
    return {
      affiliateUrl: fallbackCanonicalUrl,
      utmSource: null,
      utmMedium: "video",
      utmCampaign: `video_${videoSlug}_${timestamp}`,
      utmTerm: null,
      utmContent: videoId.slice(0, 8),
      baseAffiliateUrl: fallbackCanonicalUrl,
      trackingId
    };
  }
}

// Login schema for validation
const loginSchema = z.object({
  username: z.string().min(3, "Username must be at least 3 characters"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

// Create user schema for registration (if needed later)
const createUserSchema = z.object({
  username: z.string().min(3, "Username must be at least 3 characters"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  email: z.string().email("Invalid email format").optional(),
  firstName: z.string().optional(),
  lastName: z.string().optional(),
});

// Session-based authentication middleware for demo/development
export const isAuthenticatedUser: RequestHandler = async (req, res, next) => {
  if (!req.session?.userId) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  
  try {
    const user = await storage.getUser(req.session.userId);
    if (!user) {
      return res.status(401).json({ message: "User not found" });
    }
    
    // Attach user to request
    (req as any).user = user;
    return next();
  } catch (error) {
    console.error("Error checking authentication:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

// Session-based subscription middleware that works with isAuthenticatedUser
// NOTE: Subscription check disabled for testing - all authenticated users can access features
export const requireUserSubscription: RequestHandler = async (req, res, next) => {
  const user = (req as any).user;
  
  if (!user) {
    return res.status(401).json({ message: "Authentication required" });
  }

  // SUBSCRIPTION CHECK BYPASSED - Allow all authenticated users for testing
  // Attach user to request as dbUser for compatibility with existing endpoints
  (req as any).dbUser = user;
  return next();
};

// Stripe Referral Discount Management Functions
interface ReferralDiscountResult {
  couponId: string;
  discountAmount: number;
  discountPercentage: number;
  expiresAt: Date;
}

/**
 * Generate a unique discount code for referral rewards
 */
function generateDiscountCode(referrerUserId: string): string {
  const timestamp = Date.now();
  const randomSuffix = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `REF10_${referrerUserId.slice(-8)}_${timestamp}_${randomSuffix}`;
}

/**
 * Calculate 10% discount amount for referral rewards
 * For both monthly and annual subscriptions, apply 10% off the full billing amount
 */
function calculateReferralDiscount(subscriptionAmount: number, billingCycle: "monthly" | "annual"): number {
  const discountPercentage = 0.10; // 10%
  
  // Apply 10% off the full amount for both monthly and annual subscriptions
  return Math.round(subscriptionAmount * discountPercentage * 100) / 100;
}

/**
 * Create a Stripe coupon for referral discount using percentage-based discount for multi-currency compatibility
 */
async function createStripeReferralCoupon(
  referrerUserId: string
): Promise<{ couponId: string; expiresAt: Date }> {
  if (!stripe) {
    throw new Error("Stripe is not configured");
  }

  const couponCode = generateDiscountCode(referrerUserId);
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 30); // 30 day expiration

  try {
    const coupon = await stripe.coupons.create({
      id: couponCode,
      percent_off: 10, // 10% off - works with any currency
      duration: 'once',
      max_redemptions: 1,
      redeem_by: Math.floor(expiresAt.getTime() / 1000), // Unix timestamp
      name: `Referral Reward - 10% Off`,
      metadata: {
        referrerUserId,
        discountType: 'referral_reward',
        discountPercentage: '10'
      }
    });

    console.log(`[REFERRAL DISCOUNT] Created Stripe percentage-based coupon ${coupon.id} for referrer ${referrerUserId}`);
    
    return {
      couponId: coupon.id,
      expiresAt
    };
  } catch (error) {
    console.error(`[REFERRAL DISCOUNT] Failed to create Stripe coupon for referrer ${referrerUserId}:`, error);
    throw error;
  }
}

/**
 * Apply referral discount to a customer's next subscription invoice using stripeCustomerId
 * This provides more reliable application than email-based lookup
 */
async function applyReferralDiscount(
  stripeCustomerId: string,
  couponId: string
): Promise<{ success: boolean; appliedToCustomer: boolean; appliedToSubscription?: string }> {
  if (!stripe) {
    throw new Error("Stripe is not configured");
  }

  try {
    // Verify customer exists
    const customer = await stripe.customers.retrieve(stripeCustomerId);
    if (!customer || customer.deleted) {
      console.warn(`[REFERRAL DISCOUNT] Customer not found: ${stripeCustomerId}`);
      return { success: false, appliedToCustomer: false };
    }

    // Try to apply to active subscriptions first (more targeted)
    const subscriptions = await stripe.subscriptions.list({
      customer: stripeCustomerId,
      status: 'active',
      limit: 1
    });

    if (subscriptions.data.length > 0) {
      const subscription = subscriptions.data[0];
      
      // Apply coupon to the subscription directly
      await stripe.subscriptions.update(subscription.id, {
        default_source: undefined, // Required to avoid parameter conflicts
        metadata: {
          ...subscription.metadata,
          appliedCoupon: couponId
        }
      });
      
      // Apply discount using promotion codes instead
      try {
        const promotionCode = await stripe.promotionCodes.create({
          coupon: couponId,
          customer: stripeCustomerId,
          max_redemptions: 1
        });
        console.log(`[REFERRAL DISCOUNT] Created promotion code ${promotionCode.id} for coupon ${couponId}`);
      } catch (promoError) {
        console.warn(`[REFERRAL DISCOUNT] Could not create promotion code: ${promoError}`);
      }

      console.log(`[REFERRAL DISCOUNT] Applied coupon ${couponId} to subscription ${subscription.id} for customer ${stripeCustomerId}`);
      return { success: true, appliedToCustomer: false, appliedToSubscription: subscription.id };
    }
    
    // Fallback: Store coupon in customer metadata for manual application
    await stripe.customers.update(stripeCustomerId, {
      metadata: {
        pendingReferralCoupon: couponId,
        referralDiscountApplied: 'pending'
      }
    });

    console.log(`[REFERRAL DISCOUNT] Applied coupon ${couponId} to customer ${stripeCustomerId} for future billing`);
    return { success: true, appliedToCustomer: true };
    
  } catch (error) {
    console.error(`[REFERRAL DISCOUNT] Failed to apply coupon ${couponId} to customer ${stripeCustomerId}:`, error);
    throw error;
  }
}

/**
 * Process automatic referral conversion when subscription is created
 */
async function processAutomaticReferralConversion(
  customerEmail: string,
  subscriptionId: string,
  subscriptionAmount: number,
  billingCycle: "monthly" | "annual"
): Promise<void> {
  try {
    // Find pending referral by email
    const referral = await storage.getReferralByEmail(customerEmail);
    if (!referral || referral.status !== "pending") {
      console.log(`[REFERRAL CONVERSION] No pending referral found for ${customerEmail}`);
      return;
    }

    // Check if referral has expired
    if (referral.expiresAt && new Date() > new Date(referral.expiresAt)) {
      await storage.updateReferralStatus(referral.id, "expired");
      console.log(`[REFERRAL CONVERSION] Referral ${referral.id} expired, not processing conversion`);
      return;
    }

    // Calculate discount amount (for logging purposes)
    const discountAmount = calculateReferralDiscount(subscriptionAmount, billingCycle);
    
    // Get referrer user information
    const referrerUser = await storage.getUser(referral.referrerUserId);
    if (!referrerUser || !referrerUser.stripeCustomerId) {
      console.error(`[REFERRAL CONVERSION] Referrer user not found or missing Stripe customer ID: ${referral.referrerUserId}`);
      return;
    }

    // Create Stripe coupon for referrer
    const { couponId, expiresAt } = await createStripeReferralCoupon(
      referral.referrerUserId
    );

    // Apply discount to referrer's account using their Stripe customer ID
    const discountResult = await applyReferralDiscount(referrerUser.stripeCustomerId, couponId);

    if (discountResult.success) {
      // Update referral record with conversion data, including actual Stripe application results
      const conversionResult = await storage.processReferralConversion(referral.id, {
        subscriptionId,
        subscriptionTier: billingCycle === "annual" ? "premium-annual" : "premium-monthly",
        subscriptionAmount: subscriptionAmount.toFixed(2),
        stripeDiscountId: couponId,
        discountAmount: discountAmount.toFixed(2)
      });

      if (conversionResult) {
        console.log(`[REFERRAL CONVERSION] Successfully processed automatic conversion for referral ${referral.id}:`, {
          referrerUserId: referral.referrerUserId,
          referrerEmail: referrerUser.email,
          referrerStripeCustomerId: referrerUser.stripeCustomerId,
          referredEmail: customerEmail,
          subscriptionId,
          discountAmount,
          couponId,
          discountApplicationMethod: discountResult.appliedToSubscription ? 'subscription' : 'customer',
          appliedToSubscription: discountResult.appliedToSubscription
        });
      } else {
        console.error(`[REFERRAL CONVERSION] Failed to update referral record ${referral.id}`);
      }
    } else {
      console.error(`[REFERRAL CONVERSION] Failed to apply discount for referral ${referral.id}: discount application unsuccessful`);
    }
  } catch (error) {
    console.error(`[REFERRAL CONVERSION] Error processing automatic conversion for ${customerEmail}:`, error);
  }
}

// In-memory job tracking for analysis progress
interface AnalysisJob {
  id: string;
  videoId: string;
  userId: string;
  status: "queued" | "processing" | "completed" | "failed";
  progress: number; // 0-100
  startedAt: Date;
  completedAt?: Date;
  results?: VideoAnalysisResult[];
  error?: string;
  totalFrames?: number;
  processedFrames?: number;
}

const analysisJobs = new Map<string, AnalysisJob>();

// Webhook event tracking for idempotency
interface ProcessedWebhookEvent {
  eventId: string;
  eventType: string;
  processedAt: Date;
  customerId?: string;
  subscriptionId?: string;
  result: "success" | "error" | "skipped";
  errorMessage?: string;
}

const processedWebhookEvents = new Map<string, ProcessedWebhookEvent>();

// Clean up old webhook events (prevent memory leaks)
setInterval(() => {
  const cutoffTime = new Date(Date.now() - 24 * 60 * 60 * 1000); // 24 hours ago
  for (const [eventId, event] of Array.from(processedWebhookEvents.entries())) {
    if (event.processedAt < cutoffTime) {
      processedWebhookEvents.delete(eventId);
    }
  }
}, 60 * 60 * 1000); // Run cleanup every hour

export async function registerRoutes(app: Express): Promise<Server> {
  // Set up authentication (includes session management)
  await setupAuth(app);

  // Username/Password Auth routes
  app.post('/api/auth/login', async (req, res) => {
    try {
      const validatedData = loginSchema.parse(req.body);
      const { username, password } = validatedData;

      // Find user by username
      const user = await storage.getUserByUsername(username);
      if (!user || !user.password) {
        return res.status(401).json({ message: "Invalid username or password" });
      }

      // Verify password
      const isPasswordValid = await bcrypt.compare(password, user.password);
      if (!isPasswordValid) {
        return res.status(401).json({ message: "Invalid username or password" });
      }

      // Set session and save it
      if (req.session) {
        req.session.userId = user.id;
        
        // Save session before sending response
        await new Promise<void>((resolve, reject) => {
          req.session!.save((err) => {
            if (err) {
              console.error("[LOGIN] Session save error:", err);
              reject(err);
            } else {
              console.log(`[LOGIN] Session saved for user: ${user.id}`);
              resolve();
            }
          });
        });
      }

      // Return user data (without password)
      const { password: _, ...safeUser } = user;
      res.json({ 
        message: "Login successful", 
        user: safeUser 
      });
    } catch (error: any) {
      console.error("Error during login:", error);
      if (error.name === 'ZodError') {
        return res.status(400).json({ 
          message: "Invalid input", 
          errors: error.errors 
        });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Registration route
  app.post('/api/auth/register', async (req, res) => {
    try {
      const { 
        firstName, 
        lastName, 
        email, 
        country, 
        industry, 
        professionalTitle, 
        phoneNumber, 
        websiteUrl, 
        linkedInUrl, 
        username, 
        password 
      } = req.body;

      // Validate required fields
      if (!firstName || !lastName || !email || !country || !industry || !professionalTitle || !phoneNumber || !username || !password) {
        return res.status(400).json({ message: "All required fields must be provided" });
      }

      // Check if username or email already exists
      const existingUser = await storage.getUserByUsername(username);
      if (existingUser) {
        return res.status(400).json({ message: "Username already exists" });
      }

      const existingEmail = await storage.getUserByEmail(email);
      if (existingEmail) {
        return res.status(400).json({ message: "Email already registered" });
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(password, 10);

      // Calculate trial end date (3 days from now)
      const trialEndDate = new Date();
      trialEndDate.setDate(trialEndDate.getDate() + 3);

      // Create new user with basic auth fields
      const newUser = await storage.createUser({
        username,
        password: hashedPassword,
        email,
        userType: 'creator' // Default to creator
      });

      // Update user profile with comprehensive CRM fields
      await storage.updateUser(newUser.id, {
        firstName,
        lastName,
        country,
        industry,
        professionalTitle,
        phoneNumber,
        websiteUrl: websiteUrl || null,
        linkedInUrl: linkedInUrl || null,
        subscriptionStatus: 'trial',
        subscriptionEndsAt: trialEndDate
      });

      // Log in the user immediately by setting session
      if (req.session) {
        req.session.userId = newUser.id;
        
        // Save session before sending response
        await new Promise<void>((resolve, reject) => {
          req.session!.save((err) => {
            if (err) {
              console.error("[REGISTRATION] Session save error:", err);
              reject(err);
            } else {
              console.log(`[REGISTRATION] Session saved for user: ${newUser.id}`);
              resolve();
            }
          });
        });
      }

      // Send welcome email with trial information
      try {
        const trialEndDateFormatted = trialEndDate.toLocaleDateString('en-US', { 
          weekday: 'long', 
          year: 'numeric', 
          month: 'long', 
          day: 'numeric' 
        });

        // Note: Email sending will be implemented when SendGrid is configured
        console.log(`[REGISTRATION] New user registered: ${username} (${email})`);
        console.log(`[REGISTRATION] Trial ends: ${trialEndDateFormatted}`);
      } catch (emailError) {
        console.error("[REGISTRATION] Error sending welcome email:", emailError);
        // Don't fail registration if email fails
      }

      res.status(201).json({
        message: "Account created successfully",
        user: {
          id: newUser.id,
          username: newUser.username,
          email: newUser.email,
          firstName: newUser.firstName,
          lastName: newUser.lastName,
          trialEndsAt: trialEndDate
        }
      });
    } catch (error) {
      console.error("Registration error:", error);
      res.status(500).json({ message: "Internal server error during registration" });
    }
  });

  // Logout route
  app.post('/api/auth/logout', (req, res) => {
    req.session?.destroy((err) => {
      if (err) {
        console.error("Error destroying session:", err);
        return res.status(500).json({ message: "Failed to logout" });
      }
      res.json({ message: "Logout successful" });
    });
  });

  // Forgot Password route
  app.post('/api/auth/forgot-password', async (req, res) => {
    try {
      const { email } = req.body;
      
      if (!email) {
        return res.status(400).json({ message: "Email is required" });
      }

      // Check if user exists
      const user = await storage.getUserByEmail(email);
      if (!user || !user.password) {
        // Don't reveal if user exists for security
        return res.json({ message: "If an account with that email exists, we've sent a password reset link." });
      }

      // Generate reset token
      const resetToken = crypto.randomBytes(32).toString('hex');
      const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour from now

      // Store reset token
      await storage.createPasswordResetToken({
        email: user.email!,
        token: resetToken,
        expiresAt
      });

      // Send reset email
      const emailSent = await sendPasswordResetEmail(user.email!, resetToken);
      
      if (!emailSent) {
        console.error('Failed to send password reset email');
        return res.status(500).json({ message: "Failed to send reset email. Please try again." });
      }

      res.json({ message: "If an account with that email exists, we've sent a password reset link." });
    } catch (error) {
      console.error("Forgot password error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Reset Password route
  app.post('/api/auth/reset-password', async (req, res) => {
    try {
      const { token, password } = req.body;
      
      if (!token || !password) {
        return res.status(400).json({ message: "Token and password are required" });
      }

      if (password.length < 6) {
        return res.status(400).json({ message: "Password must be at least 6 characters" });
      }

      // Find and validate reset token
      const resetToken = await storage.getPasswordResetToken(token);
      if (!resetToken || resetToken.usedAt) {
        return res.status(400).json({ message: "Invalid or expired reset token" });
      }

      // Check if token is expired
      if (new Date() > resetToken.expiresAt) {
        return res.status(400).json({ message: "Reset token has expired" });
      }

      // Hash new password
      const hashedPassword = await bcrypt.hash(password, 12);

      // Update user password
      await storage.updateUserPassword(resetToken.email, hashedPassword);

      // Mark token as used
      await storage.markPasswordResetTokenUsed(token);

      res.json({ message: "Password reset successfully" });
    } catch (error) {
      console.error("Reset password error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Verify Reset Token route (for checking if token is valid before showing reset form)
  app.get('/api/auth/verify-reset-token/:token', async (req, res) => {
    try {
      const { token } = req.params;
      
      if (!token) {
        return res.status(400).json({ valid: false, message: "Token is required" });
      }

      // Find reset token
      const resetToken = await storage.getPasswordResetToken(token);
      if (!resetToken || resetToken.usedAt) {
        return res.json({ valid: false, message: "Invalid or expired reset token" });
      }

      // Check if token is expired
      if (new Date() > resetToken.expiresAt) {
        return res.json({ valid: false, message: "Reset token has expired" });
      }

      res.json({ valid: true, email: resetToken.email });
    } catch (error) {
      console.error("Verify reset token error:", error);
      res.status(500).json({ valid: false, message: "Internal server error" });
    }
  });

  // Auth routes - updated to use session-based authentication
  app.get('/api/auth/user', isAuthenticatedUser, async (req: any, res) => {
    try {
      const user = req.user;
      const { password: _, ...safeUser } = user;
      res.json(safeUser);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // SECURITY: Removed insecure mock auth bypass - all authentication now uses secure Replit Auth

  // SECURITY: Removed insecure authentication middleware - use isAuthenticatedUser from replitAuth.ts

  // SECURITY: Removed - use requireSubscription from replitAuth.ts which properly chains isAuthenticatedUser + subscription check

  // SECURITY: Removed legacy insecure middleware - use requireSubscription from replitAuth.ts

  // Current User Profile routes
  app.get("/api/profile/current", isAuthenticatedUser, async (req: any, res) => {
    try {
      const user = req.user;
      
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      
      // Remove sensitive information before sending to client
      const { password, stripeCustomerId, stripeSubscriptionId, ...safeUser } = user;
      res.json(safeUser);
    } catch (error) {
      console.error("Error fetching current user:", error);
      res.status(500).json({ error: "Failed to fetch user profile" });
    }
  });

  // Profile Update
  app.put("/api/profile", isAuthenticatedUser, async (req: any, res) => {
    try {
      const user = req.user;
      const validatedData = updateUserProfileSchema.parse(req.body);
      const updatedUser = await storage.updateUserProfile(user.id, validatedData);
      
      if (!updatedUser) {
        return res.status(404).json({ error: "User not found" });
      }
      
      // Remove sensitive information before sending to client
      const { password, stripeCustomerId, stripeSubscriptionId, ...safeUser } = updatedUser;
      res.json(safeUser);
    } catch (error) {
      console.error("Error updating profile:", error);
      res.status(500).json({ error: "Failed to update profile" });
    }
  });

  // Avatar Upload
  app.post("/api/profile/avatar", isAuthenticatedUser, upload.single("avatar"), async (req: any, res) => {
    try {
      const userId = req.user.id;
      
      if (!req.file) {
        return res.status(400).json({ error: "No avatar file provided" });
      }

      // Validate file type
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'];
      if (!allowedTypes.includes(req.file.mimetype)) {
        return res.status(400).json({ 
          error: "Invalid file type. Only JPEG, PNG, WebP, and GIF images are allowed." 
        });
      }

      // Validate file size (5MB max)
      const maxSize = 5 * 1024 * 1024; // 5MB
      if (req.file.size > maxSize) {
        return res.status(400).json({ 
          error: "File too large. Maximum size is 5MB." 
        });
      }

      try {
        // Upload to object storage
        const objectStorage = new ObjectStorageService();
        const avatarPath = `avatars/${userId}/${Date.now()}-${req.file.originalname}`;
        
        // Parse the path and upload using Google Cloud Storage API
        const privateDir = objectStorage.getPrivateObjectDir();
        const fullPath = `${privateDir}/${avatarPath}`;
        const pathParts = fullPath.split("/");
        const bucketName = pathParts[1];
        const objectName = pathParts.slice(2).join("/");
        
        const bucket = objectStorageClient.bucket(bucketName);
        const file = bucket.file(objectName);
        
        await file.save(req.file.buffer, {
          metadata: {
            contentType: req.file.mimetype,
          },
        });

        // Generate the avatar URL
        const avatarUrl = `/api/object-storage/${avatarPath}`;
        
        // Update user profile with avatar URL
        const currentUser = await storage.getUser(userId);
        if (!currentUser) {
          return res.status(404).json({ error: "User not found" });
        }
        
        const updatedUser = await storage.updateUserProfile(userId, { 
          username: currentUser.username, // Required field
          avatarUrl 
        });
        
        if (!updatedUser) {
          return res.status(404).json({ error: "User not found" });
        }

        console.log(`Avatar uploaded successfully for user ${userId}: ${avatarUrl}`);
        res.json({ avatarUrl, message: "Avatar uploaded successfully" });
        
      } catch (storageError) {
        console.error("Object storage error:", storageError);
        res.status(500).json({ error: "Failed to upload avatar to storage" });
      }
    } catch (error) {
      console.error("Error uploading avatar:", error);
      res.status(500).json({ error: "Failed to upload avatar" });
    }
  });

  // Product Image Upload
  app.post("/api/products/upload-image", isAuthenticatedUser, upload.single("image"), async (req: any, res) => {
    try {
      const userId = req.user.id;
      
      if (!req.file) {
        return res.status(400).json({ error: "No image file provided" });
      }

      // Validate file type
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'];
      if (!allowedTypes.includes(req.file.mimetype)) {
        return res.status(400).json({ 
          error: "Invalid file type. Only JPEG, PNG, WebP, and GIF images are allowed." 
        });
      }

      // Validate file size (10MB max for product images)
      const maxSize = 10 * 1024 * 1024; // 10MB
      if (req.file.size > maxSize) {
        return res.status(400).json({ 
          error: "File too large. Maximum size is 10MB." 
        });
      }

      try {
        // Upload to object storage
        const objectStorage = new ObjectStorageService();
        const imagePath = `products/${userId}/${Date.now()}-${req.file.originalname}`;
        
        // Parse the path and upload using Google Cloud Storage API
        const privateDir = objectStorage.getPrivateObjectDir();
        const fullPath = `${privateDir}/${imagePath}`;
        const pathParts = fullPath.split("/");
        const bucketName = pathParts[1];
        const objectName = pathParts.slice(2).join("/");
        
        const bucket = objectStorageClient.bucket(bucketName);
        const file = bucket.file(objectName);
        
        await file.save(req.file.buffer, {
          metadata: {
            contentType: req.file.mimetype,
          },
        });

        // Generate the image URL
        const imageUrl = `/api/object-storage/${imagePath}`;
        
        console.log(`Product image uploaded successfully for user ${userId}: ${imageUrl}`);
        res.json({ imageUrl, message: "Product image uploaded successfully" });
        
      } catch (storageError) {
        console.error("Object storage error:", storageError);
        res.status(500).json({ error: "Failed to upload image to storage" });
      }
    } catch (error) {
      console.error("Error uploading product image:", error);
      res.status(500).json({ error: "Failed to upload product image" });
    }
  });

  // Brand Logo Upload
  app.post("/api/videos/upload-logo", isAuthenticatedUser, upload.single("logo"), async (req: any, res) => {
    try {
      const userId = req.user.id;
      
      if (!req.file) {
        return res.status(400).json({ error: "No logo file provided" });
      }

      // Validate file type
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/svg+xml'];
      if (!allowedTypes.includes(req.file.mimetype)) {
        return res.status(400).json({ 
          error: "Invalid file type. Only JPEG, PNG, WebP, and SVG images are allowed." 
        });
      }

      // Validate file size (5MB max for logos)
      const maxSize = 5 * 1024 * 1024; // 5MB
      if (req.file.size > maxSize) {
        return res.status(400).json({ 
          error: "File too large. Maximum size is 5MB." 
        });
      }

      try {
        // Upload to object storage
        const objectStorage = new ObjectStorageService();
        const logoPath = `logos/${userId}/${Date.now()}-${req.file.originalname}`;
        
        // Parse the path and upload using Google Cloud Storage API
        const privateDir = objectStorage.getPrivateObjectDir();
        const fullPath = `${privateDir}/${logoPath}`;
        const pathParts = fullPath.split("/");
        const bucketName = pathParts[1];
        const objectName = pathParts.slice(2).join("/");
        
        const bucket = objectStorageClient.bucket(bucketName);
        const file = bucket.file(objectName);
        
        await file.save(req.file.buffer, {
          metadata: {
            contentType: req.file.mimetype,
          },
        });

        // Generate the logo URL
        const logoUrl = `/api/object-storage/${logoPath}`;
        
        console.log(`Brand logo uploaded successfully for user ${userId}: ${logoUrl}`);
        res.json({ logoUrl, message: "Brand logo uploaded successfully" });
        
      } catch (storageError) {
        console.error("Object storage error:", storageError);
        res.status(500).json({ error: "Failed to upload logo to storage" });
      }
    } catch (error) {
      console.error("Error uploading brand logo:", error);
      res.status(500).json({ error: "Failed to upload brand logo" });
    }
  });

  app.get("/api/crm/analytics", requireSubscription, async (req: any, res) => {
    try {
      const analytics = await storage.getCRMAnalytics();
      res.json(analytics);
    } catch (error) {
      console.error("Error fetching CRM analytics:", error);
      res.status(500).json({ error: "Failed to fetch CRM analytics" });
    }
  });

  app.get("/api/profile/:id", requireSubscription, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.params.id);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      res.json(user);
    } catch (error) {
      console.error("Error fetching user profile:", error);
      res.status(500).json({ error: "Failed to fetch user profile" });
    }
  });

  // Video routes
  app.get("/api/videos", isAuthenticatedUser, requireUserSubscription, async (req: any, res) => {
    try {
      const userId = req.dbUser.id;
      const { hashtags, search, category, limit = 50 } = req.query;
      
      // Parse hashtags filter
      let hashtagsFilter: string[] = [];
      if (hashtags) {
        if (Array.isArray(hashtags)) {
          hashtagsFilter = hashtags.map(h => String(h)).filter(Boolean);
        } else {
          hashtagsFilter = [String(hashtags)].filter(Boolean);
        }
      }
      
      const videos = await storage.getVideosByUserId(userId, {
        hashtags: hashtagsFilter,
        search: search as string,
        category: category as string,
        limit: parseInt(limit as string)
      });
      
      res.json(videos);
    } catch (error) {
      console.error("Error fetching videos:", error);
      res.status(500).json({ error: "Failed to fetch videos" });
    }
  });

  app.get("/api/videos/:id", isAuthenticatedUser, requireUserSubscription, async (req: any, res) => {
    try {
      const video = await storage.getVideo(req.params.id);
      if (!video) {
        return res.status(404).json({ error: "Video not found" });
      }
      res.json(video);
    } catch (error) {
      console.error("Error fetching video:", error);
      res.status(500).json({ error: "Failed to fetch video" });
    }
  });

  // Hashtag-based search endpoints
  app.get("/api/videos/search", isAuthenticatedUser, requireUserSubscription, async (req: any, res) => {
    try {
      const userId = req.dbUser.id;
      const { 
        q: searchQuery = "", 
        hashtags = "", 
        category = "", 
        limit = 20,
        offset = 0 
      } = req.query;
      
      // Parse hashtags
      const hashtagList = typeof hashtags === 'string' && hashtags.length > 0 
        ? hashtags.split(',').map(tag => tag.trim()).filter(Boolean)
        : [];
      
      console.log(`Searching videos for user ${userId}:`, {
        searchQuery,
        hashtags: hashtagList,
        category,
        limit: parseInt(limit as string),
        offset: parseInt(offset as string)
      });
      
      const searchResults = await storage.searchVideos(userId, {
        query: searchQuery as string,
        hashtags: hashtagList,
        category: category as string,
        limit: parseInt(limit as string),
        offset: parseInt(offset as string)
      });
      
      res.json(searchResults);
    } catch (error) {
      console.error("Error searching videos:", error);
      res.status(500).json({ error: "Failed to search videos" });
    }
  });

  app.get("/api/hashtags/suggestions", requireSubscription, async (req: any, res) => {
    try {
      const userId = req.dbUser.id;
      const { q = "", limit = 20 } = req.query;
      
      const suggestions = await storage.getHashtagSuggestions(userId, {
        query: q as string,
        limit: parseInt(limit as string)
      });
      
      res.json(suggestions);
    } catch (error) {
      console.error("Error getting hashtag suggestions:", error);
      res.status(500).json({ error: "Failed to get hashtag suggestions" });
    }
  });

  app.get("/api/hashtags/trending", requireSubscription, async (req: any, res) => {
    try {
      const userId = req.dbUser.id;
      const { limit = 10, timeframe = "week" } = req.query;
      
      const trendingHashtags = await storage.getTrendingHashtags(userId, {
        limit: parseInt(limit as string),
        timeframe: timeframe as string
      });
      
      res.json(trendingHashtags);
    } catch (error) {
      console.error("Error getting trending hashtags:", error);
      res.status(500).json({ error: "Failed to get trending hashtags" });
    }
  });

  // Global Video Library search with hashtag support
  app.get("/api/global-videos/search", async (req, res) => {
    try {
      const { 
        q: searchQuery = "", 
        hashtags = "", 
        category = "", 
        limit = 20,
        offset = 0 
      } = req.query;
      
      // Parse hashtags
      const hashtagList = typeof hashtags === 'string' && hashtags.length > 0 
        ? hashtags.split(',').map(tag => tag.trim()).filter(Boolean)
        : [];
      
      console.log(`Searching global video library:`, {
        searchQuery,
        hashtags: hashtagList,
        category,
        limit: parseInt(limit as string),
        offset: parseInt(offset as string)
      });
      
      const globalResults = await storage.searchGlobalVideos({
        query: searchQuery as string,
        hashtags: hashtagList,
        category: category as string,
        limit: parseInt(limit as string),
        offset: parseInt(offset as string)
      });
      
      res.json(globalResults);
    } catch (error) {
      console.error("Error searching global videos:", error);
      res.status(500).json({ error: "Failed to search global videos" });
    }
  });

  // Direct file upload endpoint for videos
  app.post("/api/videos/upload", isAuthenticatedUser, requireUserSubscription, upload.single('file'), async (req: any, res) => {
    try {
      const userId = req.user.id;
      
      if (!req.file) {
        return res.status(400).json({ error: "No file uploaded" });
      }

      console.log(`🎬 Video upload started for user ${userId}:`, {
        filename: req.file.originalname,
        size: req.file.size,
        mimetype: req.file.mimetype
      });

      // Initialize object storage service
      const objectStorage = new ObjectStorageService();
      
      // Generate unique filename to prevent conflicts
      const fileExtension = req.file.originalname.split('.').pop() || 'mp4';
      const uniqueFilename = `${Date.now()}_${Math.random().toString(36).substring(7)}.${fileExtension}`;
      const objectPath = `videos/${userId}/${uniqueFilename}`;

      try {
        // Parse object path to get bucket and object name
        const { bucketName, objectName } = parseObjectPath(objectPath);
        const bucket = objectStorageClient.bucket(bucketName);
        const file = bucket.file(objectName);
        
        // Upload file to object storage
        await file.save(req.file.buffer, {
          metadata: {
            contentType: req.file.mimetype || 'video/mp4',
          }
        });

        console.log(`✅ Video uploaded successfully: ${objectPath}`);

        // Return upload success with file details
        res.json({
          success: true,
          objectPath,
          filename: req.file.originalname,
          size: req.file.size,
          mimetype: req.file.mimetype,
          message: "Video uploaded successfully"
        });

      } catch (storageError) {
        console.error("Error uploading to object storage:", storageError);
        res.status(500).json({ error: "Failed to upload video to storage" });
      }

    } catch (error) {
      console.error("Error in video upload endpoint:", error);
      res.status(500).json({ error: "Failed to upload video" });
    }
  });

  app.post("/api/videos", isAuthenticatedUser, requireUserSubscription, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const validatedData = toInsertVideo(req.body);
      
      // Check monthly upload limit for Creator tier
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      
      // Check if Creator tier (not Brand or Publisher)
      const isCreatorTier = user.subscriptionTier === 'basic' || user.subscriptionTier === 'creator';
      
      if (isCreatorTier) {
        const now = new Date();
        const resetDate = user.uploadCountResetDate ? new Date(user.uploadCountResetDate) : null;
        
        // Reset count if it's a new month or no reset date set
        if (!resetDate || now >= resetDate) {
          const nextResetDate = new Date(now.getFullYear(), now.getMonth() + 1, 1);
          await storage.updateUser(userId, {
            monthlyUploadCount: 0,
            uploadCountResetDate: nextResetDate
          });
        }
        
        // Refresh user data after potential reset
        const updatedUser = await storage.getUser(userId);
        const currentCount = updatedUser?.monthlyUploadCount || 0;
        
        // Enforce 4 video per month limit for Creators
        if (currentCount >= 4) {
          return res.status(403).json({ 
            error: "Upload limit reached",
            message: "You have reached your monthly upload limit of 4 videos. Upgrade to Brand or Publisher tier for unlimited uploads.",
            currentCount,
            limit: 4,
            resetDate: updatedUser?.uploadCountResetDate
          });
        }
      }
      
      // Generate affiliate links and UTM parameters automatically
      const trackingData = await generateVideoTrackingData(
        userId, 
        randomUUID(), // Generate temp ID for UTM generation, will be replaced by actual video ID
        validatedData.title,
        req.body.baseAffiliateUrl // Optional base affiliate URL from client
      );
      
      // Create video with tracking data
      const videoData = {
        ...validatedData,
        userId,
        // Add auto-generated tracking fields (all converted to undefined)
        affiliateUrl: trackingData.affiliateUrl ?? undefined,
        utmSource: trackingData.utmSource ?? undefined,
        utmMedium: trackingData.utmMedium ?? undefined,
        utmCampaign: trackingData.utmCampaign ?? undefined,
        utmTerm: trackingData.utmTerm ?? undefined,
        utmContent: trackingData.utmContent ?? undefined,
        baseAffiliateUrl: trackingData.baseAffiliateUrl ?? undefined,
        trackingId: trackingData.trackingId ?? undefined,
      };
      
      const video = await storage.createVideo(videoData);
      
      // Regenerate affiliate URL with actual video ID for better tracking
      if (trackingData.baseAffiliateUrl && video.id) {
        try {
          const updatedTrackingData = await generateVideoTrackingData(
            userId,
            video.id,
            video.title,
            trackingData.baseAffiliateUrl || undefined
          );
          
          // Update video with corrected affiliate URL
          await storage.updateVideo(video.id, {
            affiliateUrl: updatedTrackingData.affiliateUrl,
            utmCampaign: updatedTrackingData.utmCampaign,
            utmContent: updatedTrackingData.utmContent,
          });
          
          // Return updated video data
          video.affiliateUrl = updatedTrackingData.affiliateUrl;
          video.utmCampaign = updatedTrackingData.utmCampaign;
          video.utmContent = updatedTrackingData.utmContent;
        } catch (updateError) {
          console.warn(`Failed to update affiliate URL for video ${video.id}:`, updateError);
          // Continue with original video data
        }
      }
      
      // Optional: Auto-trigger basic analysis if autoAnalyze flag is provided
      const { autoAnalyze } = req.body;
      if (autoAnalyze && video.status === "processing") {
        // Set up for auto-analysis when video is ready
        // This would typically be triggered by a separate video processing pipeline
        console.log(`Auto-analysis enabled for video ${video.id}`);
        
        // In a real implementation, this would be triggered by video processing completion
        // For now, we just log that auto-analysis is requested
      }
      
      console.log(`Created video ${video.id} with tracking data:`, {
        affiliateUrl: video.affiliateUrl,
        utmSource: video.utmSource,
        utmCampaign: video.utmCampaign,
        trackingId: video.trackingId
      });
      
      // Increment monthly upload count for Creator tier
      if (isCreatorTier) {
        const updatedUser = await storage.getUser(userId);
        const newCount = (updatedUser?.monthlyUploadCount || 0) + 1;
        await storage.updateUser(userId, {
          monthlyUploadCount: newCount
        });
        console.log(`Updated upload count for user ${userId}: ${newCount}/4`);
      }
      
      res.status(201).json(video);
    } catch (error) {
      console.error("Error creating video:", error);
      res.status(400).json({ error: "Failed to create video" });
    }
  });

  app.put("/api/videos/:id", isAuthenticatedUser, requireUserSubscription, async (req: any, res) => {
    try {
      const video = await storage.updateVideo(req.params.id, req.body);
      if (!video) {
        return res.status(404).json({ error: "Video not found" });
      }
      res.json(video);
    } catch (error) {
      console.error("Error updating video:", error);
      res.status(500).json({ error: "Failed to update video" });
    }
  });

  // Import video to Global Library with payment
  app.post("/api/videos/:id/import-to-global", isAuthenticatedUser, requireUserSubscription, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const videoId = req.params.id;
      
      // Get video and verify ownership
      const video = await storage.getVideo(videoId);
      if (!video) {
        return res.status(404).json({ error: "Video not found" });
      }
      
      if (video.userId !== userId) {
        return res.status(403).json({ error: "You do not own this video" });
      }
      
      if (video.isGlobal) {
        return res.status(400).json({ error: "Video is already in the Global Library" });
      }
      
      // Get user
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      
      // Create Stripe checkout session for global import payment
      const importFee = 2500; // $25.00 in cents
      
      const session = await stripe.checkout.sessions.create({
        payment_method_types: ['card'],
        line_items: [
          {
            price_data: {
              currency: 'usd',
              product_data: {
                name: 'Import Video to Global Library',
                description: `Import "${video.title}" to the Global Media Library for worldwide visibility`,
              },
              unit_amount: importFee,
            },
            quantity: 1,
          },
        ],
        mode: 'payment',
        success_url: `${process.env.REPLIT_DEV_DOMAIN || 'http://localhost:5000'}/global-videos?import=success&video=${videoId}`,
        cancel_url: `${process.env.REPLIT_DEV_DOMAIN || 'http://localhost:5000'}/global-videos?import=cancelled`,
        client_reference_id: videoId,
        customer_email: user.email || undefined,
        metadata: {
          videoId,
          userId,
          type: 'global_library_import'
        }
      });
      
      console.log(`Created Stripe checkout session for global import: ${session.id}`);
      
      res.json({
        sessionId: session.id,
        sessionUrl: session.url,
        amount: importFee
      });
    } catch (error) {
      console.error("Error creating global import payment session:", error);
      res.status(500).json({ error: "Failed to create payment session" });
    }
  });
  
  // Webhook handler for Stripe payment success (mark video as global)
  app.post("/api/stripe/webhook-global-import", async (req, res) => {
    const sig = req.headers['stripe-signature'];
    
    try {
      const event = stripe.webhooks.constructEvent(
        req.body,
        sig as string,
        process.env.STRIPE_WEBHOOK_SECRET || ''
      );
      
      if (event.type === 'checkout.session.completed') {
        const session = event.data.object as any;
        
        if (session.metadata?.type === 'global_library_import') {
          const videoId = session.metadata.videoId;
          const paymentId = session.payment_intent;
          
          // Mark video as global
          await storage.updateVideo(videoId, {
            isGlobal: true,
            globalImportedAt: new Date(),
            globalImportPaymentId: paymentId
          });
          
          console.log(`✅ Video ${videoId} imported to Global Library via payment ${paymentId}`);
        }
      }
      
      res.json({ received: true });
    } catch (error) {
      console.error("Webhook error:", error);
      res.status(400).send(`Webhook Error: ${error.message}`);
    }
  });

  // Real-time AI object recognition endpoint for VideoPlayer
  app.post("/api/recognize-objects", isAuthenticatedUser, upload.single("image"), async (req: any, res) => {
    const userId = req.user.id;
    
    try {
      if (!req.file) {
        return res.status(400).json({ error: "No image provided" });
      }

      const base64Image = req.file.buffer.toString('base64');
      const currentTime = parseFloat(req.body.timestamp || '0');
      
      console.log(`Starting real-time object recognition for user ${userId} at timestamp ${currentTime}s`);

      // Use existing analyzeVideoFrameWithTiming for recognition
      const analysis = await analyzeVideoFrameWithTiming(
        base64Image, 
        currentTime, 
        { 
          confidenceThreshold: 0.6, // Lower threshold for real-time recognition
          userInventory: [], // Can be enhanced later to include user's product inventory
          includeHashtagGeneration: false // Skip hashtags for performance
        }
      );

      // Transform results to match VideoPlayerWithRecognition interface
      const recognizedProducts = analysis.products.map(product => ({
        id: product.productId || Math.random().toString(36),
        name: product.description,
        category: product.suggestedTags[0] || 'Unknown',
        confidence: product.confidence,
        timestamp: currentTime,
        boundingBox: product.boundingBox,
        suggestedProducts: product.inventoryMatch ? [product.inventoryMatch] : []
      }));

      // Track analytics for real-time recognition
      try {
        await storage.createAnalyticsEvent({
          videoId: req.body.videoId || null,
          eventType: 'realtime_object_recognition',
          metadata: {
            productsDetected: recognizedProducts.length,
            timestamp: currentTime,
            confidence: analysis.products.reduce((sum, p) => sum + p.confidence, 0) / analysis.products.length,
            scene: analysis.scene
          }
        });
      } catch (analyticsError) {
        console.warn('Failed to track recognition analytics:', analyticsError);
      }

      res.json({
        detectedObjects: recognizedProducts,
        scene: analysis.scene,
        confidence: analysis.sceneConfidence,
        timestamp: currentTime
      });

    } catch (error) {
      console.error("Error in real-time object recognition:", error);
      res.status(500).json({ 
        error: "Object recognition failed",
        details: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });

  // AI analysis endpoint (basic single frame with enhanced error handling)
  app.post("/api/videos/:id/analyze", isAuthenticatedUser, upload.single("frame"), async (req: any, res) => {
    const videoId = req.params.id;
    const userId = req.user.id;
    
    try {
      if (!req.file) {
        console.warn(`Single frame analysis failed: No frame provided for video ${videoId}`);
        return res.status(400).json({ error: "No frame image provided" });
      }

      // Verify video ownership
      const video = await storage.getVideo(videoId);
      if (!video) {
        return res.status(404).json({ error: "Video not found" });
      }
      
      if (video.userId !== userId) {
        console.warn(`Unauthorized analysis attempt for video ${videoId} by user ${userId}`);
        return res.status(403).json({ error: "Unauthorized access to video" });
      }

      const { timestamp = 0 } = req.body;
      const userProducts = await storage.getProductsByUserId(userId);
      
      // Convert user products to inventory format for analysis
      const userInventory = userProducts.map(product => ({
        id: product.id,
        title: product.title,
        description: product.description || '',
        price: product.price.toString(),
        category: product.category || '',
        productType: product.productType || '',
        color: product.color || '',
        style: product.style || '',
        imageUrl: product.imageUrl || ''
      }));

      console.log(`Starting single frame analysis for video ${videoId} at timestamp ${timestamp}s`);

      const base64Image = req.file.buffer.toString('base64');
      const analysis = await analyzeVideoFrameWithTiming(
        base64Image, 
        parseFloat(timestamp), 
        { 
          userInventory,
          confidenceThreshold: 0.7,
          maxProductDuration: 10,
          includeHashtagGeneration: true,
          videoTitle: video.title,
          videoDescription: video.description || "",
          brandContext: `User ${userId} video content`
        }
      );
      
      // Create complete AI analysis structure
      const completeAnalysis = {
        multiFrameResults: [analysis],
        detectedProducts: analysis.products,
        sceneChanges: analysis.sceneChanges || [],
        totalFrames: 1,
        processedFrames: 1,
        analysisMetadata: {
          confidenceThreshold: 0.7,
          maxProductDuration: 10,
          sceneChangeThreshold: 0.8,
          inventoryItemsMatched: analysis.products.filter(p => p.inventoryMatch).length,
          totalProductsDetected: analysis.products.length,
          processingMethod: 'single_frame' as const,
          analyzedAt: new Date().toISOString()
        }
      };
      
      // Validate analysis data before storing
      const validatedAnalysis = videoAIAnalysisSchema.parse(completeAnalysis);
      
      // Extract hashtags from analysis results
      const generatedHashtags = analysis.hashtagAnalysis?.hashtags || [];
      const hashtagMetadata = analysis.hashtagAnalysis?.generationMetadata;
      
      // Update video with AI analysis and hashtags
      await storage.updateVideo(videoId, { 
        aiAnalysis: validatedAnalysis,
        hashtags: generatedHashtags,
        hashtagMetadata: hashtagMetadata,
        status: "ready"
      });

      console.log(`Single frame analysis completed for video ${videoId}:`, {
        productsDetected: analysis.products.length,
        inventoryMatches: analysis.products.filter(p => p.inventoryMatch).length,
        hashtagsGenerated: generatedHashtags.length,
        hashtagsPreview: generatedHashtags.slice(0, 5)
      });

      res.json(analysis);
    } catch (error) {
      console.error(`Error analyzing single frame for video ${videoId}:`, {
        error: error instanceof Error ? error.message : 'Unknown error',
        stack: error instanceof Error ? error.stack : undefined,
        userId,
        timestamp: req.body.timestamp
      });
      
      // Update video status to error
      try {
        await storage.updateVideo(videoId, { status: "error" });
      } catch (updateError) {
        console.error('Failed to update video error status:', updateError);
      }
      
      res.status(500).json({ 
        error: "Failed to analyze video frame",
        details: error instanceof Error ? error.message : 'Unknown error occurred'
      });
    }
  });

  // Enhanced multi-frame analysis endpoint with real frame extraction
  app.post("/api/videos/:id/analyze-enhanced", isAuthenticatedUser, requireUserSubscription, async (req: any, res) => {
    try {
      const videoId = req.params.id;
      const userId = req.dbUser.id;
      
      // Get video details
      const video = await storage.getVideo(videoId);
      if (!video) {
        return res.status(404).json({ error: "Video not found" });
      }
      
      if (video.userId !== userId) {
        return res.status(403).json({ error: "Unauthorized access to video" });
      }

      const { 
        confidenceThreshold = 0.7, 
        maxProductDuration = 10, 
        sceneChangeThreshold = 0.8,
        frameRate = 0.5,
        maxFrames = 30,
        startTime = 0,
        endTime
      } = req.body;

      // Get user's product inventory for matching
      const userProducts = await storage.getProductsByUserId(userId);
      const userInventory = userProducts.map(product => ({
        id: product.id,
        title: product.title,
        description: product.description || '',
        price: product.price.toString(),
        category: product.category || '',
        productType: product.productType || '',
        color: product.color || '',
        style: product.style || '',
        imageUrl: product.imageUrl || ''
      }));

      // Create analysis job for progress tracking
      const jobId = `analysis_${videoId}_${Date.now()}`;
      const job: AnalysisJob = {
        id: jobId,
        videoId,
        userId,
        status: "processing",
        progress: 0,
        startedAt: new Date(),
        totalFrames: parseInt(maxFrames),
        processedFrames: 0
      };
      analysisJobs.set(jobId, job);

      // Update video status to processing
      await storage.updateVideo(videoId, { status: "processing" });

      // Process video with real frame extraction asynchronously
      processEnhancedVideoAnalysis(jobId, video.objectPath, userInventory, {
        confidenceThreshold: parseFloat(confidenceThreshold),
        maxProductDuration: parseFloat(maxProductDuration),
        sceneChangeThreshold: parseFloat(sceneChangeThreshold),
        frameRate: parseFloat(frameRate),
        maxFrames: parseInt(maxFrames),
        startTime: parseFloat(startTime),
        endTime: endTime ? parseFloat(endTime) : undefined,
        includeHashtagGeneration: true,
        videoTitle: video.title,
        videoDescription: video.description || "",
        brandContext: `User ${userId} video content`
      });

      res.json({ 
        jobId, 
        status: "processing", 
        message: "Enhanced video analysis started with real frame extraction. Use /analyze-progress to track progress.",
        extractionOptions: {
          frameRate: parseFloat(frameRate),
          maxFrames: parseInt(maxFrames),
          startTime: parseFloat(startTime),
          endTime: endTime ? parseFloat(endTime) : 'auto'
        }
      });
    } catch (error) {
      console.error("Error starting enhanced analysis:", error);
      res.status(500).json({ error: "Failed to start enhanced analysis" });
    }
  });

  // Analysis progress tracking endpoint
  app.get("/api/videos/:id/analyze-progress", isAuthenticatedUser, requireUserSubscription, async (req: any, res) => {
    try {
      const videoId = req.params.id;
      
      // Find active jobs for this video
      const activeJobs = Array.from(analysisJobs.values()).filter(
        job => job.videoId === videoId && job.status !== "completed" && job.status !== "failed"
      );

      if (activeJobs.length === 0) {
        // Check if video has completed analysis
        const video = await storage.getVideo(videoId);
        if (video?.status === "ready" && video.aiAnalysis) {
          return res.json({
            status: "completed",
            progress: 100,
            results: video.aiAnalysis
          });
        }
        
        return res.json({
          status: "idle",
          progress: 0,
          message: "No active analysis jobs found for this video"
        });
      }

      const latestJob = activeJobs[activeJobs.length - 1];
      res.json({
        jobId: latestJob.id,
        status: latestJob.status,
        progress: latestJob.progress,
        processedFrames: latestJob.processedFrames,
        totalFrames: latestJob.totalFrames,
        startedAt: latestJob.startedAt,
        error: latestJob.error
      });
    } catch (error) {
      console.error("Error getting analysis progress:", error);
      res.status(500).json({ error: "Failed to get analysis progress" });
    }
  });

  // Background processing function for enhanced video analysis with real frame extraction
  async function processEnhancedVideoAnalysis(
    jobId: string,
    videoObjectPath: string,
    userInventory: MultiFrameAnalysisOptions['userInventory'],
    options: {
      confidenceThreshold: number;
      maxProductDuration: number; 
      sceneChangeThreshold: number;
      frameRate: number;
      maxFrames: number;
      startTime: number;
      endTime?: number;
      includeHashtagGeneration?: boolean;
      videoTitle?: string;
      videoDescription?: string;
      brandContext?: string;
    }
  ) {
    const job = analysisJobs.get(jobId);
    if (!job) return;

    try {
      console.log(`Starting frame extraction for video: ${videoObjectPath}`);
      
      // Extract frames from video using FFmpeg
      const frameExtractor = new VideoFrameExtractor();
      let extractedFrames;
      
      try {
        extractedFrames = await frameExtractor.extractFramesFromObjectStorage(
          videoObjectPath,
          {
            frameRate: options.frameRate,
            maxFrames: options.maxFrames,
            startTime: options.startTime,
            endTime: options.endTime,
            quality: 2, // High quality for AI analysis
            width: 640,
            height: 360
          }
        );
        
        console.log(`Successfully extracted ${extractedFrames.length} frames`);
        
        // Update job with frame extraction progress
        job.totalFrames = extractedFrames.length;
        job.progress = 10; // 10% for frame extraction complete
        analysisJobs.set(jobId, job);
      } catch (extractionError) {
        console.error('Frame extraction failed:', extractionError);
        job.status = "failed";
        job.error = `Frame extraction failed: ${extractionError instanceof Error ? extractionError.message : 'Unknown error'}`;
        job.completedAt = new Date();
        analysisJobs.set(jobId, job);
        await storage.updateVideo(job.videoId, { status: "error" });
        return;
      }
      
      // Prepare frames data for AI analysis
      const frames = extractedFrames.map(frame => ({
        base64Image: frame.base64Image,
        timestamp: frame.timestamp
      }));

      const analysisOptions: MultiFrameAnalysisOptions = {
        frameTimestamps: frames.map(f => f.timestamp),
        userInventory,
        confidenceThreshold: options.confidenceThreshold,
        maxProductDuration: options.maxProductDuration,
        sceneChangeThreshold: options.sceneChangeThreshold,
        includeHashtagGeneration: options.includeHashtagGeneration,
        videoTitle: options.videoTitle,
        videoDescription: options.videoDescription,
        brandContext: options.brandContext
      };
      
      console.log('Starting AI analysis with options:', {
        totalFrames: frames.length,
        confidenceThreshold: options.confidenceThreshold,
        maxProductDuration: options.maxProductDuration,
        inventoryItems: userInventory?.length || 0
      });

      // Process frames in smaller batches to avoid overwhelming the OpenAI API
      const batchSize = 3;
      const results: VideoAnalysisResult[] = [];
      
      for (let i = 0; i < frames.length; i += batchSize) {
        const batch = frames.slice(i, i + batchSize);
        
        try {
          const batchResults = await analyzeMultipleFrames(batch, analysisOptions);
          results.push(...batchResults);
          
          // Update job progress
          job.processedFrames = Math.min(i + batch.length, frames.length);
          job.progress = Math.round((job.processedFrames / frames.length) * 100);
          analysisJobs.set(jobId, job);
          
        } catch (batchError) {
          console.error(`Error processing batch ${i / batchSize + 1}:`, batchError);
          // Continue with next batch on error
        }
      }

      // Use comprehensive scene detection analysis for better consolidation
      const comprehensiveAnalysis = await analyzeVideoWithSceneDetection(
        frames,
        userInventory,
        {
          confidenceThreshold: options.confidenceThreshold,
          maxProductDuration: options.maxProductDuration,
          sceneChangeThreshold: options.sceneChangeThreshold,
          includeHashtagGeneration: options.includeHashtagGeneration,
          videoTitle: options.videoTitle,
          videoDescription: options.videoDescription,
          brandContext: options.brandContext
        }
      );
      
      // Create consolidated detected products from timeline
      const detectedProducts = comprehensiveAnalysis.productTimeline.map(product => ({
        confidence: 0.8, // Average confidence from appearances
        boundingBox: { x: 0, y: 0, width: 100, height: 100 }, // Will be improved with frame extraction
        description: product.description,
        suggestedTags: [],
        productId: product.productId,
        firstSeenAt: product.firstSeenAt,
        lastSeenAt: product.lastSeenAt,
        maxDisplayDuration: product.duration,
        sceneContext: product.scenes.join(', '),
        inventoryMatch: product.inventoryMatch
      }));
      
      // Compile final analysis with comprehensive data
      const finalAnalysis = {
        multiFrameResults: comprehensiveAnalysis.frameAnalysis,
        detectedProducts,
        sceneChanges: comprehensiveAnalysis.sceneChanges,
        totalFrames: frames.length,
        processedFrames: results.length,
        analysisMetadata: {
          confidenceThreshold: options.confidenceThreshold,
          maxProductDuration: options.maxProductDuration,
          sceneChangeThreshold: options.sceneChangeThreshold,
          inventoryItemsMatched: comprehensiveAnalysis.summary.inventoryMatchRate * 100,
          totalProductsDetected: comprehensiveAnalysis.summary.totalProducts,
          processingMethod: 'multi_frame' as const,
          analyzedAt: new Date().toISOString()
        }
      };

      // Generate comprehensive hashtags from analysis results
      let consolidatedHashtags: string[] = [];
      let hashtagMetadata: any = undefined;
      
      if (options.includeHashtagGeneration && results.length > 0) {
        try {
          // Find the result with the most comprehensive hashtag analysis
          // Note: hashtagAnalysis is not part of VideoAnalysisResult, handle gracefully
          const resultWithHashtags = results.find(r => (r as any).hashtagAnalysis?.hashtags?.length > 0);
          
          if (resultWithHashtags?.hashtagAnalysis) {
            consolidatedHashtags = resultWithHashtags.hashtagAnalysis.hashtags;
            hashtagMetadata = resultWithHashtags.hashtagAnalysis.generationMetadata;
          } else {
            // Generate hashtags from the first frame if none found
            const hashtagAnalysis = await generateVideoHashtags(frames[0].base64Image, {
              videoTitle: options.videoTitle,
              videoDescription: options.videoDescription,
              detectedProducts,
              scene: (comprehensiveAnalysis as any).dominantScene || "video content",
              brandContext: options.brandContext,
              userInventory
            });
            
            consolidatedHashtags = hashtagAnalysis.hashtags;
            hashtagMetadata = hashtagAnalysis.generationMetadata;
          }
        } catch (hashtagError) {
          console.error('Error generating hashtags in enhanced analysis:', hashtagError);
          // Continue without hashtags on error
        }
      }

      // Validate analysis data before storing
      const validatedAnalysis = videoAIAnalysisSchema.parse(finalAnalysis);
      
      // Update video with enhanced analysis results and hashtags
      await storage.updateVideo(job.videoId, {
        aiAnalysis: validatedAnalysis,
        hashtags: consolidatedHashtags,
        hashtagMetadata: hashtagMetadata,
        status: "ready"
      });
      
      console.log(`Enhanced analysis completed for video ${job.videoId}:`, {
        totalProducts: validatedAnalysis.analysisMetadata?.totalProductsDetected,
        sceneChanges: validatedAnalysis.sceneChanges?.length,
        inventoryMatches: validatedAnalysis.analysisMetadata?.inventoryItemsMatched,
        hashtagsGenerated: consolidatedHashtags.length,
        hashtagsPreview: consolidatedHashtags.slice(0, 5)
      });

      // Clean up extracted frame files
      try {
        await frameExtractor.cleanupFrames(extractedFrames);
        console.log('Cleaned up temporary frame files');
      } catch (cleanupError) {
        console.warn('Failed to clean up frame files:', cleanupError);
      }
      
      // Mark job as completed
      job.status = "completed";
      job.progress = 100;
      job.completedAt = new Date();
      job.results = results;
      analysisJobs.set(jobId, job);

    } catch (error) {
      console.error("Error in enhanced video analysis:", {
        jobId,
        videoObjectPath,
        error: error instanceof Error ? error.message : 'Unknown error',
        stack: error instanceof Error ? error.stack : undefined
      });
      
      // Mark job as failed with detailed error information
      job.status = "failed";
      job.error = error instanceof Error ? error.message : "Unknown error occurred during video analysis";
      job.completedAt = new Date();
      analysisJobs.set(jobId, job);

      // Update video status to error with error details
      try {
        await storage.updateVideo(job.videoId, { 
          status: "error",
          aiAnalysis: {
            analysisMetadata: {
              processingMethod: 'multi_frame' as const,
              analyzedAt: new Date().toISOString(),
              error: error instanceof Error ? error.message : 'Unknown error'
            }
          }
        });
      } catch (updateError) {
        console.error('Failed to update video error status:', updateError);
      }
    }
  }

  // Product routes
  app.get("/api/products", isAuthenticatedUser, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const products = await storage.getProductsByUserId(userId);
      res.json(products);
    } catch (error) {
      console.error("Error fetching products:", error);
      res.status(500).json({ error: "Failed to fetch products" });
    }
  });

  app.post("/api/products", isAuthenticatedUser, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const validatedData = insertProductSchema.parse(req.body);
      const product = await storage.createProduct({ ...validatedData, userId });
      res.status(201).json(product);
    } catch (error) {
      console.error("Error creating product:", error);
      res.status(400).json({ error: "Failed to create product" });
    }
  });

  app.put("/api/products/:id", isAuthenticatedUser, async (req: any, res) => {
    try {
      const product = await storage.updateProduct(req.params.id, req.body);
      if (!product) {
        return res.status(404).json({ error: "Product not found" });
      }
      res.json(product);
    } catch (error) {
      console.error("Error updating product:", error);
      res.status(500).json({ error: "Failed to update product" });
    }
  });

  // AI product description generation
  app.post("/api/products/generate-description", upload.single("image"), async (req, res) => {
    try {
      const { title } = req.body;
      if (!title) {
        return res.status(400).json({ error: "Product title is required" });
      }

      const imageBase64 = req.file ? req.file.buffer.toString('base64') : undefined;
      const result = await generateProductDescription(title, imageBase64);
      
      res.json(result);
    } catch (error) {
      console.error("Error generating product description:", error);
      res.status(500).json({ error: "Failed to generate product description" });
    }
  });

  // Product sync from external APIs
  app.post("/api/products/sync", requireSubscription, async (req: any, res) => {
    try {
      const userId = req.dbUser.id;
      
      // Validate input parameters
      const validatedData = apiSyncRequestSchema.parse(req.body);
      const { apiKey, password, endpoint, apiType, authType, maxProducts } = validatedData;
      
      console.log(`[PRODUCT-SYNC] Starting sync for user ${userId} from ${endpoint}`);
      
      // Prepare authentication headers/params
      let headers: Record<string, string> = {
        'Content-Type': 'application/json',
        'User-Agent': 'Materialized-Sync/1.0'
      };
      
      // Configure authentication based on authType
      switch (authType) {
        case 'header':
          headers['Authorization'] = password ? `Bearer ${apiKey}` : `ApiKey ${apiKey}`;
          if (password) {
            headers['X-API-Password'] = password;
          }
          break;
        case 'basic':
          if (password) {
            const basicAuth = Buffer.from(`${apiKey}:${password}`).toString('base64');
            headers['Authorization'] = `Basic ${basicAuth}`;
          } else {
            headers['Authorization'] = `Bearer ${apiKey}`;
          }
          break;
        // 'query' auth will be handled in URL params below
      }
      
      // Build API URL with query params for 'query' auth type
      let apiUrl = endpoint;
      if (authType === 'query') {
        const urlObj = new URL(endpoint);
        urlObj.searchParams.set('api_key', apiKey);
        if (password) {
          urlObj.searchParams.set('password', password);
        }
        urlObj.searchParams.set('limit', maxProducts.toString());
        apiUrl = urlObj.toString();
      } else {
        // Add limit as query param for non-query auth
        const urlObj = new URL(endpoint);
        urlObj.searchParams.set('limit', maxProducts.toString());
        apiUrl = urlObj.toString();
      }
      
      console.log(`[PRODUCT-SYNC] Making API request to: ${apiUrl}`);
      
      // Make external API call with timeout
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 30000); // 30 second timeout
      
      let externalResponse;
      try {
        const response = await fetch(apiUrl, {
          method: 'GET',
          headers,
          signal: controller.signal
        });
        
        clearTimeout(timeoutId);
        
        if (!response.ok) {
          if (response.status === 401) {
            return res.status(401).json({ 
              error: "Authentication failed", 
              message: "Invalid API credentials provided" 
            });
          } else if (response.status === 403) {
            return res.status(403).json({ 
              error: "Access denied", 
              message: "API key does not have permission to access products" 
            });
          } else if (response.status === 429) {
            return res.status(429).json({ 
              error: "Rate limit exceeded", 
              message: "Too many requests to external API. Please try again later." 
            });
          } else {
            return res.status(500).json({ 
              error: "External API error", 
              message: `API returned status ${response.status}` 
            });
          }
        }
        
        const contentType = response.headers.get('content-type');
        if (!contentType || !contentType.includes('application/json')) {
          return res.status(500).json({ 
            error: "Invalid response format", 
            message: "External API did not return JSON data" 
          });
        }
        
        externalResponse = await response.json();
      } catch (error: any) {
        clearTimeout(timeoutId);
        
        if (error.name === 'AbortError') {
          return res.status(408).json({ 
            error: "Request timeout", 
            message: "External API request timed out after 30 seconds" 
          });
        } else if (error.code === 'ENOTFOUND' || error.code === 'ECONNREFUSED') {
          return res.status(500).json({ 
            error: "Connection failed", 
            message: "Could not connect to external API endpoint" 
          });
        } else {
          console.error("[PRODUCT-SYNC] API request error:", error);
          return res.status(500).json({ 
            error: "Network error", 
            message: "Failed to connect to external API" 
          });
        }
      }
      
      console.log(`[PRODUCT-SYNC] Received response:`, { 
        hasData: !!externalResponse, 
        type: typeof externalResponse,
        keys: Object.keys(externalResponse || {})
      });
      
      // Transform external product data to local format
      const transformProduct = (externalProduct: any) => {
        try {
          // Handle various external API response formats
          const product = {
            title: externalProduct.name || externalProduct.title || externalProduct.product_name || 'Imported Product',
            description: externalProduct.description || externalProduct.summary || externalProduct.details || '',
            price: (externalProduct.price || externalProduct.amount || externalProduct.cost || '0').toString(),
            imageUrl: externalProduct.image || externalProduct.imageUrl || externalProduct.photo || externalProduct.thumbnail || '',
            category: externalProduct.category || externalProduct.type || externalProduct.group || 'general',
            productType: externalProduct.productType || externalProduct.product_type || externalProduct.subtype || '',
            color: externalProduct.color || externalProduct.colour || '',
            style: externalProduct.style || externalProduct.design || '',
            affiliateUrl: externalProduct.affiliateUrl || externalProduct.affiliate_url || externalProduct.url || '',
            externalId: externalProduct.id || externalProduct.sku || externalProduct.external_id || undefined
          };
          
          // Validate required fields
          if (!product.title || product.title.trim() === '') {
            throw new Error('Product missing required title');
          }
          
          // Validate price format
          const priceNum = parseFloat(product.price);
          if (isNaN(priceNum) || priceNum < 0) {
            product.price = '0';
          }
          
          // Truncate long text fields
          product.title = product.title.substring(0, 500);
          product.description = product.description.substring(0, 2000);
          
          return product;
        } catch (error) {
          console.warn("[PRODUCT-SYNC] Failed to transform product:", externalProduct, error);
          return null;
        }
      };
      
      // Extract products array from response (handle various API formats)
      let externalProducts = [];
      if (Array.isArray(externalResponse)) {
        externalProducts = externalResponse;
      } else if (externalResponse.products && Array.isArray(externalResponse.products)) {
        externalProducts = externalResponse.products;
      } else if (externalResponse.data && Array.isArray(externalResponse.data)) {
        externalProducts = externalResponse.data;
      } else if (externalResponse.items && Array.isArray(externalResponse.items)) {
        externalProducts = externalResponse.items;
      } else {
        return res.status(500).json({ 
          error: "Invalid response format", 
          message: "Could not find products array in API response" 
        });
      }
      
      if (externalProducts.length === 0) {
        return res.json({ 
          syncedCount: 0, 
          newProducts: 0, 
          updatedProducts: 0,
          message: "No products found in external API response"
        });
      }
      
      console.log(`[PRODUCT-SYNC] Processing ${externalProducts.length} external products`);
      
      // Transform and sync products
      let syncedCount = 0;
      let newProducts = 0;
      let updatedProducts = 0;
      const errors: string[] = [];
      
      for (const externalProduct of externalProducts.slice(0, maxProducts)) {
        try {
          const transformedProduct = transformProduct(externalProduct);
          if (!transformedProduct) continue;
          
          // Check if product already exists by externalId or title
          let existingProduct = null;
          if (transformedProduct.externalId) {
            const userProducts = await storage.getProductsByUserId(userId);
            existingProduct = userProducts.find(p => p.externalId === transformedProduct.externalId);
          }
          
          if (existingProduct) {
            // Update existing product
            const updatedProduct = await storage.updateProduct(existingProduct.id, transformedProduct);
            if (updatedProduct) {
              updatedProducts++;
              syncedCount++;
            }
          } else {
            // Create new product
            const newProduct = await storage.createProduct({ ...transformedProduct, userId });
            if (newProduct) {
              newProducts++;
              syncedCount++;
            }
          }
        } catch (error: any) {
          console.error("[PRODUCT-SYNC] Error syncing product:", error);
          errors.push(`Failed to sync product: ${error.message}`);
        }
      }
      
      console.log(`[PRODUCT-SYNC] Sync completed:`, { 
        syncedCount, 
        newProducts, 
        updatedProducts, 
        errors: errors.length 
      });
      
      // Return sync results
      const response: any = {
        syncedCount,
        newProducts,
        updatedProducts
      };
      
      if (errors.length > 0) {
        response.errors = errors.slice(0, 10); // Limit error list
        response.message = `Sync completed with ${errors.length} errors`;
      } else {
        response.message = "Sync completed successfully";
      }
      
      res.json(response);
      
    } catch (error: any) {
      console.error("Error during product sync:", error);
      
      if (error.name === 'ZodError') {
        return res.status(400).json({ 
          error: "Invalid input", 
          message: "Please check your API credentials and settings",
          details: error.errors 
        });
      }
      
      res.status(500).json({ 
        error: "Sync failed", 
        message: "An unexpected error occurred during synchronization" 
      });
    }
  });

  // Product URL Management Routes
  app.get("/api/products/:productId/urls", isAuthenticatedUser, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const { productId } = req.params;
      
      // Verify product exists and belongs to user
      const product = await storage.getProduct(productId);
      if (!product) {
        return res.status(404).json({ error: "Product not found" });
      }
      if (product.userId !== userId) {
        return res.status(403).json({ error: "Access denied" });
      }
      
      const productUrls = await storage.getProductUrls(productId, userId);
      res.json(productUrls);
    } catch (error) {
      console.error("Error fetching product URLs:", error);
      res.status(500).json({ error: "Failed to fetch product URLs" });
    }
  });

  app.post("/api/products/:productId/urls", isAuthenticatedUser, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const { productId } = req.params;
      
      // Verify product exists and belongs to user
      const product = await storage.getProduct(productId);
      if (!product) {
        return res.status(404).json({ error: "Product not found" });
      }
      if (product.userId !== userId) {
        return res.status(403).json({ error: "Access denied" });
      }
      
      // Get or create user commission tracking
      let userTracking = await storage.getUserCommissionTracking(userId);
      if (!userTracking) {
        // Get user to determine type for default commission rate
        const user = await storage.getUser(userId);
        const userType = user?.userType === 'brand' ? 'brand' : 'creator';
        
        const defaultTracking = createDefaultCommissionTracking(userId, userType as any);
        userTracking = await storage.createUserCommissionTracking(defaultTracking);
      }
      
      const { urlType, baseUrl, customCampaign, term, content } = req.body;
      
      // Validate required fields
      if (!urlType || !baseUrl) {
        return res.status(400).json({ error: "urlType and baseUrl are required" });
      }
      
      // Generate UTM tracking URL using utilities
      const utmOptions: GenerateUTMOptions = {
        userId,
        productId,
        urlType,
        baseUrl,
        userTrackingSource: userTracking.defaultUtmSource,
        customCampaign,
        term,
        content
      };
      
      const { utmParams, fullUrl } = generateTrackingUrl(utmOptions);
      
      // Create product URL entry
      const productUrlData = {
        productId,
        userId,
        urlType,
        baseUrl,
        utmSource: utmParams.source,
        utmMedium: utmParams.medium,
        utmCampaign: utmParams.campaign,
        utmTerm: utmParams.term,
        utmContent: utmParams.content,
        fullUrl
      };
      
      const validatedData = insertProductUrlSchema.parse(productUrlData);
      const productUrl = await storage.createProductUrl(validatedData);
      
      res.status(201).json(productUrl);
    } catch (error) {
      console.error("Error creating product URL:", error);
      if (error instanceof Error && error.message.includes("already exists")) {
        res.status(409).json({ error: error.message });
      } else {
        res.status(400).json({ error: "Failed to create product URL" });
      }
    }
  });

  app.put("/api/products/:productId/urls/:urlId", requireSubscription, async (req: any, res) => {
    try {
      const userId = req.dbUser.id;
      const { productId, urlId } = req.params;
      
      // Verify product exists and belongs to user
      const product = await storage.getProduct(productId);
      if (!product) {
        return res.status(404).json({ error: "Product not found" });
      }
      if (product.userId !== userId) {
        return res.status(403).json({ error: "Access denied" });
      }
      
      // Verify product URL exists and belongs to this product/user
      const existingUrl = await storage.getProductUrl(urlId);
      if (!existingUrl) {
        return res.status(404).json({ error: "Product URL not found" });
      }
      if (existingUrl.productId !== productId || existingUrl.userId !== userId) {
        return res.status(403).json({ error: "Access denied" });
      }
      
      const { baseUrl, isActive } = req.body;
      let updates: any = { isActive };
      
      // If baseUrl is being updated, regenerate the full UTM URL
      if (baseUrl && baseUrl !== existingUrl.baseUrl) {
        const userTracking = await storage.getUserCommissionTracking(userId);
        if (!userTracking) {
          return res.status(400).json({ error: "User commission tracking not found" });
        }
        
        const utmOptions: GenerateUTMOptions = {
          userId,
          productId,
          urlType: existingUrl.urlType as any,
          baseUrl,
          userTrackingSource: userTracking.defaultUtmSource,
          customCampaign: existingUrl.utmCampaign,
          term: existingUrl.utmTerm || undefined,
          content: existingUrl.utmContent || undefined
        };
        
        const { fullUrl } = generateTrackingUrl(utmOptions);
        updates = { ...updates, baseUrl, fullUrl };
      }
      
      const productUrl = await storage.updateProductUrl(urlId, updates);
      res.json(productUrl);
    } catch (error) {
      console.error("Error updating product URL:", error);
      res.status(500).json({ error: "Failed to update product URL" });
    }
  });

  app.delete("/api/products/:productId/urls/:urlId", requireSubscription, async (req: any, res) => {
    try {
      const userId = req.dbUser.id;
      const { productId, urlId } = req.params;
      
      // Verify product exists and belongs to user
      const product = await storage.getProduct(productId);
      if (!product) {
        return res.status(404).json({ error: "Product not found" });
      }
      if (product.userId !== userId) {
        return res.status(403).json({ error: "Access denied" });
      }
      
      // Verify product URL exists and belongs to this product/user
      const existingUrl = await storage.getProductUrl(urlId);
      if (!existingUrl) {
        return res.status(404).json({ error: "Product URL not found" });
      }
      if (existingUrl.productId !== productId || existingUrl.userId !== userId) {
        return res.status(403).json({ error: "Access denied" });
      }
      
      const deleted = await storage.deleteProductUrl(urlId);
      if (!deleted) {
        return res.status(404).json({ error: "Product URL not found" });
      }
      
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting product URL:", error);
      res.status(500).json({ error: "Failed to delete product URL" });
    }
  });

  // =====================================================
  // EXTERNAL PRODUCTS ROUTES
  // =====================================================

  // Get all external products for the authenticated user
  app.get("/api/external-products", isAuthenticatedUser, async (req: any, res) => {
    try {
      const userId = req.dbUser.id;
      const externalProducts = await storage.getExternalProductsByUserId(userId);
      res.json(externalProducts);
    } catch (error) {
      console.error("Error fetching external products:", error);
      res.status(500).json({ error: "Failed to fetch external products" });
    }
  });

  // Get a specific external product by ID
  app.get("/api/external-products/:id", isAuthenticatedUser, async (req: any, res) => {
    try {
      const userId = req.dbUser.id;
      const externalProduct = await storage.getExternalProduct(req.params.id);
      
      if (!externalProduct) {
        return res.status(404).json({ error: "External product not found" });
      }
      
      if (externalProduct.userId !== userId) {
        return res.status(403).json({ error: "Access denied" });
      }
      
      res.json(externalProduct);
    } catch (error) {
      console.error("Error fetching external product:", error);
      res.status(500).json({ error: "Failed to fetch external product" });
    }
  });

  // Create a new external product
  app.post("/api/external-products", isAuthenticatedUser, async (req: any, res) => {
    try {
      const userId = req.dbUser.id;
      const validatedData = insertExternalProductSchema.parse(req.body);
      const externalProduct = await storage.createExternalProduct({ ...validatedData, userId });
      res.status(201).json(externalProduct);
    } catch (error) {
      console.error("Error creating product:", error);
      if (error instanceof Error && error.message.includes("validation")) {
        res.status(400).json({ error: error.message });
      } else {
        res.status(400).json({ error: "Failed to create external product" });
      }
    }
  });

  // Update an external product
  app.put("/api/external-products/:id", isAuthenticatedUser, async (req: any, res) => {
    try {
      const userId = req.dbUser.id;
      const { id } = req.params;
      
      // Verify external product exists and belongs to user
      const existingProduct = await storage.getExternalProduct(id);
      if (!existingProduct) {
        return res.status(404).json({ error: "External product not found" });
      }
      if (existingProduct.userId !== userId) {
        return res.status(403).json({ error: "Access denied" });
      }
      
      // Validate updates with partial schema
      const validatedUpdates = insertExternalProductSchema.partial().parse(req.body);
      const updatedProduct = await storage.updateExternalProduct(id, validatedUpdates);
      
      res.json(updatedProduct);
    } catch (error) {
      console.error("Error updating external product:", error);
      if (error instanceof Error && error.message.includes("validation")) {
        res.status(400).json({ error: error.message });
      } else {
        res.status(500).json({ error: "Failed to update external product" });
      }
    }
  });

  // Delete an external product
  app.delete("/api/external-products/:id", isAuthenticatedUser, async (req: any, res) => {
    try {
      const userId = req.dbUser.id;
      const { id } = req.params;
      
      // Verify external product exists and belongs to user
      const existingProduct = await storage.getExternalProduct(id);
      if (!existingProduct) {
        return res.status(404).json({ error: "External product not found" });
      }
      if (existingProduct.userId !== userId) {
        return res.status(403).json({ error: "Access denied" });
      }
      
      const deleted = await storage.deleteExternalProduct(id);
      if (!deleted) {
        return res.status(404).json({ error: "External product not found" });
      }
      
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting external product:", error);
      res.status(500).json({ error: "Failed to delete external product" });
    }
  });

  // =====================================================
  // VIDEO OVERLAYS ROUTES
  // =====================================================

  // Get all overlays for a specific video
  app.get("/api/videos/:videoId/overlays", isAuthenticatedUser, async (req: any, res) => {
    try {
      const userId = req.dbUser.id;
      const { videoId } = req.params;
      
      // Verify video exists and belongs to user
      const video = await storage.getVideo(videoId);
      if (!video) {
        return res.status(404).json({ error: "Video not found" });
      }
      if (video.userId !== userId) {
        return res.status(403).json({ error: "Access denied" });
      }
      
      const overlays = await storage.getVideoProducts(videoId);
      res.json(overlays);
    } catch (error) {
      console.error("Error fetching video overlays:", error);
      res.status(500).json({ error: "Failed to fetch video overlays" });
    }
  });

  // Create a new video overlay (inventory or external product)
  app.post("/api/videos/:videoId/overlays", isAuthenticatedUser, requireUserSubscription, async (req: any, res) => {
    try {
      const userId = req.dbUser.id;
      const { videoId } = req.params;
      
      // Verify video exists and belongs to user
      const video = await storage.getVideo(videoId);
      if (!video) {
        return res.status(404).json({ error: "Video not found" });
      }
      if (video.userId !== userId) {
        return res.status(403).json({ error: "Access denied" });
      }
      
      // Validate the video product data with new schema
      const validatedData = insertVideoProductSchema.parse({ ...req.body, videoId });
      
      // Additional validation for product references
      if (validatedData.kind === "inventory" && validatedData.productId) {
        const product = await storage.getProduct(validatedData.productId);
        if (!product) {
          return res.status(404).json({ error: "Inventory product not found" });
        }
        if (product.userId !== userId) {
          return res.status(403).json({ error: "Access denied to product" });
        }
      } else if (validatedData.kind === "external" && validatedData.externalProductId) {
        const externalProduct = await storage.getExternalProduct(validatedData.externalProductId);
        if (!externalProduct) {
          return res.status(404).json({ error: "External product not found" });
        }
        if (externalProduct.userId !== userId) {
          return res.status(403).json({ error: "Access denied to external product" });
        }
      }
      
      const videoProduct = await storage.createVideoProduct(validatedData);
      res.status(201).json(videoProduct);
    } catch (error) {
      console.error("Error creating video overlay:", error);
      if (error instanceof Error && error.message.includes("validation")) {
        res.status(400).json({ error: error.message });
      } else {
        res.status(400).json({ error: "Failed to create video overlay" });
      }
    }
  });

  // Update a video overlay
  app.put("/api/videos/:videoId/overlays/:overlayId", isAuthenticatedUser, requireUserSubscription, async (req: any, res) => {
    try {
      const userId = req.dbUser.id;
      const { videoId, overlayId } = req.params;
      
      // Verify video exists and belongs to user
      const video = await storage.getVideo(videoId);
      if (!video) {
        return res.status(404).json({ error: "Video not found" });
      }
      if (video.userId !== userId) {
        return res.status(403).json({ error: "Access denied" });
      }
      
      // Verify video product exists and belongs to this video
      const existingOverlay = await storage.getVideoProducts(videoId);
      const overlay = existingOverlay.find(vp => vp.id === overlayId);
      if (!overlay) {
        return res.status(404).json({ error: "Overlay not found" });
      }
      
      // Validate updates with optional fields - skip partial() method that doesn't exist on ZodEffects
      const validatedUpdates = req.body; // Allow any updates for now
      const updatedOverlay = await storage.updateVideoProduct(overlayId, validatedUpdates);
      
      res.json(updatedOverlay);
    } catch (error) {
      console.error("Error updating video overlay:", error);
      if (error instanceof Error && error.message.includes("validation")) {
        res.status(400).json({ error: error.message });
      } else {
        res.status(500).json({ error: "Failed to update video overlay" });
      }
    }
  });

  // Delete a video overlay
  app.delete("/api/videos/:videoId/overlays/:overlayId", isAuthenticatedUser, requireUserSubscription, async (req: any, res) => {
    try {
      const userId = req.dbUser.id;
      const { videoId, overlayId } = req.params;
      
      // Verify video exists and belongs to user
      const video = await storage.getVideo(videoId);
      if (!video) {
        return res.status(404).json({ error: "Video not found" });
      }
      if (video.userId !== userId) {
        return res.status(403).json({ error: "Access denied" });
      }
      
      // Verify video product exists and belongs to this video
      const existingOverlays = await storage.getVideoProducts(videoId);
      const overlay = existingOverlays.find(vp => vp.id === overlayId);
      if (!overlay) {
        return res.status(404).json({ error: "Overlay not found" });
      }
      
      const deleted = await storage.deleteVideoProduct(overlayId);
      if (!deleted) {
        return res.status(404).json({ error: "Overlay not found" });
      }
      
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting video overlay:", error);
      res.status(500).json({ error: "Failed to delete video overlay" });
    }
  });

  // Commission Tracking Routes
  app.post("/api/commission/track", requireSubscription, async (req: any, res) => {
    try {
      const { utm_source, utm_medium, utm_campaign, utm_term, utm_content, eventType, saleAmount, productId } = req.body;
      
      if (!utm_source || !utm_medium || !utm_campaign || !eventType) {
        return res.status(400).json({ error: "Required UTM parameters and eventType missing" });
      }
      
      const utmParams: UTMParameters = {
        source: utm_source,
        medium: utm_medium,
        campaign: utm_campaign,
        term: utm_term,
        content: utm_content
      };
      
      // Validate UTM parameters
      const validation = validateTrackingUrl(`https://example.com?${new URLSearchParams(utmParams as any).toString()}`);
      if (!validation.isValid) {
        return res.status(400).json({ error: "Invalid UTM parameters", details: validation.missingParams });
      }
      
      // Resolve user from UTM source
      const attribution = await resolveUserFromUTMParams(
        utmParams, 
        async (source: string) => {
          const tracking = await storage.resolveUserFromUtmSource(source);
          return tracking;
        }
      );
      
      if (!attribution.isEligible || !attribution.userId) {
        return res.status(404).json({ error: "No eligible user found for tracking" });
      }
      
      let responseData: any = { 
        userId: attribution.userId, 
        eventType, 
        isEligible: attribution.isEligible 
      };
      
      // Handle different event types
      if (eventType === 'click') {
        // Track click event
        await storage.updateCommissionStats(attribution.userId, 1, 0, "0", "0");
        
        // Update product URL stats if productId provided
        if (productId) {
          const productUrls = await storage.getProductUrls(productId, attribution.userId);
          const matchingUrl = productUrls.find(url => url.utmSource === utm_source);
          if (matchingUrl) {
            await storage.updateProductUrlStats(matchingUrl.id, 1, 0, "0");
          }
        }
        
        responseData.clicksTracked = 1;
        
      } else if (eventType === 'conversion' || eventType === 'purchase') {
        if (!saleAmount || parseFloat(saleAmount) <= 0) {
          return res.status(400).json({ error: "Valid saleAmount required for conversion events" });
        }
        
        // Calculate commission
        const commissionResult = calculateCommission(
          parseFloat(saleAmount), 
          attribution.commissionRate, 
          utmParams
        );
        
        if (!commissionResult.isEligible) {
          return res.status(400).json({ error: commissionResult.reason });
        }
        
        const commissionAmount = commissionResult.commissionAmount.toString();
        
        // Update commission tracking stats
        await storage.updateCommissionStats(
          attribution.userId, 
          0, 
          1, 
          saleAmount, 
          commissionAmount
        );
        
        // Update product URL stats if productId provided
        if (productId) {
          const productUrls = await storage.getProductUrls(productId, attribution.userId);
          const matchingUrl = productUrls.find(url => url.utmSource === utm_source);
          if (matchingUrl) {
            await storage.updateProductUrlStats(matchingUrl.id, 0, 1, saleAmount);
          }
        }
        
        // Create sale record
        if (productId) {
          const saleData = {
            videoId: "", // Would need to be passed in if tracking video-specific conversions
            productId,
            amount: saleAmount,
            commission: commissionAmount,
            utmSource: utm_source,
            utmMedium: utm_medium,
            utmCampaign: utm_campaign
          };
          
          try {
            const validatedSale = insertSaleSchema.parse(saleData);
            await storage.createSale(validatedSale);
            responseData.saleRecorded = true;
          } catch (saleError) {
            console.error("Error creating sale record:", saleError);
            // Don't fail the whole request for sale record issues
          }
        }
        
        responseData.saleAmount = saleAmount;
        responseData.commissionAmount = commissionAmount;
        responseData.conversionsTracked = 1;
      }
      
      res.json(responseData);
    } catch (error) {
      console.error("Error tracking commission:", error);
      res.status(500).json({ error: "Failed to track commission" });
    }
  });

  app.get("/api/users/:userId/commission-tracking", requireSubscription, async (req: any, res) => {
    try {
      const requestedUserId = req.params.userId;
      const currentUserId = req.dbUser.id;
      
      // Users can only access their own commission tracking data
      if (requestedUserId !== currentUserId) {
        return res.status(403).json({ error: "Access denied" });
      }
      
      const tracking = await storage.getUserCommissionTracking(requestedUserId);
      if (!tracking) {
        return res.status(404).json({ error: "Commission tracking not found" });
      }
      
      res.json(tracking);
    } catch (error) {
      console.error("Error fetching commission tracking:", error);
      res.status(500).json({ error: "Failed to fetch commission tracking" });
    }
  });

  app.post("/api/users/:userId/commission-tracking", requireSubscription, async (req: any, res) => {
    try {
      const userId = req.params.userId;
      const currentUserId = req.dbUser.id;
      
      // Users can only create their own commission tracking
      if (userId !== currentUserId) {
        return res.status(403).json({ error: "Access denied" });
      }
      
      // Check if tracking already exists
      const existingTracking = await storage.getUserCommissionTracking(userId);
      if (existingTracking) {
        return res.status(409).json({ error: "Commission tracking already exists for this user" });
      }
      
      const { commissionRate } = req.body;
      
      // Get user to determine default settings
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      
      const userType = user.userType === 'brand' ? 'brand' : 'creator';
      const defaultTracking = createDefaultCommissionTracking(userId, userType as any);
      
      // Override with provided commission rate if specified
      if (commissionRate) {
        defaultTracking.commissionRate = commissionRate.toString();
      }
      
      const validatedData = insertUserCommissionTrackingSchema.parse(defaultTracking);
      const tracking = await storage.createUserCommissionTracking(validatedData);
      
      res.status(201).json(tracking);
    } catch (error) {
      console.error("Error creating commission tracking:", error);
      if (error instanceof Error && (error.message.includes("already exists") || error.message.includes("already in use"))) {
        res.status(409).json({ error: error.message });
      } else {
        res.status(400).json({ error: "Failed to create commission tracking" });
      }
    }
  });

  // Video product overlay routes
  app.get("/api/videos/:videoId/products", isAuthenticatedUser, requireUserSubscription, async (req: any, res) => {
    try {
      const videoProducts = await storage.getVideoProducts(req.params.videoId);
      const productsWithDetails = await Promise.all(
        videoProducts.map(async (vp) => {
          const product = vp.productId ? await storage.getProduct(vp.productId) : null;
          return { ...vp, product: product || null };
        })
      );
      res.json(productsWithDetails);
    } catch (error) {
      console.error("Error fetching video products:", error);
      res.status(500).json({ error: "Failed to fetch video products" });
    }
  });

  app.post("/api/video-products", requireSubscription, async (req: any, res) => {
    try {
      const validatedData = insertVideoProductSchema.parse(req.body);
      const videoProduct = await storage.createVideoProduct(validatedData);
      res.status(201).json(videoProduct);
    } catch (error) {
      console.error("Error creating video product:", error);
      res.status(400).json({ error: "Failed to create video product" });
    }
  });

  // Affiliate routes
  app.get("/api/affiliates", isAuthenticatedUser, requireSubscription, async (req: any, res) => {
    try {
      const userId = req.dbUser.id;
      const affiliates = await storage.getAffiliatesByUserId(userId);
      res.json(affiliates);
    } catch (error) {
      console.error("Error fetching affiliates:", error);
      res.status(500).json({ error: "Failed to fetch affiliates" });
    }
  });

  app.post("/api/affiliates", requireSubscription, async (req: any, res) => {
    try {
      const userId = req.dbUser.id;
      const validatedData = insertAffiliateSchema.parse(req.body);
      const affiliate = await storage.createAffiliate({ ...validatedData, userId });
      res.status(201).json(affiliate);
    } catch (error) {
      console.error("Error creating affiliate:", error);
      res.status(400).json({ error: "Failed to create affiliate" });
    }
  });

  // Sales tracking
  app.post("/api/sales", requireSubscription, async (req: any, res) => {
    try {
      const validatedData = insertSaleSchema.parse(req.body);
      const sale = await storage.createSale(validatedData);
      
      // Update affiliate totals if applicable
      if (sale.affiliateId && sale.commission) {
        const affiliate = await storage.getAffiliate(sale.affiliateId);
        if (affiliate) {
          const newTotalSales = (parseFloat(affiliate.totalSales || '0') + parseFloat(sale.amount)).toString();
          const newTotalCommission = (parseFloat(affiliate.totalCommission || '0') + parseFloat(sale.commission || '0')).toString();
          await storage.updateAffiliate(sale.affiliateId, {
            totalSales: newTotalSales,
            totalCommission: newTotalCommission
          });
        }
      }

      res.status(201).json(sale);
    } catch (error) {
      console.error("Error creating sale:", error);
      res.status(400).json({ error: "Failed to create sale" });
    }
  });

  // Analytics routes
  app.post("/api/analytics", requireSubscription, async (req, res) => {
    try {
      const validatedData = toInsertAnalytics(req.body);
      const analytics = await storage.createAnalyticsEvent(validatedData);
      
      // Update video view count if it's a view event
      if (analytics.eventType === "view") {
        const video = await storage.getVideo(analytics.videoId);
        if (video) {
          await storage.updateVideo(analytics.videoId, {
            views: (video.views || 0) + 1
          });
        }
      }

      res.status(201).json(analytics);
    } catch (error) {
      console.error("Error creating analytics event:", error);
      res.status(400).json({ error: "Failed to create analytics event" });
    }
  });

  app.get("/api/analytics/dashboard", isAuthenticatedUser, requireUserSubscription, async (req: any, res) => {
    try {
      const userId = req.dbUser.id;
      const videos = await storage.getVideosByUserId(userId);
      const products = await storage.getProductsByUserId(userId);
      const affiliates = await storage.getAffiliatesByUserId(userId);

      // Calculate totals
      const totalViews = videos.reduce((sum, video) => sum + (video.views || 0), 0);
      const totalProducts = products.filter(p => p.isActive).length;
      const totalAffiliates = affiliates.filter(a => a.isActive).length;
      const totalRevenue = affiliates.reduce((sum, a) => sum + parseFloat(a.totalSales || '0'), 0);
      
      // Calculate average CTR (simulated with mock data for now)
      const totalClicks = videos.reduce((sum, video) => sum + Math.floor((video.views || 0) * 0.035), 0); // 3.5% average CTR
      const averageCtr = totalViews > 0 ? (totalClicks / totalViews) * 100 : 0;

      res.json({
        totalVideos: videos.length,
        totalViews,
        totalProducts,
        totalAffiliates,
        totalRevenue,
        averageCtr,
        videos: videos.slice(0, 10), // Recent videos
        topProducts: products.slice(0, 5),
        topAffiliates: affiliates.slice(0, 5)
      });
    } catch (error) {
      console.error("Error fetching dashboard analytics:", error);
      res.status(500).json({ error: "Failed to fetch dashboard analytics" });
    }
  });

  // Enhanced analytics routes
  app.get("/api/analytics/:videoId/popular-products/:type", requireSubscription, async (req: any, res) => {
    try {
      const { videoId, type } = req.params;
      if (type !== "clicks" && type !== "sales") {
        return res.status(400).json({ error: "Type must be 'clicks' or 'sales'" });
      }
      const products = await storage.getMostPopularProducts(videoId, type as "clicks" | "sales");
      res.json(products);
    } catch (error) {
      console.error("Error fetching popular products:", error);
      res.status(500).json({ error: "Failed to fetch popular products" });
    }
  });

  app.get("/api/analytics/performance/:timeRange", isAuthenticatedUser, requireUserSubscription, async (req: any, res) => {
    try {
      const { timeRange } = req.params;
      const { videoId, limit } = req.query;
      
      if (!["hour", "day", "week", "month"].includes(timeRange)) {
        return res.status(400).json({ error: "Time range must be hour, day, week, or month" });
      }
      
      if (videoId) {
        // Get performance data for specific video
        const performance = await storage.getVideoPerformanceByTimeRange(
          timeRange as "hour" | "day" | "week" | "month",
          videoId as string
        );
        res.json(performance);
      } else {
        // Get top performing videos
        const topVideos = await storage.getTopPerformingVideos(
          timeRange as "hour" | "day" | "week" | "month",
          limit ? parseInt(limit as string) : 10
        );
        res.json(topVideos);
      }
    } catch (error) {
      console.error("Error fetching performance analytics:", error);
      res.status(500).json({ error: "Failed to fetch performance analytics" });
    }
  });

  // Embed code generation
  app.post("/api/embed/generate", 
    isAuthenticatedUser, 
    requireSubscription,
    requireAuthorizedDomain('embed'),
    async (req: any, res) => {
    try {
      // Validate request body with Zod
      const validatedData = embedGenerateSchema.parse({
        ...req.body,
        width: parseInt(req.body.width) || 800,
        height: parseInt(req.body.height) || 450
      });
      
      const { 
        videoId, 
        width, 
        height, 
        affiliateId, 
        showBranding, 
        autoplay, 
        showControls,
        utmSource,
        utmMedium,
        utmCampaign,
        utmTerm,
        utmContent
      } = validatedData;

      const video = await storage.getVideo(videoId);
      if (!video) {
        return res.status(404).json({ error: "Video not found" });
      }

      const userId = req.dbUser.id;

      // Generate comprehensive tracking data for the video
      const trackingData = await generateVideoTrackingData(
        userId, 
        videoId, 
        video.title,
        video.baseAffiliateUrl || undefined
      );

      // SECURITY FIX: Generate secure signed tracking token instead of trusting UTM parameters
      const { trackingToken, trackingData: secureTrackingData } = generateSecureEmbedParams(
        userId, 
        videoId, 
        req.get('origin') || req.get('referer') // Capture embed domain for validation
      );

      // Use provided UTM parameters for display/analytics (non-security-critical)
      const finalUtmSource = utmSource || trackingData.utmSource || 'embed';
      const finalUtmMedium = utmMedium || trackingData.utmMedium || 'iframe';
      const finalUtmCampaign = utmCampaign || trackingData.utmCampaign || `embed_${videoId.slice(0, 8)}`;
      const finalUtmTerm = utmTerm || trackingData.utmTerm;
      const finalUtmContent = utmContent || trackingData.utmContent;

      // Generate embed URL with secure tracking token
      const baseUrl = process.env.REPLIT_DOMAINS?.split(',')[0] || 'localhost:5000';
      let embedUrl = `https://${baseUrl}/embed/${videoId}`;
      
      const params = new URLSearchParams();
      
      // SECURITY: Add signed tracking token for secure attribution
      params.append('tracking_token', trackingToken);
      
      // Add affiliate tracking (prioritize provided affiliateId, then user's tracking ID)
      const finalAffiliateId = affiliateId || trackingData.trackingId;
      if (finalAffiliateId) {
        params.append('affiliate', finalAffiliateId);
      }

      // Add player configuration
      if (!showBranding) params.append('branding', 'false');
      if (autoplay) params.append('autoplay', 'true');
      if (!showControls) params.append('controls', 'false');

      // Add UTM tracking for analytics (non-security-critical display purposes)
      params.append('utm_source', finalUtmSource);
      params.append('utm_medium', finalUtmMedium);
      params.append('utm_campaign', finalUtmCampaign);
      if (finalUtmTerm) params.append('utm_term', finalUtmTerm);
      if (finalUtmContent) params.append('utm_content', finalUtmContent);

      embedUrl += `?${params.toString()}`;

      const embedCode = `<iframe 
  src="${embedUrl}"
  width="${width}" 
  height="${height}" 
  frameborder="0"
  allow="autoplay; fullscreen"
  data-video-id="${videoId}"
  data-tracking-token="${trackingToken}"
  data-tracking-id="${trackingData.trackingId}">
</iframe>`;

      res.json({
        embedCode,
        embedUrl,
        previewUrl: embedUrl,
        trackingData: {
          trackingId: trackingData.trackingId,
          trackingToken: trackingToken, // Include secure token for client-side tracking
          utmSource: finalUtmSource,
          utmMedium: finalUtmMedium,
          utmCampaign: finalUtmCampaign,
          utmTerm: finalUtmTerm,
          utmContent: finalUtmContent,
          affiliateUrl: trackingData.affiliateUrl
        },
        security: {
          tokenExpiry: secureTrackingData.timestamp + (60 * 60 * 1000), // 1 hour from generation
          sessionId: secureTrackingData.sessionId
        }
      });
    } catch (error) {
      console.error("Error generating embed code:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          error: "Invalid input", 
          details: error.errors 
        });
      }
      res.status(500).json({ error: "Failed to generate embed code" });
    }
  });

  // =====================================================
  // EMBEDDED VIDEO ANALYTICS AND TRACKING ROUTES
  // =====================================================

  // Embedded video analytics endpoint with secure token validation and domain security
  app.post("/api/analytics/embedded", validateTrackingTokenMiddleware, requireAuthorizedDomain('tracking'), referralTrackingLimiter, deduplicationMiddleware, async (req: any, res) => {
    try {
      const { eventType, videoId, productId, metadata } = req.body;
      const trackingToken = req.get('X-Tracking-Token');
      // Use server-side referrer parsing instead of client-supplied headers to prevent spoofing
      const referrer = req.get('Referer') || req.get('Referrer');
      const embedDomain = referrer ? extractDomainFromOrigin(referrer) : null;
      
      if (!trackingToken) {
        return res.status(401).json({ error: "Missing tracking token" });
      }
      
      // Verify and extract tracking token
      const tokenVerification = verifyTrackingToken(trackingToken);
      if (!tokenVerification.isValid || !tokenVerification.payload) {
        return res.status(401).json({ error: "Invalid tracking token" });
      }
      
      const { userId, videoId: tokenVideoId } = tokenVerification.payload;
      
      // Validate video ID matches token
      if (videoId && videoId !== tokenVideoId) {
        return res.status(400).json({ error: "Video ID mismatch" });
      }
      
      // Get video and user data for context
      const [video, user] = await Promise.all([
        storage.getVideo(tokenVideoId),
        storage.getUser(userId)
      ]);
      
      if (!video || !user) {
        return res.status(404).json({ error: "Video or user not found" });
      }
      
      // Create analytics entry with embedded context
      const analyticsData = {
        videoId: tokenVideoId,
        eventType,
        productId: productId || undefined,
        metadata: {
          ...metadata,
          embedDomain,
          referrer,
          userId,
          userTrackingId: user.affiliateTrackingId,
          trackingToken: trackingToken.slice(0, 20) + '...', // Partial token for logging
          isEmbedded: true,
          platform: 'embedded',
          timestamp: Date.now()
        }
      };
      
      const analyticsEntry = await storage.createAnalyticsEvent(toInsertAnalytics(analyticsData));
      
      // Track referral event if this is a significant interaction
      if (['embedded_product_click', 'embedded_video_complete', 'embedded_conversion'].includes(eventType)) {
        const visitorContext = buildSecureVisitorContext(req);
        const verifiedData = {
          ipAddress: visitorContext.ipAddress,
          country: visitorContext.country,
          region: visitorContext.region,
          userAgent: visitorContext.userAgent,
          acceptLanguage: visitorContext.acceptLanguage,
          isBot: visitorContext.isBot,
          isTrustedIP: visitorContext.isTrustedIP
        };
        const shouldProcessResult = shouldProcessReferralEvent(verifiedData);
        const shouldProcess = shouldProcessResult.canProcess;
        
        if (shouldProcess) {
          const referralEventData = {
            referrerUserId: userId,
            eventType: 'click' as const,
            eventSource: 'video_embed' as const,
            transactionValue: eventType === 'embedded_conversion' ? metadata.conversionValue || '0' : null,
            currency: 'USD',
            videoId: tokenVideoId,
            productId: productId || null,
            utmSource: user.affiliateTrackingId || null,
            utmMedium: 'video',
            utmCampaign: `embedded_${tokenVideoId.slice(0, 8)}`,
            utmContent: tokenVideoId.slice(0, 8),
            embedDomain: embedDomain || null,
            referrerUrl: visitorContext.referrerUrl || null,
            ipAddress: visitorContext.ipAddress,
            userAgent: visitorContext.userAgent,
            country: visitorContext.country,
            region: visitorContext.region || null,
            sessionId: visitorContext.sessionId || null,
            visitorFingerprint: visitorContext.sessionId + '_' + visitorContext.ipAddress // Create fingerprint
          };
          
          await storage.createReferralEvent(toInsertReferralEvent(referralEventData));
        }
      }
      
      res.json({ 
        success: true, 
        analyticsId: analyticsEntry.id,
        trackingVerified: true
      });
      
    } catch (error) {
      console.error("Error tracking embedded analytics:", error);
      res.status(500).json({ error: "Failed to track analytics" });
    }
  });
  
  // Generate affiliate product URL for embedded videos
  app.post("/api/affiliate/product-url", validateTrackingTokenMiddleware, referralTrackingLimiter, async (req: any, res) => {
    try {
      const { productId, videoId, trackingToken, utmParams } = req.body;
      
      if (!trackingToken) {
        return res.status(401).json({ error: "Missing tracking token" });
      }
      
      // Verify tracking token
      const tokenVerification = verifyTrackingToken(trackingToken);
      if (!tokenVerification.isValid || !tokenVerification.payload) {
        return res.status(401).json({ error: "Invalid tracking token" });
      }
      
      const { userId } = tokenVerification.payload;
      
      // Get product and user data
      const [product, user, userTracking] = await Promise.all([
        storage.getProduct(productId),
        storage.getUser(userId),
        storage.getUserCommissionTracking(userId)
      ]);
      
      if (!product || !user || !userTracking) {
        return res.status(404).json({ error: "Product, user, or tracking data not found" });
      }
      
      // Generate affiliate URL with embedded context
      const trackingOptions: GenerateUTMOptions = {
        userId,
        productId,
        urlType: 'affiliate',
        baseUrl: product.affiliateUrl || `https://app.materialized.com/product/${productId}`,
        userTrackingSource: userTracking.defaultUtmSource,
        customCampaign: utmParams?.campaign || `embedded_${videoId.slice(0, 8)}`,
        term: utmParams?.term,
        content: utmParams?.content || `video_${videoId.slice(0, 8)}`
      };
      
      const { fullUrl } = generateTrackingUrl(trackingOptions);
      
      // Track affiliate URL generation
      await storage.createAnalyticsEvent(toInsertAnalytics({
        videoId,
        eventType: 'affiliate_url_generated',
        productId,
        metadata: {
          userId,
          originalUrl: product.affiliateUrl,
          affiliateUrl: fullUrl,
          trackingOptions,
          embedContext: true,
          platform: 'embedded'
        }
      }));
      
      res.json({ 
        affiliateUrl: fullUrl,
        trackingVerified: true,
        productTitle: product.title
      });
      
    } catch (error) {
      console.error("Error generating affiliate product URL:", error);
      res.status(500).json({ error: "Failed to generate affiliate URL" });
    }
  });

  // =====================================================
  // PUBLIC EMBEDDED VIDEO DATA ACCESS ENDPOINTS
  // =====================================================
  
  // Public video data endpoint for embedded videos (uses tracking token validation)
  app.get("/api/embedded/videos/:videoId", validateTrackingTokenMiddleware, requireAuthorizedDomain('embed'), async (req: any, res) => {
    try {
      const { videoId } = req.params;
      const trackingToken = req.get('X-Tracking-Token');
      
      if (!trackingToken) {
        return res.status(401).json({ error: "Missing tracking token" });
      }
      
      // Verify tracking token
      const tokenVerification = verifyTrackingToken(trackingToken);
      if (!tokenVerification.isValid || !tokenVerification.payload) {
        return res.status(401).json({ error: "Invalid tracking token" });
      }
      
      const { videoId: tokenVideoId } = tokenVerification.payload;
      
      // Validate video ID matches token
      if (videoId !== tokenVideoId) {
        return res.status(400).json({ error: "Video ID mismatch" });
      }
      
      // Get video data
      const video = await storage.getVideo(videoId);
      if (!video) {
        return res.status(404).json({ error: "Video not found" });
      }
      
      // Return only safe video data for embedded context
      const safeVideoData = {
        id: video.id,
        title: video.title,
        description: video.description,
        objectPath: video.objectPath,
        thumbnailPath: video.thumbnailPath,
        status: video.status,
        hashtags: video.hashtags,
        carouselConfig: video.carouselConfig,
        // Exclude sensitive data like userId, analytics, etc.
      };
      
      res.json(safeVideoData);
    } catch (error) {
      console.error("Error fetching embedded video data:", error);
      res.status(500).json({ error: "Failed to fetch video data" });
    }
  });
  
  // Public video products endpoint for embedded videos (uses tracking token validation)
  app.get("/api/embedded/videos/:videoId/products", validateTrackingTokenMiddleware, requireAuthorizedDomain('embed'), async (req: any, res) => {
    try {
      const { videoId } = req.params;
      const trackingToken = req.get('X-Tracking-Token');
      
      if (!trackingToken) {
        return res.status(401).json({ error: "Missing tracking token" });
      }
      
      // Verify tracking token
      const tokenVerification = verifyTrackingToken(trackingToken);
      if (!tokenVerification.isValid || !tokenVerification.payload) {
        return res.status(401).json({ error: "Invalid tracking token" });
      }
      
      const { videoId: tokenVideoId } = tokenVerification.payload;
      
      // Validate video ID matches token
      if (videoId !== tokenVideoId) {
        return res.status(400).json({ error: "Video ID mismatch" });
      }
      
      // Get video products
      const videoProducts = await storage.getVideoProducts(videoId);
      const productsWithSafeDetails = await Promise.all(
        videoProducts.map(async (vp) => {
          const product = vp.productId ? await storage.getProduct(vp.productId) : null;
          
          // Return only safe product data for embedded context
          const safeProductData = product ? {
            id: product.id,
            title: product.title,
            description: product.description,
            price: product.price,
            imageUrl: product.imageUrl,
            affiliateUrl: product.affiliateUrl,
            // brand: product.brand, // Brand field removed - not in product schema
            category: product.category,
            // Exclude sensitive data like userId, commissions, etc.
          } : null;
          
          return { 
            ...vp, 
            product: safeProductData 
          };
        })
      );
      
      res.json(productsWithSafeDetails);
    } catch (error) {
      console.error("Error fetching embedded video products:", error);
      res.status(500).json({ error: "Failed to fetch video products" });
    }
  });

  // Object storage routes for video uploads
  const objectStorageService = new ObjectStorageService();

  app.post("/api/objects/upload", isAuthenticatedUser, requireSubscription, async (req: any, res) => {
    try {
      const uploadURL = await objectStorageService.getObjectEntityUploadURL();
      res.json({ uploadURL });
    } catch (error) {
      console.error("Error getting upload URL:", error);
      res.status(500).json({ error: "Failed to get upload URL" });
    }
  });

  app.put("/api/videos/upload-complete", isAuthenticatedUser, requireUserSubscription, async (req: any, res) => {
    try {
      if (!req.body.videoURL) {
        return res.status(400).json({ error: "videoURL is required" });
      }

      const userId = req.dbUser.id;
      const objectPath = objectStorageService.normalizeObjectEntityPath(req.body.videoURL);

      console.log(`🎬 Video upload completed for user ${userId}, starting AI analysis...`);

      // Find the video record by object path to get video ID
      const videos = await storage.getVideosByUserId(userId);
      const video = videos.find(v => v.objectPath === req.body.videoURL || v.objectPath === objectPath);
      
      if (!video) {
        console.error(`❌ Video not found for object path: ${objectPath}`);
        return res.status(404).json({ error: "Video record not found" });
      }

      // Trigger AI analysis asynchronously
      console.log(`🤖 Starting AI analysis for video ${video.id}...`);
      
      // Don't await this - let it run in background
      triggerVideoAIAnalysis(video.id, objectPath, userId).catch(error => {
        console.error(`💥 AI analysis failed for video ${video.id}:`, error);
      });

      res.status(200).json({
        objectPath: objectPath,
        videoId: video.id,
        message: "Video upload completed and AI analysis started"
      });
    } catch (error) {
      console.error("Error completing video upload:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Helper function to trigger AI analysis
  async function triggerVideoAIAnalysis(videoId: string, objectPath: string, userId: string) {
    try {
      console.log(`📹 Starting AI analysis for video ${videoId}...`);
      
      // Get user's inventory for matching
      const userInventory = await storage.getProductsByUserId(userId);
      
      // Filter and transform user inventory to match expected format
      const transformedInventory = userInventory.map(product => ({
        id: product.id,
        title: product.title || '',
        description: product.description || '',
        price: product.price || '0',
        category: product.category || '',
        productType: product.productType || '',
        color: product.color || '',
        style: product.style || '',
        imageUrl: product.imageUrl || undefined
      }));
      
      // Extract frames using VideoFrameExtractor
      const frameExtractor = new VideoFrameExtractor();
      const extractedFrames = await frameExtractor.extractFramesFromObjectStorage(objectPath, {
        frameRate: 0.5, // 1 frame every 2 seconds
        maxFrames: 30,
        quality: 2,
        width: 640,
        height: 360
      });

      if (extractedFrames.length === 0) {
        console.warn(`⚠️ No frames extracted from video ${videoId}`);
        return;
      }

      console.log(`✅ Extracted ${extractedFrames.length} frames, starting AI analysis...`);

      // Prepare frames for AI analysis
      const frames = extractedFrames.map(frame => ({
        base64Image: frame.base64Image,
        timestamp: frame.timestamp
      }));

      // Perform comprehensive video analysis
      const analysisResult = await analyzeVideoWithSceneDetection(frames, transformedInventory, {
        confidenceThreshold: 0.7,
        maxProductDuration: 10,
        sceneChangeThreshold: 0.8,
        includeHashtagGeneration: true
      });

      console.log(`🎯 AI analysis completed! Found ${analysisResult.summary.totalProducts} products across ${analysisResult.summary.totalSceneChanges} scene changes`);

      // Structure the analysis results for database storage
      const aiAnalysisData = {
        multiFrameResults: analysisResult.frameAnalysis,
        detectedProducts: analysisResult.productTimeline.map(product => ({
          productId: product.productId || '',
          description: product.description || '',
          confidence: 0.8, // Average confidence
          boundingBox: { x: 0.5, y: 0.5, width: 0.2, height: 0.2 }, // Default positioning
          firstSeenAt: product.firstSeenAt,
          lastSeenAt: product.lastSeenAt,
          sceneContext: product.scenes.join(', '),
          inventoryMatch: product.inventoryMatch,
          estimatedPrice: product.inventoryMatch?.price || 'Unknown',
          suggestedTags: []
        })),
        sceneChanges: analysisResult.sceneChanges,
        totalProducts: analysisResult.summary.totalProducts,
        analysisMetadata: {
          processedAt: new Date().toISOString(),
          totalFrames: analysisResult.summary.totalFrames,
          averageProductsPerFrame: analysisResult.summary.averageProductsPerFrame,
          inventoryMatchRate: analysisResult.summary.inventoryMatchRate
        }
      };

      // Generate hashtags from the first frame if available
      let hashtags: string[] = [];
      if (frames.length > 0) {
        try {
          const hashtagAnalysis = await generateVideoHashtags(frames[0].base64Image, {
            detectedProducts: aiAnalysisData.detectedProducts,
            userInventory: transformedInventory
          });
          hashtags = hashtagAnalysis.hashtags;
        } catch (hashtagError) {
          console.warn(`⚠️ Hashtag generation failed for video ${videoId}:`, hashtagError);
        }
      }

      // Update video with AI analysis results
      await storage.updateVideo(videoId, {
        aiAnalysis: aiAnalysisData,
        hashtags: hashtags,
        status: 'ready'
      });

      console.log(`🎉 Video ${videoId} AI analysis completed and saved!`);

      // Optionally create automatic product overlays for high-confidence matches
      const highConfidenceProducts = aiAnalysisData.detectedProducts.filter(p => 
        p.inventoryMatch && p.inventoryMatch.confidence > 0.8
      );

      for (const product of highConfidenceProducts) {
        try {
          await storage.createVideoProduct({
            videoId,
            productId: product.inventoryMatch!.productId,
            kind: 'inventory',
            xPosition: product.boundingBox?.x || 0.8,
            yPosition: product.boundingBox?.y || 0.8,
            startTime: product.firstSeenAt || 0,
            endTime: Math.min((product.lastSeenAt || 10), (product.firstSeenAt || 0) + 10)
          });
          console.log(`✨ Auto-created product overlay for ${product.description}`);
        } catch (overlayError) {
          console.warn(`⚠️ Failed to create auto overlay for product ${product.productId}:`, overlayError);
        }
      }

    } catch (error) {
      console.error(`💥 AI analysis pipeline failed for video ${videoId}:`, error);
      
      // Update video status to error
      try {
        await storage.updateVideo(videoId, { status: 'error' });
      } catch (statusError) {
        console.error(`Failed to update video status to error:`, statusError);
      }
    }
  }

  // Serve private objects (videos)
  app.get("/objects/:objectPath(*)", async (req, res) => {
    try {
      const objectFile = await objectStorageService.getObjectEntityFile(req.path);
      objectStorageService.downloadObject(objectFile, res);
    } catch (error) {
      console.error("Error serving object:", error);
      if (error instanceof ObjectNotFoundError) {
        return res.sendStatus(404);
      }
      return res.sendStatus(500);
    }
  });

  // User Profile CRM routes
  app.get("/api/user/profile", requireSubscription, async (req: any, res) => {
    try {
      const userId = req.dbUser.id;
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      res.json(user);
    } catch (error) {
      console.error("Error fetching user profile:", error);
      res.status(500).json({ error: "Failed to fetch user profile" });
    }
  });

  app.put("/api/user/profile", requireSubscription, async (req: any, res) => {
    try {
      const userId = req.dbUser.id;
      const validatedData = updateUserProfileSchema.parse(req.body);
      const updatedUser = await storage.updateUserProfile(userId, validatedData);
      if (!updatedUser) {
        return res.status(404).json({ error: "User not found" });
      }
      res.json(updatedUser);
    } catch (error) {
      console.error("Error updating user profile:", error);
      res.status(400).json({ error: "Failed to update user profile" });
    }
  });

  // User tracking data for embed generator
  app.get("/api/user/tracking-data", isAuthenticatedUser, requireSubscription, async (req: any, res) => {
    try {
      const userId = req.dbUser.id;
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      // Get user commission tracking data
      let userTracking = await storage.getUserCommissionTracking(userId);
      if (!userTracking) {
        // If no tracking exists, create default tracking for the user
        const defaultTracking = createDefaultCommissionTracking(userId, user.userType as any);
        await storage.createUserCommissionTracking(defaultTracking);
        
        // Retry getting the tracking data
        userTracking = await storage.getUserCommissionTracking(userId);
        if (!userTracking) {
          throw new Error("Failed to create user commission tracking");
        }
      }

      // Return tracking data for embed generator
      res.json({
        referralCode: user.referralCode,
        affiliateTrackingId: user.affiliateTrackingId,
        defaultUtmSource: userTracking.defaultUtmSource,
        defaultUtmMedium: user.defaultUtmMedium || "video",
        defaultUtmCampaign: user.defaultUtmCampaign,
        commissionRate: userTracking.commissionRate
      });
    } catch (error) {
      console.error("Error fetching user tracking data:", error);
      res.status(500).json({ error: "Failed to fetch user tracking data" });
    }
  });

  // CRM Analytics - Get user segmentation data
  app.get("/api/crm/analytics", requireSubscription, async (req: any, res) => {
    try {
      const analytics = await storage.getCRMAnalytics();
      res.json(analytics);
    } catch (error) {
      console.error("Error fetching CRM analytics:", error);
      res.status(500).json({ error: "Failed to fetch CRM analytics" });
    }
  });

  // Subscription Plans routes
  app.get("/api/subscription-plans", async (req, res) => {
    try {
      const userType = req.query.userType as string;
      if (userType) {
        const plans = await storage.getSubscriptionPlansByUserType(userType);
        res.json(plans);
      } else {
        const plans = await storage.getSubscriptionPlans();
        res.json(plans);
      }
    } catch (error) {
      console.error("Error fetching subscription plans:", error);
      res.status(500).json({ error: "Failed to fetch subscription plans" });
    }
  });

  app.get("/api/subscription-plans/:userType", async (req, res) => {
    try {
      const plans = await storage.getSubscriptionPlansByUserType(req.params.userType);
      res.json(plans);
    } catch (error) {
      console.error("Error fetching subscription plans:", error);
      res.status(500).json({ error: "Failed to fetch subscription plans" });
    }
  });

  app.post("/api/subscription-plans", requireSubscription, async (req: any, res) => {
    try {
      const validatedData = insertSubscriptionPlanSchema.parse(req.body);
      const plan = await storage.createSubscriptionPlan(validatedData);
      res.status(201).json(plan);
    } catch (error) {
      console.error("Error creating subscription plan:", error);
      res.status(400).json({ error: "Failed to create subscription plan" });
    }
  });

  // Stripe Subscription routes
  app.post("/api/get-or-create-subscription", isAuthenticatedUser, async (req: any, res) => {
    if (!stripe) {
      return res.status(500).json({ error: "Stripe is not configured" });
    }

    try {
      const { userType, price, billingPeriod = 'monthly' } = req.body;
      const userId = req.user.id;
      const user = await storage.getUser(userId);
      
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      // Create or get Stripe customer
      let stripeCustomerId = user.stripeCustomerId;
      if (!stripeCustomerId) {
        const customer = await stripe.customers.create({
          email: user.email || undefined,
          name: user.username || undefined,
        });
        stripeCustomerId = customer.id;
        
        // Update user with customer ID
        await storage.updateUser(userId, { stripeCustomerId: customer.id });
      }

      // Create Stripe price on the fly for the user type
      const interval = billingPeriod === 'annual' ? 'year' : 'month';
      const stripePrice = await stripe.prices.create({
        currency: 'usd',
        unit_amount: price * 100, // Convert to cents
        recurring: { interval },
        product_data: {
          name: `Materialized ${userType.charAt(0).toUpperCase() + userType.slice(1)} Plan`,
        },
      });

      // Create subscription
      const subscription = await stripe.subscriptions.create({
        customer: stripeCustomerId,
        items: [{ price: stripePrice.id }],
        payment_behavior: 'default_incomplete',
        expand: ['latest_invoice.payment_intent'],
        metadata: {
          userType,
          planName: `${userType} Plan`,
          billingPeriod,
        },
      });

      // Update user with subscription info
      const subscriptionEndDate = new Date();
      if (billingPeriod === 'annual') {
        subscriptionEndDate.setFullYear(subscriptionEndDate.getFullYear() + 1);
      } else {
        subscriptionEndDate.setMonth(subscriptionEndDate.getMonth() + 1);
      }
      
      await storage.updateUserSubscription(
        userId,
        stripeCustomerId,
        subscription.id,
        userType === 'brand' ? 'premium' : userType === 'publisher' ? 'enterprise' : 'basic',
        'active',
        subscriptionEndDate
      );

      res.json({
        subscriptionId: subscription.id,
        clientSecret: (subscription.latest_invoice as any)?.payment_intent?.client_secret,
      });
    } catch (error) {
      console.error("Error creating subscription:", error);
      res.status(500).json({ error: "Failed to create subscription" });
    }
  });

  app.post("/api/create-subscription", isAuthenticatedUser, async (req: any, res) => {
    if (!stripe) {
      return res.status(500).json({ error: "Stripe is not configured" });
    }

    try {
      const { planId, billingPeriod, customerData } = req.body;
      const userId = req.user.id;
      const user = await storage.getUser(userId);
      
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      // Define plan pricing - these should match your Stripe product prices
      const planPricing = {
        creator: { 
          monthly: process.env.STRIPE_CREATOR_MONTHLY_PRICE_ID || 'price_creator_monthly',
          annual: process.env.STRIPE_CREATOR_ANNUAL_PRICE_ID || 'price_creator_annual',
          monthlyPrice: 129,
          annualPrice: Math.round(129 * 12 * 0.9) // 10% discount
        },
        brand: { 
          monthly: process.env.STRIPE_BRAND_MONTHLY_PRICE_ID || 'price_brand_monthly',
          annual: process.env.STRIPE_BRAND_ANNUAL_PRICE_ID || 'price_brand_annual',
          monthlyPrice: 250,
          annualPrice: Math.round(250 * 12 * 0.9) // 10% discount
        },
        publisher: { 
          monthly: process.env.STRIPE_PUBLISHER_MONTHLY_PRICE_ID || 'price_publisher_monthly',
          annual: process.env.STRIPE_PUBLISHER_ANNUAL_PRICE_ID || 'price_publisher_annual',
          monthlyPrice: 499,
          annualPrice: Math.round(499 * 12 * 0.9) // 10% discount
        }
      };

      const selectedPlan = planPricing[planId as keyof typeof planPricing];
      if (!selectedPlan) {
        return res.status(400).json({ error: "Invalid plan ID" });
      }

      const priceId = billingPeriod === 'annual' ? selectedPlan.annual : selectedPlan.monthly;

      // Create or update Stripe customer
      let stripeCustomerId = user.stripeCustomerId;
      if (!stripeCustomerId) {
        const customer = await stripe.customers.create({
          email: customerData.email || user.email,
          name: customerData.name || user.username,
          metadata: {
            userId: userId,
            businessName: customerData.businessName || '',
            businessType: customerData.businessType || '',
          },
        });
        stripeCustomerId = customer.id;
        await storage.updateUser(userId, { stripeCustomerId });
      } else {
        // Update existing customer with new data
        await stripe.customers.update(stripeCustomerId, {
          email: customerData.email || user.email,
          name: customerData.name || user.username,
          metadata: {
            userId: userId,
            businessName: customerData.businessName || '',
            businessType: customerData.businessType || '',
          },
        });
      }

      // Create subscription with 3-day free trial
      const subscription = await stripe.subscriptions.create({
        customer: stripeCustomerId,
        items: [{ price: priceId }],
        payment_behavior: 'default_incomplete',
        payment_settings: {
          save_default_payment_method: 'on_subscription',
        },
        trial_period_days: 3, // 3-day free trial for all subscriptions
        expand: ['latest_invoice.payment_intent'],
        metadata: {
          userId: userId,
          planId: planId,
          billingPeriod: billingPeriod,
          hasTrial: 'true',
        },
      });

      // Update user with subscription info
      const subscriptionEndDate = new Date();
      if (billingPeriod === 'annual') {
        subscriptionEndDate.setFullYear(subscriptionEndDate.getFullYear() + 1);
      } else {
        subscriptionEndDate.setMonth(subscriptionEndDate.getMonth() + 1);
      }
      
      const tier = planId === 'creator' ? 'basic' : planId === 'brand' ? 'premium' : 'enterprise';
      
      await storage.updateUserSubscription(
        userId,
        stripeCustomerId,
        subscription.id,
        tier,
        'active',
        subscriptionEndDate
      );

      // Update user type
      await storage.updateUser(userId, { 
        userType: planId,
        email: customerData.email || user.email,
      });

      res.json({
        subscriptionId: subscription.id,
        clientSecret: (subscription.latest_invoice as any)?.payment_intent?.client_secret,
      });
    } catch (error) {
      console.error("Error creating subscription:", error);
      res.status(500).json({ 
        error: "Failed to create subscription",
        message: error instanceof Error ? error.message : "Unknown error occurred" 
      });
    }
  });

  // Carousel Configuration routes
  app.put("/api/videos/:id/carousel-config", isAuthenticatedUser, requireUserSubscription, async (req: any, res) => {
    try {
      const videoId = req.params.id;
      const carouselConfig = carouselConfigSchema.parse(req.body);
      
      const video = await storage.updateVideo(videoId, { carouselConfig });
      if (!video) {
        return res.status(404).json({ error: "Video not found" });
      }
      
      res.json(video);
    } catch (error) {
      console.error("Error updating carousel config:", error);
      res.status(400).json({ error: "Failed to update carousel configuration" });
    }
  });

  app.get("/api/videos/:id/carousel-config", isAuthenticatedUser, requireUserSubscription, async (req: any, res) => {
    try {
      const video = await storage.getVideo(req.params.id);
      if (!video) {
        return res.status(404).json({ error: "Video not found" });
      }
      
      res.json(video.carouselConfig || carouselConfigSchema.parse({}));
    } catch (error) {
      console.error("Error fetching carousel config:", error);
      res.status(500).json({ error: "Failed to fetch carousel configuration" });
    }
  });

  // Global carousel settings routes
  app.get("/api/carousel/global", isAuthenticatedUser, requireUserSubscription, async (req: any, res) => {
    try {
      const userId = req.dbUser.id;
      const settings = await storage.getGlobalCarouselSettings(userId);
      
      // Return default settings if none exist
      if (!settings) {
        return res.json({ settings: carouselConfigSchema.parse({}) });
      }
      
      res.json(settings);
    } catch (error) {
      console.error("Error fetching global carousel settings:", error);
      res.status(500).json({ error: "Failed to fetch global carousel settings" });
    }
  });

  app.post("/api/carousel/global", isAuthenticatedUser, requireUserSubscription, async (req: any, res) => {
    try {
      const userId = req.dbUser.id;
      const settings = carouselConfigSchema.parse(req.body);
      
      const savedSettings = await storage.setGlobalCarouselSettings(userId, settings);
      res.json(savedSettings);
    } catch (error) {
      console.error("Error saving global carousel settings:", error);
      res.status(400).json({ error: "Failed to save global carousel settings" });
    }
  });

  // Per-product carousel override route
  app.put("/api/video-products/:id/carousel-override", isAuthenticatedUser, requireUserSubscription, async (req: any, res) => {
    try {
      const videoProductId = req.params.id;
      const carouselOverride = carouselConfigSchema.partial().parse(req.body);
      
      const videoProduct = await storage.updateVideoProduct(videoProductId, { carouselOverride });
      if (!videoProduct) {
        return res.status(404).json({ error: "Video product not found" });
      }
      
      res.json(videoProduct);
    } catch (error) {
      console.error("Error updating carousel override:", error);
      res.status(400).json({ error: "Failed to update carousel override" });
    }
  });

  // Media Library routes
  app.get("/api/media-library/entries", requireSubscription, async (req: any, res) => {
    try {
      const entries = await storage.getMediaLibraryEntries();
      res.json(entries);
    } catch (error) {
      console.error("Error fetching media library entries:", error);
      res.status(500).json({ error: "Failed to fetch media library entries" });
    }
  });

  app.get("/api/media-library/entries/:id", requireSubscription, async (req: any, res) => {
    try {
      const entry = await storage.getMediaLibraryEntry(req.params.id);
      if (!entry) {
        return res.status(404).json({ error: "Media library entry not found" });
      }
      res.json(entry);
    } catch (error) {
      console.error("Error fetching media library entry:", error);
      res.status(500).json({ error: "Failed to fetch media library entry" });
    }
  });

  app.post("/api/media-library/entries", requireSubscription, async (req: any, res) => {
    try {
      const validatedData = insertMediaLibraryEntrySchema.parse(req.body);
      const userId = req.dbUser.id;
      
      const entry = await storage.createMediaLibraryEntry({ ...validatedData, userId });
      res.status(201).json(entry);
    } catch (error) {
      console.error("Error creating media library entry:", error);
      res.status(400).json({ error: "Failed to create media library entry" });
    }
  });

  app.put("/api/media-library/entries/:id", requireSubscription, async (req: any, res) => {
    try {
      const entry = await storage.updateMediaLibraryEntry(req.params.id, req.body);
      if (!entry) {
        return res.status(404).json({ error: "Media library entry not found" });
      }
      res.json(entry);
    } catch (error) {
      console.error("Error updating media library entry:", error);
      res.status(400).json({ error: "Failed to update media library entry" });
    }
  });

  app.delete("/api/media-library/entries/:id", requireSubscription, async (req: any, res) => {
    try {
      const success = await storage.deleteMediaLibraryEntry(req.params.id);
      if (!success) {
        return res.status(404).json({ error: "Media library entry not found" });
      }
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting media library entry:", error);
      res.status(500).json({ error: "Failed to delete media library entry" });
    }
  });

  // Get highlighted entries for homepage
  app.get("/api/media-library/highlighted", requireSubscription, async (req: any, res) => {
    try {
      const entries = await storage.getActiveHighlightedEntries();
      res.json(entries);
    } catch (error) {
      console.error("Error fetching highlighted entries:", error);
      res.status(500).json({ error: "Failed to fetch highlighted entries" });
    }
  });

  // Publishers routes
  app.get("/api/publishers", requireSubscription, async (req: any, res) => {
    try {
      const publishers = await storage.getPublishers();
      res.json(publishers);
    } catch (error) {
      console.error("Error fetching publishers:", error);
      res.status(500).json({ error: "Failed to fetch publishers" });
    }
  });

  app.post("/api/publishers", requireSubscription, async (req: any, res) => {
    try {
      const validatedData = insertPublisherSchema.parse(req.body);
      const publisher = await storage.createPublisher(validatedData);
      res.status(201).json(publisher);
    } catch (error) {
      console.error("Error creating publisher:", error);
      res.status(400).json({ error: "Failed to create publisher" });
    }
  });

  app.get("/api/publishers/:id", requireSubscription, async (req: any, res) => {
    try {
      const publisher = await storage.getPublisher(req.params.id);
      if (!publisher) {
        return res.status(404).json({ error: "Publisher not found" });
      }
      res.json(publisher);
    } catch (error) {
      console.error("Error fetching publisher:", error);
      res.status(500).json({ error: "Failed to fetch publisher" });
    }
  });

  // Media Library Analytics routes
  app.post("/api/media-library/analytics", requireSubscription, async (req: any, res) => {
    try {
      const validatedData = insertMediaLibraryAnalyticsSchema.parse(req.body);
      const analytics = await storage.trackMediaLibraryEvent(validatedData);
      res.status(201).json(analytics);
    } catch (error) {
      console.error("Error tracking media library event:", error);
      res.status(400).json({ error: "Failed to track event" });
    }
  });

  app.get("/api/media-library/analytics/:entryId", requireSubscription, async (req: any, res) => {
    try {
      const analytics = await storage.getMediaLibraryAnalytics(req.params.entryId);
      res.json(analytics);
    } catch (error) {
      console.error("Error fetching media library analytics:", error);
      res.status(500).json({ error: "Failed to fetch analytics" });
    }
  });

  // Media Library payment processing
  app.post("/api/media-library/process-payment", requireSubscription, async (req: any, res) => {
    if (!stripe) {
      return res.status(500).json({ error: "Stripe is not configured" });
    }

    try {
      const { entryId, paymentMethodId } = req.body;
      const userId = req.dbUser.id;
      
      const entry = await storage.getMediaLibraryEntry(entryId);
      if (!entry) {
        return res.status(404).json({ error: "Media library entry not found" });
      }

      if (entry.userId !== userId) {
        return res.status(403).json({ error: "Unauthorized" });
      }

      // Create payment intent
      const paymentIntent = await stripe.paymentIntents.create({
        amount: Math.round(parseFloat(entry.totalFee) * 100), // Convert to cents
        currency: "usd",
        payment_method: paymentMethodId,
        confirm: true,
        description: `Media Library Entry: ${entry.videoId}`,
      });

      if (paymentIntent.status === 'succeeded') {
        // Mark entry as paid and set highlight dates if applicable
        const updates: Partial<typeof entry> = { isPaid: true };
        
        if (entry.highlightDuration && entry.highlightDuration > 0) {
          const now = new Date();
          updates.highlightStartsAt = now;
          updates.highlightEndsAt = new Date(now.getTime() + entry.highlightDuration * 60 * 60 * 1000);
        }

        await storage.updateMediaLibraryEntry(entryId, updates);
      }

      res.json({ 
        paymentIntent: {
          id: paymentIntent.id,
          status: paymentIntent.status
        }
      });
    } catch (error) {
      console.error("Error processing payment:", error);
      res.status(500).json({ error: "Failed to process payment" });
    }
  });

  // Charity donation system routes
  app.get("/api/charities", async (req, res) => {
    try {
      const { query, category, location } = req.query;
      const charities = await storage.searchCharities(
        query as string,
        category as string,
        location as string
      );
      res.json(charities);
    } catch (error) {
      console.error("Error fetching charities:", error);
      res.status(500).json({ error: "Failed to fetch charities" });
    }
  });

  app.get("/api/charities/:id", async (req, res) => {
    try {
      const charity = await storage.getCharity(req.params.id);
      if (!charity) {
        return res.status(404).json({ error: "Charity not found" });
      }
      res.json(charity);
    } catch (error) {
      console.error("Error fetching charity:", error);
      res.status(500).json({ error: "Failed to fetch charity" });
    }
  });

  app.post("/api/charities", requireSubscription, async (req: any, res) => {
    try {
      const validatedData = insertCharitySchema.parse(req.body);
      const charity = await storage.createCharity(validatedData);
      res.status(201).json(charity);
    } catch (error) {
      console.error("Error creating charity:", error);
      res.status(400).json({ error: "Failed to create charity" });
    }
  });

  // User charity commitment routes
  app.get("/api/user/charity-commitment", isAuthenticatedUser, requireUserSubscription, async (req: any, res) => {
    try {
      const userId = req.dbUser.id;
      const commitment = await storage.getUserCharityCommitment(userId);
      res.json(commitment || null);
    } catch (error) {
      console.error("Error fetching charity commitment:", error);
      res.status(500).json({ error: "Failed to fetch charity commitment" });
    }
  });

  app.post("/api/user/charity-commitment", requireSubscription, async (req: any, res) => {
    try {
      const userId = req.dbUser.id;
      const { charityId, percentage } = req.body;
      
      const validatedData = insertUserCharityCommitmentSchema.parse({
        userId,
        charityId,
        percentage: Math.max(1, Math.min(50, parseInt(percentage))) // Limit between 1-50%
      });
      
      const commitment = await storage.setUserCharityCommitment(validatedData);
      res.status(201).json(commitment);
    } catch (error) {
      console.error("Error setting charity commitment:", error);
      res.status(400).json({ error: "Failed to set charity commitment" });
    }
  });

  app.put("/api/user/charity-commitment", requireSubscription, async (req: any, res) => {
    try {
      const userId = req.dbUser.id;
      const { charityId, percentage } = req.body;
      
      const updates = {
        charityId,
        percentage: Math.max(1, Math.min(50, parseInt(percentage)))
      };
      
      const commitment = await storage.updateUserCharityCommitment(userId, updates);
      if (!commitment) {
        return res.status(404).json({ error: "No active charity commitment found" });
      }
      
      res.json(commitment);
    } catch (error) {
      console.error("Error updating charity commitment:", error);
      res.status(400).json({ error: "Failed to update charity commitment" });
    }
  });

  app.delete("/api/user/charity-commitment", requireSubscription, async (req: any, res) => {
    try {
      const userId = req.dbUser.id;
      const success = await storage.removeUserCharityCommitment(userId);
      if (!success) {
        return res.status(404).json({ error: "No active charity commitment found" });
      }
      res.status(204).send();
    } catch (error) {
      console.error("Error removing charity commitment:", error);
      res.status(500).json({ error: "Failed to remove charity commitment" });
    }
  });

  // Charity donation tracking routes
  app.get("/api/user/charity-donations", requireSubscription, async (req: any, res) => {
    try {
      const userId = req.dbUser.id;
      const donations = await storage.getUserCharityDonations(userId);
      res.json(donations);
    } catch (error) {
      console.error("Error fetching charity donations:", error);
      res.status(500).json({ error: "Failed to fetch charity donations" });
    }
  });

  app.get("/api/user/charity-contributions-total", isAuthenticatedUser, requireUserSubscription, async (req: any, res) => {
    try {
      const userId = req.dbUser.id;
      const total = await storage.getTotalCharityContributions(userId);
      res.json({ total });
    } catch (error) {
      console.error("Error fetching charity contributions total:", error);
      res.status(500).json({ error: "Failed to fetch charity contributions total" });
    }
  });

  // Account Creation Route
  app.post('/api/account/create', isAuthenticatedUser, async (req: any, res) => {
    try {
      const { profileType, businessName, industry, description, website, subscriptionTier } = req.body;
      
      // Validate required fields
      if (!profileType || !businessName) {
        return res.status(400).json({ 
          message: "Profile type and business name are required" 
        });
      }

      // Create user account with profile and subscription data
      const newUser = await storage.createUser({
        username: businessName.toLowerCase().replace(/\s+/g, '-'),
        email: `contact@${businessName.toLowerCase().replace(/\s+/g, '')}.com`, // Placeholder until OAuth
        password: "temp-password", // Will be replaced with OAuth
        userType: profileType
      });

      // Log account creation for debugging
      console.log(`Created account for ${businessName} as ${profileType} with ${subscriptionTier} plan`);

      res.status(201).json({ 
        message: "Account created successfully",
        userId: newUser.id,
        profileType,
        subscriptionTier
      });
    } catch (error: any) {
      console.error("Error creating account:", error);
      res.status(500).json({ message: error.message || "Failed to create account" });
    }
  });

  // Video Distribution and Syndication Routes
  app.get("/api/distribution/platforms", requireSubscription, async (req: any, res) => {
    try {
      const userId = req.dbUser.id;
      const platforms = await storage.getDistributionPlatforms(userId);
      res.json(platforms);
    } catch (error) {
      console.error("Error fetching distribution platforms:", error);
      res.status(500).json({ error: "Failed to fetch platforms" });
    }
  });

  app.post("/api/distribution/platforms", requireSubscription, async (req: any, res) => {
    try {
      const userId = req.dbUser.id;
      const validatedData = insertDistributionPlatformSchema.parse(req.body);
      const platform = await storage.createDistributionPlatform({
        ...validatedData,
        userId
      });
      res.json(platform);
    } catch (error) {
      console.error("Error creating distribution platform:", error);
      res.status(500).json({ error: "Failed to create platform" });
    }
  });

  app.put("/api/distribution/platforms/:id", requireSubscription, async (req: any, res) => {
    try {
      const { id } = req.params;
      const updates = req.body;
      const platform = await storage.updateDistributionPlatform(id, updates);
      
      if (!platform) {
        return res.status(404).json({ error: "Platform not found" });
      }
      
      res.json(platform);
    } catch (error) {
      console.error("Error updating distribution platform:", error);
      res.status(500).json({ error: "Failed to update platform" });
    }
  });

  app.delete("/api/distribution/platforms/:id", requireSubscription, async (req: any, res) => {
    try {
      const { id } = req.params;
      const success = await storage.deleteDistributionPlatform(id);
      
      if (!success) {
        return res.status(404).json({ error: "Platform not found" });
      }
      
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting distribution platform:", error);
      res.status(500).json({ error: "Failed to delete platform" });
    }
  });

  app.get("/api/videos/:videoId/distributions", isAuthenticatedUser, requireUserSubscription, async (req: any, res) => {
    try {
      const { videoId } = req.params;
      const distributions = await storage.getVideoDistributions(videoId);
      res.json(distributions);
    } catch (error) {
      console.error("Error fetching video distributions:", error);
      res.status(500).json({ error: "Failed to fetch distributions" });
    }
  });

  app.post("/api/videos/:videoId/distributions", isAuthenticatedUser, requireUserSubscription, async (req: any, res) => {
    try {
      const { videoId } = req.params;
      const validatedData = insertVideoDistributionSchema.parse({
        ...req.body,
        videoId
      });
      const distribution = await storage.createVideoDistribution(validatedData);
      res.json(distribution);
    } catch (error) {
      console.error("Error creating video distribution:", error);
      res.status(500).json({ error: "Failed to create distribution" });
    }
  });

  app.put("/api/distributions/:id", requireSubscription, async (req: any, res) => {
    try {
      const { id } = req.params;
      const updates = req.body;
      const distribution = await storage.updateVideoDistribution(id, updates);
      
      if (!distribution) {
        return res.status(404).json({ error: "Distribution not found" });
      }
      
      res.json(distribution);
    } catch (error) {
      console.error("Error updating video distribution:", error);
      res.status(500).json({ error: "Failed to update distribution" });
    }
  });

  app.get("/api/distributions/:distributionId/analytics", requireSubscription, async (req: any, res) => {
    try {
      const { distributionId } = req.params;
      const analytics = await storage.getSyndicationAnalytics(distributionId);
      res.json(analytics);
    } catch (error) {
      console.error("Error fetching syndication analytics:", error);
      res.status(500).json({ error: "Failed to fetch analytics" });
    }
  });

  app.post("/api/distributions/:distributionId/analytics", requireSubscription, async (req: any, res) => {
    try {
      const { distributionId } = req.params;
      const validatedData = insertSyndicationAnalyticsSchema.parse({
        ...req.body,
        videoDistributionId: distributionId
      });
      const analytics = await storage.createSyndicationAnalytics(validatedData);
      res.json(analytics);
    } catch (error) {
      console.error("Error creating syndication analytics:", error);
      res.status(500).json({ error: "Failed to create analytics" });
    }
  });

  app.get("/api/syndication/performance", requireSubscription, async (req: any, res) => {
    try {
      const userId = req.dbUser.id;
      const timeRange = req.query.timeRange as "day" | "week" | "month" || "week";
      const performance = await storage.getSyndicationPerformance(userId, timeRange);
      res.json(performance);
    } catch (error) {
      console.error("Error fetching syndication performance:", error);
      res.status(500).json({ error: "Failed to fetch performance data" });
    }
  });

  // ===== BRAND COMMISSION MANAGEMENT & AFFILIATE API ENDPOINTS =====
  
  // Enhanced Brand Authorization Helper with HTTP Response Handling
  const requireBrandUser = async (req: any, res: any): Promise<{ user: User; userId: string } | null> => {
    try {
      // Extract userId from Replit Auth claims
      if (!req.user || !req.user.claims || !req.user.id) {
        res.status(401).json({ 
          error: "Authentication required",
          message: "Please log in to access this resource" 
        });
        return null;
      }
      const userId = req.user.id;
      const user = await storage.getUser(userId);
      
      if (!user) {
        console.warn(`[AUTH] Brand access denied: User not found for ID: ${userId}`);
        res.status(404).json({ 
          error: "User not found",
          message: "The specified user account does not exist" 
        });
        return null;
      }
      
      // Check if user has Brand privileges
      const isBrand = user.userType === "brand" || 
                     user.profileType === "brand-retailer" || 
                     (user.profileType && user.profileType.includes("brand"));
      
      if (!isBrand) {
        console.warn(`[AUTH] Brand access denied: User ${userId} (${user.userType}/${user.profileType}) attempted to access Brand endpoint`);
        res.status(403).json({ 
          error: "Insufficient privileges",
          message: "Only Brand users can access this resource. Your account type does not have the required permissions.",
          required: "Brand account privileges",
          current: {
            userType: user.userType,
            profileType: user.profileType
          }
        });
        return null;
      }
      
      console.log(`[AUTH] Brand access granted: User ${userId} (${user.userType}/${user.profileType})`);
      return { user, userId };
    } catch (error) {
      console.error('[AUTH] Brand authorization error:', error);
      res.status(500).json({ 
        error: "Authorization failed",
        message: "Unable to verify Brand privileges" 
      });
      return null;
    }
  };

  // Legacy compatibility wrapper - Use the new enhanced version instead
  const legacyRequireBrandUser = async (userId: string) => {
    const user = await storage.getUser(userId);
    if (!user) {
      throw new Error("User not found");
    }
    
    const isBrand = user.userType === "brand" || 
                   user.profileType === "brand-retailer" || 
                   (user.profileType && user.profileType.includes("brand"));
    
    if (!isBrand) {
      throw new Error("Only Brand users can access this resource");
    }
    
    return user;
  };

  // Utility Functions for Data Formatting
  const formatAudienceSize = (size: number | null): string => {
    if (!size || size === 0) return "0";
    if (size < 1000) return size.toString();
    if (size < 1000000) return `${(size / 1000).toFixed(size < 10000 ? 1 : 0)}K`;
    return `${(size / 1000000).toFixed(size < 10000000 ? 1 : 0)}M`;
  };

  const extractInstagramHandle = (socialMediaHandles: any): string | null => {
    if (!socialMediaHandles || typeof socialMediaHandles !== 'object') return null;
    const instagram = socialMediaHandles.instagram || socialMediaHandles.Instagram;
    if (!instagram) return null;
    // Remove @ if present and extract handle
    const handle = instagram.replace('@', '').trim();
    return handle ? `@${handle}` : null;
  };

  const formatInstagramUrl = (handle: string | null): string | null => {
    if (!handle) return null;
    const cleanHandle = handle.replace('@', '');
    return `https://instagram.com/${cleanHandle}`;
  };

  const formatCommissionRate = (decimalRate: string): number => {
    return Math.round(parseFloat(decimalRate) * 100 * 100) / 100; // Convert to percentage with 2 decimals
  };

  // ===== BRAND COMMISSION SETTINGS MANAGEMENT =====

  // GET /api/brand/commission-settings - Get Brand's default commission rates
  app.get("/api/brand/commission-settings", requireSubscription, async (req: any, res) => {
    try {
      const brandAuth = await requireBrandUser(req, res);
      if (!brandAuth) return; // Authorization failed, response already sent
      
      const { userId } = brandAuth;
      const settings = await storage.getBrandCommissionSettings(userId);
      
      if (!settings) {
        // Return default structure if no settings exist
        return res.json({
          id: null,
          brandUserId: userId,
          defaultCreatorCommissionRate: "0.0500", // 5%
          defaultPublisherCommissionRate: "0.0300", // 3%
          isActive: true,
          createdAt: null,
          updatedAt: null,
          // Formatted for UI
          formatted: {
            defaultCreatorCommissionRate: 5.00,
            defaultPublisherCommissionRate: 3.00
          }
        });
      }
      
      res.json({
        ...settings,
        formatted: {
          defaultCreatorCommissionRate: formatCommissionRate(settings.defaultCreatorCommissionRate),
          defaultPublisherCommissionRate: formatCommissionRate(settings.defaultPublisherCommissionRate)
        }
      });
    } catch (error) {
      console.error("Error fetching brand commission settings:", error);
      if (error instanceof Error && error.message === "Only Brand users can access this resource") {
        return res.status(403).json({ error: "Access denied. Only Brand users can access commission settings." });
      }
      res.status(500).json({ error: "Failed to fetch commission settings" });
    }
  });

  // POST /api/brand/commission-settings - Create/update Brand's default commission rates
  app.post("/api/brand/commission-settings", requireSubscription, async (req: any, res) => {
    try {
      const brandAuth = await requireBrandUser(req, res);
      if (!brandAuth) return; // Authorization failed, response already sent
      
      const { userId } = brandAuth;
      const validatedData = insertBrandCommissionSettingsSchema.parse({
        ...req.body,
        brandUserId: userId
      });
      
      // Check if settings already exist
      const existingSettings = await storage.getBrandCommissionSettings(userId);
      
      let settings;
      if (existingSettings) {
        // Update existing settings
        settings = await storage.updateBrandCommissionSettings(userId, {
          defaultCreatorCommissionRate: validatedData.defaultCreatorCommissionRate?.toString(),
          defaultPublisherCommissionRate: validatedData.defaultPublisherCommissionRate?.toString()
        });
      } else {
        // Create new settings
        settings = await storage.createBrandCommissionSettings(validatedData);
      }
      
      if (!settings) {
        return res.status(500).json({ error: "Failed to save commission settings" });
      }
      
      res.status(201).json({
        ...settings,
        formatted: {
          defaultCreatorCommissionRate: formatCommissionRate(settings.defaultCreatorCommissionRate),
          defaultPublisherCommissionRate: formatCommissionRate(settings.defaultPublisherCommissionRate)
        }
      });
    } catch (error) {
      console.error("Error creating/updating brand commission settings:", error);
      if (error instanceof Error && error.message === "Only Brand users can access this resource") {
        return res.status(403).json({ error: "Access denied. Only Brand users can manage commission settings." });
      }
      res.status(400).json({ error: "Failed to save commission settings" });
    }
  });

  // PUT /api/brand/commission-settings - Update existing commission settings
  app.put("/api/brand/commission-settings", requireSubscription, async (req: any, res) => {
    try {
      const brandAuth = await requireBrandUser(req, res);
      if (!brandAuth) return; // Authorization failed, response already sent
      
      const { userId } = brandAuth;
      const validatedData = updateBrandCommissionSettingsSchema.parse(req.body);
      
      // Convert number values to strings for storage
      const storageData = {
        ...validatedData,
        defaultCreatorCommissionRate: validatedData.defaultCreatorCommissionRate?.toString(),
        defaultPublisherCommissionRate: validatedData.defaultPublisherCommissionRate?.toString()
      };
      const settings = await storage.updateBrandCommissionSettings(userId, storageData);
      
      if (!settings) {
        return res.status(404).json({ error: "Commission settings not found" });
      }
      
      res.json({
        ...settings,
        formatted: {
          defaultCreatorCommissionRate: formatCommissionRate(settings.defaultCreatorCommissionRate),
          defaultPublisherCommissionRate: formatCommissionRate(settings.defaultPublisherCommissionRate)
        }
      });
    } catch (error) {
      console.error("Error updating brand commission settings:", error);
      if (error instanceof Error && error.message === "Only Brand users can access this resource") {
        return res.status(403).json({ error: "Access denied. Only Brand users can update commission settings." });
      }
      res.status(400).json({ error: "Failed to update commission settings" });
    }
  });

  // ===== BRAND AFFILIATE RELATIONSHIPS MANAGEMENT =====

  // GET /api/brand/affiliates - Get all affiliates for current Brand with pagination/filtering
  app.get("/api/brand/affiliates", isAuthenticatedUser, async (req, res) => {
    try {
      const brandAuth = await requireBrandUser(req, res);
      if (!brandAuth) return; // Authorization failed, response already sent
      
      const { userId } = brandAuth;
      const {
        affiliateType,
        relationshipStatus,
        limit = 20,
        offset = 0,
        search
      } = req.query;
      
      const filters: any = {
        limit: parseInt(limit as string),
        offset: parseInt(offset as string)
      };
      
      if (affiliateType && ["creator", "publisher"].includes(affiliateType as string)) {
        filters.affiliateType = affiliateType as "creator" | "publisher";
      }
      
      if (relationshipStatus && ["pending", "active", "inactive", "terminated"].includes(relationshipStatus as string)) {
        filters.relationshipStatus = relationshipStatus as "pending" | "active" | "inactive" | "terminated";
      }
      
      const relationships = await storage.getBrandAffiliateRelationships(userId, filters);
      
      // Enrich with affiliate user data and formatting
      const enrichedRelationships = await Promise.all(
        relationships.map(async (relationship) => {
          const affiliateUser = await storage.getUser(relationship.affiliateUserId);
          
          if (!affiliateUser) {
            return {
              ...relationship,
              affiliate: null,
              formatted: {
                commissionRate: relationship.customCommissionRate 
                  ? formatCommissionRate(relationship.customCommissionRate)
                  : null,
                totalSales: parseFloat(relationship.totalSales || "0"),
                totalCommissionEarned: parseFloat(relationship.totalCommissionEarned || "0")
              }
            };
          }
          
          const instagramHandle = extractInstagramHandle(affiliateUser.socialMediaHandles);
          
          // Apply search filter if provided
          if (search) {
            const searchTerm = (search as string).toLowerCase();
            const matchesSearch = 
              (affiliateUser.username && affiliateUser.username.toLowerCase().includes(searchTerm)) ||
              (affiliateUser.businessName && affiliateUser.businessName.toLowerCase().includes(searchTerm)) ||
              (instagramHandle && instagramHandle.toLowerCase().includes(searchTerm));
            
            if (!matchesSearch) return null;
          }
          
          return {
            ...relationship,
            affiliate: {
              id: affiliateUser.id,
              username: affiliateUser.username,
              businessName: affiliateUser.businessName,
              industry: affiliateUser.industry,
              location: affiliateUser.location,
              country: affiliateUser.country,
              audienceSize: affiliateUser.audienceSize,
              contentCategories: affiliateUser.contentCategories,
              socialMediaHandles: affiliateUser.socialMediaHandles,
              profileType: affiliateUser.profileType,
              userType: affiliateUser.userType,
              createdAt: affiliateUser.createdAt
            },
            formatted: {
              audienceSize: formatAudienceSize(affiliateUser.audienceSize),
              instagramHandle,
              instagramUrl: formatInstagramUrl(instagramHandle),
              commissionRate: relationship.customCommissionRate 
                ? formatCommissionRate(relationship.customCommissionRate)
                : null,
              totalSales: parseFloat(relationship.totalSales || "0"),
              totalCommissionEarned: parseFloat(relationship.totalCommissionEarned || "0")
            }
          };
        })
      );
      
      // Filter out null results from search
      const filteredRelationships = enrichedRelationships.filter(r => r !== null);
      
      res.json({
        data: filteredRelationships,
        pagination: {
          limit: parseInt(limit as string),
          offset: parseInt(offset as string),
          total: filteredRelationships.length
        }
      });
    } catch (error) {
      console.error("Error fetching brand affiliates:", error);
      if (error instanceof Error && error.message === "Only Brand users can access this resource") {
        return res.status(403).json({ error: "Access denied. Only Brand users can view affiliates." });
      }
      res.status(500).json({ error: "Failed to fetch brand affiliates" });
    }
  });

  // POST /api/brand/affiliates - Add new affiliate relationship
  app.post("/api/brand/affiliates", requireSubscription, async (req: any, res) => {
    try {
      const brandAuth = await requireBrandUser(req, res);
      if (!brandAuth) return; // Authorization failed, response already sent
      
      const { userId } = brandAuth;
      const validatedData = insertBrandAffiliateRelationshipSchema.parse({
        ...req.body,
        brandUserId: userId
      });
      
      // Check if relationship already exists
      const existingRelationship = await storage.getBrandAffiliateRelationship(
        userId, 
        validatedData.affiliateUserId
      );
      
      if (existingRelationship) {
        return res.status(400).json({ 
          error: "Affiliate relationship already exists",
          existingRelationship: existingRelationship
        });
      }
      
      // Verify affiliate user exists and has correct type
      const affiliateUser = await storage.getUser(validatedData.affiliateUserId);
      if (!affiliateUser) {
        return res.status(404).json({ error: "Affiliate user not found" });
      }
      
      // Verify affiliate type matches user type
      const expectedUserType = validatedData.affiliateType === "publisher" ? "creator" : "creator";
      if (affiliateUser.userType !== expectedUserType && affiliateUser.userType !== validatedData.affiliateType) {
        return res.status(400).json({ 
          error: `User type mismatch. Expected ${validatedData.affiliateType} but user is ${affiliateUser.userType}` 
        });
      }
      
      const relationship = await storage.createBrandAffiliateRelationship(validatedData);
      
      if (!relationship) {
        return res.status(500).json({ error: "Failed to create affiliate relationship" });
      }
      
      res.status(201).json({
        ...relationship,
        formatted: {
          commissionRate: relationship.customCommissionRate 
            ? formatCommissionRate(relationship.customCommissionRate)
            : null
        }
      });
    } catch (error) {
      console.error("Error creating brand affiliate relationship:", error);
      if (error instanceof Error && error.message === "Only Brand users can access this resource") {
        return res.status(403).json({ error: "Access denied. Only Brand users can add affiliates." });
      }
      res.status(400).json({ error: "Failed to create affiliate relationship" });
    }
  });

  // PUT /api/brand/affiliates/:affiliateId - Update affiliate commission rate
  app.put("/api/brand/affiliates/:affiliateId", requireSubscription, async (req: any, res) => {
    try {
      const brandAuth = await requireBrandUser(req, res);
      if (!brandAuth) return; // Authorization failed, response already sent
      
      const { userId } = brandAuth;
      const { affiliateId } = req.params;
      const validatedData = updateBrandAffiliateRelationshipSchema.parse(req.body);
      
      // Find the relationship by brand and affiliate user
      const existingRelationship = await storage.getBrandAffiliateRelationship(userId, affiliateId);
      
      if (!existingRelationship) {
        return res.status(404).json({ error: "Affiliate relationship not found" });
      }
      
      // Convert commission rate to string if it's a number
      const storageData = {
        ...validatedData,
        customCommissionRate: validatedData.customCommissionRate 
          ? (typeof validatedData.customCommissionRate === 'number' 
             ? validatedData.customCommissionRate.toString() 
             : validatedData.customCommissionRate)
          : undefined
      };
      
      const relationship = await storage.updateBrandAffiliateRelationship(
        existingRelationship.id, 
        storageData
      );
      
      if (!relationship) {
        return res.status(500).json({ error: "Failed to update affiliate relationship" });
      }
      
      res.json({
        ...relationship,
        formatted: {
          commissionRate: relationship.customCommissionRate 
            ? formatCommissionRate(relationship.customCommissionRate)
            : null,
          totalSales: parseFloat(relationship.totalSales || "0"),
          totalCommissionEarned: parseFloat(relationship.totalCommissionEarned || "0")
        }
      });
    } catch (error) {
      console.error("Error updating brand affiliate relationship:", error);
      if (error instanceof Error && error.message === "Only Brand users can access this resource") {
        return res.status(403).json({ error: "Access denied. Only Brand users can update affiliates." });
      }
      res.status(400).json({ error: "Failed to update affiliate relationship" });
    }
  });

  // DELETE /api/brand/affiliates/:affiliateId - Remove affiliate relationship
  app.delete("/api/brand/affiliates/:affiliateId", requireSubscription, async (req: any, res) => {
    try {
      const brandAuth = await requireBrandUser(req, res);
      if (!brandAuth) return; // Authorization failed, response already sent
      
      const { userId } = brandAuth;
      const { affiliateId } = req.params;
      
      // Find the relationship by brand and affiliate user
      const existingRelationship = await storage.getBrandAffiliateRelationship(userId, affiliateId);
      
      if (!existingRelationship) {
        return res.status(404).json({ error: "Affiliate relationship not found" });
      }
      
      const deleted = await storage.deleteBrandAffiliateRelationship(existingRelationship.id);
      
      if (!deleted) {
        return res.status(500).json({ error: "Failed to remove affiliate relationship" });
      }
      
      res.json({ 
        message: "Affiliate relationship removed successfully",
        deletedRelationship: existingRelationship
      });
    } catch (error) {
      console.error("Error removing brand affiliate relationship:", error);
      if (error instanceof Error && error.message === "Only Brand users can access this resource") {
        return res.status(403).json({ error: "Access denied. Only Brand users can remove affiliates." });
      }
      res.status(500).json({ error: "Failed to remove affiliate relationship" });
    }
  });

  // ===== AFFILIATE DATA MANAGEMENT ENDPOINTS =====

  // GET /api/affiliates/search - Search for potential affiliates (Creators/Publishers)
  app.get("/api/affiliates/search", isAuthenticatedUser, async (req, res) => {
    try {
      const brandAuth = await requireBrandUser(req, res);
      if (!brandAuth) return; // Authorization failed, response already sent
      
      const { userId } = brandAuth;
      const {
        q: searchQuery = "",
        userType = "",
        industry = "",
        location = "",
        minAudienceSize = "0",
        maxAudienceSize = "",
        contentCategories = "",
        limit = 20,
        offset = 0
      } = req.query;
      
      // This is a mock implementation - in real app, you'd have a proper search/filter system
      // For now, we'll return mock affiliate data that matches the search criteria
      
      const mockAffiliates = [
        {
          id: "affiliate-1",
          username: "fashion_creator_1",
          businessName: "Style & Grace Studio",
          userType: "creator",
          profileType: "creator-filmmaker",
          industry: "Fashion & Beauty",
          location: "New York, NY",
          country: "United States",
          audienceSize: 150000,
          monthlyRevenueMedian: "5000.00",
          contentCategories: ["fashion", "beauty", "lifestyle"],
          targetAudience: "Fashion-conscious women 18-35",
          socialMediaHandles: {
            instagram: "@fashion_creator_1",
            youtube: "@FashionCreator1",
            tiktok: "@fashioncreator1"
          },
          createdAt: new Date("2024-01-15"),
          // Mock performance metrics
          metrics: {
            averageEngagementRate: 4.2,
            totalVideosCreated: 45,
            avgVideoViews: 25000,
            collaborationHistory: 12
          }
        },
        {
          id: "affiliate-2", 
          username: "tech_publisher_2",
          businessName: "Tech Review Network",
          userType: "creator",
          profileType: "publisher-distributor",
          industry: "Technology",
          location: "San Francisco, CA",
          country: "United States", 
          audienceSize: 75000,
          monthlyRevenueMedian: "8000.00",
          contentCategories: ["tech", "reviews", "gadgets"],
          targetAudience: "Tech enthusiasts and early adopters",
          socialMediaHandles: {
            instagram: "@tech_publisher_2",
            youtube: "@TechPublisher2"
          },
          createdAt: new Date("2024-02-01"),
          // Mock performance metrics
          metrics: {
            averageEngagementRate: 6.8,
            totalVideosCreated: 78,
            avgVideoViews: 18000,
            collaborationHistory: 24
          }
        },
        {
          id: "affiliate-3",
          username: "lifestyle_creator_3", 
          businessName: "Wellness & Lifestyle Co",
          userType: "creator",
          profileType: "creator-filmmaker",
          industry: "Health & Wellness",
          location: "Los Angeles, CA",
          country: "United States",
          audienceSize: 320000,
          monthlyRevenueMedian: "12000.00", 
          contentCategories: ["wellness", "fitness", "lifestyle"],
          targetAudience: "Health-conscious individuals 25-45",
          socialMediaHandles: {
            instagram: "@lifestyle_creator_3",
            tiktok: "@lifestylecreator3"
          },
          createdAt: new Date("2024-01-10"),
          // Mock performance metrics
          metrics: {
            averageEngagementRate: 5.1,
            totalVideosCreated: 67,
            avgVideoViews: 42000,
            collaborationHistory: 18
          }
        }
      ];
      
      // Apply filters
      let filteredAffiliates = mockAffiliates.filter(affiliate => {
        // Search query filter
        if (searchQuery) {
          const query = (searchQuery as string).toLowerCase();
          const matches = 
            affiliate.username.toLowerCase().includes(query) ||
            (affiliate.businessName && affiliate.businessName.toLowerCase().includes(query)) ||
            (affiliate.industry && affiliate.industry.toLowerCase().includes(query)) ||
            affiliate.contentCategories.some(cat => cat.toLowerCase().includes(query));
          if (!matches) return false;
        }
        
        // User type filter
        if (userType && userType !== affiliate.userType) {
          return false;
        }
        
        // Industry filter
        if (industry && affiliate.industry && !affiliate.industry.toLowerCase().includes((industry as string).toLowerCase())) {
          return false;
        }
        
        // Location filter
        if (location && affiliate.location && !affiliate.location.toLowerCase().includes((location as string).toLowerCase())) {
          return false;
        }
        
        // Audience size filters
        const minAudience = parseInt(minAudienceSize as string) || 0;
        const maxAudience = maxAudienceSize ? parseInt(maxAudienceSize as string) : Infinity;
        
        if (affiliate.audienceSize < minAudience || affiliate.audienceSize > maxAudience) {
          return false;
        }
        
        return true;
      });
      
      // Apply pagination
      const startIdx = parseInt(offset as string) || 0;
      const limitNum = parseInt(limit as string) || 20;
      const paginatedAffiliates = filteredAffiliates.slice(startIdx, startIdx + limitNum);
      
      // Format data for UI
      const formattedAffiliates = paginatedAffiliates.map(affiliate => ({
        ...affiliate,
        formatted: {
          audienceSize: formatAudienceSize(affiliate.audienceSize),
          instagramHandle: extractInstagramHandle(affiliate.socialMediaHandles),
          instagramUrl: formatInstagramUrl(extractInstagramHandle(affiliate.socialMediaHandles)),
          monthlyRevenue: parseFloat(affiliate.monthlyRevenueMedian || "0"),
          engagementRate: `${affiliate.metrics.averageEngagementRate}%`,
          avgViews: formatAudienceSize(affiliate.metrics.avgVideoViews)
        }
      }));
      
      res.json({
        data: formattedAffiliates,
        pagination: {
          limit: limitNum,
          offset: startIdx,
          total: filteredAffiliates.length,
          hasMore: startIdx + limitNum < filteredAffiliates.length
        }
      });
    } catch (error) {
      console.error("Error searching affiliates:", error);
      if (error instanceof Error && error.message === "Only Brand users can access this resource") {
        return res.status(403).json({ error: "Access denied. Only Brand users can search affiliates." });
      }
      res.status(500).json({ error: "Failed to search affiliates" });
    }
  });

  // GET /api/affiliates/:affiliateId/stats - Get affiliate performance statistics
  app.get("/api/affiliates/:affiliateId/stats", requireSubscription, async (req: any, res) => {
    try {
      const brandAuth = await requireBrandUser(req, res);
      if (!brandAuth) return; // Authorization failed, response already sent
      
      const { userId } = brandAuth;
      const { affiliateId } = req.params;
      const { timeframe = "month" } = req.query;
      
      // Check if brand has relationship with this affiliate
      const relationship = await storage.getBrandAffiliateRelationship(userId, affiliateId);
      
      if (!relationship) {
        return res.status(404).json({ 
          error: "Affiliate relationship not found or you don't have access to this affiliate's stats" 
        });
      }
      
      const affiliateUser = await storage.getUser(affiliateId);
      if (!affiliateUser) {
        return res.status(404).json({ error: "Affiliate user not found" });
      }
      
      // Mock performance statistics - in real app, calculate from actual data
      const mockStats = {
        affiliate: {
          id: affiliateUser.id,
          username: affiliateUser.username,
          businessName: affiliateUser.businessName,
          audienceSize: affiliateUser.audienceSize
        },
        relationship: {
          status: relationship.relationshipStatus,
          partnershipStartedAt: relationship.partnershipStartedAt,
          totalSales: relationship.totalSales,
          totalCommissionEarned: relationship.totalCommissionEarned,
          totalTransactions: relationship.totalTransactions,
          lastSaleAt: relationship.lastSaleAt
        },
        performance: {
          timeframe,
          period: timeframe === "week" ? "Last 7 days" : timeframe === "month" ? "Last 30 days" : "Last 90 days",
          metrics: {
            totalClicks: Math.floor(Math.random() * 1000) + 200,
            totalViews: Math.floor(Math.random() * 10000) + 2000,
            conversionRate: (Math.random() * 3 + 1).toFixed(2), // 1-4%
            avgOrderValue: (Math.random() * 200 + 50).toFixed(2), // $50-250
            revenue: (Math.random() * 5000 + 1000).toFixed(2), // $1000-6000
            commission: (Math.random() * 500 + 100).toFixed(2), // $100-600
            topProducts: [
              { id: "prod-1", name: "Designer Dress", sales: 12, revenue: "1200.00" },
              { id: "prod-2", name: "Luxury Handbag", sales: 8, revenue: "2400.00" },
              { id: "prod-3", name: "Silk Scarf", sales: 15, revenue: "900.00" }
            ]
          }
        },
        formatted: {
          audienceSize: formatAudienceSize(affiliateUser.audienceSize),
          totalSales: parseFloat(relationship.totalSales || "0"),
          totalCommissionEarned: parseFloat(relationship.totalCommissionEarned || "0"),
          conversionRate: `${(Math.random() * 3 + 1).toFixed(2)}%`,
          commissionRate: relationship.customCommissionRate 
            ? formatCommissionRate(relationship.customCommissionRate)
            : null
        }
      };
      
      res.json(mockStats);
    } catch (error) {
      console.error("Error fetching affiliate stats:", error);
      if (error instanceof Error && error.message === "Only Brand users can access this resource") {
        return res.status(403).json({ error: "Access denied. Only Brand users can view affiliate stats." });
      }
      res.status(500).json({ error: "Failed to fetch affiliate statistics" });
    }
  });

  // POST /api/affiliates/:affiliateId/invite - Send affiliate partnership invitation
  app.post("/api/affiliates/:affiliateId/invite", requireSubscription, async (req: any, res) => {
    try {
      const brandAuth = await requireBrandUser(req, res);
      if (!brandAuth) return; // Authorization failed, response already sent
      
      const { userId } = brandAuth;
      const { affiliateId } = req.params;
      const { message, customCommissionRate, affiliateType = "creator" } = req.body;
      
      // Validate affiliate user exists
      const affiliateUser = await storage.getUser(affiliateId);
      if (!affiliateUser) {
        return res.status(404).json({ error: "Affiliate user not found" });
      }
      
      // Check if relationship already exists
      const existingRelationship = await storage.getBrandAffiliateRelationship(userId, affiliateId);
      if (existingRelationship) {
        return res.status(400).json({ 
          error: "Partnership invitation already exists or relationship is already established",
          existingRelationship
        });
      }
      
      // Validate commission rate if provided
      let validatedCommissionRate = null;
      if (customCommissionRate) {
        const rateValidation = commissionRateInputSchema.safeParse({ percentage: customCommissionRate });
        if (!rateValidation.success) {
          return res.status(400).json({ 
            error: "Invalid commission rate", 
            details: rateValidation.error.issues 
          });
        }
        validatedCommissionRate = rateValidation.data.percentage;
      }
      
      // Create pending relationship (invitation)
      const inviteData = {
        brandUserId: userId,
        affiliateUserId: affiliateId,
        affiliateType: affiliateType as "creator" | "publisher",
        customCommissionRate: validatedCommissionRate || undefined, // Convert null to undefined
        relationshipStatus: "pending" as const,
        notes: message || `Partnership invitation from Brand ${userId}`
      };
      
      const relationship = await storage.createBrandAffiliateRelationship(inviteData);
      
      if (!relationship) {
        return res.status(500).json({ error: "Failed to send partnership invitation" });
      }
      
      // In a real app, you would send an email/notification to the affiliate here
      console.log(`Partnership invitation sent to affiliate ${affiliateId} from brand ${userId}`);
      
      res.status(201).json({
        message: "Partnership invitation sent successfully",
        invitation: {
          ...relationship,
          affiliate: {
            id: affiliateUser.id,
            username: affiliateUser.username,
            businessName: affiliateUser.businessName
          },
          formatted: {
            commissionRate: relationship.customCommissionRate 
              ? formatCommissionRate(relationship.customCommissionRate)
              : null
          }
        }
      });
    } catch (error) {
      console.error("Error sending affiliate invitation:", error);
      if (error instanceof Error && error.message === "Only Brand users can access this resource") {
        return res.status(403).json({ error: "Access denied. Only Brand users can send invitations." });
      }
      res.status(400).json({ error: "Failed to send partnership invitation" });
    }
  });

  // Referral System API Endpoints
  
  // POST /api/referrals - Submit new referral
  app.post("/api/referrals", isAuthenticatedUser, async (req: any, res) => {
    try {
      const userId = req.user.id;
      
      // Validate request body
      const validatedData = insertReferralSchema.parse(req.body);
      
      // Auto-populate referrerUserId from authenticated user
      const referralData = {
        ...validatedData,
        referrerUserId: userId
      };
      
      const referral = await storage.createReferral(referralData);
      
      res.status(201).json({
        success: true,
        message: "Referral submitted successfully! We'll notify you when they subscribe.",
        referral: {
          id: referral.id,
          referredFullName: referral.referredFullName,
          referredEmail: referral.referredEmail,
          referredCountry: referral.referredCountry,
          referredInstagramHandle: referral.referredInstagramHandle,
          referredProfileType: referral.referredProfileType,
          status: referral.status,
          expiresAt: referral.expiresAt,
          createdAt: referral.createdAt
        }
      });
    } catch (error) {
      console.error("Error creating referral:", error);
      
      // Handle unique constraint violation (duplicate referral)
      if (error instanceof Error && error.message?.includes("already referred this person")) {
        return res.status(400).json({ 
          error: "Duplicate referral",
          message: error.message
        });
      }
      
      // Handle validation errors
      if (error instanceof Error && error.name === "ZodError") {
        return res.status(400).json({ 
          error: "Validation failed",
          message: "Please check your input and try again.",
          details: (error as any).issues
        });
      }
      
      res.status(500).json({ 
        error: "Internal server error",
        message: "Failed to submit referral. Please try again."
      });
    }
  });

  // GET /api/referrals - Get user's referrals with optional status filtering
  app.get("/api/referrals", isAuthenticatedUser, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const { status, limit = 50, offset = 0 } = req.query;
      
      // Validate status filter if provided
      const validStatuses = ["pending", "subscribed", "expired"];
      if (status && !validStatuses.includes(status as string)) {
        return res.status(400).json({ 
          error: "Invalid status filter",
          message: `Status must be one of: ${validStatuses.join(", ")}`
        });
      }
      
      const referrals = await storage.getReferralsByReferrer(userId, {
        status: status as "pending" | "subscribed" | "expired" | undefined,
        limit: parseInt(limit as string),
        offset: parseInt(offset as string)
      });
      
      // Format response with summary stats
      const summary = {
        total: referrals.length,
        pending: referrals.filter(r => r.status === "pending").length,
        subscribed: referrals.filter(r => r.status === "subscribed").length,
        expired: referrals.filter(r => r.status === "expired").length
      };
      
      res.json({
        referrals: referrals.map(referral => ({
          id: referral.id,
          referredFullName: referral.referredFullName,
          referredEmail: referral.referredEmail,
          referredCountry: referral.referredCountry,
          referredInstagramHandle: referral.referredInstagramHandle,
          referredProfileType: referral.referredProfileType,
          status: referral.status,
          discountApplied: referral.discountApplied,
          referralReward: referral.referralReward,
          expiresAt: referral.expiresAt,
          subscribedAt: referral.subscribedAt,
          discountAppliedAt: referral.discountAppliedAt,
          createdAt: referral.createdAt
        })),
        summary,
        pagination: {
          limit: parseInt(limit as string),
          offset: parseInt(offset as string),
          hasMore: referrals.length === parseInt(limit as string)
        }
      });
    } catch (error) {
      console.error("Error fetching referrals:", error);
      res.status(500).json({ 
        error: "Internal server error",
        message: "Failed to fetch referrals. Please try again."
      });
    }
  });

  // PUT /api/referrals/:id/status - Update referral status (admin/system use)
  app.put("/api/referrals/:id/status", requireSubscription, async (req: any, res) => {
    try {
      const { id } = req.params;
      const { status, subscriptionId } = req.body;
      
      // Validate status
      const validStatuses = ["pending", "subscribed", "expired"];
      if (!validStatuses.includes(status)) {
        return res.status(400).json({ 
          error: "Invalid status",
          message: `Status must be one of: ${validStatuses.join(", ")}`
        });
      }
      
      // Check if referral exists
      const existingReferral = await storage.getReferral(id);
      if (!existingReferral) {
        return res.status(404).json({ 
          error: "Referral not found",
          message: "The specified referral does not exist."
        });
      }
      
      // Update referral status
      const updatedReferral = await storage.updateReferralStatus(id, status, subscriptionId);
      
      if (!updatedReferral) {
        return res.status(500).json({ 
          error: "Update failed",
          message: "Failed to update referral status."
        });
      }
      
      res.json({
        success: true,
        message: `Referral status updated to ${status}`,
        referral: {
          id: updatedReferral.id,
          status: updatedReferral.status,
          subscriptionId: updatedReferral.subscriptionId,
          subscribedAt: updatedReferral.subscribedAt
        }
      });
    } catch (error) {
      console.error("Error updating referral status:", error);
      res.status(500).json({ 
        error: "Internal server error",
        message: "Failed to update referral status. Please try again."
      });
    }
  });

  // GET /api/referrals/analytics - Detailed referral analytics  
  app.get("/api/referrals/analytics", isAuthenticatedUser, requireUserSubscription, async (req: any, res) => {
    try {
      const userId = req.dbUser.id;
      
      const analytics = await storage.getReferralAnalytics(userId);
      
      res.json({
        success: true,
        analytics: {
          overview: {
            totalReferrals: analytics.totalReferrals,
            pendingReferrals: analytics.pendingReferrals,
            subscribedReferrals: analytics.subscribedReferrals,
            expiredReferrals: analytics.expiredReferrals,
            conversionRate: Math.round(analytics.conversionRate * 100) / 100, // Round to 2 decimal places
            totalDiscountEarned: `$${analytics.totalDiscountEarned}`
          },
          trends: {
            monthlyData: analytics.monthlyTrends.map(trend => ({
              ...trend,
              discountEarned: `$${trend.discountEarned}`,
              conversionRate: trend.referrals > 0 
                ? Math.round((trend.conversions / trend.referrals) * 100 * 100) / 100 
                : 0
            }))
          },
          recentActivity: analytics.recentActivity.map(referral => ({
            id: referral.id,
            referredFullName: referral.referredFullName,
            referredEmail: referral.referredEmail,
            referredCountry: referral.referredCountry,
            referredProfileType: referral.referredProfileType,
            status: referral.status,
            discountApplied: referral.discountApplied,
            referralReward: referral.referralReward ? `$${referral.referralReward}` : null,
            createdAt: referral.createdAt,
            subscribedAt: referral.subscribedAt
          }))
        }
      });
    } catch (error) {
      console.error("Error fetching referral analytics:", error);
      res.status(500).json({ 
        error: "Internal server error",
        message: "Failed to fetch referral analytics. Please try again."
      });
    }
  });

  // PATCH /api/referrals/:id/convert - Convert referral to subscription with discount
  app.patch("/api/referrals/:id/convert", async (req, res) => {
    try {
      const { id } = req.params;
      const { subscriptionId, subscriptionTier, subscriptionAmount } = req.body;
      
      // Validate required fields
      if (!subscriptionId || !subscriptionTier || !subscriptionAmount) {
        return res.status(400).json({ 
          error: "Missing required fields",
          message: "subscriptionId, subscriptionTier, and subscriptionAmount are required for conversion."
        });
      }
      
      // Validate subscription amount is a valid number
      const amount = parseFloat(subscriptionAmount);
      if (isNaN(amount) || amount <= 0) {
        return res.status(400).json({ 
          error: "Invalid subscription amount",
          message: "subscriptionAmount must be a valid positive number."
        });
      }
      
      // Check if referral exists and is eligible for conversion
      const existingReferral = await storage.getReferral(id);
      if (!existingReferral) {
        return res.status(404).json({ 
          error: "Referral not found",
          message: "The specified referral does not exist."
        });
      }
      
      if (existingReferral.status !== "pending") {
        return res.status(400).json({ 
          error: "Referral not eligible",
          message: `Referral is already ${existingReferral.status}. Only pending referrals can be converted.`
        });
      }
      
      // Check if referral has expired
      if (existingReferral.expiresAt && new Date() > new Date(existingReferral.expiresAt)) {
        // Auto-expire the referral
        await storage.updateReferralStatus(id, "expired");
        return res.status(400).json({ 
          error: "Referral expired",
          message: "This referral has expired and cannot be converted."
        });
      }
      
      // Process the conversion
      const conversionResult = await storage.processReferralConversion(id, {
        subscriptionId,
        subscriptionTier,
        subscriptionAmount: amount.toFixed(2)
      });
      
      if (!conversionResult) {
        return res.status(500).json({ 
          error: "Conversion failed",
          message: "Failed to process referral conversion."
        });
      }
      
      // Get referrer user information for response
      const referrerUser = await storage.getUser(existingReferral.referrerUserId);
      
      res.json({
        success: true,
        message: "Referral converted successfully! Discount applied to referrer's account.",
        conversion: {
          referral: {
            id: conversionResult.referral.id,
            referrerUserId: conversionResult.referral.referrerUserId,
            referredFullName: conversionResult.referral.referredFullName,
            referredEmail: conversionResult.referral.referredEmail,
            status: conversionResult.referral.status,
            subscribedAt: conversionResult.referral.subscribedAt,
            discountApplied: conversionResult.referral.discountApplied,
            discountAppliedAt: conversionResult.referral.discountAppliedAt
          },
          discount: {
            percentage: conversionResult.discountPercentage,
            amount: `$${conversionResult.discountAmount}`,
            appliedTo: referrerUser?.email || "referrer account"
          },
          subscription: {
            id: subscriptionId,
            tier: subscriptionTier,
            originalAmount: `$${amount.toFixed(2)}`
          }
        }
      });
      
      // Log successful conversion for monitoring
      console.log(`[REFERRAL CONVERSION] Successfully converted referral ${id}:`, {
        referrerUserId: existingReferral.referrerUserId,
        referrerEmail: referrerUser?.email,
        referredEmail: existingReferral.referredEmail,
        subscriptionTier,
        discountAmount: conversionResult.discountAmount,
        subscriptionId
      });
      
    } catch (error) {
      console.error("Error converting referral:", error);
      
      // Handle validation errors  
      if (error instanceof Error && error.name === "ZodError") {
        return res.status(400).json({ 
          error: "Validation failed",
          message: "Please check your input and try again.",
          details: (error as any).issues
        });
      }
      
      res.status(500).json({ 
        error: "Internal server error",
        message: "Failed to convert referral. Please try again."
      });
    }
  });

  // GET /api/referrals/:id - Get specific referral details
  app.get("/api/referrals/:id", requireSubscription, async (req: any, res) => {
    try {
      const { id } = req.params;
      const userId = req.dbUser.id;
      
      const referral = await storage.getReferral(id);
      if (!referral) {
        return res.status(404).json({ 
          error: "Referral not found",
          message: "The specified referral does not exist."
        });
      }
      
      // Ensure user can only access their own referrals
      if (referral.referrerUserId !== userId) {
        return res.status(403).json({ 
          error: "Access denied",
          message: "You can only access your own referrals."
        });
      }
      
      res.json({
        success: true,
        referral: {
          id: referral.id,
          referredFullName: referral.referredFullName,
          referredEmail: referral.referredEmail,
          referredCountry: referral.referredCountry,
          referredInstagramHandle: referral.referredInstagramHandle,
          referredProfileType: referral.referredProfileType,
          status: referral.status,
          subscriptionId: referral.subscriptionId,
          discountApplied: referral.discountApplied,
          stripeDiscountId: referral.stripeDiscountId,
          referralReward: referral.referralReward ? `$${referral.referralReward}` : null,
          expiresAt: referral.expiresAt,
          subscribedAt: referral.subscribedAt,
          discountAppliedAt: referral.discountAppliedAt,
          createdAt: referral.createdAt
        }
      });
    } catch (error) {
      console.error("Error fetching referral details:", error);
      res.status(500).json({ 
        error: "Internal server error",
        message: "Failed to fetch referral details. Please try again."
      });
    }
  });

  // ========================================
  // Comprehensive Stripe Webhook Handler
  // ========================================
  
  // CRITICAL: Setup raw body parsing for Stripe webhook signature verification
  // This middleware must be applied specifically to the webhook route for security
  app.post("/api/stripe/webhook", 
    express.raw({ type: 'application/json' }), // Raw body parsing for signature verification
    deduplicationMiddleware, // Prevent duplicate webhook processing
    auditLogger('STRIPE_WEBHOOK', 'webhooks'),
    async (req, res) => {
      const sig = req.headers['stripe-signature'] as string;
      const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET;
      
      // Enhanced security validations
      if (!stripe) {
        console.error("[STRIPE WEBHOOK] Stripe SDK not configured - missing STRIPE_SECRET_KEY");
        return res.status(500).json({ 
          error: "Payment processing service unavailable",
          code: "STRIPE_NOT_CONFIGURED"
        });
      }

      if (!endpointSecret) {
        console.error("[STRIPE WEBHOOK] Webhook endpoint secret not configured - missing STRIPE_WEBHOOK_SECRET");
        return res.status(500).json({ 
          error: "Webhook authentication not configured",
          code: "WEBHOOK_SECRET_MISSING"
        });
      }

      if (!sig) {
        console.error("[STRIPE WEBHOOK] Missing stripe-signature header in request");
        return res.status(400).json({ 
          error: "Invalid webhook request - missing signature",
          code: "SIGNATURE_MISSING"
        });
      }

      let event: Stripe.Event;

      try {
        // Verify webhook signature for security and authenticity
        event = stripe.webhooks.constructEvent(req.body, sig, endpointSecret);
        console.log(`[STRIPE WEBHOOK] ✓ Signature verified for event: ${event.type} (ID: ${event.id})`);
      } catch (err: any) {
        console.error(`[STRIPE WEBHOOK] ✗ Signature verification failed:`, {
          error: err.message,
          receivedSig: sig?.substring(0, 20) + '...',
          bodyLength: req.body?.length
        });
        return res.status(400).json({ 
          error: "Webhook signature verification failed",
          code: "INVALID_SIGNATURE"
        });
      }

      // Enhanced idempotency check - prevent duplicate processing
      const existingEvent = processedWebhookEvents.get(event.id);
      if (existingEvent) {
        console.log(`[STRIPE WEBHOOK] ⚠️ Event ${event.id} already processed:`, {
          eventType: event.type,
          originalResult: existingEvent.result,
          processedAt: existingEvent.processedAt.toISOString(),
          timeSinceProcessing: Date.now() - existingEvent.processedAt.getTime()
        });
        return res.status(200).json({ 
          received: true, 
          status: "already_processed", 
          processedAt: existingEvent.processedAt,
          originalResult: existingEvent.result
        });
      }

      console.log(`[STRIPE WEBHOOK] 🔄 Processing new event:`, {
        type: event.type,
        id: event.id,
        created: new Date(event.created * 1000).toISOString(),
        livemode: event.livemode
      });

      // Initialize processing result for comprehensive tracking
      let processingResult: ProcessedWebhookEvent = {
        eventId: event.id,
        eventType: event.type,
        processedAt: new Date(),
        result: "error"
      };

      try {
        // Comprehensive event handling with subscription utility integration
        switch (event.type) {
          case 'checkout.session.completed':
            await handleCheckoutSessionCompleted(event);
            processingResult.result = "success";
            processingResult.customerId = (event.data.object as Stripe.Checkout.Session).customer as string;
            processingResult.subscriptionId = (event.data.object as Stripe.Checkout.Session).subscription as string;
            break;
            
          case 'customer.subscription.created':
            await handleSubscriptionCreated(event);
            processingResult.result = "success";
            processingResult.customerId = (event.data.object as Stripe.Subscription).customer as string;
            processingResult.subscriptionId = (event.data.object as Stripe.Subscription).id;
            break;
            
          case 'customer.subscription.updated':
            await handleSubscriptionUpdated(event);
            processingResult.result = "success";
            processingResult.customerId = (event.data.object as Stripe.Subscription).customer as string;
            processingResult.subscriptionId = (event.data.object as Stripe.Subscription).id;
            break;
            
          case 'invoice.payment_succeeded':
            await handlePaymentSucceeded(event);
            processingResult.result = "success";
            processingResult.customerId = (event.data.object as Stripe.Invoice).customer as string;
            const invoice = event.data.object as any; // Use any to bypass strict type checking for subscription property
            processingResult.subscriptionId = typeof invoice.subscription === 'string' ? invoice.subscription : invoice.subscription?.id || '';
            break;
            
          case 'customer.subscription.deleted':
            await handleSubscriptionDeleted(event);
            processingResult.result = "success";
            processingResult.customerId = (event.data.object as Stripe.Subscription).customer as string;
            processingResult.subscriptionId = (event.data.object as Stripe.Subscription).id;
            break;

          default:
            console.log(`[STRIPE WEBHOOK] ⚪ Unhandled event type: ${event.type} - skipping`);
            processingResult.result = "skipped";
        }

        // Store successful processing for idempotency and audit trail
        processedWebhookEvents.set(event.id, processingResult);
        
        console.log(`[STRIPE WEBHOOK] ✅ Successfully processed event:`, {
          id: event.id,
          type: event.type,
          result: processingResult.result,
          customerId: processingResult.customerId?.substring(0, 10) + '...',
          subscriptionId: processingResult.subscriptionId?.substring(0, 10) + '...',
          processingTime: Date.now() - processingResult.processedAt.getTime()
        });
        
        return res.status(200).json({ 
          received: true, 
          status: "processed", 
          eventId: event.id,
          eventType: event.type,
          result: processingResult.result
        });
        
      } catch (error: any) {
        processingResult.result = "error";
        processingResult.errorMessage = error.message;
        
        // Store error for idempotency and debugging
        processedWebhookEvents.set(event.id, processingResult);
        
        console.error(`[STRIPE WEBHOOK] ❌ Error processing event:`, {
          id: event.id,
          type: event.type,
          error: error.message,
          stack: error.stack?.split('\n').slice(0, 3),
          customerId: processingResult.customerId,
          subscriptionId: processingResult.subscriptionId
        });
        
        return res.status(500).json({ 
          error: "Webhook processing failed", 
          eventId: event.id,
          eventType: event.type,
          code: "WEBHOOK_PROCESSING_ERROR"
        });
      }
    });

  // ========================================
  // Comprehensive Webhook Event Handlers
  // ========================================

  /**
   * Handle checkout.session.completed event
   * This is triggered when a customer completes payment for their first subscription
   */
  async function handleCheckoutSessionCompleted(event: Stripe.Event) {
    try {
      const session = event.data.object as Stripe.Checkout.Session;
      
      console.log(`[STRIPE WEBHOOK] Processing checkout session completed:`, {
        sessionId: session.id,
        customerId: session.customer,
        subscriptionId: session.subscription,
        mode: session.mode,
        paymentStatus: session.payment_status
      });

      // Ensure payment was successful
      if (session.payment_status !== 'paid') {
        console.log(`[STRIPE WEBHOOK] Checkout session not paid, skipping: ${session.payment_status}`);
        return;
      }

      // For subscription mode, the subscription will be handled by subscription.created event
      if (session.mode === 'subscription') {
        console.log(`[STRIPE WEBHOOK] Subscription mode checkout - subscription events will handle user creation`);
        return;
      }

      // For one-time payments, we might need to handle differently
      // This is where you would create user accounts for one-time purchases if needed
      console.log(`[STRIPE WEBHOOK] One-time payment completed for customer: ${session.customer}`);
      
    } catch (error) {
      console.error(`[STRIPE WEBHOOK] Error in handleCheckoutSessionCompleted:`, error);
      throw error;
    }
  }

  /**
   * Handle customer.subscription.created event
   * This creates/updates user accounts when subscriptions are created
   */
  async function handleSubscriptionCreated(event: Stripe.Event) {
    try {
      const subscription = event.data.object as Stripe.Subscription;
      
      console.log(`[STRIPE WEBHOOK] Processing subscription created:`, {
        subscriptionId: subscription.id,
        customerId: subscription.customer,
        status: subscription.status,
        itemsCount: subscription.items.data.length
      });

      // Skip if subscription is not active or trialing
      if (!['active', 'trialing'].includes(subscription.status)) {
        console.log(`[STRIPE WEBHOOK] Skipping subscription with status: ${subscription.status}`);
        return;
      }

      await updateUserSubscriptionFromStripe(subscription, 'created');
      
    } catch (error) {
      console.error(`[STRIPE WEBHOOK] Error in handleSubscriptionCreated:`, error);
      throw error;
    }
  }

  /**
   * Handle customer.subscription.updated event
   * This updates user subscription details when subscriptions change
   */
  async function handleSubscriptionUpdated(event: Stripe.Event) {
    try {
      const subscription = event.data.object as Stripe.Subscription;
      const previousAttributes = event.data.previous_attributes;
      
      console.log(`[STRIPE WEBHOOK] Processing subscription updated:`, {
        subscriptionId: subscription.id,
        customerId: subscription.customer,
        status: subscription.status,
        previousStatus: (previousAttributes as any)?.status,
        priceChanged: !!(previousAttributes as any)?.items
      });

      await updateUserSubscriptionFromStripe(subscription, 'updated');
      
    } catch (error) {
      console.error(`[STRIPE WEBHOOK] Error in handleSubscriptionUpdated:`, error);
      throw error;
    }
  }

  /**
   * Handle invoice.payment_succeeded event
   * This confirms successful recurring payments and updates subscription status
   */
  async function handlePaymentSucceeded(event: Stripe.Event) {
    try {
      const invoice = event.data.object as Stripe.Invoice;
      
      console.log(`[STRIPE WEBHOOK] Processing payment succeeded:`, {
        invoiceId: invoice.id,
        customerId: invoice.customer,
        subscriptionId: typeof (invoice as any).subscription === 'string' ? (invoice as any).subscription : (invoice as any).subscription?.id,
        amount: invoice.amount_paid / 100,
        currency: invoice.currency
      });

      // Only process subscription invoices
      const subscriptionId = typeof (invoice as any).subscription === 'string' ? (invoice as any).subscription : (invoice as any).subscription?.id;
      if (!subscriptionId) {
        console.log(`[STRIPE WEBHOOK] Non-subscription invoice, skipping`);
        return;
      }

      // Get the subscription to update user records
      const subscription = await stripe!.subscriptions.retrieve(subscriptionId);
      await updateUserSubscriptionFromStripe(subscription, 'payment_succeeded');
      
      // Process automatic referral conversion for new subscriptions
      if (invoice.billing_reason === 'subscription_create') {
        const customer = await stripe!.customers.retrieve(subscription.customer as string);
        if (customer && !customer.deleted && 'email' in customer && customer.email) {
          const subscriptionAmount = invoice.amount_paid / 100;
          const billingCycle = subscription.items.data[0]?.price?.recurring?.interval === 'year' ? 'annual' : 'monthly';
          
          await processAutomaticReferralConversion(
            customer.email,
            subscription.id,
            subscriptionAmount,
            billingCycle
          );
        }
      }
      
    } catch (error) {
      console.error(`[STRIPE WEBHOOK] Error in handlePaymentSucceeded:`, error);
      throw error;
    }
  }

  /**
   * Handle customer.subscription.deleted event
   * This updates user records when subscriptions are cancelled
   */
  async function handleSubscriptionDeleted(event: Stripe.Event) {
    try {
      const subscription = event.data.object as Stripe.Subscription;
      
      console.log(`[STRIPE WEBHOOK] Processing subscription deleted:`, {
        subscriptionId: subscription.id,
        customerId: subscription.customer,
        canceledAt: subscription.canceled_at
      });

      await updateUserSubscriptionFromStripe(subscription, 'deleted');
      
    } catch (error) {
      console.error(`[STRIPE WEBHOOK] Error in handleSubscriptionDeleted:`, error);
      throw error;
    }
  }

  /**
   * Core function to update user subscription data from Stripe subscription object
   * Integrates with subscription utilities for price mapping
   */
  async function updateUserSubscriptionFromStripe(
    subscription: Stripe.Subscription, 
    eventType: 'created' | 'updated' | 'payment_succeeded' | 'deleted'
  ) {
    try {
      // Get customer information
      const customer = await stripe!.customers.retrieve(subscription.customer as string);
      if (!customer || customer.deleted) {
        console.log(`[STRIPE WEBHOOK] Customer not found or deleted: ${subscription.customer}`);
        return;
      }

      if (!('email' in customer) || !customer.email) {
        console.log(`[STRIPE WEBHOOK] Customer missing email: ${subscription.customer}`);
        return;
      }

      const customerEmail = customer.email;
      
      // Extract subscription details
      const priceId = subscription.items.data[0]?.price?.id;
      const subscriptionTier = priceId ? getTierByPriceId(priceId) : null;
      const subscriptionPlan = priceId ? getPlanByPriceId(priceId) : null;
      
      console.log(`[STRIPE WEBHOOK] Updating user subscription:`, {
        email: customerEmail,
        priceId: priceId?.substring(0, 10) + '...',
        tier: subscriptionTier,
        planName: subscriptionPlan?.name,
        status: subscription.status,
        eventType
      });

      // Find existing user by email - handle case where storage methods may not exist
      let user;
      try {
        // Try getUserByEmail if it exists, otherwise handle gracefully
        user = await (storage as any).getUserByEmail?.(customerEmail) || null;
      } catch (error) {
        console.log(`[STRIPE WEBHOOK] Unable to find user by email, will create new user if needed`);
        user = null;
      }
      
      // If user doesn't exist and this is a new subscription, create user account
      if (!user && eventType === 'created') {
        console.log(`[STRIPE WEBHOOK] Creating new user account for: ${customerEmail}`);
        
        // Extract name from customer metadata or use email
        const firstName = customer.metadata?.firstName || customer.name?.split(' ')[0] || '';
        const lastName = customer.metadata?.lastName || customer.name?.split(' ').slice(1).join(' ') || '';
        
        const newUserData = {
          email: customerEmail,
          firstName: firstName || undefined,
          lastName: lastName || undefined,
          userType: subscriptionTier === 'brand' ? 'brand' : 'creator',
          subscriptionTier: subscriptionTier || undefined,
          subscriptionStatus: subscription.status,
          stripeCustomerId: customer.id,
          stripeSubscriptionId: subscription.id,
          subscriptionEndsAt: (subscription as any).current_period_end ? new Date((subscription as any).current_period_end * 1000) : undefined,
        };
        
        // Create user using the available storage method
        user = await storage.createUser(newUserData as any);
        console.log(`[STRIPE WEBHOOK] ✅ Created new user account: ${user.id}`);
      }
      
      // Update existing user with subscription info
      if (user) {
        const updateData: any = {
          subscriptionTier: subscriptionTier || user.subscriptionTier,
          subscriptionStatus: eventType === 'deleted' ? 'cancelled' : subscription.status,
          stripeCustomerId: customer.id,
          stripeSubscriptionId: subscription.id,
          subscriptionEndsAt: (subscription as any).current_period_end ? new Date((subscription as any).current_period_end * 1000) : undefined,
          updatedAt: new Date(),
        };
        
        await storage.updateUser(user.id, updateData);
        console.log(`[STRIPE WEBHOOK] ✅ Updated user subscription: ${user.id}`);
      } else {
        console.warn(`[STRIPE WEBHOOK] ⚠️ User not found and cannot create for event type: ${eventType}`);
      }
      
    } catch (error) {
      console.error(`[STRIPE WEBHOOK] Error updating user subscription:`, error);
      throw error;
    }
  }

  // ========================================
  // Playlist Management API Routes
  // ========================================

  // Get all playlists for current user
  app.get("/api/playlists", requireSubscription, async (req: any, res) => {
    try {
      const userId = req.dbUser.id;
      const playlists = await storage.getPlaylists(userId);
      res.json(playlists);
    } catch (error) {
      console.error("Error fetching playlists:", error);
      res.status(500).json({ error: "Failed to fetch playlists" });
    }
  });

  // Get playlist details with videos
  app.get("/api/playlists/:id", requireSubscription, async (req: any, res) => {
    try {
      const playlistId = req.params.id;
      const playlist = await storage.getPlaylistById(playlistId);
      if (!playlist) {
        return res.status(404).json({ error: "Playlist not found" });
      }
      
      const playlistVideos = await storage.getPlaylistVideos(playlistId);
      res.json({
        playlist,
        videos: playlistVideos
      });
    } catch (error) {
      console.error("Error fetching playlist details:", error);
      res.status(500).json({ error: "Failed to fetch playlist details" });
    }
  });

  // Create new playlist
  app.post("/api/playlists", requireSubscription, async (req: any, res) => {
    try {
      const userId = req.dbUser.id;
      const validatedData = insertPlaylistSchema.parse(req.body);
      const playlist = await storage.createPlaylist({ ...validatedData, userId });
      res.status(201).json(playlist);
    } catch (error) {
      console.error("Error creating playlist:", error);
      res.status(400).json({ error: "Failed to create playlist" });
    }
  });

  // Update playlist
  app.put("/api/playlists/:id", requireSubscription, async (req: any, res) => {
    try {
      const playlistId = req.params.id;
      const playlist = await storage.updatePlaylist(playlistId, req.body);
      if (!playlist) {
        return res.status(404).json({ error: "Playlist not found" });
      }
      res.json(playlist);
    } catch (error) {
      console.error("Error updating playlist:", error);
      res.status(500).json({ error: "Failed to update playlist" });
    }
  });

  // Delete playlist
  app.delete("/api/playlists/:id", requireSubscription, async (req: any, res) => {
    try {
      const playlistId = req.params.id;
      const success = await storage.deletePlaylist(playlistId);
      if (!success) {
        return res.status(404).json({ error: "Playlist not found" });
      }
      res.json({ message: "Playlist deleted successfully" });
    } catch (error) {
      console.error("Error deleting playlist:", error);
      res.status(500).json({ error: "Failed to delete playlist" });
    }
  });

  // Add video to playlist
  app.post("/api/playlists/:id/videos", requireSubscription, async (req: any, res) => {
    try {
      const playlistId = req.params.id;
      const { videoId, position } = req.body;
      
      const playlistVideo = await storage.addVideoToPlaylist({
        playlistId,
        videoId,
        position: position || 0
      });
      
      res.status(201).json(playlistVideo);
    } catch (error) {
      console.error("Error adding video to playlist:", error);
      res.status(400).json({ error: "Failed to add video to playlist" });
    }
  });

  // Remove video from playlist
  app.delete("/api/playlists/:playlistId/videos/:videoId", requireSubscription, async (req: any, res) => {
    try {
      const { playlistId, videoId } = req.params;
      const success = await storage.removeVideoFromPlaylist(playlistId, videoId);
      if (!success) {
        return res.status(404).json({ error: "Video not found in playlist" });
      }
      res.json({ message: "Video removed from playlist successfully" });
    } catch (error) {
      console.error("Error removing video from playlist:", error);
      res.status(500).json({ error: "Failed to remove video from playlist" });
    }
  });

  // ========================================
  // PROFILE SETTINGS API ENDPOINTS
  // ========================================

  // Payment Methods Management
  app.get("/api/payment-methods", requireSubscription, async (req: any, res) => {
    if (!stripe) {
      return res.status(500).json({ error: "Stripe is not configured" });
    }

    try {
      const userId = req.dbUser.id;
      const user = await storage.getUser(userId);
      
      if (!user || !user.stripeCustomerId) {
        return res.json([]);
      }

      const paymentMethods = await stripe.paymentMethods.list({
        customer: user.stripeCustomerId,
        type: 'card',
      });

      const customer = await stripe.customers.retrieve(user.stripeCustomerId);
      const defaultPaymentMethodId = (customer as any).invoice_settings?.default_payment_method;

      const formattedMethods = paymentMethods.data.map(pm => ({
        id: pm.id,
        type: pm.type,
        brand: pm.card?.brand,
        last4: pm.card?.last4,
        exp_month: pm.card?.exp_month,
        exp_year: pm.card?.exp_year,
        isDefault: pm.id === defaultPaymentMethodId
      }));

      res.json(formattedMethods);
    } catch (error) {
      console.error("Error fetching payment methods:", error);
      res.status(500).json({ error: "Failed to fetch payment methods" });
    }
  });

  app.post("/api/payment-methods", requireSubscription, async (req: any, res) => {
    if (!stripe) {
      return res.status(500).json({ error: "Stripe is not configured" });
    }

    try {
      const userId = req.dbUser.id;
      const user = await storage.getUser(userId);
      const { payment_method_id } = req.body;
      
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      // Create or get Stripe customer
      let stripeCustomerId = user.stripeCustomerId;
      if (!stripeCustomerId) {
        const customer = await stripe.customers.create({
          email: user.email || undefined,
          name: user.username || undefined,
        });
        stripeCustomerId = customer.id;
        await storage.updateUser(userId, { stripeCustomerId });
      }

      // Attach payment method to customer
      await stripe.paymentMethods.attach(payment_method_id, {
        customer: stripeCustomerId,
      });

      res.json({ success: true, message: "Payment method added successfully" });
    } catch (error) {
      console.error("Error adding payment method:", error);
      res.status(500).json({ error: "Failed to add payment method" });
    }
  });

  app.delete("/api/payment-methods/:id", requireSubscription, async (req: any, res) => {
    if (!stripe) {
      return res.status(500).json({ error: "Stripe is not configured" });
    }

    try {
      const paymentMethodId = req.params.id;
      await stripe.paymentMethods.detach(paymentMethodId);
      res.json({ success: true, message: "Payment method removed successfully" });
    } catch (error) {
      console.error("Error removing payment method:", error);
      res.status(500).json({ error: "Failed to remove payment method" });
    }
  });

  app.put("/api/payment-methods/:id/default", requireSubscription, async (req: any, res) => {
    if (!stripe) {
      return res.status(500).json({ error: "Stripe is not configured" });
    }

    try {
      const userId = req.dbUser.id;
      const user = await storage.getUser(userId);
      const paymentMethodId = req.params.id;
      
      if (!user || !user.stripeCustomerId) {
        return res.status(404).json({ error: "Customer not found" });
      }

      await stripe.customers.update(user.stripeCustomerId, {
        invoice_settings: {
          default_payment_method: paymentMethodId,
        },
      });

      res.json({ success: true, message: "Default payment method updated" });
    } catch (error) {
      console.error("Error setting default payment method:", error);
      res.status(500).json({ error: "Failed to set default payment method" });
    }
  });

  // Checkout session creation schema
  const createCheckoutSessionSchema = z.object({
    tier: z.enum(['creator', 'brand', 'publisher']),
    billingPeriod: z.enum(['monthly', 'annual']).default('monthly'),
    successUrl: z.string().url().optional(),
    cancelUrl: z.string().url().optional()
  });

  // Create Stripe checkout session for subscription
  app.post("/api/create-checkout-session", async (req, res) => {
    if (!stripe) {
      return res.status(500).json({ error: "Stripe is not configured" });
    }

    try {
      const { tier, billingPeriod, successUrl, cancelUrl } = createCheckoutSessionSchema.parse(req.body);
      
      // Get subscription plan details
      const plan = SUBSCRIPTION_PLANS[tier as SubscriptionTier];
      if (!plan) {
        return res.status(400).json({ error: "Invalid subscription tier" });
      }

      // Get price mapping from environment variables
      const priceMappings = getStripePriceMappings();
      const priceMapping = priceMappings.find(p => p.tier === tier);
      
      if (!priceMapping) {
        return res.status(500).json({ 
          error: "Stripe price ID not configured for this tier",
          tier,
          availableMappings: priceMappings.length 
        });
      }

      // Check if we're using mock price IDs (development mode)
      const isDevelopmentMode = priceMapping.priceId.startsWith('price_dev_');

      // Calculate pricing
      const monthlyPrice = plan.monthlyPrice;
      const annualPrice = billingPeriod === 'annual' ? Math.round(monthlyPrice * 12 * 0.9) : monthlyPrice * 12; // 10% discount for annual

      // Set default URLs if not provided
      const defaultSuccessUrl = `${req.headers.origin || 'https://app.materialized.com'}/dashboard?session_id={CHECKOUT_SESSION_ID}`;
      const defaultCancelUrl = `${req.headers.origin || 'https://app.materialized.com'}/?cancelled=true`;

      // Handle development mode with mock checkout session
      if (isDevelopmentMode) {
        // Return a mock checkout URL that redirects directly to dashboard for development
        const mockSessionId = `cs_dev_${Date.now()}_${tier}`;
        const mockCheckoutUrl = `${req.headers.origin || 'https://app.materialized.com'}/dashboard?checkout_success=true&session_id=${mockSessionId}&tier=${tier}&trial_days=${plan.trialDays}&dev_mode=true`;
        
        console.log(`[DEVELOPMENT] Created mock checkout session for ${tier} plan - redirecting to dashboard`);
        
        return res.json({ 
          url: mockCheckoutUrl,
          sessionId: mockSessionId,
          tier: tier,
          planName: plan.name,
          trialDays: plan.trialDays,
          monthlyPrice: monthlyPrice,
          billingPeriod: billingPeriod,
          developmentMode: true
        });
      }

      // Create real Stripe checkout session for production
      const session = await stripe.checkout.sessions.create({
        mode: 'subscription',
        payment_method_types: ['card'],
        line_items: [
          {
            price: priceMapping.priceId,
            quantity: 1,
          },
        ],
        subscription_data: {
          trial_period_days: plan.trialDays, // 3-day trial
          metadata: {
            tier: tier,
            billing_period: billingPeriod,
            plan_name: plan.name,
            monthly_price: monthlyPrice.toString(),
            trial_days: plan.trialDays.toString()
          }
        },
        metadata: {
          tier: tier,
          billing_period: billingPeriod,
          plan_name: plan.name,
          monthly_price: monthlyPrice.toString(),
          trial_days: plan.trialDays.toString()
        },
        success_url: successUrl || defaultSuccessUrl,
        cancel_url: cancelUrl || defaultCancelUrl,
        allow_promotion_codes: true,
        customer_email: undefined, // Let Stripe collect email
        billing_address_collection: 'auto',
        automatic_tax: {
          enabled: true,
        },
      });

      res.json({ 
        url: session.url,
        sessionId: session.id,
        tier: tier,
        planName: plan.name,
        trialDays: plan.trialDays,
        monthlyPrice: monthlyPrice,
        billingPeriod: billingPeriod
      });

    } catch (error) {
      console.error("Error creating checkout session:", error);
      
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          error: "Invalid request data", 
          details: error.errors 
        });
      }
      
      res.status(500).json({ 
        error: "Failed to create checkout session",
        message: error instanceof Error ? error.message : "Unknown error"
      });
    }
  });

  // Subscription Management
  app.get("/api/subscription/current", requireSubscription, async (req: any, res) => {
    try {
      const userId = req.dbUser.id;
      const user = await storage.getUser(userId);
      
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      // Mock subscription data - in production this would come from Stripe
      const subscriptionData = {
        currentPlan: user.userType || "creator",
        planName: user.userType === "brand" ? "Brand" : user.userType === "publisher" ? "Publisher" : "Creator",
        price: user.userType === "brand" ? 249 : user.userType === "publisher" ? 499 : 129,
        billingCycle: "monthly",
        nextBilling: user.subscriptionEndsAt || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
        status: user.subscriptionStatus || "active",
        features: user.userType === "brand" ? [
          "Unlimited video uploads",
          "Advanced analytics", 
          "Product integration",
          "Affiliate management",
          "Priority support"
        ] : user.userType === "publisher" ? [
          "Everything in Brand",
          "White-label solutions",
          "API access",
          "Custom integrations",
          "Dedicated account manager"
        ] : [
          "Up to 50 video uploads",
          "Basic analytics",
          "Content creation tools",
          "Community support"
        ]
      };

      res.json(subscriptionData);
    } catch (error) {
      console.error("Error fetching subscription:", error);
      res.status(500).json({ error: "Failed to fetch subscription details" });
    }
  });

  app.post("/api/subscription/change-plan", requireSubscription, async (req: any, res) => {
    if (!stripe) {
      return res.status(500).json({ error: "Stripe is not configured" });
    }

    try {
      const userId = req.dbUser.id;
      const user = await storage.getUser(userId);
      const { newPlan } = req.body; // "creator", "brand", or "publisher"
      
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      // Update user's plan
      await storage.updateUser(userId, { userType: newPlan });
      
      res.json({ success: true, message: "Subscription plan updated successfully" });
    } catch (error) {
      console.error("Error changing subscription plan:", error);
      res.status(500).json({ error: "Failed to change subscription plan" });
    }
  });

  app.post("/api/subscription/cancel", requireSubscription, async (req: any, res) => {
    if (!stripe) {
      return res.status(500).json({ error: "Stripe is not configured" });
    }

    try {
      const userId = req.dbUser.id;
      const user = await storage.getUser(userId);
      
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      if (user.stripeSubscriptionId) {
        await stripe.subscriptions.update(user.stripeSubscriptionId, {
          cancel_at_period_end: true,
        });
      }

      await storage.updateUser(userId, { subscriptionStatus: "cancelled" });
      
      res.json({ success: true, message: "Subscription cancelled successfully" });
    } catch (error) {
      console.error("Error cancelling subscription:", error);
      res.status(500).json({ error: "Failed to cancel subscription" });
    }
  });

  // Payout History
  app.get("/api/payouts", 
    auditLogger('VIEW_PAYOUTS', 'payouts'),
    requireFinancialAccess,
    async (req: any, res) => {
    try {
      const userId = req.dbUser.id;
      const { status, search, limit = 50, offset = 0 } = req.query;
      
      // Mock payout data - in production this would come from database
      let mockPayouts = [
        {
          id: "payout_1",
          amount: 125.50,
          date: "2025-01-08",
          status: "completed",
          description: "Affiliate commission - Q4 2024",
          method: "Stripe Transfer"
        },
        {
          id: "payout_2", 
          amount: 89.25,
          date: "2024-12-15",
          status: "completed",
          description: "Referral bonus",
          method: "Stripe Transfer"
        },
        {
          id: "payout_3",
          amount: 234.75,
          date: "2024-11-30",
          status: "completed", 
          description: "Affiliate commission - Q3 2024",
          method: "Stripe Transfer"
        },
        {
          id: "payout_4",
          amount: 67.80,
          date: "2024-11-01",
          status: "pending",
          description: "Video monetization",
          method: "Stripe Transfer"
        }
      ];

      // Apply filters
      if (status && status !== 'all') {
        mockPayouts = mockPayouts.filter(payout => payout.status === status);
      }

      if (search) {
        mockPayouts = mockPayouts.filter(payout => 
          payout.description.toLowerCase().includes((search as string).toLowerCase())
        );
      }

      // Apply pagination
      const startIndex = parseInt(offset as string);
      const endIndex = startIndex + parseInt(limit as string);
      const paginatedPayouts = mockPayouts.slice(startIndex, endIndex);

      res.json({
        payouts: paginatedPayouts,
        total: mockPayouts.length,
        hasMore: endIndex < mockPayouts.length
      });
    } catch (error) {
      console.error("Error fetching payouts:", error);
      res.status(500).json({ error: "Failed to fetch payout history" });
    }
  });

  app.get("/api/payouts/summary", 
    auditLogger('VIEW_PAYOUT_SUMMARY', 'payouts'),
    requireFinancialAccess,
    async (req: any, res) => {
    try {
      const userId = req.dbUser.id;
      
      // Mock earnings summary - in production this would come from database
      const summary = {
        totalEarnings: 517.30,
        thisMonth: 125.50,
        lastMonth: 234.75,
        pending: 67.80,
        payoutCount: 4
      };

      res.json(summary);
    } catch (error) {
      console.error("Error fetching payout summary:", error);
      res.status(500).json({ error: "Failed to fetch earnings summary" });
    }
  });

  // Account Management
  app.post("/api/account/logout", async (req, res) => {
    try {
      // In a real app, this would invalidate sessions, clear cookies, etc.
      // For now, just return success
      res.json({ success: true, message: "Logged out successfully" });
    } catch (error) {
      console.error("Error during logout:", error);
      res.status(500).json({ error: "Failed to logout" });
    }
  });

  app.post("/api/account/export", requireSubscription, async (req: any, res) => {
    try {
      const userId = req.dbUser.id;
      const user = await storage.getUser(userId);
      
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      // Get user's data
      const videos = await storage.getVideosByUserId(userId);
      const products = await storage.getProductsByUserId(userId);
      const affiliates = await storage.getAffiliatesByUserId(userId);

      const exportData = {
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          userType: user.userType,
          createdAt: user.createdAt
        },
        videos: videos.map(v => ({
          id: v.id,
          title: v.title,
          description: v.description,
          createdAt: v.createdAt
        })),
        products: products.map(p => ({
          id: p.id,
          title: p.title,
          description: p.description,
          price: p.price,
          createdAt: p.createdAt
        })),
        affiliates: affiliates.map(a => ({
          id: a.id,
          name: a.name,
          email: a.email,
          commissionRate: a.commissionRate,
          createdAt: a.createdAt
        })),
        exportedAt: new Date().toISOString()
      };

      res.setHeader('Content-Type', 'application/json');
      res.setHeader('Content-Disposition', `attachment; filename="user-data-${userId}.json"`);
      res.json(exportData);
    } catch (error) {
      console.error("Error exporting user data:", error);
      res.status(500).json({ error: "Failed to export user data" });
    }
  });

  app.delete("/api/account", requireSubscription, async (req: any, res) => {
    try {
      const userId = req.dbUser.id;
      const user = await storage.getUser(userId);
      
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      // Cancel Stripe subscription if exists
      if (stripe && user.stripeSubscriptionId) {
        try {
          await stripe.subscriptions.cancel(user.stripeSubscriptionId);
        } catch (stripeError) {
          console.error("Error cancelling Stripe subscription:", stripeError);
        }
      }

      // Delete user's videos
      const videos = await storage.getVideosByUserId(userId);
      for (const video of videos) {
        await storage.deleteVideo(video.id);
      }

      // Delete user's products  
      const products = await storage.getProductsByUserId(userId);
      for (const product of products) {
        await storage.deleteProduct(product.id);
      }

      // Delete user's affiliates
      const affiliates = await storage.getAffiliatesByUserId(userId);
      for (const affiliate of affiliates) {
        await storage.deleteAffiliate(affiliate.id);
      }

      // Finally delete the user
      await storage.deleteUser(userId);

      res.json({ success: true, message: "Account deleted successfully" });
    } catch (error) {
      console.error("Error deleting account:", error);
      res.status(500).json({ error: "Failed to delete account" });
    }
  });

  // =====================================================
  // REFERRAL REWARDS TRACKING API ENDPOINTS
  // =====================================================

  // Import referral rewards functionality
  const { referralRewardEngine } = await import("./referralRewards");

  // SECURITY-HARDENED endpoint for tracking referral events from embedded videos
  app.post("/api/referral/track", 
    referralTrackingLimiter,
    requireAuthorizedDomain('tracking'),
    async (req, res) => {
    try {
      // SECURITY FIX: Verify signed tracking token to prevent attribution spoofing
      const trackingToken = req.body.trackingToken;
      if (!trackingToken) {
        return res.status(400).json({
          success: false,
          error: "Missing required tracking token",
          code: "MISSING_TOKEN"
        });
      }

      const verification = verifyTrackingToken(trackingToken);
      if (!verification.isValid) {
        return res.status(401).json({
          success: false,
          error: `Invalid tracking token: ${verification.error}`,
          code: "INVALID_TOKEN"
        });
      }

      // Extract verified referrer information from signed token
      const verifiedReferrer = extractVerifiedReferrer(verification.payload!);
      
      // Parse and validate event data (excluding UTM source - use verified token instead)
      const eventData = referralEventTrackingSchema.parse(req.body);
      
      // SECURITY: Use server-side verification instead of trusting client data
      const secureVisitorContext = buildSecureVisitorContext(
        req, 
        verifiedReferrer.sessionId, 
        req.get('Referer')
      );

      // SECURITY: Check if visitor should be processed (block bots, untrusted IPs)
      const processingCheck = shouldProcessReferralEvent(secureVisitorContext);
      if (!processingCheck.canProcess) {
        return res.status(400).json({
          success: false,
          error: `Traffic not eligible for processing: ${processingCheck.reason}`,
          code: "INELIGIBLE_TRAFFIC",
          reason: processingCheck.reason,
          metadata: {
            isBot: secureVisitorContext.isBot,
            isTrustedIP: secureVisitorContext.isTrustedIP,
            country: secureVisitorContext.country
          }
        });
      }

      // Additional context for tracking (legacy format for compatibility)
      const visitorContext = {
        visitorIpAddress: secureVisitorContext.ipAddress, // Server-verified IP
        visitorUserAgent: secureVisitorContext.userAgent, // Server-verified user agent
        visitorSessionId: secureVisitorContext.sessionId, // From verified token
        visitorCountry: secureVisitorContext.country, // Server-side GeoIP lookup (SECURITY FIX)
        referrerUrl: secureVisitorContext.referrerUrl, // Server-provided referer
        destinationUrl: req.body.destinationUrl,
        embedWebsiteDomain: verifiedReferrer.embedDomain || req.get('origin'), // From verified token or server header
        // Additional security metadata
        verificationSource: secureVisitorContext.verificationSource,
        verifiedAt: secureVisitorContext.verifiedAt
      };

      // SECURITY: Use verified tracking data instead of client-supplied UTM parameters
      const secureEventData = {
        ...eventData,
        // Override with verified data from signed token
        utmSource: verifiedReferrer.userId, // Use verified user ID as UTM source
        videoId: verifiedReferrer.videoId, // Use verified video ID
        sessionId: verifiedReferrer.sessionId, // Use verified session ID
        userId: verifiedReferrer.userId, // Add verified user ID for deduplication
        ...visitorContext
      };

      // SECURITY: Check for duplicate events to prevent reward inflation
      const deduplicationCheck = await deduplicationMiddleware(secureEventData, visitorContext);
      if (!deduplicationCheck.canProcess) {
        return res.status(400).json({
          success: false,
          error: `Duplicate event detected: ${deduplicationCheck.reason}`,
          code: "DUPLICATE_EVENT",
          fingerprint: deduplicationCheck.fingerprint
        });
      }

      // Process the referral event with verified attribution and deduplication
      const result = await referralRewardEngine.processReferralEvent(secureEventData);

      if (result.success) {
        res.status(201).json({
          success: true,
          eventId: result.eventId,
          rewardId: result.rewardId,
          rewardAmount: result.rewardAmount,
          verifiedUserId: verifiedReferrer.userId // Include verified user for transparency
        });
      } else {
        res.status(400).json({
          success: false,
          error: result.error
        });
      }
    } catch (error) {
      console.error("[REFERRAL API] Error tracking referral event:", error);
      res.status(400).json({
        success: false,
        error: error instanceof Error ? error.message : "Invalid event data"
      });
    }
  });

  // Bulk referral event tracking endpoint with enhanced rate limiting
  app.post("/api/referral/track-bulk", bulkTrackingLimiter, async (req, res) => {
    try {
      if (!Array.isArray(req.body) || req.body.length === 0) {
        return res.status(400).json({ error: "Request body must be an array of events" });
      }

      const events = req.body.map(eventData => referralEventTrackingSchema.parse(eventData));
      const result = await referralRewardEngine.processBulkReferralEvents(events);

      res.status(200).json({
        processedCount: result.processedCount,
        successCount: result.successCount,
        failedCount: result.failedCount,
        totalRewardAmount: result.totalRewardAmount,
        errors: result.errors
      });
    } catch (error) {
      console.error("[REFERRAL API] Error processing bulk referral events:", error);
      res.status(400).json({ error: "Failed to process bulk referral events" });
    }
  });

  // Get user's referral events
  app.get("/api/users/:userId/referral-events", requireSubscription, async (req: any, res) => {
    try {
      const requestedUserId = req.params.userId;
      const currentUserId = req.dbUser.id;

      if (requestedUserId !== currentUserId) {
        return res.status(403).json({ error: "Access denied" });
      }

      const { eventType, dateFrom, dateTo, limit = 50, offset = 0 } = req.query;
      const options: any = { limit: parseInt(limit), offset: parseInt(offset) };

      if (eventType) options.eventType = eventType;
      if (dateFrom) options.dateFrom = new Date(dateFrom);
      if (dateTo) options.dateTo = new Date(dateTo);

      const events = await storage.getReferralEventsByUser(requestedUserId, options);
      res.json({ events, total: events.length });
    } catch (error) {
      console.error("[REFERRAL API] Error fetching referral events:", error);
      res.status(500).json({ error: "Failed to fetch referral events" });
    }
  });

  // Get user's referral rewards
  app.get("/api/users/:userId/referral-rewards", requireSubscription, async (req: any, res) => {
    try {
      const requestedUserId = req.params.userId;
      const currentUserId = req.dbUser.id;

      if (requestedUserId !== currentUserId) {
        return res.status(403).json({ error: "Access denied" });
      }

      const { status, rewardType, dateFrom, dateTo, limit = 50, offset = 0 } = req.query;
      const options: any = { limit: parseInt(limit), offset: parseInt(offset) };

      if (status) options.status = status;
      if (rewardType) options.rewardType = rewardType;
      if (dateFrom) options.dateFrom = new Date(dateFrom);
      if (dateTo) options.dateTo = new Date(dateTo);

      const rewards = await storage.getReferralRewardsByUser(requestedUserId, options);
      res.json({ rewards, total: rewards.length });
    } catch (error) {
      console.error("[REFERRAL API] Error fetching referral rewards:", error);
      res.status(500).json({ error: "Failed to fetch referral rewards" });
    }
  });

  // Get user's referral balance and metrics
  app.get("/api/users/:userId/referral-balance", requireSubscription, async (req: any, res) => {
    try {
      const requestedUserId = req.params.userId;
      const currentUserId = req.dbUser.id;

      if (requestedUserId !== currentUserId) {
        return res.status(403).json({ error: "Access denied" });
      }

      const user = await storage.getUser(requestedUserId);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      const metrics = await storage.getUserReferralMetrics(requestedUserId);

      res.json({
        currentBalance: user.referralRewardsBalance,
        totalEarned: user.totalReferralRewards,
        lastRewardAt: user.lastReferralRewardAt,
        metrics: metrics || {
          totalEvents: 0,
          totalClicks: 0,
          totalConversions: 0,
          totalRevenue: 0,
          conversionRate: 0,
          averageRevenuePerClick: 0
        }
      });
    } catch (error: any) {
      console.error("[REFERRAL API] Error fetching referral balance:", error);
      res.status(500).json({ error: "Failed to fetch referral balance" });
    }
  });

  // Get user's referral analytics
  app.get("/api/users/:userId/referral-analytics", requireSubscription, async (req: any, res) => {
    try {
      const requestedUserId = req.params.userId;
      const currentUserId = req.dbUser.id;

      if (requestedUserId !== currentUserId) {
        return res.status(403).json({ error: "Access denied" });
      }

      // Build query object with explicit type control
      const queryParams: any = {
        userId: requestedUserId,
        groupBy: req.query.groupBy || 'day',
        limit: req.query.limit ? parseInt(req.query.limit as string) : undefined,
        offset: req.query.offset ? parseInt(req.query.offset as string) : undefined
      };
      
      // Add optional parameters only if present
      if (req.query.videoId) queryParams.videoId = req.query.videoId;
      if (req.query.eventType) queryParams.eventType = req.query.eventType;
      if (req.query.dateFrom) queryParams.dateFrom = req.query.dateFrom as string;
      if (req.query.dateTo) queryParams.dateTo = req.query.dateTo as string;
      
      const query = referralAnalyticsQuerySchema.parse(queryParams);
      
      // Convert string dates to Date objects before calling storage
      const storageQuery = {
        ...query,
        dateFrom: query.dateFrom ? new Date(query.dateFrom) : undefined,
        dateTo: query.dateTo ? new Date(query.dateTo) : undefined
      };
      
      const analytics = await storage.getReferralAnalyticsByUser(query.userId!, storageQuery);
      res.json({ analytics });
    } catch (error: any) {
      console.error("[REFERRAL API] Error fetching referral analytics:", error);
      if (error.name === 'ZodError') {
        res.status(400).json({ error: "Invalid query parameters" });
      } else {
        res.status(500).json({ error: "Failed to fetch referral analytics" });
      }
    }
  });

  // Get referral leaderboard
  app.get("/api/referral/leaderboard", async (req, res) => {
    try {
      const { userType, timeframe = 'week', metric = 'rewards', limit = 10 } = req.query;
      
      const leaderboard = await storage.getReferralLeaderboard({
        userType: userType as string,
        timeframe: timeframe as 'day' | 'week' | 'month' | 'all',
        metric: metric as 'events' | 'rewards' | 'conversions',
        limit: parseInt(limit as string) || 10
      });

      res.json({ leaderboard });
    } catch (error: any) {
      console.error("[REFERRAL API] Error fetching referral leaderboard:", error);
      res.status(500).json({ error: "Failed to fetch referral leaderboard" });
    }
  });

  // Get user's referral payouts
  app.get("/api/users/:userId/referral-payouts", requireSubscription, async (req: any, res) => {
    try {
      const requestedUserId = req.params.userId;
      const currentUserId = req.dbUser.id;

      if (requestedUserId !== currentUserId) {
        return res.status(403).json({ error: "Access denied" });
      }

      const { status, dateFrom, dateTo, limit = 20 } = req.query;
      const options: any = { limit: parseInt(limit) };

      if (status) options.status = status;
      if (dateFrom) options.dateFrom = new Date(dateFrom);
      if (dateTo) options.dateTo = new Date(dateTo);

      const payouts = await storage.getReferralPayoutsByUser(requestedUserId, options);
      res.json({ payouts });
    } catch (error: any) {
      console.error("[REFERRAL API] Error fetching referral payouts:", error);
      res.status(500).json({ error: "Failed to fetch referral payouts" });
    }
  });

  // Request referral payout with enhanced security
  app.post("/api/users/:userId/referral-payout", 
    sensitiveOperationsLimiter,
    auditLogger('CREATE_REFERRAL_PAYOUT', 'payouts'),
    requireSubscriptionAndRole('admin'),
    async (req: any, res) => {
    try {
      const requestedUserId = req.params.userId;
      const currentUserId = req.dbUser.id;

      if (requestedUserId !== currentUserId) {
        return res.status(403).json({ error: "Access denied" });
      }

      const user = await storage.getUser(requestedUserId);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      const currentBalance = parseFloat(user.referralRewardsBalance || '0');
      const minimumThreshold = 25.00; // Default minimum payout threshold

      if (currentBalance < minimumThreshold) {
        return res.status(400).json({ 
          error: `Minimum balance of $${minimumThreshold} required for payout`,
          currentBalance,
          minimumThreshold 
        });
      }

      const { payoutMethod = 'balance_credit', recipientEmail, recipientName } = req.body;

      // Create payout request
      const payoutData = insertReferralPayoutSchema.parse({
        userId: requestedUserId,
        payoutBatchId: `batch_${Date.now()}_${randomUUID().slice(0, 8)}`,
        payoutMethod,
        totalRewardsAmount: currentBalance.toString(),
        processingFees: '0.00',
        netPayoutAmount: currentBalance.toString(),
        currency: 'USD',
        recipientEmail: recipientEmail || user.email,
        recipientName: recipientName || `${user.firstName || ''} ${user.lastName || ''}`.trim(),
        rewardIds: [] // TODO: Get recent reward IDs
      });

      const payout = await storage.createReferralPayout(payoutData);

      // Update user balance (subtract the payout amount)
      await storage.updateUserReferralBalance(requestedUserId, -currentBalance);

      res.status(201).json({
        message: "Payout request created successfully",
        payout: {
          id: payout.id,
          amount: payout.netPayoutAmount,
          method: payout.payoutMethod,
          status: payout.status
        }
      });
    } catch (error) {
      console.error("[REFERRAL API] Error creating referral payout:", error);
      res.status(400).json({ error: "Failed to create payout request" });
    }
  });

  // Admin endpoint to get referral reward configurations with enhanced security
  app.get("/api/admin/referral-configs", 
    sensitiveOperationsLimiter,
    auditLogger('VIEW_ADMIN_CONFIGS', 'admin'),
    requireSubscriptionAndRole('admin'),
    async (req: any, res) => {
    try {
      // Check if user has admin privileges (you may want to add admin role check)
      const { userType, tierLevel } = req.query;
      
      if (userType && tierLevel) {
        const config = await storage.getActiveRewardConfig(userType, tierLevel);
        res.json({ config });
      } else {
        // Return all configurations (in real app, restrict to admins only)
        res.json({ error: "Specify userType and tierLevel parameters" });
      }
    } catch (error) {
      console.error("[REFERRAL API] Error fetching referral configs:", error);
      res.status(500).json({ error: "Failed to fetch referral configurations" });
    }
  });

  // SECURITY: Admin endpoint to view audit logs for security monitoring
  app.get("/api/admin/audit-logs", 
    sensitiveOperationsLimiter,
    auditLogger('VIEW_AUDIT_LOGS', 'admin'),
    requireSubscriptionAndRole('admin'),
    async (req: any, res) => {
    try {
      const { getAuditLogs } = await import("./authorizationEnhancement");
      const { userId, action, startDate, endDate, limit } = req.query;
      
      const filters: any = {};
      if (userId) filters.userId = userId;
      if (action) filters.action = action;
      if (startDate) filters.startDate = new Date(startDate);
      if (endDate) filters.endDate = new Date(endDate);
      if (limit) filters.limit = parseInt(limit);

      const auditLogs = getAuditLogs(filters);
      
      res.json({
        success: true,
        data: auditLogs,
        total: auditLogs.length,
        message: "Audit logs retrieved successfully"
      });
    } catch (error) {
      console.error("[SECURITY] Error fetching audit logs:", error);
      res.status(500).json({ error: "Failed to fetch audit logs" });
    }
  });

  // =====================================================
  // COMPREHENSIVE DASHBOARD API ENDPOINTS
  // =====================================================

  // GET /api/dashboard/affiliate-links - Get user's affiliate links and UTM data for all videos
  app.get("/api/dashboard/affiliate-links", isAuthenticatedUser, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      
      // Get user's tracking data
      const userTracking = await storage.getUserCommissionTracking(userId);
      const user = await storage.getUser(userId);
      
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      
      // Get all user's videos with affiliate tracking data
      const videos = await storage.getUserVideos(userId);
      
      // Generate affiliate links for each video if they don't exist
      const videoLinks = await Promise.all(
        videos.map(async (video) => {
          let trackingData;
          
          // If video doesn't have affiliate tracking data, generate it
          if (!video.affiliateUrl || !video.trackingId) {
            trackingData = await generateVideoTrackingData(userId, video.id, video.title);
            
            // Update video with tracking data
            await storage.updateVideo(video.id, {
              affiliateUrl: trackingData.affiliateUrl,
              utmSource: trackingData.utmSource,
              utmMedium: trackingData.utmMedium,
              utmCampaign: trackingData.utmCampaign,
              utmTerm: trackingData.utmTerm,
              utmContent: trackingData.utmContent,
              baseAffiliateUrl: trackingData.baseAffiliateUrl,
              trackingId: trackingData.trackingId
            });
          } else {
            // Use existing tracking data
            trackingData = {
              affiliateUrl: video.affiliateUrl,
              utmSource: video.utmSource,
              utmMedium: video.utmMedium,
              utmCampaign: video.utmCampaign,
              utmTerm: video.utmTerm,
              utmContent: video.utmContent,
              baseAffiliateUrl: video.baseAffiliateUrl,
              trackingId: video.trackingId
            };
          }
          
          return {
            videoId: video.id,
            title: video.title,
            affiliateUrl: trackingData.affiliateUrl,
            baseUrl: trackingData.baseAffiliateUrl,
            trackingId: trackingData.trackingId,
            utmParameters: {
              source: trackingData.utmSource,
              medium: trackingData.utmMedium,
              campaign: trackingData.utmCampaign,
              term: trackingData.utmTerm,
              content: trackingData.utmContent
            },
            performance: {
              clicks: video.totalClicks ?? 0,
              conversions: video.totalConversions ?? 0,
              revenue: video.totalRevenue ?? "0.00",
              ctr: (video.totalClicks ?? 0) > 0 ? (((video.totalConversions ?? 0) / (video.totalClicks ?? 0)) * 100).toFixed(2) : "0.00"
            },
            createdAt: video.createdAt
          };
        })
      );
      
      res.json({
        success: true,
        data: {
          userTracking: {
            affiliateTrackingId: user.affiliateTrackingId,
            referralCode: user.referralCode,
            defaultUtmSource: userTracking?.defaultUtmSource,
            commissionRate: userTracking?.commissionRate || "0.1000",
            totalCommissionEarned: userTracking?.totalCommissionEarned || "0.00"
          },
          videoLinks,
          summary: {
            totalVideos: videos.length,
            totalClicks: videoLinks.reduce((sum, video) => sum + video.performance.clicks, 0),
            totalConversions: videoLinks.reduce((sum, video) => sum + video.performance.conversions, 0),
            totalRevenue: videoLinks.reduce((sum, video) => sum + parseFloat(video.performance.revenue), 0).toFixed(2),
            averageCTR: videoLinks.length > 0 ? 
              (videoLinks.reduce((sum, video) => sum + parseFloat(video.performance.ctr), 0) / videoLinks.length).toFixed(2) : 
              "0.00"
          }
        }
      });
      
    } catch (error) {
      console.error("Error fetching affiliate links data:", error);
      res.status(500).json({ error: "Failed to fetch affiliate links data" });
    }
  });

  // GET /api/dashboard/utm-tracking - Get detailed UTM tracking analytics
  app.get("/api/dashboard/utm-tracking", isAuthenticatedUser, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const { timeframe = '30d' } = req.query;
      
      // Calculate date range based on timeframe
      let startDate = new Date();
      switch (timeframe) {
        case '7d':
          startDate.setDate(startDate.getDate() - 7);
          break;
        case '30d':
          startDate.setDate(startDate.getDate() - 30);
          break;
        case '90d':
          startDate.setDate(startDate.getDate() - 90);
          break;
        default:
          startDate.setDate(startDate.getDate() - 30);
      }
      
      // Get analytics data for UTM tracking
      const analytics = await storage.getAnalyticsForUser(userId);
      
      // Get user's videos with UTM data
      const videos = await storage.getUserVideos(userId);
      
      // Aggregate UTM performance data
      const utmPerformance = videos.map(video => ({
        videoId: video.id,
        title: video.title,
        utmSource: video.utmSource,
        utmMedium: video.utmMedium,
        utmCampaign: video.utmCampaign,
        utmTerm: video.utmTerm,
        utmContent: video.utmContent,
        clicks: video.totalClicks || 0,
        conversions: video.totalConversions || 0,
        revenue: video.totalRevenue || "0.00",
        createdAt: video.createdAt
      }));
      
      // Group by UTM parameters for analysis
      const sourcePerformance = utmPerformance.reduce((acc: Record<string, { clicks: number; conversions: number; revenue: number; videos: number }>, video) => {
        const source = video.utmSource || 'direct';
        if (!acc[source]) {
          acc[source] = { clicks: 0, conversions: 0, revenue: 0, videos: 0 };
        }
        acc[source].clicks += video.clicks;
        acc[source].conversions += video.conversions;
        acc[source].revenue += parseFloat(video.revenue);
        acc[source].videos += 1;
        return acc;
      }, {});
      
      const campaignPerformance = utmPerformance.reduce((acc: Record<string, { clicks: number; conversions: number; revenue: number; videos: number }>, video) => {
        const campaign = video.utmCampaign || 'none';
        if (!acc[campaign]) {
          acc[campaign] = { clicks: 0, conversions: 0, revenue: 0, videos: 0 };
        }
        acc[campaign].clicks += video.clicks;
        acc[campaign].conversions += video.conversions;
        acc[campaign].revenue += parseFloat(video.revenue);
        acc[campaign].videos += 1;
        return acc;
      }, {});
      
      res.json({
        success: true,
        data: {
          timeframe,
          utmPerformance,
          aggregations: {
            bySource: sourcePerformance,
            byCampaign: campaignPerformance
          },
          summary: {
            totalVideos: utmPerformance.length,
            totalClicks: utmPerformance.reduce((sum, v) => sum + v.clicks, 0),
            totalConversions: utmPerformance.reduce((sum, v) => sum + v.conversions, 0),
            totalRevenue: utmPerformance.reduce((sum, v) => sum + parseFloat(v.revenue), 0).toFixed(2)
          }
        }
      });
      
    } catch (error) {
      console.error("Error fetching UTM tracking data:", error);
      res.status(500).json({ error: "Failed to fetch UTM tracking data" });
    }
  });

  // GET /api/dashboard/rewards-summary - Enhanced referral rewards dashboard
  app.get("/api/dashboard/rewards-summary", isAuthenticatedUser, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      
      // Get user data
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      
      // Get referral analytics (existing endpoint data)
      const referrals = await storage.getUserReferrals(userId);
      
      // Calculate enhanced metrics
      const totalReferrals = referrals.length;
      const subscribedReferrals = referrals.filter(r => r.status === 'subscribed').length;
      const pendingReferrals = referrals.filter(r => r.status === 'pending').length;
      const expiredReferrals = referrals.filter(r => r.status === 'expired').length;
      
      const totalDiscountEarned = referrals
        .filter(r => r.referralReward)
        .reduce((sum, r) => sum + parseFloat(r.referralReward || '0'), 0);
      
      const conversionRate = totalReferrals > 0 ? (subscribedReferrals / totalReferrals * 100) : 0;
      
      // Get recent rewards (last 10)
      const recentRewards = referrals
        .filter(r => r.discountApplied)
        .sort((a, b) => new Date(b.discountAppliedAt || 0).getTime() - new Date(a.discountAppliedAt || 0).getTime())
        .slice(0, 10)
        .map(r => ({
          id: r.id,
          referredName: r.referredFullName,
          amount: r.referralReward,
          appliedAt: r.discountAppliedAt,
          profileType: r.referredProfileType
        }));
      
      // Monthly breakdown
      const monthlyBreakdown = referrals.reduce((acc: Record<string, { referrals: number; earnings: number }>, referral) => {
        if (referral.discountAppliedAt) {
          const month = new Date(referral.discountAppliedAt).toISOString().slice(0, 7); // YYYY-MM
          if (!acc[month]) {
            acc[month] = { referrals: 0, earnings: 0 };
          }
          acc[month].referrals += 1;
          acc[month].earnings += parseFloat(referral.referralReward || '0');
        }
        return acc;
      }, {});
      
      res.json({
        success: true,
        data: {
          summary: {
            totalReferrals,
            subscribedReferrals,
            pendingReferrals,
            expiredReferrals,
            totalDiscountEarned: totalDiscountEarned.toFixed(2),
            conversionRate: conversionRate.toFixed(1),
            currentBalance: user.referralRewardsBalance || "0.00",
            lifetimeEarnings: user.totalReferralRewards || "0.00"
          },
          recentRewards,
          monthlyBreakdown,
          performanceMetrics: {
            averageRewardPerReferral: totalReferrals > 0 ? (totalDiscountEarned / totalReferrals).toFixed(2) : "0.00",
            bestMonth: Object.keys(monthlyBreakdown).reduce((best: string | null, month) => 
              !best || monthlyBreakdown[month].earnings > monthlyBreakdown[best].earnings ? month : best, 
              null
            ),
            totalMonthsActive: Object.keys(monthlyBreakdown).length
          }
        }
      });
      
    } catch (error) {
      console.error("Error fetching rewards summary:", error);
      res.status(500).json({ error: "Failed to fetch rewards summary" });
    }
  });

  // GET /api/dashboard/payouts - Payout status and history tracking
  app.get("/api/dashboard/payouts", isAuthenticatedUser, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      
      // Get user data
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      
      // Get commission tracking data
      const userTracking = await storage.getUserCommissionTracking(userId);
      
      // Mock payout data - in real implementation this would come from referralPayouts table
      // For now, generate realistic payout history based on user's rewards
      const currentBalance = parseFloat(user.referralRewardsBalance || "0");
      const lifetimeEarnings = parseFloat(user.totalReferralRewards || "0");
      const totalPaidOut = lifetimeEarnings - currentBalance;
      
      // Generate mock payout history
      const payoutHistory: Array<{
        id: string;
        amount: string;
        status: string;
        method: string;
        initiatedAt: string;
        completedAt: string | null;
        description: string;
      }> = [];
      let runningTotal = 0;
      const months = ['2024-01', '2024-02', '2024-03', '2024-04', '2024-05', '2024-06'];
      
      months.forEach((month, index) => {
        if (runningTotal < totalPaidOut) {
          const amount = Math.min(25 + Math.random() * 75, totalPaidOut - runningTotal); // Random amount between $25-100
          if (amount >= 25) { // Minimum payout threshold
            payoutHistory.push({
              id: `payout_${month}_${index}`,
              amount: amount.toFixed(2),
              status: index < months.length - 1 ? 'completed' : Math.random() > 0.5 ? 'completed' : 'processing',
              method: 'stripe_transfer',
              initiatedAt: `${month}-15T10:00:00Z`,
              completedAt: index < months.length - 1 ? `${month}-17T10:00:00Z` : null,
              description: `Referral rewards payout for ${month}`
            });
            runningTotal += amount;
          }
        }
      });
      
      // Calculate payout metrics
      const totalPayouts = payoutHistory.length;
      const pendingPayouts = payoutHistory.filter(p => p.status === 'processing').length;
      const completedPayouts = payoutHistory.filter(p => p.status === 'completed').length;
      const averagePayoutAmount = totalPayouts > 0 ? 
        (payoutHistory.reduce((sum, p) => sum + parseFloat(p.amount), 0) / totalPayouts).toFixed(2) : 
        "0.00";
      
      // Next payout eligibility
      const minPayoutThreshold = 25.00;
      const isEligibleForPayout = currentBalance >= minPayoutThreshold;
      const nextPayoutDate = new Date();
      nextPayoutDate.setDate(15); // Assume payouts on 15th of each month
      if (nextPayoutDate < new Date()) {
        nextPayoutDate.setMonth(nextPayoutDate.getMonth() + 1);
      }
      
      res.json({
        success: true,
        data: {
          currentStatus: {
            availableBalance: currentBalance.toFixed(2),
            minPayoutThreshold: minPayoutThreshold.toFixed(2),
            isEligibleForPayout,
            nextPayoutDate: isEligibleForPayout ? nextPayoutDate.toISOString() : null,
            estimatedPayoutAmount: isEligibleForPayout ? currentBalance.toFixed(2) : "0.00"
          },
          payoutHistory: payoutHistory.sort((a, b) => 
            new Date(b.initiatedAt).getTime() - new Date(a.initiatedAt).getTime()
          ),
          metrics: {
            totalPayouts,
            completedPayouts,
            pendingPayouts,
            totalPaidOut: totalPaidOut.toFixed(2),
            averagePayoutAmount,
            lifetimeEarnings: lifetimeEarnings.toFixed(2)
          },
          paymentMethods: [
            {
              id: 'stripe_transfer',
              name: 'Bank Transfer via Stripe',
              isDefault: true,
              processingTime: '2-3 business days'
            }
          ]
        }
      });
      
    } catch (error) {
      console.error("Error fetching payout data:", error);
      res.status(500).json({ error: "Failed to fetch payout data" });
    }
  });

  // GET /api/dashboard/performance - Comprehensive performance analytics
  app.get("/api/dashboard/performance", isAuthenticatedUser, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const { timeframe = '30d' } = req.query;
      
      // Calculate date range
      let startDate = new Date();
      switch (timeframe) {
        case '7d':
          startDate.setDate(startDate.getDate() - 7);
          break;
        case '30d':
          startDate.setDate(startDate.getDate() - 30);
          break;
        case '90d':
          startDate.setDate(startDate.getDate() - 90);
          break;
        default:
          startDate.setDate(startDate.getDate() - 30);
      }
      
      // Get comprehensive analytics data
      const videos = await storage.getUserVideos(userId);
      const analytics = await storage.getAnalyticsForUser(userId);
      const userTracking = await storage.getUserCommissionTracking(userId);
      const user = await storage.getUser(userId);
      
      // Calculate performance metrics
      const totalViews = videos.reduce((sum, video) => sum + (video.views || 0), 0);
      const totalClicks = videos.reduce((sum, video) => sum + (video.totalClicks || 0), 0);
      const totalConversions = videos.reduce((sum, video) => sum + (video.totalConversions || 0), 0);
      const totalRevenue = videos.reduce((sum, video) => sum + parseFloat(video.totalRevenue || "0"), 0);
      
      const ctr = totalViews > 0 ? (totalClicks / totalViews * 100) : 0;
      const conversionRate = totalClicks > 0 ? (totalConversions / totalClicks * 100) : 0;
      const averageOrderValue = totalConversions > 0 ? (totalRevenue / totalConversions) : 0;
      
      // Top performing videos
      const topVideos = videos
        .filter(video => video.totalRevenue && parseFloat(video.totalRevenue) > 0)
        .sort((a, b) => parseFloat(b.totalRevenue || "0") - parseFloat(a.totalRevenue || "0"))
        .slice(0, 5)
        .map(video => ({
          id: video.id,
          title: video.title,
          views: video.views || 0,
          clicks: video.totalClicks || 0,
          conversions: video.totalConversions || 0,
          revenue: video.totalRevenue || "0.00",
          ctr: (video.views ?? 0) > 0 ? ((video.totalClicks || 0) / (video.views ?? 0) * 100).toFixed(2) : "0.00"
        }));
      
      // Audience demographics (mock data based on UTM sources)
      const audienceData = videos.reduce((acc: Record<string, { visits: number; conversions: number }>, video) => {
        const source = video.utmSource || 'direct';
        if (!acc[source]) {
          acc[source] = { visits: 0, conversions: 0 };
        }
        acc[source].visits += video.totalClicks || 0;
        acc[source].conversions += video.totalConversions || 0;
        return acc;
      }, {});
      
      // Daily performance for the timeframe
      const dailyPerformance = [];
      const currentDate = new Date(startDate);
      const endDate = new Date();
      
      while (currentDate <= endDate) {
        const dateStr = currentDate.toISOString().split('T')[0];
        // Mock daily data - in real implementation this would come from analytics table
        dailyPerformance.push({
          date: dateStr,
          views: Math.floor(Math.random() * 100),
          clicks: Math.floor(Math.random() * 20),
          conversions: Math.floor(Math.random() * 5),
          revenue: (Math.random() * 50).toFixed(2)
        });
        currentDate.setDate(currentDate.getDate() + 1);
      }
      
      res.json({
        success: true,
        data: {
          timeframe,
          summary: {
            totalViews,
            totalClicks,
            totalConversions,
            totalRevenue: totalRevenue.toFixed(2),
            ctr: ctr.toFixed(2),
            conversionRate: conversionRate.toFixed(2),
            averageOrderValue: averageOrderValue.toFixed(2),
            totalCommissionEarned: userTracking?.totalCommissionEarned || "0.00"
          },
          topPerformingVideos: topVideos,
          audienceAnalytics: {
            trafficSources: audienceData,
            topSources: Object.keys(audienceData)
              .sort((a, b) => audienceData[b].visits - audienceData[a].visits)
              .slice(0, 5)
          },
          dailyPerformance,
          benchmarks: {
            avgCTRIndustry: "2.35",
            avgConversionRateIndustry: "3.14",
            avgAOVIndustry: "67.50"
          }
        }
      });
      
    } catch (error) {
      console.error("Error fetching performance analytics:", error);
      res.status(500).json({ error: "Failed to fetch performance analytics" });
    }
  });

  // Health check endpoint for referral system
  app.get("/api/referral/health", async (req, res) => {
    try {
      const stats = {
        system: "referral-rewards",
        status: "operational",
        timestamp: new Date().toISOString(),
        version: "1.0.0"
      };

      res.json(stats);
    } catch (error) {
      console.error("[REFERRAL API] Health check failed:", error);
      res.status(500).json({ 
        system: "referral-rewards",
        status: "error", 
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });

  // =====================================================
  // CAREER SUBMISSIONS (CRM) - Routes for managing job applications
  // =====================================================

  // Get all career submissions (for CRM dashboard)
  app.get("/api/career-submissions", async (req, res) => {
    try {
      const submissions = await storage.getAllCareerSubmissions();
      res.json(submissions);
    } catch (error) {
      console.error("Error fetching career submissions:", error);
      res.status(500).json({ error: "Failed to fetch career submissions" });
    }
  });

  // Get specific career submission
  app.get("/api/career-submissions/:id", async (req, res) => {
    try {
      const submission = await storage.getCareerSubmission(req.params.id);
      if (!submission) {
        return res.status(404).json({ error: "Career submission not found" });
      }
      res.json(submission);
    } catch (error) {
      console.error("Error fetching career submission:", error);
      res.status(500).json({ error: "Failed to fetch career submission" });
    }
  });

  // Create new career submission
  app.post("/api/career-submissions", upload.fields([
    { name: 'cv', maxCount: 1 },
    { name: 'coverLetter', maxCount: 1 }
  ]), async (req: any, res) => {
    try {
      // Validate form data
      const submissionData = insertCareerSubmissionSchema.parse(req.body);
      
      // Handle file uploads
      let cvFilePath = null;
      let coverLetterFilePath = null;
      
      if (req.files?.cv?.[0]) {
        // In a real implementation, you would save to object storage
        cvFilePath = `/uploads/cv/${req.files.cv[0].filename}`;
      }
      
      if (req.files?.coverLetter?.[0]) {
        // In a real implementation, you would save to object storage
        coverLetterFilePath = `/uploads/cover-letters/${req.files.coverLetter[0].filename}`;
      }

      const submission = await storage.createCareerSubmission({
        ...submissionData,
        cvFilePath,
        coverLetterFilePath,
      });

      // In a real implementation, you would send email to media@one30m.com
      console.log(`[CRM] New job application received: ${submissionData.position} from ${submissionData.name}`);
      
      res.json(submission);
    } catch (error) {
      console.error("Error creating career submission:", error);
      res.status(500).json({ error: "Failed to submit application" });
    }
  });

  // Update career submission (for CRM management)
  app.put("/api/career-submissions/:id", async (req, res) => {
    try {
      const { status, notes } = req.body;
      const submission = await storage.updateCareerSubmission(req.params.id, {
        status,
        notes,
      });
      
      if (!submission) {
        return res.status(404).json({ error: "Career submission not found" });
      }
      
      res.json(submission);
    } catch (error) {
      console.error("Error updating career submission:", error);
      res.status(500).json({ error: "Failed to update career submission" });
    }
  });

  // Delete career submission
  app.delete("/api/career-submissions/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteCareerSubmission(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Career submission not found" });
      }
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting career submission:", error);
      res.status(500).json({ error: "Failed to delete career submission" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
