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
  professionalTitle: text("professional_title"), // Professional title/role
  websiteUrl: text("website_url"), // Website URL
  linkedInUrl: text("linkedin_url"), // LinkedIn profile URL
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
  // REMOVED defaultUtmSource - this is now only in userCommissionTracking table to avoid redundancy
  defaultUtmMedium: text("default_utm_medium").default("video"), // Default UTM medium (defaults to 'video')
  defaultUtmCampaign: text("default_utm_campaign"), // Default UTM campaign template
  totalReferralRewards: decimal("total_referral_rewards", { precision: 12, scale: 2 }).default("0.00"), // Total referral rewards earned
  referralRewardsBalance: decimal("referral_rewards_balance", { precision: 12, scale: 2 }).default("0.00"), // Current available referral rewards balance
  lastReferralRewardAt: timestamp("last_referral_reward_at"), // Timestamp of last referral reward
  // Monthly upload tracking for Creator tier limits
  monthlyUploadCount: integer("monthly_upload_count").default(0), // Videos uploaded this month
  uploadCountResetDate: timestamp("upload_count_reset_date"), // When to reset the monthly counter
});

// Career submissions table for CRM
export const careerSubmissions = pgTable("career_submissions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  email: text("email").notNull(),
  origin: text("origin").notNull(), // Location/Origin of applicant
  position: text("position").notNull(), // Role applied for
  socialMediaHandle: text("social_media_handle"), // Social media handle
  coverLetterText: text("cover_letter_text"), // Cover letter text
  cvFilePath: text("cv_file_path"), // Path to CV file
  coverLetterFilePath: text("cover_letter_file_path"), // Path to cover letter file
  submittedAt: timestamp("submitted_at").defaultNow(), // Date submitted
  status: text("status").default("pending"), // pending, reviewed, hired, rejected
  notes: text("notes"), // Internal notes
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Password reset tokens table for forgot password functionality
export const passwordResetTokens = pgTable("password_reset_tokens", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: text("email").notNull(),
  token: text("token").notNull().unique(),
  expiresAt: timestamp("expires_at").notNull(),
  usedAt: timestamp("used_at"), // Track if token was used
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => ({
  // Index for efficient token lookups
  tokenIdx: index('password_reset_tokens_token_idx').on(table.token),
  // Index for cleanup of expired tokens
  expiresAtIdx: index('password_reset_tokens_expires_at_idx').on(table.expiresAt),
}));

export const videos = pgTable("videos", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  title: text("title").notNull(),
  description: text("description"),
  category: text("category"), // Travel, Fashion, Beauty, Fashion Week, Sport
  filename: text("filename").notNull(),
  objectPath: text("object_path").notNull(),
  thumbnailPath: text("thumbnail_path"),
  duration: integer("duration"), // in seconds
  status: text("status").notNull().default("processing"), // processing, ready, error
  aiAnalysis: jsonb("ai_analysis"), // OpenAI Vision results
  hashtags: text("hashtags").array(), // Auto-generated and manual hashtags
  hashtagMetadata: jsonb("hashtag_metadata"), // Generation details, confidence scores, etc.
  views: integer("views").default(0),
  carouselConfig: jsonb("carousel_config"), // Enhanced carousel with branding, effects, transparency
  // Video distribution fields
  distributionSettings: jsonb("distribution_settings"), // Platform-specific settings
  syncStatus: text("sync_status").default("pending"), // pending, syncing, synced, failed
  lastSyncedAt: timestamp("last_synced_at"),
  // Affiliate and UTM Tracking fields
  affiliateUrl: text("affiliate_url"), // Video-specific affiliate link with UTM parameters
  utmSource: text("utm_source"), // User-specific source identifier
  utmMedium: text("utm_medium"), // Default "video" for video commerce
  utmCampaign: text("utm_campaign"), // Video-specific campaign identifier
  utmTerm: text("utm_term"), // Optional keyword
  utmContent: text("utm_content"), // Optional content identifier (video title or ID)
  baseAffiliateUrl: text("base_affiliate_url"), // Base URL before UTM parameters added
  trackingId: text("tracking_id"), // Unique tracking ID for this video
  totalClicks: integer("total_clicks").default(0), // Track clicks on affiliate links
  totalConversions: integer("total_conversions").default(0), // Track conversions from this video
  totalRevenue: decimal("total_revenue", { precision: 12, scale: 2 }).default("0"), // Revenue attributed to this video
  // Global library tracking
  isGlobal: boolean("is_global").default(false), // Whether video is in Global Media Library
  globalImportedAt: timestamp("global_imported_at"), // When imported to global library
  globalImportPaymentId: text("global_import_payment_id"), // Stripe payment ID for import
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

// External products for custom overlays (not in inventory)
export const externalProducts = pgTable("external_products", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  endpointUrl: text("endpoint_url").notNull(), // External URL to navigate to
  title: text("title").notNull(),
  price: text("price"), // Free-form price text (e.g., "$99.99", "€50", "From $25")
  imageUrl: text("image_url"), // Thumbnail/image URL
  buttonText: text("button_text").notNull().default("Shop Now"), // Customizable button text
  currency: text("currency"), // Optional currency code (USD, EUR, etc.)
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const videoProducts = pgTable("video_products", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  videoId: varchar("video_id").notNull().references(() => videos.id),
  // Product references - exactly one must be set based on kind
  productId: varchar("product_id").references(() => products.id), // For inventory products
  externalProductId: varchar("external_product_id").references(() => externalProducts.id), // For external products
  kind: text("kind").notNull(), // "inventory" or "external"
  // Positioning and timing
  xPosition: integer("x_position").notNull(), // overlay position (percentage)
  yPosition: integer("y_position").notNull(), // overlay position (percentage)
  startTime: integer("start_time"), // when overlay appears (seconds)
  endTime: integer("end_time"), // when overlay disappears (seconds)
  clicks: integer("clicks").default(0),
  // Per-product carousel styling override
  carouselOverride: jsonb("carousel_override"), // Product-specific carousel customization
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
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

// Global carousel settings table for user-level defaults
export const globalCarouselSettings = pgTable("global_carousel_settings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().unique().references(() => users.id, { onDelete: "cascade" }),
  settings: jsonb("settings").notNull(), // Carousel configuration using carouselConfigSchema
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Carousel configuration type definition with comprehensive styling options
export const carouselConfigSchema = z.object({
  // Layout and positioning
  position: z.enum(["bottom-left", "bottom-center", "bottom-right", "top-left", "top-center", "top-right", "center"]).default("bottom-center"),
  layout: z.enum(["horizontal", "vertical", "grid"]).default("horizontal"),
  
  // Button text and styling
  buttonText: z.string().default("Shop Now"), // Can be customized per product
  
  // Typography settings
  typography: z.object({
    fontFamily: z.enum(["Lacquer", "Aileron", "Raleway", "League Spartan", "Anton", "Space Grotesk"]).default("Aileron"),
    fontSize: z.number().default(14),
    fontWeight: z.enum(["normal", "bold"]).default("normal"),
    fontStyle: z.object({
      bold: z.boolean().default(false),
      italic: z.boolean().default(false),
      underline: z.boolean().default(false),
    }).default({}),
    color: z.string().default("#ffffff"),
    textEffect: z.enum(["none", "glow", "backlit", "neon", "shimmer"]).default("none"), // Enhanced text effects
    textEffectColor: z.string().default("#ffffff").optional(), // Color for text effects
    textEffectIntensity: z.number().min(0).max(100).default(50).optional(), // Effect intensity 0-100
  }),
  
  // Spacing and dimensions
  spacing: z.object({
    buttonThumbnailPadding: z.number().default(12), // Padding between button and product thumbnail in px
    productGap: z.number().default(16), // Gap between products in carousel
  }).default({}),
  
  // Style settings
  style: z.object({
    backgroundColor: z.string().default("#404040"), // Updated to charcoal
    backgroundOpacity: z.number().min(0).max(1).default(0.9), // 0 = transparent, 1 = solid
    borderColor: z.string().default("#ffffff"),
    borderWidth: z.number().default(0),
    borderRadius: z.number().default(8), // Corner radius in px
    buttonShape: z.enum(["rectangle", "rounded", "pill"]).default("rounded"),
    size: z.enum(["small", "medium", "large"]).default("medium"),
    overlayOpacity: z.number().min(0).max(1).default(1).optional(), // Overlay element opacity
    blurAmount: z.number().min(0).max(20).default(0).optional(), // Background blur in px
  }),
  
  // Brand logo settings
  branding: z.object({
    logoUrl: z.string().optional(), // URL to brand logo image
    logoPosition: z.enum(["top-left", "top-right", "bottom-left", "bottom-right", "center"]).default("top-right"),
    logoSize: z.number().min(20).max(200).default(60), // Logo size in px
    logoOpacity: z.number().min(0).max(1).default(1), // Logo opacity
  }).optional(),
  
  // Video player border customization
  playerBorder: z.object({
    enabled: z.boolean().default(false),
    width: z.number().min(0).max(20).default(0), // Border width in px
    color: z.string().default("#000000"), // Border color
    radius: z.number().min(0).max(50).default(0), // Corner radius in px
    style: z.enum(["solid", "dashed", "dotted", "double"]).default("solid"), // Border style
  }).optional(),
  
  // Animation settings
  animations: z.object({
    // Button text animations
    buttonTextAnimation: z.enum(["none", "typewriter"]).default("none"),
    
    // Button effects
    buttonEffect: z.enum(["none", "glow"]).default("none"),
    glowColor: z.string().default("#ffffff"),
    
    // Carousel animations
    carouselAnimation: z.enum(["none", "hover", "flicker", "bounce", "float", "pulse"]).default("none"),
  }).default({}),
  
  // Behavior settings
  behavior: z.object({
    showDuringPlayback: z.boolean().default(true),
    showOnlyAtEnd: z.boolean().default(false),
    autoHide: z.boolean().default(false),
    hideAfterSeconds: z.number().default(5),
  }),
  
  // Product display settings
  productDisplay: z.object({
    showFeaturedImage: z.boolean().default(true),
    showFeaturedVideo: z.boolean().default(false),
    maxProducts: z.number().default(5),
    thumbnailSize: z.enum(["small", "medium", "large"]).default("medium"),
  }),
});

// Insert schemas
export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  email: true,
  password: true,
  userType: true,
  // NOTE: Sensitive tracking fields are omitted for security
  // These are auto-generated server-side: referralCode, affiliateTrackingId, defaultUtmSource
});

export const insertVideoSchema = createInsertSchema(videos).pick({
  title: true,
  description: true,
  category: true,
  filename: true,
  objectPath: true,
  hashtags: true,
  carouselConfig: true,
  // Include affiliate/UTM tracking fields for client input
  affiliateUrl: true,
  baseAffiliateUrl: true,
  utmSource: true,
  utmMedium: true,
  utmCampaign: true,
  utmTerm: true,
  utmContent: true,
  trackingId: true,
}).extend({
  // Transform null to undefined for TypeScript compatibility
  affiliateUrl: z.string().url().optional().nullable().transform(val => val ?? undefined),
  baseAffiliateUrl: z.string().url().optional().nullable().transform(val => val ?? undefined),
  utmSource: z.string().optional().nullable().transform(val => val ?? undefined),
  utmMedium: z.string().optional().nullable().transform(val => val ?? undefined),
  utmCampaign: z.string().optional().nullable().transform(val => val ?? undefined),
  utmTerm: z.string().optional().nullable().transform(val => val ?? undefined),
  utmContent: z.string().optional().nullable().transform(val => val ?? undefined),
  trackingId: z.string().optional().nullable().transform(val => val ?? undefined),
  description: z.string().optional().nullable().transform(val => val ?? undefined),
  hashtags: z.array(z.string()).optional().nullable().transform(val => val ?? undefined),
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

export const insertGlobalCarouselSettingsSchema = createInsertSchema(globalCarouselSettings, {
  settings: carouselConfigSchema,
}).pick({
  userId: true,
  settings: true,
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

// Enhanced URL validation to prevent XSS and security attacks
const secureUrlValidation = z.string()
  .url("Must be a valid URL")
  .refine(
    (url) => {
      const normalizedUrl = url.toLowerCase().trim();
      
      // Block dangerous protocols
      const dangerousProtocols = [
        'javascript:', 'data:', 'file:', 'vbscript:', 'about:', 
        'chrome:', 'chrome-extension:', 'moz-extension:', 'ms-browser-extension:',
        'blob:', 'filesystem:', 'ftp:', 'sftp:'
      ];
      
      return !dangerousProtocols.some(protocol => normalizedUrl.startsWith(protocol));
    },
    "URL contains dangerous protocol - only http and https are allowed"
  )
  .refine(
    (url) => url.startsWith('http://') || url.startsWith('https://'),
    "URL must use http or https protocol"
  )
  .refine(
    (url) => {
      try {
        const urlObj = new URL(url);
        // Block localhost and private IP ranges for security
        const hostname = urlObj.hostname.toLowerCase();
        const blockedHosts = ['localhost', '127.0.0.1', '0.0.0.0', '::1'];
        const privateIpRanges = [
          /^10\./, /^172\.1[6-9]\./, /^172\.2[0-9]\./, /^172\.3[0-1]\./, 
          /^192\.168\./, /^169\.254\./
        ];
        
        return !blockedHosts.includes(hostname) && 
               !privateIpRanges.some(range => range.test(hostname));
      } catch {
        return false;
      }
    },
    "URL cannot point to localhost or private networks"
  )
  .refine(
    (url) => {
      // Additional security: ensure URL doesn't contain encoded dangerous content
      const decodedUrl = decodeURIComponent(url).toLowerCase();
      const dangerousPatterns = [
        'javascript:', 'data:', 'vbscript:', '<script', 'onload=', 'onerror=',
        'onclick=', 'onmouseover=', 'onfocus=', 'eval(', 'alert('
      ];
      
      return !dangerousPatterns.some(pattern => decodedUrl.includes(pattern));
    },
    "URL contains potentially malicious content"
  );

// Enhanced image URL validation  
const secureImageUrlValidation = z.string()
  .url("Must be a valid image URL")
  .refine(
    (url) => {
      // Same security checks as main URL validation
      const normalizedUrl = url.toLowerCase().trim();
      const dangerousProtocols = [
        'javascript:', 'data:', 'file:', 'vbscript:', 'about:'
      ];
      return !dangerousProtocols.some(protocol => normalizedUrl.startsWith(protocol));
    },
    "Image URL contains dangerous protocol"
  )
  .refine(
    (url) => url.startsWith('http://') || url.startsWith('https://'),
    "Image URL must use http or https protocol"
  )
  .optional();

// External Product schema for custom overlays
export const insertExternalProductSchema = createInsertSchema(externalProducts, {
  endpointUrl: secureUrlValidation,
  title: z.string().min(1, "Title is required").max(200, "Title too long"),
  price: z.string().max(50, "Price text too long").optional(),
  imageUrl: secureImageUrlValidation,
  buttonText: z.string().min(1, "Button text is required").max(100, "Button text too long"),
  currency: z.string().length(3, "Currency must be a 3-letter code").optional(),
}).pick({
  endpointUrl: true,
  title: true,
  price: true,
  imageUrl: true,
  buttonText: true,
  currency: true,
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
export type ForgotPasswordRequest = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordRequest = z.infer<typeof resetPasswordSchema>;
export type InsertPasswordResetToken = z.infer<typeof insertPasswordResetTokenSchema>;
export type PasswordResetToken = typeof passwordResetTokens.$inferSelect;

// Updated VideoProduct schema with external product support
export const insertVideoProductSchema = createInsertSchema(videoProducts, {
  kind: z.enum(["inventory", "external"], {
    required_error: "Kind must be either 'inventory' or 'external'"
  }),
  xPosition: z.number().min(0).max(100, "Position must be between 0-100%"),
  yPosition: z.number().min(0).max(100, "Position must be between 0-100%"),
  startTime: z.number().min(0).optional(),
  endTime: z.number().min(0).optional(),
  carouselOverride: carouselConfigSchema.partial().optional(),
}).pick({
  videoId: true,
  productId: true,
  externalProductId: true,
  kind: true,
  xPosition: true,
  yPosition: true,
  startTime: true,
  endTime: true,
  carouselOverride: true,
}).refine(
  (data) => {
    if (data.kind === "inventory") {
      return data.productId != null && data.externalProductId == null;
    } else if (data.kind === "external") {
      return data.externalProductId != null && data.productId == null;
    }
    return false;
  },
  {
    message: "For 'inventory' kind, productId is required and externalProductId must be null. For 'external' kind, externalProductId is required and productId must be null."
  }
).refine(
  (data) => {
    if (data.startTime != null && data.endTime != null) {
      return data.endTime > data.startTime;
    }
    return true;
  },
  {
    message: "End time must be greater than start time"
  }
);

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

export const insertAnalyticsSchema = createInsertSchema(analytics, {
  eventType: z.enum([
    "view", "click", "conversion", "sale",
    "external_click", "overlay_click", "carousel_product_click", 
    "scene_retraction", "product_hover", "product_view"
  ]),
}).pick({
  videoId: true,
  eventType: true,
  productId: true,
  metadata: true,
  timestamp: true,
  platform: true,
}).extend({
  // Transform null to undefined for TypeScript compatibility
  productId: z.string().optional().nullable().transform(val => val ?? undefined),
  metadata: z.any().optional().nullable().transform(val => val ?? undefined),
  platform: z.string().optional().nullable().transform(val => val ?? undefined),
  timestamp: z.date().optional().nullable().transform(val => val ?? undefined),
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

export const insertPasswordResetTokenSchema = createInsertSchema(passwordResetTokens).pick({
  email: true,
  token: true,
  expiresAt: true,
});

// Schema for forgot password request
export const forgotPasswordSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
});

// Schema for reset password request
export const resetPasswordSchema = z.object({
  token: z.string().min(1, "Token is required"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

// CRM Profile Update Schema - CLIENT-SAFE: No sensitive tracking or monetary fields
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
  // SECURITY: All tracking and monetary fields are server-only
  // Omitted: referralCode, affiliateTrackingId, defaultUtmSource, totalReferralRewards, etc.
});

// REMOVED: updateUserTrackingSchema - This was a SECURITY VULNERABILITY
// All tracking fields are now SERVER-ONLY and cannot be updated by clients
// Server-side tracking updates are handled internally in routes.ts

// SERVER-ONLY SCHEMAS - Not exported, only used internally by server
// These schemas are for internal server operations and MUST NOT be exposed to clients
const serverOnlyUserTrackingSchema = createInsertSchema(users).pick({
  referralCode: true,
  affiliateTrackingId: true,
  defaultUtmMedium: true,
  defaultUtmCampaign: true,
  totalReferralRewards: true,
  referralRewardsBalance: true,
  lastReferralRewardAt: true,
});

const serverOnlyUserMonetarySchema = createInsertSchema(users).pick({
  totalReferralRewards: true,
  referralRewardsBalance: true,
  lastReferralRewardAt: true,
});

// Server-only types (not exported to prevent client access)
type ServerOnlyUserTracking = z.infer<typeof serverOnlyUserTrackingSchema>;
type ServerOnlyUserMonetary = z.infer<typeof serverOnlyUserMonetarySchema>;

// IMPORTANT: defaultUtmSource is now ONLY in userCommissionTracking table
// This eliminates redundancy and centralizes UTM tracking in the commission tracking system

// Replit Auth UpsertUser type - MANDATORY for Replit Auth
export type UpsertUser = typeof users.$inferInsert;

// Types
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export type InsertVideo = z.infer<typeof insertVideoSchema>;
export type Video = typeof videos.$inferSelect;

export type InsertProduct = z.infer<typeof insertProductSchema>;
export type Product = typeof products.$inferSelect;

export type InsertExternalProduct = z.infer<typeof insertExternalProductSchema>;
export type ExternalProduct = typeof externalProducts.$inferSelect;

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

export type InsertGlobalCarouselSettings = z.infer<typeof insertGlobalCarouselSettingsSchema>;
export type GlobalCarouselSettings = typeof globalCarouselSettings.$inferSelect;

export type CarouselConfig = z.infer<typeof carouselConfigSchema>;

export type UpdateUserProfile = z.infer<typeof updateUserProfileSchema>;
// UpdateUserTracking type removed - tracking updates are now server-only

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

// REMOVED: Generator functions moved to server/userTracking.ts for security
// All user tracking generation is now server-only to prevent client manipulation

// =====================================================
// REFERRAL REWARDS TRACKING SYSTEM
// =====================================================

// Referral Events - Track individual referral interactions across all videos
export const referralEvents = pgTable("referral_events", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  // Attribution fields
  referrerUserId: varchar("referrer_user_id").notNull().references(() => users.id), // User who gets the reward
  videoId: varchar("video_id").references(() => videos.id), // Optional: specific video that generated the event
  productId: varchar("product_id").references(() => products.id), // Optional: specific product if applicable
  // Event details
  eventType: text("event_type").notNull(), // "view", "click", "conversion", "sale"
  eventSource: text("event_source").notNull(), // "video_embed", "affiliate_link", "social_share", "direct_link"
  // UTM attribution for tracking
  utmSource: text("utm_source"), // From UTM parameters to identify referrer
  utmMedium: text("utm_medium"), // "video", "social", "email", etc.
  utmCampaign: text("utm_campaign"), // Campaign identifier
  utmContent: text("utm_content"), // Content identifier
  // Transaction details (for sales and conversions)
  transactionValue: decimal("transaction_value", { precision: 12, scale: 2 }), // Sale amount or conversion value
  currency: text("currency").default("USD"), // Currency code
  // Visitor/conversion metadata
  visitorSessionId: text("visitor_session_id"), // Track visitor sessions
  visitorIpAddress: text("visitor_ip_address"), // IP for fraud detection
  visitorUserAgent: text("visitor_user_agent"), // User agent for analytics
  visitorCountry: text("visitor_country"), // Visitor location
  // Referrer website context
  referrerUrl: text("referrer_url"), // Page where the referral originated
  destinationUrl: text("destination_url"), // Page where visitor was sent
  embedWebsiteDomain: text("embed_website_domain"), // Domain hosting the video embed
  // Reward eligibility and processing
  isEligibleForReward: boolean("is_eligible_for_reward").default(true), // Can be disabled for fraud/spam
  rewardCalculated: boolean("reward_calculated").default(false), // Whether reward was processed
  rewardAmount: decimal("reward_amount", { precision: 10, scale: 2 }), // Calculated reward for this event
  rewardProcessedAt: timestamp("reward_processed_at"), // When reward was processed
  // Timestamps and metadata
  eventTimestamp: timestamp("event_timestamp").defaultNow(), // When the event occurred
  metadata: jsonb("metadata"), // Additional event data
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => ({
  // Indexes for efficient querying
  referrerUserIdIdx: index('referral_events_referrer_user_id_idx').on(table.referrerUserId),
  eventTypeIdx: index('referral_events_event_type_idx').on(table.eventType),
  videoIdIdx: index('referral_events_video_id_idx').on(table.videoId),
  utmSourceIdx: index('referral_events_utm_source_idx').on(table.utmSource),
  eventTimestampIdx: index('referral_events_event_timestamp_idx').on(table.eventTimestamp),
  eligibilityIdx: index('referral_events_eligibility_idx').on(table.isEligibleForReward, table.rewardCalculated),
}));

// Referral Rewards - Aggregate reward calculations and balance management
export const referralRewards = pgTable("referral_rewards", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id), // User receiving the reward
  // Reward calculation details
  rewardType: text("reward_type").notNull(), // "view", "click", "conversion", "sale", "bonus", "adjustment"
  calculationPeriod: text("calculation_period").notNull(), // "real_time", "daily", "weekly", "monthly"
  periodStartDate: timestamp("period_start_date").notNull(), // Start of calculation period
  periodEndDate: timestamp("period_end_date").notNull(), // End of calculation period
  // Reward amounts and rates
  baseRewardRate: decimal("base_reward_rate", { precision: 10, scale: 4 }).notNull(), // Rate used for calculation
  eventCount: integer("event_count").notNull().default(0), // Number of events that generated this reward
  grossRewardAmount: decimal("gross_reward_amount", { precision: 12, scale: 2 }).notNull(), // Total before deductions
  deductions: decimal("deductions", { precision: 12, scale: 2 }).default("0.00"), // Fees, taxes, adjustments
  netRewardAmount: decimal("net_reward_amount", { precision: 12, scale: 2 }).notNull(), // Final amount
  // Status and processing
  status: text("status").notNull().default("pending"), // "pending", "approved", "rejected", "paid"
  approvalStatus: text("approval_status"), // "auto_approved", "manual_review", "fraud_review"
  // Source tracking
  sourceVideoIds: text("source_video_ids").array(), // Video IDs that contributed to this reward
  sourceProductIds: text("source_product_ids").array(), // Product IDs that contributed
  sourceEventIds: text("source_event_ids").array(), // Referral event IDs that contributed
  // Payment and payout tracking
  payoutMethod: text("payout_method"), // "balance_credit", "stripe_transfer", "paypal", "manual"
  payoutReference: text("payout_reference"), // External payment reference
  paidAt: timestamp("paid_at"), // When reward was paid
  // Metadata and audit
  calculationMetadata: jsonb("calculation_metadata"), // Details about how reward was calculated
  adminNotes: text("admin_notes"), // Admin notes for manual reviews
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => ({
  // Indexes for efficient querying
  userIdIdx: index('referral_rewards_user_id_idx').on(table.userId),
  statusIdx: index('referral_rewards_status_idx').on(table.status),
  rewardTypeIdx: index('referral_rewards_reward_type_idx').on(table.rewardType),
  calculationPeriodIdx: index('referral_rewards_calculation_period_idx').on(table.calculationPeriod, table.periodStartDate),
  paidAtIdx: index('referral_rewards_paid_at_idx').on(table.paidAt),
}));

// Referral Payouts - Track payout history and payment processing
export const referralPayouts = pgTable("referral_payouts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id), // User receiving the payout
  // Payout batch information
  payoutBatchId: text("payout_batch_id").notNull(), // Group payouts for batch processing
  payoutMethod: text("payout_method").notNull(), // "balance_credit", "stripe_transfer", "paypal", "bank_transfer", "manual"
  // Amount details
  totalRewardsAmount: decimal("total_rewards_amount", { precision: 12, scale: 2 }).notNull(), // Sum of rewards
  processingFees: decimal("processing_fees", { precision: 12, scale: 2 }).default("0.00"), // Payment processing fees
  netPayoutAmount: decimal("net_payout_amount", { precision: 12, scale: 2 }).notNull(), // Final payout amount
  currency: text("currency").notNull().default("USD"),
  // Status and processing
  status: text("status").notNull().default("pending"), // "pending", "processing", "completed", "failed", "cancelled"
  processingStartedAt: timestamp("processing_started_at"), // When payout processing began
  completedAt: timestamp("completed_at"), // When payout was completed
  failedAt: timestamp("failed_at"), // When payout failed
  // Payment provider details
  paymentProvider: text("payment_provider"), // "stripe", "paypal", "wise", "manual"
  externalPaymentId: text("external_payment_id"), // Payment provider's transaction ID
  externalPaymentStatus: text("external_payment_status"), // Provider's status
  paymentMetadata: jsonb("payment_metadata"), // Provider-specific metadata
  // Recipient details (stored at time of payout)
  recipientEmail: text("recipient_email").notNull(), // Email for payout
  recipientName: text("recipient_name"), // Name for payout
  recipientPaymentDetails: jsonb("recipient_payment_details"), // Encrypted payment details
  // Error handling and retry
  errorMessage: text("error_message"), // Error details if payout failed
  retryCount: integer("retry_count").default(0), // Number of retry attempts
  maxRetries: integer("max_retries").default(3), // Maximum retry attempts
  nextRetryAt: timestamp("next_retry_at"), // When to retry failed payout
  // Audit and compliance
  rewardIds: text("reward_ids").array(), // IDs of referralRewards included in this payout
  adminApprovalRequired: boolean("admin_approval_required").default(false), // Large payouts need approval
  adminApprovedBy: varchar("admin_approved_by").references(() => users.id), // Admin who approved
  adminApprovedAt: timestamp("admin_approved_at"), // When approved
  complianceStatus: text("compliance_status"), // "cleared", "under_review", "flagged"
  taxReportingRequired: boolean("tax_reporting_required").default(false), // For tax reporting
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => ({
  // Indexes for efficient querying
  userIdIdx: index('referral_payouts_user_id_idx').on(table.userId),
  statusIdx: index('referral_payouts_status_idx').on(table.status),
  payoutBatchIdIdx: index('referral_payouts_batch_id_idx').on(table.payoutBatchId),
  paymentProviderIdx: index('referral_payouts_payment_provider_idx').on(table.paymentProvider),
  completedAtIdx: index('referral_payouts_completed_at_idx').on(table.completedAt),
  nextRetryAtIdx: index('referral_payouts_next_retry_at_idx').on(table.nextRetryAt),
}));

// Referral Reward Configuration - Configurable reward rates and rules
export const referralRewardConfig = pgTable("referral_reward_config", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  // Configuration scope
  userType: text("user_type").notNull(), // "creator", "brand", "publisher", "global"
  tierLevel: text("tier_level").default("standard"), // "standard", "premium", "enterprise"
  // Event reward rates
  viewRewardRate: decimal("view_reward_rate", { precision: 10, scale: 4 }).default("0.0100"), // $0.01 per view
  clickRewardRate: decimal("click_reward_rate", { precision: 10, scale: 4 }).default("0.0500"), // $0.05 per click
  conversionRewardRate: decimal("conversion_reward_rate", { precision: 10, scale: 4 }).default("1.0000"), // $1.00 per conversion
  saleCommissionRate: decimal("sale_commission_rate", { precision: 5, scale: 4 }).default("0.0500"), // 5% of sale value
  // Rate multipliers and bonuses
  volumeBonusThreshold: integer("volume_bonus_threshold").default(1000), // Events needed for bonus
  volumeBonusMultiplier: decimal("volume_bonus_multiplier", { precision: 3, scale: 2 }).default("1.20"), // 20% bonus
  qualityScoreMultiplier: decimal("quality_score_multiplier", { precision: 3, scale: 2 }).default("1.00"), // Based on engagement quality
  // Limits and caps
  dailyRewardCap: decimal("daily_reward_cap", { precision: 10, scale: 2 }).default("100.00"), // Daily earning limit
  monthlyRewardCap: decimal("monthly_reward_cap", { precision: 12, scale: 2 }).default("5000.00"), // Monthly earning limit
  minimumPayoutThreshold: decimal("minimum_payout_threshold", { precision: 10, scale: 2 }).default("25.00"), // $25 minimum
  // Fraud and quality controls
  maxEventsPerSession: integer("max_events_per_session").default(50), // Prevent spam
  cooldownPeriodHours: integer("cooldown_period_hours").default(24), // Hours between same-user events
  requireUniqueVisitors: boolean("require_unique_visitors").default(true), // Unique visitor requirement
  fraudDetectionEnabled: boolean("fraud_detection_enabled").default(true), // Enable fraud detection
  // Status and metadata
  isActive: boolean("is_active").default(true),
  effectiveFromDate: timestamp("effective_from_date").defaultNow(), // When config becomes effective
  effectiveToDate: timestamp("effective_to_date"), // When config expires
  configMetadata: jsonb("config_metadata"), // Additional configuration
  createdBy: varchar("created_by").references(() => users.id), // Admin who created config
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => ({
  // Ensure one active config per userType/tierLevel combination
  uniqueActiveConfig: uniqueIndex('referral_reward_config_unique_active').on(
    table.userType, 
    table.tierLevel, 
    table.isActive
  ).where(sql`${table.isActive} = true`),
  userTypeIdx: index('referral_reward_config_user_type_idx').on(table.userType),
  effectiveDatesIdx: index('referral_reward_config_effective_dates_idx').on(table.effectiveFromDate, table.effectiveToDate),
}));

// Event Fingerprints for Deduplication (SECURITY)
export const eventFingerprints = pgTable("event_fingerprints", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  fingerprint: varchar("fingerprint", { length: 64 }).notNull().unique(), // SHA-256 hash
  userId: varchar("user_id").notNull().references(() => users.id),
  videoId: varchar("video_id").notNull().references(() => videos.id),
  eventType: text("event_type").notNull(), // 'view', 'click', 'conversion', 'sale'
  sessionId: varchar("session_id").notNull(),
  timestamp: timestamp("timestamp").notNull().defaultNow(),
  metadata: jsonb("metadata"), // Additional deduplication context
}, (table) => ({
  fingerprintIdx: index('event_fingerprints_fingerprint_idx').on(table.fingerprint),
  userEventIdx: index('event_fingerprints_user_event_idx').on(table.userId, table.eventType),
  timestampIdx: index('event_fingerprints_timestamp_idx').on(table.timestamp),
  sessionIdx: index('event_fingerprints_session_idx').on(table.sessionId),
}));

// =====================================================
// REFERRAL REWARDS ZODE SCHEMAS
// =====================================================

// Referral Event schemas
export const insertReferralEventSchema = createInsertSchema(referralEvents).pick({
  referrerUserId: true,
  videoId: true,
  productId: true,
  eventType: true,
  eventSource: true,
  utmSource: true,
  utmMedium: true,
  utmCampaign: true,
  utmContent: true,
  transactionValue: true,
  currency: true,
  visitorSessionId: true,
  visitorIpAddress: true,
  visitorUserAgent: true,
  visitorCountry: true,
  referrerUrl: true,
  destinationUrl: true,
  embedWebsiteDomain: true,
  metadata: true,
  isEligibleForReward: true,
  rewardAmount: true,
}).extend({
  eventType: z.enum(["view", "click", "conversion", "sale"]),
  eventSource: z.enum(["video_embed", "affiliate_link", "social_share", "direct_link"]),
  currency: z.string().length(3, "Currency must be 3-letter code").default("USD"),
  // Transform null to undefined for TypeScript compatibility
  videoId: z.string().optional().nullable().transform(val => val ?? undefined),
  productId: z.string().optional().nullable().transform(val => val ?? undefined),
  utmSource: z.string().optional().nullable().transform(val => val ?? undefined),
  utmMedium: z.string().optional().nullable().transform(val => val ?? undefined),
  utmCampaign: z.string().optional().nullable().transform(val => val ?? undefined),
  utmContent: z.string().optional().nullable().transform(val => val ?? undefined),
  transactionValue: z.string().optional().nullable().transform(val => val ?? undefined),
  visitorSessionId: z.string().optional().nullable().transform(val => val ?? undefined),
  visitorIpAddress: z.string().optional().nullable().transform(val => val ?? undefined),
  visitorUserAgent: z.string().optional().nullable().transform(val => val ?? undefined),
  visitorCountry: z.string().optional().nullable().transform(val => val ?? undefined),
  referrerUrl: z.string().optional().nullable().transform(val => val ?? undefined),
  destinationUrl: z.string().optional().nullable().transform(val => val ?? undefined),
  embedWebsiteDomain: z.string().optional().nullable().transform(val => val ?? undefined),
  metadata: z.any().optional().nullable().transform(val => val ?? undefined),
  isEligibleForReward: z.boolean().default(true),
  rewardAmount: z.string().optional().nullable().transform(val => val ?? undefined),
});

// Referral Reward schemas
export const insertReferralRewardSchema = createInsertSchema(referralRewards).pick({
  userId: true,
  rewardType: true,
  calculationPeriod: true,
  periodStartDate: true,
  periodEndDate: true,
  baseRewardRate: true,
  eventCount: true,
  grossRewardAmount: true,
  deductions: true,
  netRewardAmount: true,
  sourceVideoIds: true,
  sourceProductIds: true,
  sourceEventIds: true,
  calculationMetadata: true,
}).extend({
  rewardType: z.enum(["view", "click", "conversion", "sale", "bonus", "adjustment"]),
  calculationPeriod: z.enum(["real_time", "daily", "weekly", "monthly"]),
});

// Referral Payout schemas
export const insertReferralPayoutSchema = createInsertSchema(referralPayouts).pick({
  userId: true,
  payoutBatchId: true,
  payoutMethod: true,
  totalRewardsAmount: true,
  processingFees: true,
  netPayoutAmount: true,
  currency: true,
  paymentProvider: true,
  recipientEmail: true,
  recipientName: true,
  rewardIds: true,
}).extend({
  payoutMethod: z.enum(["balance_credit", "stripe_transfer", "paypal", "bank_transfer", "manual"]),
  paymentProvider: z.enum(["stripe", "paypal", "wise", "manual"]).optional(),
  currency: z.string().length(3, "Currency must be 3-letter code").default("USD"),
  recipientEmail: z.string().email("Invalid email format"),
});

// Referral Reward Configuration schemas
export const insertReferralRewardConfigSchema = createInsertSchema(referralRewardConfig).pick({
  userType: true,
  tierLevel: true,
  viewRewardRate: true,
  clickRewardRate: true,
  conversionRewardRate: true,
  saleCommissionRate: true,
  volumeBonusThreshold: true,
  volumeBonusMultiplier: true,
  qualityScoreMultiplier: true,
  dailyRewardCap: true,
  monthlyRewardCap: true,
  minimumPayoutThreshold: true,
  maxEventsPerSession: true,
  cooldownPeriodHours: true,
  requireUniqueVisitors: true,
  fraudDetectionEnabled: true,
  effectiveFromDate: true,
  effectiveToDate: true,
  configMetadata: true,
}).extend({
  userType: z.enum(["creator", "brand", "publisher", "global"]),
  tierLevel: z.enum(["standard", "premium", "enterprise"]).default("standard"),
});

// Update schemas for modifying existing records
export const updateReferralRewardSchema = z.object({
  status: z.enum(["pending", "approved", "rejected", "paid"]).optional(),
  approvalStatus: z.enum(["auto_approved", "manual_review", "fraud_review"]).optional(),
  payoutMethod: z.enum(["balance_credit", "stripe_transfer", "paypal", "manual"]).optional(),
  payoutReference: z.string().optional(),
  adminNotes: z.string().max(1000, "Admin notes cannot exceed 1000 characters").optional(),
});

export const updateReferralPayoutSchema = z.object({
  status: z.enum(["pending", "processing", "completed", "failed", "cancelled"]).optional(),
  externalPaymentId: z.string().optional(),
  externalPaymentStatus: z.string().optional(),
  errorMessage: z.string().optional(),
  complianceStatus: z.enum(["cleared", "under_review", "flagged"]).optional(),
  adminApprovalRequired: z.boolean().optional(),
});

// Query and analytics schemas
export const referralAnalyticsQuerySchema = z.object({
  userId: z.string().uuid("User ID must be a valid UUID").optional(),
  eventType: z.enum(["view", "click", "conversion", "sale"]).optional(),
  dateFrom: z.string().datetime("Invalid start date").optional(),
  dateTo: z.string().datetime("Invalid end date").optional(),
  videoId: z.string().uuid("Video ID must be a valid UUID").optional(),
  groupBy: z.enum(["day", "week", "month", "video", "event_type"]).default("day"),
  limit: z.number().min(1).max(1000).default(100),
  offset: z.number().min(0).default(0),
});

// Referral event tracking schema for webhook/API endpoints
export const referralEventTrackingSchema = z.object({
  // Required fields
  eventType: z.enum(["view", "click", "conversion", "sale"]),
  eventSource: z.enum(["video_embed", "affiliate_link", "social_share", "direct_link"]),
  // UTM parameters for attribution (extracted from URL or provided directly)
  utmSource: z.string().min(1, "UTM source is required for attribution"),
  utmMedium: z.string().optional(),
  utmCampaign: z.string().optional(),
  utmContent: z.string().optional(),
  // Optional context
  videoId: z.string().uuid("Invalid video ID").optional(),
  productId: z.string().uuid("Invalid product ID").optional(),
  transactionValue: z.number().positive("Transaction value must be positive").optional(),
  currency: z.string().length(3, "Currency must be 3-letter code").default("USD"),
  // Visitor context
  visitorSessionId: z.string().optional(),
  visitorCountry: z.string().length(2, "Country must be 2-letter ISO code").optional(),
  referrerUrl: z.string().url("Invalid referrer URL").optional(),
  destinationUrl: z.string().url("Invalid destination URL").optional(),
  embedWebsiteDomain: z.string().optional(),
  // Additional metadata
  metadata: z.record(z.any()).optional(),
});

// Export types
export type ReferralEvent = typeof referralEvents.$inferSelect;
export type InsertReferralEvent = z.infer<typeof insertReferralEventSchema>;

export type ReferralReward = typeof referralRewards.$inferSelect;
export type InsertReferralReward = z.infer<typeof insertReferralRewardSchema>;
export type UpdateReferralReward = z.infer<typeof updateReferralRewardSchema>;

export type ReferralPayout = typeof referralPayouts.$inferSelect;
export type InsertReferralPayout = z.infer<typeof insertReferralPayoutSchema>;
export type UpdateReferralPayout = z.infer<typeof updateReferralPayoutSchema>;

export type ReferralRewardConfig = typeof referralRewardConfig.$inferSelect;

// Event Fingerprint schemas for deduplication
export const insertEventFingerprintSchema = createInsertSchema(eventFingerprints).pick({
  fingerprint: true,
  userId: true,
  videoId: true,
  eventType: true,
  sessionId: true,
  timestamp: true,
  metadata: true,
});

export type InsertEventFingerprint = z.infer<typeof insertEventFingerprintSchema>;
export type EventFingerprint = typeof eventFingerprints.$inferSelect;

export type InsertReferralRewardConfig = z.infer<typeof insertReferralRewardConfigSchema>;
export type ReferralAnalyticsQuery = z.infer<typeof referralAnalyticsQuerySchema>;
export type ReferralEventTracking = z.infer<typeof referralEventTrackingSchema>;

// =====================================================
// EMBED DOMAIN ALLOWLIST SCHEMA (SECURITY)
// =====================================================

export const embedDomainAllowlist = pgTable("embed_domain_allowlist", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  domain: text("domain").notNull(), // e.g. "example.com", "*.example.com"
  isActive: boolean("is_active").default(true).notNull(),
  allowEmbeds: boolean("allow_embeds").default(true).notNull(),
  allowTracking: boolean("allow_tracking").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
  createdBy: text("created_by"), // Admin who added the domain
  notes: text("notes") // Admin notes about this domain allowlist entry
});

// Create insert and update schemas
export const insertEmbedDomainAllowlistSchema = createInsertSchema(embedDomainAllowlist, {
  domain: z.string().min(1, "Domain is required"),
  isActive: z.boolean(),
  allowEmbeds: z.boolean(),  
  allowTracking: z.boolean(),
  notes: z.string().optional()
}).omit({
  id: true,
  createdAt: true,
  updatedAt: true
});

export const updateEmbedDomainAllowlistSchema = insertEmbedDomainAllowlistSchema.partial();

export type EmbedDomainAllowlist = typeof embedDomainAllowlist.$inferSelect;
export type InsertEmbedDomainAllowlist = z.infer<typeof insertEmbedDomainAllowlistSchema>;
export type UpdateEmbedDomainAllowlist = z.infer<typeof updateEmbedDomainAllowlistSchema>;

// Career submissions schema types
export const insertCareerSubmissionSchema = createInsertSchema(careerSubmissions, {
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Valid email is required"),
  origin: z.string().min(1, "Origin is required"),
  position: z.string().min(1, "Position is required"),
  socialMediaHandle: z.string().optional(),
  coverLetterText: z.string().optional(),
  status: z.enum(["pending", "reviewed", "hired", "rejected"]).optional(),
  notes: z.string().optional()
}).omit({
  id: true,
  submittedAt: true,
  createdAt: true,
  updatedAt: true
});

export const updateCareerSubmissionSchema = insertCareerSubmissionSchema.partial();

export type CareerSubmission = typeof careerSubmissions.$inferSelect;
export type InsertCareerSubmission = z.infer<typeof insertCareerSubmissionSchema>;
export type UpdateCareerSubmission = z.infer<typeof updateCareerSubmissionSchema>;
