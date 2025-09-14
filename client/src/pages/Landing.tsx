import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Video, 
  ShoppingBag, 
  BookOpen, 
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
import materializedLogoPath from "@assets/Materialized short logo_1757844362772.png";
import introVideoPath from "@assets/Materialized APP Intro Screen_1757842137112.mp4";
import { useState } from "react";
import { Link } from "wouter";
import LoginForm from "@/components/LoginForm";
import { useToast } from "@/hooks/use-toast";

export default function Landing() {
  const [billingPeriod, setBillingPeriod] = useState<'monthly' | 'annual'>('monthly');
  const [showLoginForm, setShowLoginForm] = useState(false);
  const [loadingCheckout, setLoadingCheckout] = useState<string | null>(null); // Track which plan is loading
  const { toast } = useToast();

  const handleLoginSuccess = () => {
    // Redirect to dashboard after successful login
    window.location.href = "/dashboard";
  };

  // Handle checkout session creation and redirect to Stripe
  const handleStartFreeTrial = async (planId: 'creator' | 'brand' | 'publisher') => {
    try {
      setLoadingCheckout(planId);
      
      const response = await fetch('/api/create-checkout-session', {
        method: 'POST',
        body: JSON.stringify({
          tier: planId,
          billingPeriod: billingPeriod,
          successUrl: `${window.location.origin}/dashboard?session_id={CHECKOUT_SESSION_ID}`,
          cancelUrl: `${window.location.origin}/?cancelled=true`
        }),
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to create checkout session');
      }

      if (data.url) {
        // Redirect to Stripe checkout
        window.location.href = data.url;
      } else {
        throw new Error('No checkout URL received');
      }
    } catch (error) {
      console.error('Checkout error:', error);
      
      toast({
        title: "Checkout Error",
        description: error instanceof Error ? error.message : "Failed to start checkout process. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoadingCheckout(null);
    }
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
      title: "Universal Collaborations",
      description: "Publish your videos to the Global Media Library for third-party distribution and watch your earnings skyrocket; a system where everyone benefits."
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
        'Up to 10 videos/month'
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
        'Up to 15 videos/month',
        'API Access'
      ],
      popular: false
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

  return (
    <div className="min-h-screen bg-white">
      {/* Header - Hidden */}
      <header className="hidden">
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
                onClick={() => setShowLoginForm(true)}
                className="border-[#404040] text-[#404040] hover:bg-[#404040] hover:text-white"
                data-testid="login-button"
              >
                Sign In
              </Button>
              <Button
                onClick={() => window.open('https://calendly.com/one30million/consultation', '_blank')}
                className="bg-black hover:bg-gray-800 text-white transform hover:scale-105 transition-all duration-300 shadow-lg hover:shadow-xl border border-white/20"
                data-testid="get-started-button"
                style={{
                  background: 'linear-gradient(145deg, #1a1a1a, #000000)',
                  boxShadow: '0 4px 16px rgba(0,0,0,0.3)'
                }}
              >
                Book Demo
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section with Video Background */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        {/* Video Background */}
        <div className="absolute inset-0 z-0">
          <video
            autoPlay
            muted
            loop
            playsInline
            className="w-full h-full object-cover"
          >
            <source src={introVideoPath} type="video/mp4" />
            Your browser does not support the video tag.
          </video>
          {/* Dark overlay for better text readability */}
          <div className="absolute inset-0 bg-black/40"></div>
        </div>
        
        {/* Hero Content */}
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          {/* Enlarged Logo */}
          <div className="flex justify-center mb-8">
            <img 
              src={materializedLogoPath} 
              alt="Materialized" 
              className="h-24 w-auto drop-shadow-2xl"
            />
          </div>
          <Badge className="bg-[#eeeae3]/90 text-[#404040] mb-6 backdrop-blur-sm">
            Transform Your Videos Into Revenue
          </Badge>
          <h1 className="text-5xl lg:text-7xl font-black text-white mb-6 drop-shadow-2xl">
            Video Commerce
            <span className="block text-[#eeeae3]">Made Simple</span>
          </h1>
          <p className="text-xl text-white/90 mb-8 max-w-3xl mx-auto drop-shadow-lg">
            Turn any video into an interactive shopping experience with AI-powered product recognition. 
            Boost engagement and drive sales with clickable product overlays that your audience will love.
          </p>
          {!showLoginForm ? (
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                size="lg"
                onClick={() => window.open('https://calendly.com/one30million/consultation', '_blank')}
                className="bg-black/80 hover:bg-black text-white text-lg px-8 py-6 transform hover:scale-105 transition-all duration-300 shadow-2xl hover:shadow-3xl border-2 border-white/20 hover:border-white/40 backdrop-blur-sm"
                data-testid="hero-get-started"
                style={{
                  background: 'linear-gradient(145deg, rgba(26,26,26,0.9), rgba(0,0,0,0.9))',
                  boxShadow: '0 8px 32px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.1)'
                }}
              >
                Book Demo
                <Play className="ml-2 h-5 w-5" />
              </Button>
              <Button
                size="lg"
                onClick={() => setShowLoginForm(true)}
                className="bg-white/90 hover:bg-white text-[#404040] hover:text-black text-lg px-8 py-6 transform hover:scale-105 transition-all duration-300 shadow-lg hover:shadow-xl border border-white/40 backdrop-blur-sm"
                data-testid="hero-login"
                style={{
                  background: 'linear-gradient(145deg, rgba(255,255,255,0.95), rgba(240,240,240,0.9))',
                  boxShadow: '0 8px 25px rgba(255,255,255,0.3), 0 3px 10px rgba(255,255,255,0.2), inset 0 1px 0 rgba(255,255,255,0.8)'
                }}
              >
                Sign In
              </Button>
            </div>
          ) : (
            <div className="max-w-md mx-auto mt-16">
              <LoginForm onLoginSuccess={handleLoginSuccess} />
              <div className="mt-8 text-center pb-8">
                <Button
                  variant="ghost"
                  onClick={() => setShowLoginForm(false)}
                  className="text-white/80 hover:text-white backdrop-blur-sm px-6 py-3 text-lg"
                  data-testid="button-back-to-hero"
                >
                  ← Return Home
                </Button>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 bg-white">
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
      <section id="pricing" className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-black text-gray-900 mb-4">
              Choose Your Plan
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto mb-2">
              Select the perfect plan for your needs. All plans include our core features with different usage limits and support levels.
            </p>
            <div className="flex items-center justify-center gap-2 mb-6">
              <Sparkles className="h-5 w-5 text-green-600" />
              <p className="text-lg font-semibold text-green-600">
                All plans include a 3-day free trial
              </p>
              <Sparkles className="h-5 w-5 text-green-600" />
            </div>
            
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
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {plans.map((plan) => (
              <Card 
                key={plan.id} 
                className="bg-gradient-to-br from-white via-white to-gray-50 border border-gray-200/50 hover:border-[#404040]/30 transition-all duration-500 hover:scale-[1.02] hover:-translate-y-2 relative overflow-hidden cursor-pointer rounded-2xl shadow-lg hover:shadow-2xl transform-gpu perspective-1000"
                style={{
                  boxShadow: '0 10px 30px rgba(0,0,0,0.1), 0 1px 8px rgba(0,0,0,0.2), inset 0 1px 0 rgba(255,255,255,0.8)'
                }}
                onClick={(e) => {
                  e.stopPropagation();
                  window.open('https://calendly.com/one30million/consultation', '_blank');
                }}
                data-testid={`plan-card-${plan.id}`}
              >
                {/* Shine overlay */}
                <div className="absolute inset-0 bg-gradient-to-br from-white/20 via-transparent to-transparent opacity-60 pointer-events-none rounded-2xl" />
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-white/50 to-transparent" />
                
                <CardHeader className="text-center pb-4 relative z-10">
                  <div className="flex justify-center mb-4">
                    <div className="p-4 rounded-full bg-gradient-to-br from-[#eeeae3] to-[#dcd5cf] shadow-inner border border-white/20">
                      <div className="drop-shadow-md">
                        {plan.id === 'creator' && <Video className="h-8 w-8 text-[#404040]" />}
                        {plan.id === 'brand' && <ShoppingBag className="h-8 w-8 text-[#404040]" />}
                        {plan.id === 'publisher' && <BookOpen className="h-8 w-8 text-[#404040]" />}
                      </div>
                    </div>
                  </div>
                  <CardTitle className="text-2xl font-bold text-gray-900 mb-2 drop-shadow-sm">
                    {plan.title}
                  </CardTitle>
                  <p className="text-gray-600 mb-3 drop-shadow-sm">{plan.description}</p>
                  
                  {/* Free Trial Badge */}
                  <div className="mb-3">
                    <Badge className="bg-gradient-to-r from-green-100 to-green-200 text-green-800 border-green-300 font-medium px-3 py-1 text-sm shadow-sm">
                      <Sparkles className="h-3 w-3 mr-1" />
                      3-Day Free Trial
                    </Badge>
                  </div>
                  
                  <div className="text-3xl font-bold text-[#404040] mb-2 drop-shadow-lg">
                    <span className="bg-gradient-to-r from-[#404040] to-[#303030] bg-clip-text text-transparent">
                      ${calculatePrice(plan.price).displayPrice}
                    </span>
                    <span className="text-lg text-gray-600">/{billingPeriod === 'annual' ? 'month' : 'month'}</span>
                  </div>
                  
                  <div className="text-sm text-gray-500 mb-3">
                    Free for 3 days, then ${calculatePrice(plan.price).displayPrice}/month
                  </div>
                  
                  {billingPeriod === 'annual' && (
                    <div className="text-sm text-green-600 font-medium drop-shadow-sm mb-2">
                      Save ${calculatePrice(plan.price).savings}/year
                    </div>
                  )}
                </CardHeader>
                
                <CardContent className="relative z-10">
                  <div className="space-y-3 mb-6">
                    {plan.features.map((feature, index) => (
                      <div key={index} className="flex items-center gap-3 text-black">
                        <div className="p-1 rounded-full bg-gradient-to-br from-green-400 to-green-600 shadow-sm">
                          <CheckCircle className="w-3 h-3 text-white" />
                        </div>
                        <span className="text-sm drop-shadow-sm">{feature}</span>
                      </div>
                    ))}
                  </div>
                  
                  <Button
                    className="w-full bg-gradient-to-r from-[#404040] via-[#303030] to-[#404040] hover:from-[#303030] hover:via-[#404040] hover:to-[#303030] text-white font-bold py-3 px-6 rounded-xl transition-all duration-300 transform hover:scale-[1.02] hover:-translate-y-0.5 shadow-lg hover:shadow-xl border border-[#404040]/20 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                    style={{
                      boxShadow: '0 8px 25px rgba(64, 64, 64, 0.3), 0 3px 10px rgba(64, 64, 64, 0.2), inset 0 1px 0 rgba(255, 255, 255, 0.1)'
                    }}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleStartFreeTrial(plan.id as 'creator' | 'brand' | 'publisher');
                    }}
                    disabled={loadingCheckout === plan.id}
                    data-testid={`plan-button-${plan.id}`}
                  >
                    <span className="drop-shadow-sm flex items-center gap-2">
                      {loadingCheckout === plan.id ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                          Creating Session...
                        </>
                      ) : (
                        <>
                          <Play className="h-4 w-4" />
                          Start Free Trial
                        </>
                      )}
                    </span>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-br from-[#eeeae3] via-[#dcd5cf] to-[#eeeae3]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl font-black text-gray-900 mb-6">
            Ready to Transform Your Videos?
          </h2>
          <p className="text-xl text-gray-700 mb-8 max-w-2xl mx-auto">
            Join thousands of creators and brands who are already monetizing their video content with Materialized.
          </p>
          <Button
            size="lg"
            onClick={() => window.open('https://calendly.com/one30million/consultation', '_blank')}
            className="bg-black hover:bg-gray-800 text-white text-lg px-10 py-8 transform hover:scale-105 transition-all duration-300 shadow-2xl hover:shadow-3xl border-2 border-white/30 hover:border-white/50"
            data-testid="final-cta"
            style={{
              background: 'linear-gradient(145deg, #2a2a2a, #000000, #1a1a1a)',
              borderRadius: '30px',
              boxShadow: '0 15px 35px rgba(0,0,0,0.5), 0 5px 15px rgba(0,0,0,0.3), inset 0 2px 4px rgba(255,255,255,0.1), inset 0 -2px 4px rgba(0,0,0,0.3)'
            }}
          >
            Book Demo
            <ArrowRight className="ml-3 h-6 w-6" />
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#303030] text-white py-12">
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
            </div>
            <div>
              <h4 className="font-semibold mb-4">Product</h4>
              <ul className="space-y-2 text-sm">
                <li>
                  <button 
                    onClick={() => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })}
                    className="text-gray-400 hover:text-white transition-colors cursor-pointer text-left"
                    data-testid="footer-features"
                  >
                    Features
                  </button>
                </li>
                <li>
                  <button 
                    onClick={() => document.getElementById('pricing')?.scrollIntoView({ behavior: 'smooth' })}
                    className="text-gray-400 hover:text-white transition-colors cursor-pointer text-left"
                    data-testid="footer-pricing"
                  >
                    Pricing
                  </button>
                </li>
                <li>
                  <Link 
                    href="/embed"
                    className="text-gray-400 hover:text-white transition-colors cursor-pointer"
                    data-testid="footer-api-docs"
                  >
                    API Docs
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Company</h4>
              <ul className="space-y-2 text-sm">
                <li>
                  <Link 
                    href="/about"
                    className="text-gray-400 hover:text-white transition-colors cursor-pointer text-left"
                    data-testid="footer-about"
                  >
                    About
                  </Link>
                </li>
                <li>
                  <Link 
                    href="/careers"
                    className="text-gray-400 hover:text-white transition-colors cursor-pointer"
                    data-testid="footer-careers"
                  >
                    Careers
                  </Link>
                </li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-sm text-gray-400">
            <p>&copy; 2025 Materialized. All rights reserved.</p>
          </div>
        </div>
      </footer>

      {/* Subscription Popup */}
    </div>
  );
}