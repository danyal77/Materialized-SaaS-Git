import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Video, 
  Package, 
  BarChart3, 
  CheckCircle, 
  ArrowRight,
  Play,
  Users,
  DollarSign,
  TrendingUp,
  Zap,
  Shield,
  Sparkles
} from "lucide-react";
import materializedLogoPath from "@assets/Materialized Logo full_1754573617663.png";
import { useState } from "react";
import SubscriptionPopup from "@/components/SubscriptionPopup";

export default function Landing() {
  const [isSubscriptionPopupOpen, setIsSubscriptionPopupOpen] = useState(false);

  const handleLogin = () => {
    window.location.href = "/api/login";
  };

  const features = [
    {
      icon: Zap,
      title: "AI-Powered Product Recognition",
      description: "Automatically identify and highlight products in your videos with cutting-edge AI technology."
    },
    {
      icon: Video,
      title: "Interactive Video Commerce",
      description: "Transform any video into a shoppable experience with clickable product overlays."
    },
    {
      icon: TrendingUp,
      title: "Advanced Analytics",
      description: "Track performance, engagement, and revenue with comprehensive analytics dashboards."
    },
    {
      icon: Shield,
      title: "Enterprise Security",
      description: "Bank-level security with encrypted data storage and secure payment processing."
    },
    {
      icon: Users,
      title: "Multi-User Collaboration",
      description: "Work seamlessly with your team using role-based access and collaboration tools."
    },
    {
      icon: Sparkles,
      title: "Premium Support",
      description: "Get dedicated support from our team of video commerce experts."
    }
  ];

  const plans = [
    {
      id: 'creator',
      title: 'Creators',
      price: 129,
      description: 'Perfect for content creators and influencers',
      features: [
        'AI Product Recognition',
        'Interactive Video Overlays',
        'Basic Analytics Dashboard',
        'Affiliate Link Management',
        'Email Support',
        'Up to 50 videos/month'
      ],
      popular: false
    },
    {
      id: 'brand',
      title: 'Brands', 
      price: 250,
      description: 'Ideal for brands and businesses',
      features: [
        'Everything in Creator',
        'Advanced Analytics',
        'Team Collaboration',
        'Custom Branding',
        'Priority Support',
        'Unlimited videos',
        'API Access'
      ],
      popular: true
    },
    {
      id: 'publisher',
      title: 'Publishers',
      price: 499,
      description: 'For magazines and media publishers',
      features: [
        'Everything in Brand',
        'White-label Solution',
        'Advanced Integrations',
        'Dedicated Account Manager',
        'Custom Development',
        'Enterprise SLA'
      ],
      popular: false
    }
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center">
              <img 
                src={materializedLogoPath} 
                alt="Materialized" 
                className="h-10 w-auto"
              />
            </div>
            <div className="flex items-center space-x-4">
              <Button
                variant="outline"
                onClick={handleLogin}
                className="border-[#404040] text-[#404040] hover:bg-[#404040] hover:text-white"
                data-testid="login-button"
              >
                Sign In
              </Button>
              <Button
                onClick={() => setIsSubscriptionPopupOpen(true)}
                className="bg-[#404040] hover:bg-[#303030] text-white cta-button"
                data-testid="get-started-button"
              >
                Get Started
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="bg-gradient-to-b from-white to-gray-50 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <Badge className="bg-[#eeeae3] text-[#404040] mb-6">
            🚀 Transform Your Videos Into Revenue
          </Badge>
          <h1 className="text-5xl lg:text-7xl font-black text-gray-900 mb-6">
            Video Commerce
            <span className="block text-[#404040]">Made Simple</span>
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
            Turn any video into an interactive shopping experience with AI-powered product recognition. 
            Boost engagement and drive sales with clickable product overlays that your audience will love.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button
              size="lg"
              onClick={() => setIsSubscriptionPopupOpen(true)}
              className="bg-[#404040] hover:bg-[#303030] text-white text-lg px-8 py-6 cta-button"
              data-testid="hero-get-started"
            >
              Start Your Free Trial
              <Play className="ml-2 h-5 w-5" />
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={handleLogin}
              className="border-[#404040] text-[#404040] hover:bg-[#404040] hover:text-white text-lg px-8 py-6"
              data-testid="hero-login"
            >
              Sign In with Google
            </Button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-black text-gray-900 mb-4">
              Everything You Need for Video Commerce
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Powerful features designed to help you monetize your video content and create engaging shopping experiences.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <Card key={index} className="border-gray-200 hover:border-[#404040] transition-colors">
                <CardHeader>
                  <div className="w-12 h-12 bg-[#eeeae3] rounded-lg flex items-center justify-center mb-4">
                    <feature.icon className="h-6 w-6 text-[#404040]" />
                  </div>
                  <CardTitle className="text-xl font-bold text-gray-900">
                    {feature.title}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600">
                    {feature.description}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-black text-gray-900 mb-4">
              Choose Your Plan
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Select the perfect plan for your needs. All plans include our core features with different usage limits and support levels.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {plans.map((plan) => (
              <Card 
                key={plan.id} 
                className={`relative ${
                  plan.popular 
                    ? 'border-2 border-[#404040] shadow-lg' 
                    : 'border-gray-200'
                }`}
              >
                {plan.popular && (
                  <Badge className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-[#404040] text-white">
                    Most Popular
                  </Badge>
                )}
                <CardHeader className="text-center">
                  <div className="w-16 h-16 bg-[#eeeae3] rounded-full flex items-center justify-center mx-auto mb-4">
                    {plan.id === 'creator' && <Video className="h-8 w-8 text-[#404040]" />}
                    {plan.id === 'brand' && <Package className="h-8 w-8 text-[#404040]" />}
                    {plan.id === 'publisher' && <BarChart3 className="h-8 w-8 text-[#404040]" />}
                  </div>
                  <CardTitle className="text-2xl font-bold text-gray-900 mb-2">
                    {plan.title}
                  </CardTitle>
                  <p className="text-gray-600 mb-4">{plan.description}</p>
                  <div className="text-center">
                    <span className="text-4xl font-black text-[#404040]">${plan.price}</span>
                    <span className="text-gray-600">/month</span>
                  </div>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3 mb-8">
                    {plan.features.map((feature, index) => (
                      <li key={index} className="flex items-center">
                        <CheckCircle className="h-5 w-5 text-green-500 mr-3 flex-shrink-0" />
                        <span className="text-gray-700">{feature}</span>
                      </li>
                    ))}
                  </ul>
                  <Button
                    className={`w-full ${
                      plan.popular
                        ? 'bg-[#404040] hover:bg-[#303030] text-white cta-button'
                        : 'bg-gray-100 hover:bg-gray-200 text-gray-900'
                    }`}
                    onClick={() => setIsSubscriptionPopupOpen(true)}
                    data-testid={`plan-button-${plan.id}`}
                  >
                    Get Started
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-[#404040]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl font-black text-white mb-6">
            Ready to Transform Your Videos?
          </h2>
          <p className="text-xl text-gray-300 mb-8 max-w-2xl mx-auto">
            Join thousands of creators and brands who are already monetizing their video content with Materialized.
          </p>
          <Button
            size="lg"
            onClick={() => setIsSubscriptionPopupOpen(true)}
            className="bg-white text-[#404040] hover:bg-gray-100 text-lg px-8 py-6 cta-button"
            data-testid="final-cta"
          >
            Start Your Free Trial Today
            <ArrowRight className="ml-2 h-5 w-5" />
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="md:col-span-2">
              <img 
                src={materializedLogoPath} 
                alt="Materialized" 
                className="h-8 w-auto mb-4 filter brightness-0 invert"
              />
              <p className="text-gray-400 mb-4">
                The future of video commerce is here. Transform your content into revenue with AI-powered interactive experiences.
              </p>
              <div className="flex items-center space-x-4">
                <DollarSign className="h-5 w-5 text-green-400" />
                <span className="text-sm text-gray-400">Trusted by 10,000+ creators</span>
              </div>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Product</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li>Features</li>
                <li>Pricing</li>
                <li>API Docs</li>
                <li>Support</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Company</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li>About</li>
                <li>Blog</li>
                <li>Careers</li>
                <li>Contact</li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-sm text-gray-400">
            <p>&copy; 2025 Materialized. All rights reserved.</p>
          </div>
        </div>
      </footer>

      {/* Subscription Popup */}
      <SubscriptionPopup 
        isOpen={isSubscriptionPopupOpen} 
        onClose={() => setIsSubscriptionPopupOpen(false)}
      />
    </div>
  );
}