import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { SubscriptionPlan } from "@shared/schema";
import { 
  Check, 
  Crown, 
  Zap, 
  Users, 
  Video, 
  BarChart3, 
  ShoppingBag, 
  Palette,
  CreditCard,
  Smartphone,
  Play
} from "lucide-react";
import { Elements, PaymentElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';

// Initialize Stripe
const stripePromise = import.meta.env.VITE_STRIPE_PUBLIC_KEY 
  ? loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY)
  : null;

interface SubscriptionPageProps {
  userType: "brand" | "creator" | "publisher";
}

const CheckoutForm = ({ planId, userType }: { planId: string; userType: string }) => {
  const stripe = useStripe();
  const elements = useElements();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [isProcessing, setIsProcessing] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    setIsProcessing(true);

    try {
      // Create subscription
      const response = await apiRequest("POST", "/api/create-subscription", {
        planId,
        userType,
      });

      const responseData = await response.json();
      const { clientSecret } = responseData;

      const { error } = await stripe.confirmPayment({
        elements,
        confirmParams: {
          return_url: window.location.origin + "/dashboard",
        },
        clientSecret,
      });

      if (error) {
        toast({
          title: "Payment Failed",
          description: error.message,
          variant: "destructive",
        });
      } else {
        toast({
          title: "Subscription Activated",
          description: "Welcome to Materialized! Your subscription is now active.",
        });
        queryClient.invalidateQueries({ queryKey: ["/api/user"] });
      }
    } catch (error: any) {
      toast({
        title: "Subscription Failed",
        description: error.message || "Failed to create subscription",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4" data-testid="checkout-form">
      <PaymentElement />
      <div className="flex gap-3">
        <Button 
          type="submit" 
          disabled={!stripe || isProcessing}
          className="flex-1 bg-[#404040] hover:bg-[#7a4d3c] text-white"
          data-testid="button-submit-payment"
        >
          {isProcessing ? "Processing..." : "Subscribe Now"}
        </Button>
        <Button 
          type="button" 
          variant="outline"
          className="text-black border-[#404040]"
          data-testid="button-google-pay"
        >
          <Smartphone className="w-4 h-4 mr-2" />
          Google Pay
        </Button>
        <Button 
          type="button" 
          variant="outline"
          className="text-black border-[#404040]"
          data-testid="button-apple-pay"
        >
          <Play className="w-4 h-4 mr-2" />
          Apple Pay
        </Button>
      </div>
    </form>
  );
};

export default function Subscription({ userType }: SubscriptionPageProps) {
  const { toast } = useToast();
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);
  const [clientSecret, setClientSecret] = useState<string | null>(null);

  const { data: plans, isLoading } = useQuery<SubscriptionPlan[]>({
    queryKey: ["/api/subscription-plans", userType],
    queryFn: async () => {
      const response = await fetch(`/api/subscription-plans?userType=${userType}`);
      if (!response.ok) {
        throw new Error('Failed to fetch subscription plans');
      }
      return response.json();
    },
  });

  const createSubscriptionMutation = useMutation({
    mutationFn: async (planId: string) => {
      const response = await apiRequest("POST", "/api/create-subscription", {
        planId,
        userType,
      });
      return response.json();
    },
    onSuccess: (data) => {
      setClientSecret(data.clientSecret);
    },
    onError: (error: any) => {
      toast({
        title: "Setup Failed",
        description: error.message || "Failed to set up subscription",
        variant: "destructive",
      });
    },
  });

  const handleSelectPlan = (planId: string) => {
    setSelectedPlan(planId);
    createSubscriptionMutation.mutate(planId);
  };

  const getFeatureIcon = (feature: string): React.ReactNode => {
    if (feature.includes("video")) return <Video className="w-4 h-4" />;
    if (feature.includes("analytics")) return <BarChart3 className="w-4 h-4" />;
    if (feature.includes("product")) return <ShoppingBag className="w-4 h-4" />;
    if (feature.includes("affiliate")) return <Users className="w-4 h-4" />;
    if (feature.includes("custom")) return <Palette className="w-4 h-4" />;
    if (feature.includes("royalt")) return <CreditCard className="w-4 h-4" />;
    if (feature.includes("distribution")) return <Users className="w-4 h-4" />;
    return <Check className="w-4 h-4" />;
  };

  const renderFeatures = (features: unknown): React.ReactNode => {
    if (!features || !Array.isArray(features)) return null;
    
    return (features as string[]).map((feature: string, index: number) => (
      <div key={index} className="flex items-center gap-2 text-black">
        {getFeatureIcon(feature)}
        <span className="text-sm">{feature}</span>
      </div>
    ));
  };

  const getTierIcon = (tier: string) => {
    switch (tier) {
      case "basic": return <Zap className="w-5 h-5" />;
      case "premium": return <Crown className="w-5 h-5" />;
      case "enterprise": return <Users className="w-5 h-5" />;
      default: return <Zap className="w-5 h-5" />;
    }
  };

  const getTierColor = (tier: string) => {
    switch (tier) {
      case "basic": return "#4ade80";
      case "premium": return "#f59e0b";
      case "enterprise": return "#8b5cf6";
      default: return "#4ade80";
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-section p-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-8">
            <div className="h-8 bg-[#ffffff] animate-pulse rounded mb-4" />
            <div className="h-4 bg-[#ffffff] animate-pulse rounded w-1/2 mx-auto" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-96 bg-[#ffffff] animate-pulse rounded-lg" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-section p-8" data-testid="subscription-page">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl lg:text-5xl font-black text-black mb-4">
            {userType === "brand" && "Brand & Retailer Plans"}
            {userType === "creator" && "Creator & Filmmaker Plans"} 
            {userType === "publisher" && "Publisher & Media Plans"}
          </h1>
          <p className="text-lg text-gray-700">
            {userType === "brand" && "Unlock powerful tools for inventory management and video commerce"}
            {userType === "creator" && "Access analytics and video tools to grow your creative business"}
            {userType === "publisher" && "Manage multiple brands and distribute content at enterprise scale"}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
          {plans?.map((plan: SubscriptionPlan) => (
            <Card 
              key={plan.id} 
              className={`bg-[#ffffff] border transition-all duration-300 hover:scale-105 ${
                selectedPlan === plan.id ? 'border-[#404040] shadow-lg' : 'border-black'
              }`}
            >
              <CardHeader className="text-center">
                <div className="flex items-center justify-center mb-4">
                  <div 
                    className="p-3 rounded-full"
                    style={{ backgroundColor: getTierColor(plan.tier) }}
                  >
                    {getTierIcon(plan.tier)}
                  </div>
                </div>
                <CardTitle className="text-2xl font-bold text-black">
                  {plan.name}
                </CardTitle>
                <div className="text-3xl font-bold text-[#404040]">
                  ${plan.price}
                  <span className="text-lg text-gray-600">
                    /{plan.billingCycle === "yearly" ? "year" : "month"}
                  </span>
                </div>
                {plan.billingCycle === "yearly" && (
                  <Badge className="bg-[#404040] text-white">
                    Save 20%
                  </Badge>
                )}
              </CardHeader>
              <CardContent>
                <div className="space-y-3 mb-6">
                  {renderFeatures(plan.features)}
                </div>
                <Button
                  onClick={() => handleSelectPlan(plan.id)}
                  disabled={createSubscriptionMutation.isPending && selectedPlan === plan.id}
                  className={`w-full ${
                    plan.tier === "premium" 
                      ? "bg-[#404040] hover:bg-[#303030] text-white" 
                      : "bg-white text-[#404040] border border-[#404040] hover:bg-[#f5f5f5]"
                  }`}
                  data-testid={`button-select-${plan.tier}`}
                >
                  {createSubscriptionMutation.isPending && selectedPlan === plan.id
                    ? "Setting up..."
                    : `Choose ${plan.tier}`
                  }
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Payment Form */}
        {selectedPlan && clientSecret && stripePromise && (
          <Card className="bg-[#dcd5cf] border-[#404040] max-w-md mx-auto">
            <CardHeader>
              <CardTitle className="text-black flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-[#404040]" />
                Complete Your Subscription
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Elements 
                stripe={stripePromise} 
                options={{ 
                  clientSecret,
                  appearance: {
                    theme: 'flat',
                    variables: {
                      colorPrimary: '#404040',
                      colorBackground: '#ffffff',
                      colorText: '#000000',
                    },
                  },
                }}
              >
                <CheckoutForm planId={selectedPlan} userType={userType} />
              </Elements>
            </CardContent>
          </Card>
        )}

        <Separator className="my-12 bg-[#404040]" />

        {/* User Type Access Information */}
        <div className={`grid grid-cols-1 ${userType === "publisher" ? "md:grid-cols-1" : "md:grid-cols-2"} gap-8`}>
          <Card className="bg-[#ffffff] border-[#404040]">
            <CardHeader>
              <CardTitle className="text-black flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-[#404040]" />
                Brand/Retailer Access
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex items-center gap-2 text-black">
                <Video className="w-4 h-4 text-[#404040]" />
                <span>Video Library Management</span>
              </div>
              <div className="flex items-center gap-2 text-black">
                <BarChart3 className="w-4 h-4 text-[#404040]" />
                <span>Analytics Dashboard</span>
              </div>
              <div className="flex items-center gap-2 text-black">
                <ShoppingBag className="w-4 h-4 text-[#404040]" />
                <span>Product Inventory</span>
              </div>
              <div className="flex items-center gap-2 text-black">
                <Users className="w-4 h-4 text-[#404040]" />
                <span>Affiliate Management</span>
              </div>
              <div className="flex items-center gap-2 text-black">
                <Palette className="w-4 h-4 text-[#404040]" />
                <span>Carousel Customization</span>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-[#ffffff] border-[#404040]">
            <CardHeader>
              <CardTitle className="text-black flex items-center gap-2">
                <Users className="w-5 h-5 text-[#404040]" />
                Creator/Filmmaker Access
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex items-center gap-2 text-black">
                <Video className="w-4 h-4 text-[#404040]" />
                <span>Video Library Management</span>
              </div>
              <div className="flex items-center gap-2 text-black">
                <BarChart3 className="w-4 h-4 text-[#404040]" />
                <span>Analytics Dashboard</span>
              </div>
              <div className="flex items-center gap-2 text-gray-400">
                <ShoppingBag className="w-4 h-4" />
                <span>Product Inventory (Limited)</span>
              </div>
              <div className="flex items-center gap-2 text-gray-400">
                <Users className="w-4 h-4" />
                <span>Affiliate Management (Not Available)</span>
              </div>
              <div className="flex items-center gap-2 text-black">
                <Palette className="w-4 h-4 text-[#404040]" />
                <span>Basic Carousel Customization</span>
              </div>
            </CardContent>
          </Card>

          {userType === "publisher" && (
            <Card className="bg-[#ffffff] border-[#404040] md:col-span-2">
              <CardHeader>
                <CardTitle className="text-black flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-[#404040]" />
                  Publisher/Distributor Access
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex items-center gap-2 text-black">
                  <Video className="w-4 h-4 text-[#404040]" />
                  <span>Video Playlist Management (up to plan limit)</span>
                </div>
                <div className="flex items-center gap-2 text-black">
                  <BarChart3 className="w-4 h-4 text-[#404040]" />
                  <span>Advanced Analytics Dashboard</span>
                </div>
                <div className="flex items-center gap-2 text-black">
                  <CreditCard className="w-4 h-4 text-[#404040]" />
                  <span>Sales Royalties (1.5% - 2% based on plan)</span>
                </div>
                <div className="flex items-center gap-2 text-black">
                  <Users className="w-4 h-4 text-[#404040]" />
                  <span>Distribution Network Access</span>
                </div>
                <div className="flex items-center gap-2 text-gray-400">
                  <ShoppingBag className="w-4 h-4" />
                  <span>Product Inventory (Not Available)</span>
                </div>
                <div className="flex items-center gap-2 text-gray-400">
                  <Users className="w-4 h-4" />
                  <span>Affiliate Management (Not Available)</span>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}