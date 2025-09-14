import { type User } from './schema';

// Subscription tier constants
export const SUBSCRIPTION_TIERS = {
  CREATOR: 'creator',
  BRAND: 'brand', 
  PUBLISHER: 'publisher'
} as const;

export type SubscriptionTier = typeof SUBSCRIPTION_TIERS[keyof typeof SUBSCRIPTION_TIERS];

// Subscription plan configuration
export interface SubscriptionPlan {
  id: SubscriptionTier;
  name: string;
  monthlyPrice: number;
  description: string;
  features: string[];
  videoLimit: number;
  popular?: boolean;
}

// Define subscription plans with features and pricing
export const SUBSCRIPTION_PLANS: Record<SubscriptionTier, SubscriptionPlan> = {
  [SUBSCRIPTION_TIERS.CREATOR]: {
    id: SUBSCRIPTION_TIERS.CREATOR,
    name: 'Creators',
    monthlyPrice: 129,
    description: 'Perfect for content creators and influencers',
    features: [
      'AI Product Recognition',
      'Interactive Video Overlays',
      'Basic Analytics Dashboard',
      'Affiliate Link Management',
      'Email Support',
      'Up to 10 videos/month'
    ],
    videoLimit: 10,
    popular: false
  },
  [SUBSCRIPTION_TIERS.BRAND]: {
    id: SUBSCRIPTION_TIERS.BRAND,
    name: 'Brands',
    monthlyPrice: 250,
    description: 'Ideal for brands and businesses',
    features: [
      'Everything in Creator',
      'Advanced Analytics',
      'Team Collaboration',
      'Custom Branding',
      'Priority Support',
      'Up to 15 videos/month',
      'API Access'
    ],
    videoLimit: 15,
    popular: false
  },
  [SUBSCRIPTION_TIERS.PUBLISHER]: {
    id: SUBSCRIPTION_TIERS.PUBLISHER,
    name: 'Publishers',
    monthlyPrice: 499,
    description: 'For magazines and media publishers',
    features: [
      'Everything in Brand',
      'White-label Solution',
      'Advanced Integrations',
      'Dedicated Account Manager',
      'Custom Development',
      'Enterprise SLA'
    ],
    videoLimit: Infinity,
    popular: false
  }
};

// Stripe price ID mapping interface
export interface StripePriceMapping {
  priceId: string;
  tier: SubscriptionTier;
  plan: SubscriptionPlan;
}

// Environment variable keys for Stripe price IDs
export const STRIPE_PRICE_ENV_VARS = {
  CREATOR: 'STRIPE_PRICE_CREATOR',
  BRAND: 'STRIPE_PRICE_BRAND',
  PUBLISHER: 'STRIPE_PRICE_PUBLISHER'
} as const;

// Helper function to get Stripe price mapping from environment variables
export function getStripePriceMappings(): StripePriceMapping[] {
  const mappings: StripePriceMapping[] = [];
  
  // Check if we're in a browser environment
  const isClient = typeof window !== 'undefined';
  
  // Get environment variables (server-side only for security)
  const getEnvVar = (key: string) => {
    if (isClient) {
      // On client side, return undefined since Stripe price IDs should not be exposed
      return undefined;
    }
    return process.env[key];
  };

  const creatorPriceId = getEnvVar(STRIPE_PRICE_ENV_VARS.CREATOR);
  const brandPriceId = getEnvVar(STRIPE_PRICE_ENV_VARS.BRAND);
  const publisherPriceId = getEnvVar(STRIPE_PRICE_ENV_VARS.PUBLISHER);

  if (creatorPriceId) {
    mappings.push({
      priceId: creatorPriceId,
      tier: SUBSCRIPTION_TIERS.CREATOR,
      plan: SUBSCRIPTION_PLANS[SUBSCRIPTION_TIERS.CREATOR]
    });
  }

  if (brandPriceId) {
    mappings.push({
      priceId: brandPriceId,
      tier: SUBSCRIPTION_TIERS.BRAND,
      plan: SUBSCRIPTION_PLANS[SUBSCRIPTION_TIERS.BRAND]
    });
  }

  if (publisherPriceId) {
    mappings.push({
      priceId: publisherPriceId,
      tier: SUBSCRIPTION_TIERS.PUBLISHER,
      plan: SUBSCRIPTION_PLANS[SUBSCRIPTION_TIERS.PUBLISHER]
    });
  }

  return mappings;
}

// Helper function to get subscription tier by Stripe price ID
export function getTierByPriceId(priceId: string): SubscriptionTier | null {
  const mappings = getStripePriceMappings();
  const mapping = mappings.find(m => m.priceId === priceId);
  return mapping?.tier || null;
}

// Helper function to get subscription plan by Stripe price ID
export function getPlanByPriceId(priceId: string): SubscriptionPlan | null {
  const mappings = getStripePriceMappings();
  const mapping = mappings.find(m => m.priceId === priceId);
  return mapping?.plan || null;
}

// Helper function to get plan by tier
export function getPlanByTier(tier: SubscriptionTier): SubscriptionPlan | null {
  return SUBSCRIPTION_PLANS[tier] || null;
}

// Helper function to check if a tier exists
export function isValidTier(tier: string): tier is SubscriptionTier {
  return Object.values(SUBSCRIPTION_TIERS).includes(tier as SubscriptionTier);
}

// Helper function to get all available plans
export function getAllPlans(): SubscriptionPlan[] {
  return Object.values(SUBSCRIPTION_PLANS);
}

export interface SubscriptionStatus {
  hasActiveSubscription: boolean;
  isExpired: boolean;
  isInactive: boolean;
  daysUntilExpiry?: number;
  subscriptionTier?: string;
  requiresUpgrade: boolean;
}

/**
 * Check if a user has an active subscription
 */
export function checkSubscriptionStatus(user: User | null | undefined): SubscriptionStatus {
  if (!user) {
    return {
      hasActiveSubscription: false,
      isExpired: false,
      isInactive: true,
      requiresUpgrade: true,
    };
  }

  const { subscriptionStatus, subscriptionEndsAt, subscriptionTier } = user;
  
  // If subscription status is not active, return immediately
  if (subscriptionStatus !== 'active') {
    return {
      hasActiveSubscription: false,
      isExpired: subscriptionStatus === 'cancelled' || subscriptionStatus === 'expired',
      isInactive: subscriptionStatus === 'inactive',
      subscriptionTier: subscriptionTier || undefined,
      requiresUpgrade: true,
    };
  }

  // Check if subscription has expired based on end date
  const now = new Date();
  const endDate = subscriptionEndsAt ? new Date(subscriptionEndsAt) : null;
  
  if (endDate && endDate < now) {
    return {
      hasActiveSubscription: false,
      isExpired: true,
      isInactive: false,
      subscriptionTier: subscriptionTier || undefined,
      requiresUpgrade: true,
    };
  }

  // Calculate days until expiry
  let daysUntilExpiry: number | undefined;
  if (endDate) {
    const diffInMs = endDate.getTime() - now.getTime();
    daysUntilExpiry = Math.ceil(diffInMs / (1000 * 60 * 60 * 24));
  }

  return {
    hasActiveSubscription: true,
    isExpired: false,
    isInactive: false,
    daysUntilExpiry,
    subscriptionTier: subscriptionTier || undefined,
    requiresUpgrade: false,
  };
}

/**
 * Check if user can access a specific feature based on subscription
 */
export function canAccessFeature(user: User | null | undefined, feature?: string): boolean {
  const subscriptionStatus = checkSubscriptionStatus(user);
  
  // For this implementation, all features require an active subscription
  return subscriptionStatus.hasActiveSubscription;
}

/**
 * Get the subscription error message for display
 */
export function getSubscriptionErrorMessage(user: User | null | undefined): string {
  const status = checkSubscriptionStatus(user);
  
  if (!user) {
    return "Please log in to access this feature.";
  }
  
  if (status.isInactive) {
    return "A subscription is required to access this feature. Please subscribe to continue.";
  }
  
  if (status.isExpired) {
    return "Your subscription has expired. Please renew your subscription to continue.";
  }
  
  return "Please subscribe to access this feature.";
}

/**
 * Check if user should see subscription popup
 */
export function shouldShowSubscriptionPopup(user: User | null | undefined): boolean {
  if (!user) return false;
  
  const status = checkSubscriptionStatus(user);
  return !status.hasActiveSubscription;
}

/**
 * Get subscription call-to-action text
 */
export function getSubscriptionCTA(user: User | null | undefined): string {
  const status = checkSubscriptionStatus(user);
  
  if (status.isExpired) {
    return "Renew Subscription";
  }
  
  return "Subscribe Now";
}