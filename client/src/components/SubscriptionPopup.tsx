import { useState, useEffect } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest } from "@/lib/queryClient";
import { 
  ShoppingBag, 
  Video, 
  BookOpen,
  X,
  Check,
  CreditCard,
  Crown,
  Zap,
  Users,
  LogIn
} from "lucide-react";
import { Elements, PaymentElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import confetti from "canvas-confetti";

// Initialize Stripe
const stripePromise = import.meta.env.VITE_STRIPE_PUBLIC_KEY 
  ? loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY)
  : null;

interface SubscriptionPopupProps {
  isOpen: boolean;
  onClose: () => void;
}

interface UserType {
  id: string;
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  price: number;
  badge: string;
  badgeColor: string;
  features: string[];
  description: string;
}

const CheckoutForm = ({ selectedUserType, onSuccess }: { selectedUserType: UserType; onSuccess: () => void }) => {
  const stripe = useStripe();
  const elements = useElements();
  const { toast } = useToast();
  const [isProcessing, setIsProcessing] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    setIsProcessing(true);

    try {
      const { error } = await stripe.confirmPayment({
        elements,
        confirmParams: {
          return_url: window.location.origin + "/dashboard?subscription=success",
        },
      });

      if (error) {
        toast({
          title: "Payment Failed",
          description: error.message,
          variant: "destructive",
        });
      } else {
        // Trigger success confetti
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#404040', '#885646', '#dcd5cf', '#eeeae3']
        });
        
        toast({
          title: "Subscription Activated!",
          description: `Welcome to Materialized ${selectedUserType.title} plan!`,
        });
        onSuccess();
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
    <form onSubmit={handleSubmit} className="space-y-4" data-testid="subscription-checkout-form">
      <PaymentElement />
      <Button 
        type="submit" 
        disabled={!stripe || isProcessing}
        className="w-full bg-[#404040] hover:bg-[#303030] text-white"
        data-testid="button-complete-subscription"
      >
        {isProcessing ? "Processing..." : `Subscribe to ${selectedUserType.title} - $${selectedUserType.price}/month`}
      </Button>
    </form>
  );
};

export default function SubscriptionPopup({ isOpen, onClose }: SubscriptionPopupProps) {
  const [selectedUserType, setSelectedUserType] = useState<UserType | null>(null);
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [step, setStep] = useState<'select' | 'payment'>('select');
  const [billingPeriod, setBillingPeriod] = useState<'monthly' | 'annual'>('monthly');
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { isAuthenticated, isLoading: authLoading } = useAuth();

  const userTypes: UserType[] = [
    {
      id: "brand",
      title: "Brands",
      subtitle: "For businesses selling products",
      icon: <ShoppingBag className="w-8 h-8 text-[#404040]" />,
      price: 250,
      badge: "Most Popular",
      badgeColor: "bg-gradient-to-br from-[#404040]/60 to-[#303030]/80 backdrop-blur-sm",
      features: [
        "Product inventory management",
        "Affiliate management system", 
        "Advanced analytics & reporting",
        "Full carousel customization",
        "Video commerce tools"
      ],
      description: "Perfect for brands, retailers, and e-commerce businesses looking to create interactive video shopping experiences."
    },
    {
      id: "creator",
      title: "Creators",
      subtitle: "For content creators and filmmakers",
      icon: <Video className="w-8 h-8 text-[#404040]" />,
      price: 129,
      badge: "Creator Focused",
      badgeColor: "bg-gradient-to-br from-[#404040]/60 to-[#303030]/80 backdrop-blur-sm",
      features: [
        "Up to 10 video uploads",
        "Basic analytics dashboard",
        "Video library management",
        "Basic carousel customization",
        "Revenue tracking"
      ],
      description: "Designed for individual creators and filmmakers who want to generate a higher sales volume from shoppable videos."
    },
    {
      id: "publisher",
      title: "Publishers",
      subtitle: "For magazine publishers and distributors",
      icon: <BookOpen className="w-8 h-8 text-[#404040]" />,
      price: 499,
      badge: "Enterprise",
      badgeColor: "bg-gradient-to-br from-[#404040]/60 to-[#303030]/80 backdrop-blur-sm",
      features: [
        "White-label platform access",
        "Advanced API integrations",
        "Enterprise analytics suite",
        "Priority support & onboarding"
      ],
      description: "Designed for magazine publishers and distributors with advanced distribution needs."
    }
  ];

  const calculatePrice = (basePrice: number) => {
    if (billingPeriod === 'annual') {
      const annualPrice = Math.round(basePrice * 12 * 0.9); // 10% discount
      return {
        monthly: basePrice,
        annual: annualPrice,
        savings: (basePrice * 12) - annualPrice,
        displayPrice: Math.round(annualPrice / 12)
      };
    }
    return {
      monthly: basePrice,
      annual: basePrice * 12,
      savings: 0,
      displayPrice: basePrice
    };
  };

  const createSubscriptionMutation = useMutation({
    mutationFn: async (userType: UserType) => {
      const pricing = calculatePrice(userType.price);
      const finalPrice = billingPeriod === 'annual' ? pricing.displayPrice : userType.price;
      
      const response = await apiRequest("POST", "/api/get-or-create-subscription", {
        userType: userType.id,
        price: finalPrice,
        billingPeriod
      });
      return response.json();
    },
    onSuccess: (data) => {
      setClientSecret(data.clientSecret);
      setStep('payment');
    },
    onError: (error: any) => {
      toast({
        title: "Setup Failed",
        description: error.message || "Failed to set up subscription",
        variant: "destructive",
      });
    },
  });

  const handleSelectUserType = (userType: UserType) => {
    // Check if user is authenticated before proceeding
    if (!isAuthenticated) {
      // Store selected plan in localStorage for after authentication
      const selectedPlan = {
        userType: userType.id,
        billingPeriod,
        timestamp: Date.now()
      };
      localStorage.setItem('materialized_selected_plan', JSON.stringify(selectedPlan));
      
      // Store current URL for return after auth
      const returnUrl = encodeURIComponent(window.location.pathname + window.location.search + '#subscription-return');
      
      toast({
        title: "Authentication Required",
        description: "Please sign in to continue with your subscription.",
      });
      
      // Redirect to login with return URL
      window.location.href = `/api/login?returnTo=${returnUrl}`;
      return;
    }

    setSelectedUserType(userType);
    createSubscriptionMutation.mutate(userType);
  };

  const handleClose = () => {
    setStep('select');
    setSelectedUserType(null);
    setClientSecret(null);
    onClose();
  };

  const handleSubscriptionSuccess = () => {
    queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
    setTimeout(handleClose, 2000);
  };

  // Check for stored plan after authentication return
  useEffect(() => {
    if (isOpen && isAuthenticated && window.location.hash === '#subscription-return') {
      const storedPlan = localStorage.getItem('materialized_selected_plan');
      if (storedPlan) {
        try {
          const planData = JSON.parse(storedPlan);
          // Check if plan is recent (within 30 minutes)
          if (Date.now() - planData.timestamp < 30 * 60 * 1000) {
            const userType = userTypes.find(type => type.id === planData.userType);
            if (userType) {
              setBillingPeriod(planData.billingPeriod);
              setSelectedUserType(userType);
              createSubscriptionMutation.mutate(userType);
              toast({
                title: "Welcome back!",
                description: "Continuing with your selected plan...",
              });
            }
          }
          localStorage.removeItem('materialized_selected_plan');
        } catch (error) {
          console.error('Error parsing stored plan:', error);
          localStorage.removeItem('materialized_selected_plan');
        }
      }
      // Clean up the hash
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
  }, [isOpen, isAuthenticated, createSubscriptionMutation, toast]);

  // Prevent body scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      data-testid="subscription-popup-overlay"
    >
      {/* Background overlay with grey-out effect */}
      <div 
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={handleClose}
        data-testid="popup-background"
      />
      
      {/* Modal content */}
      <div className="relative w-full max-w-6xl max-h-[90vh] overflow-y-auto bg-[#dcd5cf] rounded-xl shadow-2xl border border-[#404040]">
        {/* Close button */}
        <button
          onClick={handleClose}
          className="absolute top-4 right-4 z-10 p-2 rounded-full bg-white/90 hover:bg-white transition-colors"
          data-testid="button-close-popup"
        >
          <X className="w-5 h-5 text-[#404040]" />
        </button>

        <div className="p-8">
          {step === 'select' && (
            <>
              {/* Header */}
              <div className="text-center mb-8">
                <h2 className="text-4xl font-black text-[#404040] mb-4" data-testid="popup-title">
                  Choose Your Profile Type
                </h2>
                <p className="text-lg text-gray-600 max-w-2xl mx-auto mb-6">
                  Select the plan that matches your business or personal needs and start your subscription today.
                </p>
                
                {/* 3D Billing Period Toggle */}
                <div className="flex justify-center mb-4">
                  <div className="flex items-center gap-4">
                    <span className={`text-sm font-medium transition-all ${billingPeriod === 'monthly' ? 'text-[#404040]' : 'text-gray-500'}`}>
                      Monthly
                    </span>
                    
                    {/* 3D Toggle Switch */}
                    <div 
                      className="relative w-20 h-10 cursor-pointer"
                      onClick={() => setBillingPeriod(billingPeriod === 'monthly' ? 'annual' : 'monthly')}
                      data-testid="toggle-billing-period"
                    >
                      {/* Toggle Background Track */}
                      <div className="absolute inset-0 bg-gradient-to-b from-gray-200 via-gray-300 to-gray-400 rounded-full shadow-inner border border-gray-300/50" 
                           style={{
                             boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.15), inset 0 -2px 4px rgba(255,255,255,0.5), 0 1px 2px rgba(0,0,0,0.1)'
                           }}>
                        {/* Inner track with darker gradient for depth */}
                        <div className="absolute inset-1 bg-gradient-to-b from-gray-300 to-gray-200 rounded-full" />
                      </div>
                      
                      {/* Sliding Toggle Knob */}
                      <div 
                        className={`absolute top-1 w-8 h-8 bg-gradient-to-b from-white via-gray-50 to-gray-100 rounded-full transition-all duration-300 ease-in-out shadow-lg border border-gray-200 ${
                          billingPeriod === 'annual' ? 'translate-x-10' : 'translate-x-1'
                        }`}
                        style={{
                          boxShadow: '0 4px 8px rgba(0,0,0,0.15), 0 2px 4px rgba(0,0,0,0.1), inset 0 1px 2px rgba(255,255,255,0.8)'
                        }}
                      >
                        {/* Knob highlight */}
                        <div className="absolute inset-0.5 bg-gradient-to-b from-white/80 to-transparent rounded-full" />
                      </div>
                    </div>
                    
                    <div className="flex flex-col items-start">
                      <span className={`text-sm font-medium transition-all ${billingPeriod === 'annual' ? 'text-[#404040]' : 'text-gray-500'}`}>
                        Annual
                      </span>
                      <span className={`text-xs bg-gradient-to-r from-green-500 to-green-600 text-white px-2 py-0.5 rounded-full shadow-sm transition-opacity ${billingPeriod === 'annual' ? 'opacity-100' : 'opacity-70'}`}>
                        10% OFF
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* User Type Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {userTypes.map((userType) => (
                  <Card 
                    key={userType.id}
                    className="bg-gradient-to-br from-white via-white to-gray-50 border border-gray-200/50 hover:border-[#404040]/30 transition-all duration-500 hover:scale-[1.02] hover:-translate-y-2 relative overflow-hidden cursor-pointer rounded-2xl shadow-lg hover:shadow-2xl transform-gpu perspective-1000"
                    style={{
                      boxShadow: '0 10px 30px rgba(0,0,0,0.1), 0 1px 8px rgba(0,0,0,0.2), inset 0 1px 0 rgba(255,255,255,0.8)'
                    }}
                    onClick={() => handleSelectUserType(userType)}
                    data-testid={`popup-card-${userType.id}`}
                  >
                    {userType.badge && (
                      <div className="absolute top-4 right-4">
                        <Badge className={`${userType.badgeColor} text-white shadow-lg border border-white/20`}>
                          {userType.badge}
                        </Badge>
                      </div>
                    )}
                    
                    {/* Shine overlay */}
                    <div className="absolute inset-0 bg-gradient-to-br from-white/20 via-transparent to-transparent opacity-60 pointer-events-none rounded-2xl" />
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-white/50 to-transparent" />
                    
                    <CardHeader className="text-center pb-4 relative z-10">
                      <div className="flex justify-center mb-4">
                        <div className="p-4 rounded-full bg-gradient-to-br from-[#eeeae3] to-[#dcd5cf] shadow-inner border border-white/20">
                          <div className="drop-shadow-md">
                            {userType.icon}
                          </div>
                        </div>
                      </div>
                      <CardTitle className="text-2xl font-bold text-gray-900 mb-2 drop-shadow-sm">
                        {userType.title}
                      </CardTitle>
                      <p className="text-gray-600 mb-4 drop-shadow-sm">{userType.subtitle}</p>
                      
                      <div className="text-3xl font-bold text-[#404040] mb-4 drop-shadow-lg">
                        <span className="bg-gradient-to-r from-[#404040] to-[#303030] bg-clip-text text-transparent">
                          ${calculatePrice(userType.price).displayPrice}
                        </span>
                        <span className="text-lg text-gray-600">/{billingPeriod === 'annual' ? 'month' : 'month'}</span>
                        {billingPeriod === 'annual' && (
                          <div className="text-sm text-green-600 font-medium drop-shadow-sm">
                            Save ${calculatePrice(userType.price).savings}/year
                          </div>
                        )}
                      </div>
                    </CardHeader>
                    
                    <CardContent className="relative z-10">
                      <div className="space-y-3 mb-6">
                        {userType.features.map((feature, index) => (
                          <div key={index} className="flex items-center gap-3 text-black">
                            <div className="p-1 rounded-full bg-gradient-to-br from-green-400 to-green-600 shadow-sm">
                              <Check className="w-3 h-3 text-white" />
                            </div>
                            <span className="text-sm drop-shadow-sm">{feature}</span>
                          </div>
                        ))}
                      </div>
                      
                      <Button
                        className="w-full bg-gradient-to-r from-[#404040] via-[#303030] to-[#404040] hover:from-[#303030] hover:via-[#404040] hover:to-[#303030] text-white font-bold py-3 px-6 rounded-xl transition-all duration-300 transform hover:scale-[1.02] hover:-translate-y-0.5 shadow-lg hover:shadow-xl border border-[#404040]/20"
                        style={{
                          boxShadow: '0 8px 25px rgba(64, 64, 64, 0.3), 0 3px 10px rgba(64, 64, 64, 0.2), inset 0 1px 0 rgba(255, 255, 255, 0.1)'
                        }}
                        disabled={createSubscriptionMutation.isPending || authLoading}
                        data-testid={`button-subscribe-${userType.id}`}
                      >
                        <span className="drop-shadow-sm flex items-center justify-center gap-2">
                          {createSubscriptionMutation.isPending && selectedUserType?.id === userType.id ? (
                            "Setting up..."
                          ) : !isAuthenticated ? (
                            <>
                              <LogIn className="w-4 h-4" />
                              Sign in & Choose {userType.title}
                            </>
                          ) : (
                            `Choose ${userType.title}`
                          )}
                        </span>
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </>
          )}

          {step === 'payment' && selectedUserType && clientSecret && stripePromise && (
            <>
              {/* Payment Step */}
              <div className="max-w-md mx-auto">
                <div className="text-center mb-8">
                  <div className="flex justify-center mb-4">
                    <div className="p-4 rounded-full bg-[#eeeae3]">
                      <CreditCard className="w-8 h-8 text-[#404040]" />
                    </div>
                  </div>
                  <h3 className="text-2xl font-bold text-[#404040] mb-2">
                    Complete Your Subscription
                  </h3>
                  <p className="text-gray-600">
                    {selectedUserType.title} Plan - ${calculatePrice(selectedUserType.price).displayPrice}/{billingPeriod === 'annual' ? 'month (billed annually)' : 'month'}
                    {billingPeriod === 'annual' && (
                      <span className="text-green-600 text-sm block">
                        Save ${calculatePrice(selectedUserType.price).savings}/year with annual billing
                      </span>
                    )}
                  </p>
                </div>

                <Card className="bg-white border-[#404040]">
                  <CardContent className="pt-6">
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
                      <CheckoutForm 
                        selectedUserType={selectedUserType} 
                        onSuccess={handleSubscriptionSuccess}
                      />
                    </Elements>
                  </CardContent>
                </Card>

                <div className="mt-6 text-center">
                  <Button
                    variant="ghost"
                    onClick={() => setStep('select')}
                    className="text-gray-600 hover:text-[#404040]"
                    data-testid="button-back-to-selection"
                  >
                    ← Back to Plan Selection
                  </Button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}