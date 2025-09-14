import { useQuery } from "@tanstack/react-query";
import { checkSubscriptionStatus, type SubscriptionStatus } from "@shared/subscription-utils";

export function useAuth() {
  const { data: user, isLoading } = useQuery({
    queryKey: ["/api/auth/user"],
    retry: false,
  });

  const subscriptionStatus: SubscriptionStatus = checkSubscriptionStatus(user);

  return {
    user,
    isLoading,
    isAuthenticated: !!user,
    subscriptionStatus,
    hasActiveSubscription: subscriptionStatus.hasActiveSubscription,
    requiresSubscription: !subscriptionStatus.hasActiveSubscription,
  };
}