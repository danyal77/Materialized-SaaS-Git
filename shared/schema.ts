import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, decimal, boolean, timestamp, jsonb, uniqueIndex, index } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table for Replit Auth - MANDATORY
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table - Updated for username/password authentication
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  // Core authentication fields - nullable for Replit Auth users
  username: text("username").unique(), // Required for username/password login, nullable for Replit Auth
  password: text("password"), // Required for username/password authentication, nullable for Replit Auth
  email: text("email").unique(),
  firstName: text("first_name"),
  lastName: text("last_name"),
  profileImageUrl: text("profile_image_url"),
  // Application fields
  userType: text("user_type").notNull().default("creator"), // "brand" or "creator"
  subscriptionTier: text("subscription_tier"), // "basic", "premium", "enterprise"
  subscriptionStatus: text("subscription_status").default("inactive"), // "active", "inactive", "cancelled"
  stripeCustomerId: text("stripe_customer_id"),
  stripeSubscriptionId: text("stripe_subscription_id"),
  subscriptionEndsAt: timestamp("subscription_ends_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
  // CRM Profile fields
  profileType: text("profile_type"), // brand-retailer, creator-filmmaker, publisher-distributor
  gender: text("gender"), // male, female, other, prefer_not_to_say
  location: text("location"), // City, State/Province
  country: text("country"), // Country name
  audienceSize: integer("audience_size"), // Number of followers/subscribers
  monthlyRevenueMedian: decimal("monthly_revenue_median", { precision: 10, scale: 2 }), // Monthly revenue median
  businessName: text("business_name"), // Business/Company name
  industry: text("industry"), // Industry category
  websiteUrl: text("website_url"), // Website URL
  socialMediaHandles: jsonb("social_media_handles"), // {instagram: '@handle', youtube: '@handle', tiktok: '@handle'}
  contentCategories: text("content_categories").array(), // ['fashion', 'tech', 'lifestyle', 'beauty']
  targetAudience: text("target_audience"), // Target audience description
  primaryGoals: text("primary_goals").array(), // ['increase_sales', 'brand_awareness', 'content_monetization']
  phoneNumber: text("phone_number"), // Contact phone number
  companySize: text("company_size"), // '1-10', '11-50', '51-200', '201-1000', '1000+'
  yearsInBusiness: integer("years_in_business"), // Number of years in business
  avatarUrl: text("avatar_url"), // Profile avatar image URL
  // Affiliate and Referral Tracking fields
  referralCode: text("referral_code").unique(), // Auto-generated unique referral code for user
  affiliateTrackingId: text("affiliate_tracking_id").unique(), // Auto-generated tracking ID for affiliate attribution
  defaultUtmSource: text("default_utm_source").unique(), // Default UTM source for this user's content
  defaultUtmMedium: text("default_utm_medium").default("video"), // Default UTM medium (defaults to 'video')
  defaultUtmCampaign: text("default_utm_campaign"), // Default UTM campaign template
  totalReferralRewards: decimal("total_referral_rewards", { precision: 12, scale: 2 }).default("0.00"), // Total referral rewards earned
  referralRewardsBalance: decimal("referral_rewards_balance", { precision: 12, scale: 2 }).default("0.00"), // Current available referral rewards balance
  lastReferralRewardAt: timestamp("last_referral_reward_at"), // Timestamp of last referral reward
});

export const videos = pgTable("videos", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  title: text("title").notNull(),
  description: text("description"),
  filename: text("filename").notNull(),
  objectPath: text("object_path").notNull(),
  thumbnailPath: text("thumbnail_path"),
  duration: integer("duration"), // in seconds
  status: text("status").notNull().default("processing"), // processing, ready, error
  aiAnalysis: jsonb("ai_analysis"), // OpenAI Vision results
  hashtags: text("hashtags").array(), // Auto-generated and manual hashtags
  hashtagMetadata: jsonb("hashtag_metadata"), // Generation details, confidence scores, etc.
  views: integer("views").default(0),
  carouselConfig: jsonb("carousel_config"), // Carousel configuration settings
  // Video distribution fields
  distributionSettings: jsonb("distribution_settings"), // Platform-specific settings
  syncStatus: text("sync_status").default("pending"), // pending, syncing, synced, failed
  lastSyncedAt: timestamp("last_synced_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const products = pgTable("products", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  title: text("title").notNull(),
  description: text("description"),
  price: decimal("price", { precision: 10, scale: 2 }).notNull(),
  imageUrl: text("image_url"),
  category: text("category"),
  productType: text("product_type"), // dress, shirt, skirt, shorts, sweater, etc.
  color: text("color"), // black, white, red, blue, green, etc.
  style: text("style"), // casual, formal, business, vintage, modern, etc.
  isActive: boolean("is_active").default(true),
  externalId: text("external_id"), // for API integration
  affiliateUrl: text("affiliate_url"), // Keep for backward compatibility
  createdAt: timestamp("created_at").defaultNow(),
});

// New table for managing multiple URLs per product with UTM tracking
export const productUrls = pgTable("product_urls", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  productId: varchar("product_id").notNull().references(() => products.id, { onDelete: "cascade" }),
  userId: varchar("user_id").notNull().references(() => users.id), // User who created this URL
  urlType: text("url_type").notNull(), // "purchase", "affiliate", "direct", "compare", "review"
  baseUrl: text("base_url").notNull(), // Original URL without UTM parameters
  utmSource: text("utm_source").notNull(), // User-specific source identifier
  utmMedium: text("utm_medium").notNull(), // "video", "social", "email", "website"
  utmCampaign: text("utm_campaign").notNull(), // Campaign identifier
  utmTerm: text("utm_term"), // Optional keyword
  utmContent: text("utm_content"), // Optional content identifier
  fullUrl: text("full_url").notNull(), // Complete URL with UTM parameters
  isActive: boolean("is_active").default(true),
  clicks: integer("clicks").default(0),
  conversions: integer("conversions").default(0),
  revenue: decimal("revenue", { precision: 10, scale: 2 }).default("0"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => ({
  // Prevent duplicate URLs per product/user/urlType combination
  uniqueProductUserUrl: uniqueIndex('product_user_url_unique').on(table.productId, table.userId, table.urlType)
}));

// Enhanced user tracking table for commission calculations
export const userCommissionTracking = pgTable("user_commission_tracking", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  uniqueTrackingId: text("unique_tracking_id").notNull().unique(), // Auto-generated per user
  defaultUtmSource: text("default_utm_source").notNull().unique(), // Unique UTM source for attribution
  commissionRate: decimal("commission_rate", { precision: 5, scale: 4 }).default("0.1000"), // 10% default
  totalClicks: integer("total_clicks").default(0),
  totalConversions: integer("total_conversions").default(0),
  totalRevenue: decimal("total_revenue", { precision: 12, scale: 2 }).default("0"),
  totalCommissionEarned: decimal("total_commission_earned", { precision: 12, scale: 2 }).default("0"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const videoProducts = pgTable("video_products", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  videoId: varchar("video_id").notNull().references(() => videos.id),
  productId: varchar("product_id").notNull().references(() => products.id),
  xPosition: integer("x_position").notNull(), // overlay position
  yPosition: integer("y_position").notNull(),
  startTime: integer("start_time"), // when overlay appears (seconds)
  endTime: integer("end_time"), // when overlay disappears (seconds)
  clicks: integer("clicks").default(0),
});

export const affiliates = pgTable("affiliates", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  name: text("name").notNull(),
  email: text("email").notNull(),
  type: text("type").notNull(), // "talent" or "distributor"
  commissionRate: decimal("commission_rate", { precision: 5, scale: 4 }).notNull(), // 0.1000 for 10%
  totalSales: decimal("total_sales", { precision: 12, scale: 2 }).default("0"),
  totalCommission: decimal("total_commission", { precision: 12, scale: 2 }).default("0"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const sales = pgTable("sales", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  videoId: varchar("video_id").notNull().references(() => videos.id),
  productId: varchar("product_id").notNull().references(() => products.id),
  affiliateId: varchar("affiliate_id").references(() => affiliates.id),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  commission: decimal("commission", { precision: 10, scale: 2 }),
  utmSource: text("utm_source"),
  utmMedium: text("utm_medium"),
  utmCampaign: text("utm_campaign"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Referral system for tracking user referrals with 10% discount rewards
export const referrals = pgTable("referrals", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  referrerUserId: varchar("referrer_user_id").notNull().references(() => users.id, { onDelete: "cascade" }), // User making the referral
  referredFullName: text("referred_full_name").notNull(), // Full name of referred person
  referredEmail: text("referred_email").notNull(), // Email of referred person - must be unique per referrer
  referredCountry: text("referred_country").notNull(), // Country of origin
  referredInstagramHandle: text("referred_instagram_handle").notNull(), // Instagram handle
  referredProfileType: text("referred_profile_type").notNull(), // "creator", "brand", or "publisher"
  status: text("status").notNull().default("pending"), // "pending", "subscribed", "expired" - controlled by server
  subscriptionId: text("subscription_id"), // Stripe subscription ID when they subscribe
  discountApplied: boolean("discount_applied").default(false), // Whether 10% discount was applied to referrer
  stripeDiscountId: text("stripe_discount_id"), // Stripe discount/coupon ID for tracking
  referralReward: decimal("referral_reward", { precision: 10, scale: 2 }), // Amount saved by referrer
  expiresAt: timestamp("expires_at"), // When referral link expires - set by server
  subscribedAt: timestamp("subscribed_at"), // When referred person subscribed
  discountAppliedAt: timestamp("discount_applied_at"), // When discount was applied
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => ({
  // Prevent duplicate referrals from same user to same email
  uniqueReferrerEmail: uniqueIndex('referrals_referrer_email_unique').on(table.referrerUserId, table.referredEmail),
  // Index for lookup performance
  referrerUserIdIdx: index('referrals_referrer_user_id_idx').on(table.referrerUserId),
  // Index for filtering by status
  statusIdx: index('referrals_status_idx').on(table.status),
}));

export const analytics = pgTable("analytics", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  videoId: varchar("video_id").notNull().references(() => videos.id),
  eventType: text("event_type").notNull(), // view, click, purchase, product_click, product_conversion
  productId: varchar("product_id").references(() => products.id),
  platform: text("platform"), // youtube, tiktok, instagram, website, etc.
  metadata: jsonb("metadata"),
  timestamp: timestamp("timestamp").defaultNow(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Video Distribution Platforms
export const distributionPlatforms = pgTable("distribution_platforms", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  platform: text("platform").notNull(), // youtube, tiktok, instagram, facebook, twitter, linkedin
  platformName: text("platform_name").notNull(),
  isActive: boolean("is_active").default(true),
  credentials: jsonb("credentials"), // API keys, tokens, etc. (encrypted)
  settings: jsonb("settings"), // Platform-specific settings
  lastSyncedAt: timestamp("last_synced_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Video Distribution Records
export const videoDistributions = pgTable("video_distributions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  videoId: varchar("video_id").notNull().references(() => videos.id),
  platformId: varchar("platform_id").notNull().references(() => distributionPlatforms.id),
  platformVideoId: text("platform_video_id"), // External platform's video ID
  status: text("status").notNull().default("pending"), // pending, uploading, uploaded, failed, removed
  distributionUrl: text("distribution_url"), // URL on the external platform
  metadata: jsonb("metadata"), // Platform-specific data (view counts, likes, etc.)
  errorMessage: text("error_message"),
  uploadedAt: timestamp("uploaded_at"),
  lastUpdatedAt: timestamp("last_updated_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Syndication Analytics
export const syndicationAnalytics = pgTable("syndication_analytics", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  videoDistributionId: varchar("video_distribution_id").notNull().references(() => videoDistributions.id),
  platform: text("platform").notNull(),
  views: integer("views").default(0),
  likes: integer("likes").default(0),
  shares: integer("shares").default(0),
  comments: integer("comments").default(0),
  clickThroughs: integer("click_throughs").default(0), // Clicks to product pages
  conversions: integer("conversions").default(0), // Actual purchases
  revenue: decimal("revenue", { precision: 10, scale: 2 }).default("0"),
  date: timestamp("date").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// New table for subscription plans
export const subscriptionPlans = pgTable("subscription_plans", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  userType: text("user_type").notNull(), // "brand" or "creator"
  tier: text("tier").notNull(), // "basic", "premium", "enterprise"
  price: decimal("price", { precision: 10, scale: 2 }).notNull(),
  billingCycle: text("billing_cycle").notNull(), // "monthly", "yearly"
  stripePriceId: text("stripe_price_id"),
  features: jsonb("features"), // Array of features included
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Carousel configuration type definition
export const carouselConfigSchema = z.object({
  position: z.enum(["bottom-left", "bottom-center", "bottom-right", "top-left", "top-center", "top-right", "center"]).default("bottom-center"),
  buttonText: z.string().default("Shop Now"),
  typography: z.object({
    fontFamily: z.string().default("Aileron"),
    fontSize: z.number().default(14),
    fontWeight: z.enum(["normal", "bold"]).default("normal"),
    color: z.string().default("#ffffff"),
  }),
  style: z.object({
    backgroundColor: z.string().default("#885646"),
    borderRadius: z.number().default(8),
    buttonShape: z.enum(["rectangle", "rounded", "pill"]).default("rounded"),
    size: z.enum(["small", "medium", "large"]).default("medium"),
  }),
  behavior: z.object({
    showDuringPlayback: z.boolean().default(true),
    showOnlyAtEnd: z.boolean().default(false),
    autoHide: z.boolean().default(false),
    hideAfterSeconds: z.number().default(5),
  }),
  productDisplay: z.object({
    showFeaturedImage: z.boolean().default(true),
    showFeaturedVideo: z.boolean().default(false),
    maxProducts: z.number().default(5),
    layoutStyle: z.enum(["horizontal", "vertical", "grid"]).default("horizontal"),
  }),
});

// Insert schemas
export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  email: true,
  password: true,
  userType: true,
  referralCode: true,
  affiliateTrackingId: true,
  defaultUtmSource: true,
  defaultUtmMedium: true,
  defaultUtmCampaign: true,
});

export const insertVideoSchema = createInsertSchema(videos).pick({
  title: true,
  description: true,
  filename: true,
  objectPath: true,
  hashtags: true,
  carouselConfig: true,
});

export const insertSubscriptionPlanSchema = createInsertSchema(subscriptionPlans).pick({
  name: true,
  userType: true,
  tier: true,
  price: true,
  billingCycle: true,
  stripePriceId: true,
  features: true,
});

export const insertProductSchema = createInsertSchema(products).pick({
  title: true,
  description: true,
  price: true,
  imageUrl: true,
  category: true,
  productType: true,
  color: true,
  style: true,
  affiliateUrl: true,
});

// API Sync schema for external product synchronization
export const apiSyncRequestSchema = z.object({
  apiKey: z.string().min(1, "API key is required"),
  password: z.string().optional(),
  endpoint: z.string().url("Must be a valid URL"),
  apiType: z.enum(["rest", "graphql"]).default("rest"),
  authType: z.enum(["header", "basic", "query"]).default("header"),
  maxProducts: z.number().min(1).max(1000).default(100),
});

export type ApiSyncRequest = z.infer<typeof apiSyncRequestSchema>;

export const insertVideoProductSchema = createInsertSchema(videoProducts).pick({
  videoId: true,
  productId: true,
  xPosition: true,
  yPosition: true,
  startTime: true,
  endTime: true,
});

export const insertAffiliateSchema = createInsertSchema(affiliates).pick({
  name: true,
  email: true,
  type: true,
  commissionRate: true,
});

export const insertSaleSchema = createInsertSchema(sales).pick({
  videoId: true,
  productId: true,
  affiliateId: true,
  amount: true,
  commission: true,
  utmSource: true,
  utmMedium: true,
  utmCampaign: true,
});

export const insertProductUrlSchema = createInsertSchema(productUrls).pick({
  productId: true,
  userId: true,
  urlType: true,
  baseUrl: true,
  utmSource: true,
  utmMedium: true,
  utmCampaign: true,
  utmTerm: true,
  utmContent: true,
  fullUrl: true,
});

export const insertUserCommissionTrackingSchema = createInsertSchema(userCommissionTracking).pick({
  userId: true,
  uniqueTrackingId: true,
  defaultUtmSource: true,
  commissionRate: true,
});

export const insertAnalyticsSchema = createInsertSchema(analytics).pick({
  videoId: true,
  eventType: true,
  productId: true,
  metadata: true,
  timestamp: true,
});

export const insertReferralSchema = createInsertSchema(referrals).pick({
  referrerUserId: true,
  referredFullName: true,
  referredEmail: true,
  referredCountry: true,
  referredInstagramHandle: true,
  referredProfileType: true,
}).extend({
  // Enhanced validation for email field
  referredEmail: z.string().email("Please enter a valid email address"),
  // Enum validation for profile type
  referredProfileType: z.enum(["creator", "brand", "publisher"], {
    errorMap: () => ({ message: "Profile type must be creator, brand, or publisher" })
  }),
  // Ensure Instagram handle starts with @
  referredInstagramHandle: z.string().min(1, "Instagram handle is required").refine(
    (val) => val.startsWith("@"),
    { message: "Instagram handle must start with @" }
  ),
});

// CRM Profile Update Schema
export const updateUserProfileSchema = createInsertSchema(users).pick({
  username: true,
  profileType: true,
  gender: true,
  location: true,
  country: true,
  audienceSize: true,
  monthlyRevenueMedian: true,
  businessName: true,
  industry: true,
  websiteUrl: true,
  socialMediaHandles: true,
  contentCategories: true,
  targetAudience: true,
  primaryGoals: true,
  phoneNumber: true,
  companySize: true,
  yearsInBusiness: true,
  avatarUrl: true,
  referralCode: true,
  affiliateTrackingId: true,
  defaultUtmSource: true,
  defaultUtmMedium: true,
  defaultUtmCampaign: true,
  totalReferralRewards: true,
  referralRewardsBalance: true,
  lastReferralRewardAt: true,
});

// Affiliate and Referral Tracking Update Schema
export const updateUserTrackingSchema = createInsertSchema(users).pick({
  referralCode: true,
  affiliateTrackingId: true,
  defaultUtmSource: true,
  defaultUtmMedium: true,
  defaultUtmCampaign: true,
  totalReferralRewards: true,
  referralRewardsBalance: true,
  lastReferralRewardAt: true,
});

// Replit Auth UpsertUser type - MANDATORY for Replit Auth
export type UpsertUser = typeof users.$inferInsert;

// Types
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export type InsertVideo = z.infer<typeof insertVideoSchema>;
export type Video = typeof videos.$inferSelect;

export type InsertProduct = z.infer<typeof insertProductSchema>;
export type Product = typeof products.$inferSelect;

export type InsertVideoProduct = z.infer<typeof insertVideoProductSchema>;
export type VideoProduct = typeof videoProducts.$inferSelect;

export type InsertAffiliate = z.infer<typeof insertAffiliateSchema>;
export type Affiliate = typeof affiliates.$inferSelect;

export type InsertSale = z.infer<typeof insertSaleSchema>;
export type Sale = typeof sales.$inferSelect;

export type InsertReferral = z.infer<typeof insertReferralSchema>;
export type Referral = typeof referrals.$inferSelect;

export type InsertAnalytics = z.infer<typeof insertAnalyticsSchema>;
export type Analytics = typeof analytics.$inferSelect;

export type InsertProductUrl = z.infer<typeof insertProductUrlSchema>;
export type ProductUrl = typeof productUrls.$inferSelect;

export type InsertUserCommissionTracking = z.infer<typeof insertUserCommissionTrackingSchema>;
export type UserCommissionTracking = typeof userCommissionTracking.$inferSelect;

export type InsertSubscriptionPlan = z.infer<typeof insertSubscriptionPlanSchema>;
export type SubscriptionPlan = typeof subscriptionPlans.$inferSelect;

export type CarouselConfig = z.infer<typeof carouselConfigSchema>;

export type UpdateUserProfile = z.infer<typeof updateUserProfileSchema>;
export type UpdateUserTracking = z.infer<typeof updateUserTrackingSchema>;

// AI Video Analysis Types
export const detectedProductSchema = z.object({
  confidence: z.number().min(0).max(1),
  boundingBox: z.object({
    x: z.number(),
    y: z.number(),
    width: z.number(),
    height: z.number(),
  }),
  description: z.string(),
  suggestedTags: z.array(z.string()),
  estimatedPrice: z.string().optional(),
  productId: z.string(),
  firstSeenAt: z.number().optional(),
  lastSeenAt: z.number().optional(),
  maxDisplayDuration: z.number().default(10),
  sceneContext: z.string().optional(),
  inventoryMatch: z.object({
    productId: z.string(),
    confidence: z.number(),
    title: z.string(),
    price: z.string(),
  }).optional(),
});

export const sceneChangeSchema = z.object({
  timestamp: z.number(),
  previousScene: z.string(),
  newScene: z.string(),
  confidence: z.number().min(0).max(1),
  sceneDescription: z.string(),
  sceneId: z.string().optional(),
});

export const videoAnalysisResultSchema = z.object({
  products: z.array(detectedProductSchema),
  scene: z.string(),
  suggestedOverlayPositions: z.array(z.object({
    x: z.number(),
    y: z.number(),
    confidence: z.number(),
  })),
  totalProducts: z.number(),
  sceneChanges: z.array(sceneChangeSchema).optional(),
  frameTimestamp: z.number().optional(),
  sceneId: z.string().optional(),
  sceneConfidence: z.number().optional(),
});

export const videoAIAnalysisSchema = z.object({
  multiFrameResults: z.array(videoAnalysisResultSchema).optional(),
  detectedProducts: z.array(detectedProductSchema).optional(),
  sceneChanges: z.array(sceneChangeSchema).optional(),
  totalFrames: z.number().optional(),
  processedFrames: z.number().optional(),
  analysisMetadata: z.object({
    confidenceThreshold: z.number().default(0.7),
    maxProductDuration: z.number().default(10),
    sceneChangeThreshold: z.number().default(0.8),
    inventoryItemsMatched: z.number().default(0),
    totalProductsDetected: z.number().default(0),
    processingMethod: z.enum(['single_frame', 'multi_frame']).default('single_frame'),
    analyzedAt: z.string().optional(),
  }).optional(),
});

// Export AI Analysis types
export type DetectedProduct = z.infer<typeof detectedProductSchema>;
export type SceneChange = z.infer<typeof sceneChangeSchema>;
export type VideoAnalysisResult = z.infer<typeof videoAnalysisResultSchema>;
export type VideoAIAnalysis = z.infer<typeof videoAIAnalysisSchema>;

// Media Library entries for external publishers
export const mediaLibraryEntries = pgTable("media_library_entries", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  videoId: varchar("video_id").notNull().references(() => videos.id, { onDelete: "cascade" }),
  userId: varchar("user_id").notNull(), // Owner of the video
  isActive: boolean("is_active").default(true),
  baseFee: varchar("base_fee").default("75.00"), // $75 base fee
  highlightDuration: integer("highlight_duration").default(0), // 0, 6, or 24 hours
  highlightFee: varchar("highlight_fee").default("0.00"), // $150 for 6h, $350 for 24h
  totalFee: varchar("total_fee").notNull(),
  isPaid: boolean("is_paid").default(false),
  highlightStartsAt: timestamp("highlight_starts_at"),
  highlightEndsAt: timestamp("highlight_ends_at"),
  views: integer("views").default(0),
  clicks: integer("clicks").default(0),
  conversions: integer("conversions").default(0),
  revenue: varchar("revenue").default("0.00"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// External publishers table
export const publishers = pgTable("publishers", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name").notNull(),
  email: varchar("email").unique().notNull(),
  website: varchar("website"),
  affiliateId: varchar("affiliate_id").references(() => affiliates.id),
  apiKey: varchar("api_key").unique(),
  isActive: boolean("is_active").default(true),
  totalViews: integer("total_views").default(0),
  totalClicks: integer("total_clicks").default(0),
  totalRevenue: varchar("total_revenue").default("0.00"),
  commissionRate: varchar("commission_rate").default("0.10"), // 10% default
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Media Library Analytics
export const mediaLibraryAnalytics = pgTable("media_library_analytics", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  entryId: varchar("entry_id").notNull().references(() => mediaLibraryEntries.id, { onDelete: "cascade" }),
  publisherId: varchar("publisher_id").references(() => publishers.id),
  eventType: varchar("event_type").notNull(), // view, click, conversion
  metadata: jsonb("metadata"), // Additional event data
  ipAddress: varchar("ip_address"),
  userAgent: varchar("user_agent"),
  referrer: varchar("referrer"),
  timestamp: timestamp("timestamp").defaultNow(),
});

// Insert schemas for Media Library
export const insertMediaLibraryEntrySchema = createInsertSchema(mediaLibraryEntries).pick({
  videoId: true,
  baseFee: true,
  highlightDuration: true,
  highlightFee: true,
  totalFee: true,
});

export const insertPublisherSchema = createInsertSchema(publishers).pick({
  name: true,
  email: true,
  website: true,
  affiliateId: true,
  commissionRate: true,
});

export const insertMediaLibraryAnalyticsSchema = createInsertSchema(mediaLibraryAnalytics).pick({
  entryId: true,
  publisherId: true,
  eventType: true,
  metadata: true,
  ipAddress: true,
  userAgent: true,
  referrer: true,
});

// Additional types
export type InsertMediaLibraryEntry = z.infer<typeof insertMediaLibraryEntrySchema>;
export type MediaLibraryEntry = typeof mediaLibraryEntries.$inferSelect;

export type InsertPublisher = z.infer<typeof insertPublisherSchema>;
export type Publisher = typeof publishers.$inferSelect;

export type InsertMediaLibraryAnalytics = z.infer<typeof insertMediaLibraryAnalyticsSchema>;
export type MediaLibraryAnalytics = typeof mediaLibraryAnalytics.$inferSelect;

// Charity donation system
export const charities = pgTable("charities", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name").notNull(),
  description: text("description"),
  category: varchar("category").notNull(), // Environmental, Health, Education, etc.
  location: varchar("location").notNull(), // Global, US, UK, etc.
  website: varchar("website"),
  taxId: varchar("tax_id"),
  verified: boolean("verified").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const userCharityCommitments = pgTable("user_charity_commitments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  charityId: varchar("charity_id").notNull().references(() => charities.id),
  percentage: integer("percentage").notNull(), // Percentage of gross sales to donate
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const charityDonations = pgTable("charity_donations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  charityId: varchar("charity_id").notNull().references(() => charities.id),
  saleId: varchar("sale_id").references(() => sales.id),
  donationAmount: decimal("donation_amount", { precision: 10, scale: 2 }).notNull(),
  grossSalesAmount: decimal("gross_sales_amount", { precision: 10, scale: 2 }).notNull(),
  donationPercentage: integer("donation_percentage").notNull(),
  donatedAt: timestamp("donated_at").defaultNow(),
  status: varchar("status").default("pending"), // pending, completed, failed
});

// Insert schemas for charity system
export const insertCharitySchema = createInsertSchema(charities).pick({
  name: true,
  description: true,
  category: true,
  location: true,
  website: true,
  taxId: true,
});

export const insertUserCharityCommitmentSchema = createInsertSchema(userCharityCommitments).pick({
  userId: true,
  charityId: true,
  percentage: true,
});

export const insertCharityDonationSchema = createInsertSchema(charityDonations).pick({
  userId: true,
  charityId: true,
  saleId: true,
  donationAmount: true,
  grossSalesAmount: true,
  donationPercentage: true,
});

// Charity types
export type InsertCharity = z.infer<typeof insertCharitySchema>;
export type Charity = typeof charities.$inferSelect;

export type InsertUserCharityCommitment = z.infer<typeof insertUserCharityCommitmentSchema>;
export type UserCharityCommitment = typeof userCharityCommitments.$inferSelect;

export type InsertCharityDonation = z.infer<typeof insertCharityDonationSchema>;
export type CharityDonation = typeof charityDonations.$inferSelect;

// Video Distribution and Syndication schemas
export const insertDistributionPlatformSchema = createInsertSchema(distributionPlatforms).pick({
  platform: true,
  platformName: true,
  credentials: true,
  settings: true,
});

export const insertVideoDistributionSchema = createInsertSchema(videoDistributions).pick({
  videoId: true,
  platformId: true,
  platformVideoId: true,
  status: true,
  distributionUrl: true,
  metadata: true,
  errorMessage: true,
});

export const insertSyndicationAnalyticsSchema = createInsertSchema(syndicationAnalytics).pick({
  videoDistributionId: true,
  platform: true,
  views: true,
  likes: true,
  shares: true,
  comments: true,
  clickThroughs: true,
  conversions: true,
  revenue: true,
  date: true,
});

// Distribution and Syndication types
export type InsertDistributionPlatform = z.infer<typeof insertDistributionPlatformSchema>;
export type DistributionPlatform = typeof distributionPlatforms.$inferSelect;

export type InsertVideoDistribution = z.infer<typeof insertVideoDistributionSchema>;
export type VideoDistribution = typeof videoDistributions.$inferSelect;

export type InsertSyndicationAnalytics = z.infer<typeof insertSyndicationAnalyticsSchema>;
export type SyndicationAnalytics = typeof syndicationAnalytics.$inferSelect;

// Brand Commission Settings - For Brands to set default rates
export const brandCommissionSettings = pgTable("brand_commission_settings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  brandUserId: varchar("brand_user_id").notNull().references(() => users.id),
  defaultCreatorCommissionRate: decimal("default_creator_commission_rate", { precision: 5, scale: 4 }).notNull(), // 0.0100 to 0.5000 (1% to 50%)
  defaultPublisherCommissionRate: decimal("default_publisher_commission_rate", { precision: 5, scale: 4 }).notNull(), // 0.0100 to 0.5000 (1% to 50%)
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => ({
  // One active setting per brand
  uniqueBrandSettings: uniqueIndex('brand_commission_settings_unique').on(table.brandUserId)
}));

// Brand Affiliate Relationships - For tracking partnerships and commission overrides
export const brandAffiliateRelationships = pgTable("brand_affiliate_relationships", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  brandUserId: varchar("brand_user_id").notNull().references(() => users.id),
  affiliateUserId: varchar("affiliate_user_id").notNull().references(() => users.id),
  affiliateType: text("affiliate_type").notNull(), // "creator" or "publisher"
  customCommissionRate: decimal("custom_commission_rate", { precision: 5, scale: 4 }), // Optional override rate
  relationshipStatus: text("relationship_status").notNull().default("pending"), // "pending", "active", "inactive", "terminated"
  totalSales: decimal("total_sales", { precision: 12, scale: 2 }).default("0"),
  totalCommissionEarned: decimal("total_commission_earned", { precision: 12, scale: 2 }).default("0"),
  totalTransactions: integer("total_transactions").default(0),
  lastSaleAt: timestamp("last_sale_at"),
  partnershipStartedAt: timestamp("partnership_started_at"),
  notes: text("notes"), // Brand notes about the affiliate
  contractUrl: text("contract_url"), // Optional contract document URL
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => ({
  // Prevent duplicate brand-affiliate relationships
  uniqueBrandAffiliate: uniqueIndex('brand_affiliate_relationship_unique').on(table.brandUserId, table.affiliateUserId)
}));

// Global Video Library Imports - For creators importing videos for $49
export const globalVideoImports = pgTable("global_video_imports", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  videoId: varchar("video_id").notNull().references(() => videos.id),
  userId: varchar("user_id").notNull().references(() => users.id), // Creator importing the video
  importFee: decimal("import_fee", { precision: 10, scale: 2 }).notNull().default("49.00"), // $49 fee
  isPaid: boolean("is_paid").default(false),
  isActive: boolean("is_active").default(true),
  stripePaymentIntentId: text("stripe_payment_intent_id"),
  paidAt: timestamp("paid_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertGlobalVideoImportSchema = createInsertSchema(globalVideoImports).pick({
  videoId: true,
  importFee: true,
});

export type InsertGlobalVideoImport = z.infer<typeof insertGlobalVideoImportSchema>;
export type GlobalVideoImport = typeof globalVideoImports.$inferSelect;

// Playlists Schema
export const playlists = pgTable("playlists", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  name: text("name").notNull(),
  description: text("description"),
  thumbnail: text("thumbnail"), // Optional thumbnail image
  isPublic: boolean("is_public").default(false),
  // Performance metrics
  totalViews: integer("total_views").default(0),
  totalClicks: integer("total_clicks").default(0),
  totalRevenue: decimal("total_revenue", { precision: 10, scale: 2 }).default("0.00"),
  conversionRate: decimal("conversion_rate", { precision: 5, scale: 4 }).default("0.0000"), // CTR as decimal
  avgEngagementRate: decimal("avg_engagement_rate", { precision: 5, scale: 4 }).default("0.0000"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Playlist Videos Junction Table
export const playlistVideos = pgTable("playlist_videos", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  playlistId: varchar("playlist_id").notNull().references(() => playlists.id, { onDelete: "cascade" }),
  videoId: varchar("video_id").notNull().references(() => videos.id, { onDelete: "cascade" }),
  position: integer("position").notNull(), // Order of video in playlist
  // Individual video performance within this playlist
  views: integer("views").default(0),
  clicks: integer("clicks").default(0),
  revenue: decimal("revenue", { precision: 10, scale: 2 }).default("0.00"),
  engagementRate: decimal("engagement_rate", { precision: 5, scale: 4 }).default("0.0000"),
  addedAt: timestamp("added_at").defaultNow(),
}, (table) => {
  return {
    playlistVideoUnique: uniqueIndex("playlist_video_unique").on(table.playlistId, table.videoId),
  };
});

// Playlist insert and select schemas
export const insertPlaylistSchema = createInsertSchema(playlists).omit({
  id: true,
  userId: true,
  totalViews: true,
  totalClicks: true,
  totalRevenue: true,
  conversionRate: true,
  avgEngagementRate: true,
  createdAt: true,
  updatedAt: true,
});

export const insertPlaylistVideoSchema = createInsertSchema(playlistVideos).omit({
  id: true,
  views: true,
  clicks: true,
  revenue: true,
  engagementRate: true,
  addedAt: true,
});

export type InsertPlaylist = z.infer<typeof insertPlaylistSchema>;
export type Playlist = typeof playlists.$inferSelect;
export type InsertPlaylistVideo = z.infer<typeof insertPlaylistVideoSchema>;
export type PlaylistVideo = typeof playlistVideos.$inferSelect;

// Utility Functions for Brand Commission Management

/**
 * Format audience size numbers to abbreviated strings
 * @param audienceSize - Number of followers/subscribers
 * @returns Formatted string (e.g., "15K", "1.5M", "2.3B")
 */
export function formatAudienceSize(audienceSize: number | null | undefined): string {
  if (!audienceSize || audienceSize === 0) return "0";
  
  if (audienceSize < 1000) {
    return audienceSize.toString();
  } else if (audienceSize < 1000000) {
    const formatted = (audienceSize / 1000).toFixed(1);
    return `${formatted.endsWith('.0') ? formatted.slice(0, -2) : formatted}K`;
  } else if (audienceSize < 1000000000) {
    const formatted = (audienceSize / 1000000).toFixed(1);
    return `${formatted.endsWith('.0') ? formatted.slice(0, -2) : formatted}M`;
  } else {
    const formatted = (audienceSize / 1000000000).toFixed(1);
    return `${formatted.endsWith('.0') ? formatted.slice(0, -2) : formatted}B`;
  }
}

/**
 * Extract Instagram handle from socialMediaHandles JSON
 * @param socialMediaHandles - JSON object with social media handles
 * @returns Instagram handle without @ symbol, or null if not found
 */
export function extractInstagramHandle(socialMediaHandles: any): string | null {
  if (!socialMediaHandles || typeof socialMediaHandles !== 'object') {
    return null;
  }
  
  const handle = socialMediaHandles.instagram || socialMediaHandles.Instagram;
  if (!handle || typeof handle !== 'string') {
    return null;
  }
  
  // Remove @ symbol if present and trim whitespace
  return handle.replace('@', '').trim() || null;
}

/**
 * Validate commission rate is within allowed range (1% to 50%)
 * @param rate - Commission rate as decimal (0.01 to 0.50)
 * @returns Boolean indicating if rate is valid
 */
export function isValidCommissionRate(rate: number): boolean {
  return rate >= 0.01 && rate <= 0.50;
}

/**
 * Convert percentage to decimal for database storage
 * @param percentage - Percentage value (1 to 50)
 * @returns Decimal value (0.01 to 0.50)
 */
export function percentageToDecimal(percentage: number): number {
  return percentage / 100;
}

/**
 * Convert decimal to percentage for display
 * @param decimal - Decimal value (0.01 to 0.50)
 * @returns Percentage value (1 to 50)
 */
export function decimalToPercentage(decimal: number): number {
  return decimal * 100;
}

// Brand Commission Management Zod Schemas

// Commission rate validation schema (1% to 50%)
export const commissionRateSchema = z.number()
  .min(0.01, "Commission rate must be at least 1%")
  .max(0.50, "Commission rate cannot exceed 50%")
  .refine(
    (rate) => isValidCommissionRate(rate), 
    "Commission rate must be between 1% and 50%"
  );

// Brand Commission Settings insert schema
export const insertBrandCommissionSettingsSchema = createInsertSchema(brandCommissionSettings).pick({
  brandUserId: true,
  defaultCreatorCommissionRate: true,
  defaultPublisherCommissionRate: true,
}).extend({
  defaultCreatorCommissionRate: commissionRateSchema,
  defaultPublisherCommissionRate: commissionRateSchema,
});

// Brand Affiliate Relationships insert schema
export const insertBrandAffiliateRelationshipSchema = createInsertSchema(brandAffiliateRelationships).pick({
  brandUserId: true,
  affiliateUserId: true,
  affiliateType: true,
  customCommissionRate: true,
  relationshipStatus: true,
  notes: true,
  contractUrl: true,
}).extend({
  affiliateType: z.enum(["creator", "publisher"]),
  relationshipStatus: z.enum(["pending", "active", "inactive", "terminated"]).default("pending"),
  customCommissionRate: commissionRateSchema.optional(),
  notes: z.string().max(1000, "Notes cannot exceed 1000 characters").optional(),
  contractUrl: z.string().url("Contract URL must be a valid URL").optional(),
});

// Update Brand Commission Settings schema
export const updateBrandCommissionSettingsSchema = z.object({
  defaultCreatorCommissionRate: commissionRateSchema.optional(),
  defaultPublisherCommissionRate: commissionRateSchema.optional(),
});

// Update Brand Affiliate Relationship schema
export const updateBrandAffiliateRelationshipSchema = z.object({
  customCommissionRate: commissionRateSchema.optional(),
  relationshipStatus: z.enum(["pending", "active", "inactive", "terminated"]).optional(),
  notes: z.string().max(1000, "Notes cannot exceed 1000 characters").optional(),
  contractUrl: z.string().url("Contract URL must be a valid URL").optional(),
});

// Commission rate input schema for forms (accepts percentage, converts to decimal)
export const commissionRateInputSchema = z.object({
  percentage: z.number()
    .min(1, "Commission rate must be at least 1%")
    .max(50, "Commission rate cannot exceed 50%")
    .transform(percentageToDecimal),
});

// Brand commission dashboard query schema
export const brandCommissionQuerySchema = z.object({
  brandUserId: z.string().uuid("Brand user ID must be a valid UUID"),
  affiliateType: z.enum(["creator", "publisher"]).optional(),
  relationshipStatus: z.enum(["pending", "active", "inactive", "terminated"]).optional(),
  dateFrom: z.string().datetime().optional(),
  dateTo: z.string().datetime().optional(),
  limit: z.number().min(1).max(100).default(20),
  offset: z.number().min(0).default(0),
});

// Types for Brand Commission Management
export type InsertBrandCommissionSettings = z.infer<typeof insertBrandCommissionSettingsSchema>;
export type BrandCommissionSettings = typeof brandCommissionSettings.$inferSelect;

export type InsertBrandAffiliateRelationship = z.infer<typeof insertBrandAffiliateRelationshipSchema>;
export type BrandAffiliateRelationship = typeof brandAffiliateRelationships.$inferSelect;

export type UpdateBrandCommissionSettings = z.infer<typeof updateBrandCommissionSettingsSchema>;
export type UpdateBrandAffiliateRelationship = z.infer<typeof updateBrandAffiliateRelationshipSchema>;

export type CommissionRateInput = z.infer<typeof commissionRateInputSchema>;
export type BrandCommissionQuery = z.infer<typeof brandCommissionQuerySchema>;

// Webhook Events for idempotency and audit trail
export const webhookEvents = pgTable("webhook_events", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  stripeEventId: text("stripe_event_id").notNull().unique(),
  eventType: text("event_type").notNull(), // customer.subscription.created, invoice.payment_succeeded, etc.
  processed: boolean("processed").default(false),
  processedAt: timestamp("processed_at"),
  customerId: text("customer_id"), // Stripe customer ID
  subscriptionId: text("subscription_id"), // Stripe subscription ID  
  metadata: jsonb("metadata"), // Additional event data
  processingResult: text("processing_result"), // success, error, skipped
  errorMessage: text("error_message"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Webhook Events insert schema
export const insertWebhookEventSchema = createInsertSchema(webhookEvents).pick({
  stripeEventId: true,
  eventType: true,
  customerId: true,
  subscriptionId: true,
  metadata: true,
});

export type InsertWebhookEvent = z.infer<typeof insertWebhookEventSchema>;
export type WebhookEvent = typeof webhookEvents.$inferSelect;

// Helper functions for auto-generating affiliate and referral tracking fields
/**
 * Generates a unique referral code for a user
 * Format: REF_[8-char-substring] for easy sharing
 */
export function generateReferralCode(): string {
  const uuid = crypto.randomUUID();
  return `REF_${uuid.replace(/-/g, '').substring(0, 8).toUpperCase()}`;
}

/**
 * Generates a unique affiliate tracking ID for a user
 * Uses the existing UTM utility function
 */
export function generateAffiliateTrackingId(): string {
  // Leveraging existing UTM utility function
  return crypto.randomUUID();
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
 * Leverages existing UTM utilities and follows established patterns
 */
export function generateUserTrackingFields(userId: string, userType: 'creator' | 'brand' | 'publisher' = 'creator') {
  return {
    referralCode: generateReferralCode(),
    affiliateTrackingId: generateAffiliateTrackingId(),
    defaultUtmSource: generateDefaultUtmSource(userId),
    defaultUtmMedium: 'video', // Default medium for video commerce
    defaultUtmCampaign: generateDefaultUtmCampaign(userId),
    totalReferralRewards: '0.00',
    referralRewardsBalance: '0.00',
    lastReferralRewardAt: null,
  };
}

/**
 * Updates referral reward tracking for a user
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
