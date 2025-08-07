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
  Building2
} from "lucide-react";
import { useLocation } from "wouter";
import confetti from "canvas-confetti";

export default function SubscriptionSelector() {
  const [, setLocation] = useLocation();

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

  const userTypes = [
    {
      id: "brand",
      title: "Brand & Retailer",
      subtitle: "For businesses selling products",
      icon: <ShoppingBag className="w-8 h-8 text-[#404040]" />,
      pricing: "Starting at $79.99/month",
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
      pricing: "$29.99/month",
      badge: "Creator Focused",
      badgeColor: "bg-blue-500",
      features: [
        "Unlimited video uploads",
        "Basic analytics dashboard",
        "Video library management",
        "Basic carousel customization",
        "Revenue tracking"
      ],
      description: "Designed for individual creators and filmmakers who want to showcase their work and track performance.",
      route: "/subscription/creator"
    },
    {
      id: "distributor",
      title: "Publisher & Distributor",
      subtitle: "For video distribution and royalties",
      icon: <Building2 className="w-8 h-8 text-[#404040]" />,
      pricing: "Starting at $450/month",
      badge: "Enterprise",
      badgeColor: "bg-purple-500",
      features: [
        "Video playlist management",
        "1.5% - 2% sales royalties",
        "Distribution network access",
        "Advanced analytics",
        "Global reach capabilities"
      ],
      description: "Built for publishers and distributors who manage video content at scale and earn royalties from sales.",
      route: "/subscription/distributor"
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
            <h1 className="text-4xl font-heading font-bold text-gray-900 mb-4" data-testid="page-title">
              Choose Your Plan Type
            </h1>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Select the subscription type that best fits your business needs. Each plan is tailored for specific use cases and includes different features.
            </p>
            <div className="mt-6 p-4 bg-[#eeeae3] rounded-lg max-w-3xl mx-auto">
              <p className="text-sm text-gray-700">
                <strong>Not sure which plan is right for you?</strong> Choose based on your primary business model:
                <span className="block mt-2">
                  <strong>Brand/Retailer:</strong> Sell products through videos | 
                  <strong>Creator/Filmmaker:</strong> Showcase content | 
                  <strong>Publisher/Distributor:</strong> Distribute videos at scale
                </span>
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
            {userTypes.map((userType) => (
              <Card 
                key={userType.id}
                className="bg-section-contrast border-2 border-gray-200 hover:border-[#404040] transition-all duration-300 hover:scale-105 relative overflow-hidden"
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
                    {userType.title}
                  </CardTitle>
                  <p className="text-gray-600 mb-4">
                    {userType.subtitle}
                  </p>
                  <div className="text-2xl font-bold text-[#404040]">
                    {userType.pricing}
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
                      <span>View {userType.title} Plans</span>
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Comparison Table */}
          <div className="bg-section-contrast rounded-lg p-8">
            <h2 className="text-2xl font-heading font-bold text-gray-900 mb-6 text-center">
              Feature Comparison
            </h2>
            
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-4 px-4 font-semibold text-gray-900">Feature</th>
                    <th className="text-center py-4 px-4 font-semibold text-gray-900">Brand/Retailer</th>
                    <th className="text-center py-4 px-4 font-semibold text-gray-900">Creator/Filmmaker</th>
                    <th className="text-center py-4 px-4 font-semibold text-gray-900">Publisher/Distributor</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  <tr>
                    <td className="py-4 px-4 font-medium">Video Management</td>
                    <td className="text-center py-4 px-4">
                      <div className="w-5 h-5 bg-green-500 rounded-full mx-auto"></div>
                    </td>
                    <td className="text-center py-4 px-4">
                      <div className="w-5 h-5 bg-green-500 rounded-full mx-auto"></div>
                    </td>
                    <td className="text-center py-4 px-4">
                      <div className="w-5 h-5 bg-green-500 rounded-full mx-auto"></div>
                    </td>
                  </tr>
                  <tr>
                    <td className="py-4 px-4 font-medium">Product Inventory</td>
                    <td className="text-center py-4 px-4">
                      <div className="w-5 h-5 bg-green-500 rounded-full mx-auto"></div>
                    </td>
                    <td className="text-center py-4 px-4">
                      <div className="w-5 h-5 bg-red-500 rounded-full mx-auto"></div>
                    </td>
                    <td className="text-center py-4 px-4">
                      <div className="w-5 h-5 bg-red-500 rounded-full mx-auto"></div>
                    </td>
                  </tr>
                  <tr>
                    <td className="py-4 px-4 font-medium">Affiliate Management</td>
                    <td className="text-center py-4 px-4">
                      <div className="w-5 h-5 bg-green-500 rounded-full mx-auto"></div>
                    </td>
                    <td className="text-center py-4 px-4">
                      <div className="w-5 h-5 bg-red-500 rounded-full mx-auto"></div>
                    </td>
                    <td className="text-center py-4 px-4">
                      <div className="w-5 h-5 bg-red-500 rounded-full mx-auto"></div>
                    </td>
                  </tr>
                  <tr>
                    <td className="py-4 px-4 font-medium">Sales Royalties</td>
                    <td className="text-center py-4 px-4">
                      <div className="w-5 h-5 bg-red-500 rounded-full mx-auto"></div>
                    </td>
                    <td className="text-center py-4 px-4">
                      <div className="w-5 h-5 bg-red-500 rounded-full mx-auto"></div>
                    </td>
                    <td className="text-center py-4 px-4">
                      <div className="w-5 h-5 bg-green-500 rounded-full mx-auto"></div>
                    </td>
                  </tr>
                  <tr>
                    <td className="py-4 px-4 font-medium">Analytics Dashboard</td>
                    <td className="text-center py-4 px-4">
                      <div className="w-5 h-5 bg-green-500 rounded-full mx-auto"></div>
                    </td>
                    <td className="text-center py-4 px-4">
                      <div className="w-5 h-5 bg-yellow-500 rounded-full mx-auto"></div>
                    </td>
                    <td className="text-center py-4 px-4">
                      <div className="w-5 h-5 bg-green-500 rounded-full mx-auto"></div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            
            <div className="flex justify-center gap-6 mt-6 text-xs text-gray-600">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                <span>Full Access</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                <span>Basic Access</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                <span>Not Available</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}