import { type User } from './schema';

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