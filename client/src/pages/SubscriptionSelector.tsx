import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  ShoppingBag, 
  Video, 
  Users, 
  BarChart3, 
  CreditCard, 
  ArrowRight,
  Crown,
  Zap,
  Building2,
  Check
} from "lucide-react";
import { useLocation } from "wouter";
import { useState } from "react";
import confetti from "canvas-confetti";

export default function SubscriptionSelector() {
  const [, setLocation] = useLocation();
  const [selectedPayment, setSelectedPayment] = useState<'monthly' | 'annual'>('monthly');

  const triggerConfetti = () => {
    // Brand color palette confetti - using tonal colors and pastels
    const colors = [
      '#dcd5cf',  // Main background beige
      '#eeeae3',  // Primary color
      '#404040',  // Charcoal
      '#885646',  // Brown accent
      '#b8a693',  // Light brown
      '#f5f2ed',  // Very light beige
      '#8b8680',  // Medium grey
      '#c7bfb5'   // Soft beige
    ];

    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 },
      colors: colors,
      gravity: 0.7,
      scalar: 0.8,
      drift: 0.1
    });

    // Additional burst for more effect
    setTimeout(() => {
      confetti({
        particleCount: 50,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
        colors: colors,
        gravity: 0.8,
        scalar: 0.6
      });
    }, 150);

    setTimeout(() => {
      confetti({
        particleCount: 50,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors: colors,
        gravity: 0.8,
        scalar: 0.6
      });
    }, 300);
  };

  const calculatePrice = (basePrice: number, billing: 'monthly' | 'annual') => {
    if (billing === 'annual') {
      const annualPrice = basePrice * 12 * 0.9; // 10% discount
      return {
        monthly: basePrice,
        annual: annualPrice,
        savings: basePrice * 12 - annualPrice
      };
    }
    return {
      monthly: basePrice,
      annual: basePrice * 12,
      savings: 0
    };
  };

  const userTypes = [
    {
      id: "brand",
      title: "Brand & Retailer",
      subtitle: "For businesses selling products",
      icon: <ShoppingBag className="w-8 h-8 text-[#404040]" />,
      basePrice: 79.99,
      badge: "Most Popular",
      badgeColor: "bg-green-500",
      features: [
        "Product inventory management",
        "Affiliate management system", 
        "Advanced analytics & reporting",
        "Full carousel customization",
        "Video commerce tools"
      ],
      description: "Perfect for brands, retailers, and e-commerce businesses looking to create interactive video shopping experiences.",
      route: "/subscription/brand"
    },
    {
      id: "creator",
      title: "Creator & Filmmaker",
      subtitle: "For content creators and filmmakers",
      icon: <Video className="w-8 h-8 text-[#404040]" />,
      basePrice: 29.99,
      badge: "Creator Focused",
      badgeColor: "bg-blue-500",
      features: [
        "Unlimited video uploads",
        "Basic analytics dashboard",
        "Video library management",
        "Basic carousel customization",
        "Revenue tracking"
      ],
      description: "Designed for individual creators and filmmakers who want to generate a higher sales volume from shoppable videos.",
      route: "/subscription/creator"
    },
    {
      id: "publisher",
      title: "Publisher & Media",
      subtitle: "For publishers and media companies",
      icon: <Building2 className="w-8 h-8 text-[#404040]" />,
      basePrice: 499,
      badge: "Enterprise",
      badgeColor: "bg-purple-600",
      features: [
        "White-label platform access",
        "Multi-brand management",
        "Advanced API integrations",
        "Custom domain hosting",
        "Enterprise analytics suite",
        "Priority support & onboarding"
      ],
      description: "Designed for publishers, media companies, and enterprises managing multiple brands with advanced distribution needs.",
      route: "/subscription/publisher"
    }
  ];

  const handleSelectUserType = (route: string) => {
    triggerConfetti();
    setTimeout(() => {
      setLocation(route);
    }, 600);
  };

  return (
    <div className="min-h-screen bg-section">
      <div className="p-8">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h1 className="lg:text-5xl font-black text-gray-900 mb-4 text-[24px]" data-testid="page-title">
              Choose Your User Profile Type
            </h1>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Select the user profile type that best fits your business model. Each profile type is tailored for specific use cases and includes different features.
            </p>
            {/* Payment Toggle */}
            <div className="mt-8 mb-8">
              <div className="flex items-center justify-center space-x-4 p-6 bg-[#eeeae3] rounded-lg max-w-md mx-auto">
                <span className={`text-sm font-medium ${selectedPayment === 'monthly' ? 'text-[#404040]' : 'text-gray-500'}`}>
                  Monthly
                </span>
                <button
                  onClick={() => setSelectedPayment(selectedPayment === 'monthly' ? 'annual' : 'monthly')}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    selectedPayment === 'annual' ? 'bg-[#404040]' : 'bg-gray-300'
                  }`}
                  data-testid="payment-toggle"
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      selectedPayment === 'annual' ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
                <span className={`text-sm font-medium ${selectedPayment === 'annual' ? 'text-[#404040]' : 'text-gray-500'}`}>
                  Annual
                </span>
                {selectedPayment === 'annual' && (
                  <Badge className="bg-green-500 text-white text-xs">
                    Save 10%
                  </Badge>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12 max-w-6xl mx-auto">
            {userTypes.map((userType) => (
              <Card 
                key={userType.id}
                className="bg-[#ffffff] border-2 border-gray-200 hover:border-[#404040] transition-all duration-300 hover:scale-105 relative overflow-hidden"
                data-testid={`card-${userType.id}`}
              >
                {userType.badge && (
                  <div className="absolute top-4 right-4">
                    <Badge className={`${userType.badgeColor} text-white`}>
                      {userType.badge}
                    </Badge>
                  </div>
                )}
                
                <CardHeader className="text-center pb-4">
                  <div className="flex justify-center mb-4">
                    <div className="p-4 rounded-full bg-[#eeeae3]">
                      {userType.icon}
                    </div>
                  </div>
                  <CardTitle className="text-2xl font-heading font-bold text-gray-900 mb-2">
                    {userType.id === "brand" ? "Brands" : userType.id === "creator" ? "Creators" : userType.title}
                  </CardTitle>
                  <p className="text-gray-600 mb-4">
                    {userType.subtitle}
                  </p>
                  <div className="space-y-2">
                    <div className="text-2xl font-bold text-[#404040]">
                      {userType.id === "brand" ? (
                        "$249"
                      ) : userType.id === "creator" ? (
                        "$129"
                      ) : userType.id === "publisher" ? (
                        "$499"
                      ) : selectedPayment === 'monthly' ? (
                        `$${userType.basePrice}/month`
                      ) : (
                        <>
                          <div className="flex items-center gap-2">
                            <span>${(calculatePrice(userType.basePrice, 'annual').annual / 12).toFixed(2)}/month</span>
                            <Badge className="bg-green-500 text-white text-xs">Save 10%</Badge>
                          </div>
                          <div className="text-sm text-gray-500">
                            ${calculatePrice(userType.basePrice, 'annual').annual.toFixed(2)}/year
                          </div>
                        </>
                      )}
                    </div>
                    {selectedPayment === 'annual' && userType.id !== "brand" && (
                      <div className="text-xs text-green-600 font-medium">
                        Save ${calculatePrice(userType.basePrice, 'annual').savings.toFixed(2)} per year
                      </div>
                    )}
                  </div>
                </CardHeader>

                <CardContent className="space-y-4">
                  <p className="text-sm text-gray-600 leading-relaxed">
                    {userType.description}
                  </p>

                  <div className="space-y-3">
                    <h4 className="font-semibold text-gray-900">Key Features:</h4>
                    <ul className="space-y-2">
                      {userType.features.map((feature, index) => (
                        <li key={index} className="flex items-start gap-2 text-sm text-gray-700">
                          <div className="flex-shrink-0 mt-1">
                            {feature.includes("video") && <Video className="w-4 h-4 text-[#404040]" />}
                            {feature.includes("analytics") && <BarChart3 className="w-4 h-4 text-[#404040]" />}
                            {feature.includes("product") || feature.includes("inventory") ? <ShoppingBag className="w-4 h-4 text-[#404040]" /> : null}
                            {feature.includes("affiliate") && <Users className="w-4 h-4 text-[#404040]" />}
                            {feature.includes("royalties") && <CreditCard className="w-4 h-4 text-[#404040]" />}
                            {!feature.includes("video") && !feature.includes("analytics") && !feature.includes("product") && !feature.includes("inventory") && !feature.includes("affiliate") && !feature.includes("royalties") && (
                              <Crown className="w-4 h-4 text-[#404040]" />
                            )}
                          </div>
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-4">
                    <Button
                      className="btn-materialized w-full"
                      onClick={() => handleSelectUserType(userType.route)}
                      data-testid={`select-${userType.id}`}
                    >
                      <span>Choose {selectedPayment === 'monthly' ? 'Monthly' : 'Annual'} Subscription</span>
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Feature Highlights */}
          <div className="bg-section-contrast rounded-lg p-8 text-center">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-3">
                <div className="w-12 h-12 bg-[#eeeae3] rounded-full flex items-center justify-center mx-auto">
                  <Video className="w-6 h-6 text-[#404040]" />
                </div>
                <h3 className="font-semibold text-gray-900">AI-Powered Analysis</h3>
                <p className="text-sm text-gray-600">Automatically identify products in videos with advanced AI technology</p>
              </div>
              <div className="space-y-3">
                <div className="w-12 h-12 bg-[#eeeae3] rounded-full flex items-center justify-center mx-auto">
                  <BarChart3 className="w-6 h-6 text-[#404040]" />
                </div>
                <h3 className="font-semibold text-gray-900">Real-Time Analytics</h3>
                <p className="text-sm text-gray-600">Track engagement, conversions, and revenue with detailed analytics</p>
              </div>
              <div className="space-y-3">
                <div className="w-12 h-12 bg-[#eeeae3] rounded-full flex items-center justify-center mx-auto">
                  <Crown className="w-6 h-6 text-[#404040]" />
                </div>
                <h3 className="font-semibold text-gray-900">Premium Support</h3>
                <p className="text-sm text-gray-600">Dedicated support team to help you maximize your success</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

