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
import fashionVideoPath from "@assets/Shop the Fashion Runway AI_1758046171894.mov";
import { useState, useEffect } from "react";
import { Link } from "wouter";
import LoginForm from "@/components/LoginForm";
import PaymentPopup from "@/components/PaymentPopup";
import { useToast } from "@/hooks/use-toast";

export default function Landing() {
  const [billingPeriod, setBillingPeriod] = useState<'monthly' | 'annual'>('monthly');
  const [showLoginForm, setShowLoginForm] = useState(false);
  const [showPaymentPopup, setShowPaymentPopup] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<any>(null);
  const [loadingCheckout, setLoadingCheckout] = useState<string | null>(null); // Track which plan is loading
  const [scrollY, setScrollY] = useState(0);
  const { toast } = useToast();

  // Handle scroll for animated highlight effect
  useEffect(() => {
    const handleScroll = () => {
      setScrollY(window.scrollY);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLoginSuccess = () => {
    // Redirect to dashboard after successful login
    window.location.href = "/dashboard";
  };

  // Handle opening payment popup instead of external redirect
  const handleStartFreeTrial = (planId: 'creator' | 'brand' | 'publisher') => {
    const plan = plans.find(p => p.id === planId);
    if (plan) {
      setSelectedPlan({
        ...plan,
        billingPeriod
      });
      setShowPaymentPopup(true);
    }
  };

  const handleClosePaymentPopup = () => {
    setShowPaymentPopup(false);
    setSelectedPlan(null);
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
    <div 
      className="min-h-screen relative overflow-hidden"
      style={{
        background: `linear-gradient(135deg, 
          #c7d2cc 0%, 
          #b8b8b8 15%, 
          #a8b5a8 25%, 
          #9984a8 40%, 
          #8b7ba8 55%, 
          #6a5d7a 70%, 
          #a8a8a8 85%, 
          #c7d2cc 100%
        )`
      }}
    >
      {/* Animated Sunlight Highlight */}
      <div 
        className="absolute inset-0 pointer-events-none"
        style={{
          background: `linear-gradient(45deg, transparent 30%, rgba(255,255,255,0.3) 50%, transparent 70%)`,
          transform: `translateX(${-100 + (scrollY * 0.5)}%)`,
          transition: 'transform 0.1s ease-out'
        }}
      />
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
                className="border-primary text-primary hover:bg-primary hover:text-primary-foreground"
                data-testid="login-button"
              >
                Sign In
              </Button>
              <Button
                onClick={() => window.open('https://calendly.com/one30million/consultation', '_blank')}
                className="bg-primary hover:bg-primary/90 text-primary-foreground transform hover:scale-105 transition-all duration-300 shadow-lg hover:shadow-xl border border-white/20 cta-button-3d"
                data-testid="get-started-button"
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
          <Badge className="text-gray-800 mb-6 backdrop-blur-sm" style={{ backgroundColor: 'rgba(199, 210, 204, 0.8)' }}>
            Transform Your Videos Into Revenue
          </Badge>
          <h1 className="font-black text-white mb-6 drop-shadow-2xl text-[32px]">
            Video Commerce
            <span className="block text-secondary/90 text-[32px]">Made Simple</span>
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
                className="bg-white text-black hover:text-black text-lg px-8 py-6 transform hover:scale-105 transition-all duration-300 border border-white backdrop-blur-sm font-semibold"
                data-testid="hero-login"
                style={{
                  background: 'linear-gradient(145deg, #ffffff, #f8f8f8)',
                  boxShadow: `
                    0 0 20px rgba(255, 255, 255, 0.8),
                    0 0 40px rgba(255, 255, 255, 0.6),
                    0 8px 32px rgba(255, 255, 255, 0.4),
                    inset 0 1px 0 rgba(255, 255, 255, 0.9)
                  `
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
      <section id="features" className="py-20 bg-card">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-black text-foreground mb-4">
              Everything You Need for Video Commerce
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Powerful features designed to help you monetize your video content and create engaging shopping experiences.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <Card key={index} className="border-border hover:border-primary transition-colors">
                <CardHeader>
                  <div className="w-12 h-12 rounded-lg flex items-center justify-center mb-4" style={{ backgroundColor: '#c7d2cc' }}>
                    <feature.icon className="h-6 w-6 text-primary" />
                  </div>
                  <CardTitle className="text-xl font-bold text-card-foreground">
                    {feature.title}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">
                    {feature.description}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>
      {/* Pricing Section */}
      <section 
        id="pricing" 
        className="py-20"
        style={{
          background: `linear-gradient(135deg, 
            #c7d2cc 0%, 
            #b8b8b8 15%, 
            #a8b5a8 25%, 
            #9984a8 40%, 
            #8b7ba8 55%, 
            #6a5d7a 70%, 
            #a8a8a8 85%, 
            #c7d2cc 100%
          )`
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-black text-foreground mb-4">
              Choose Your Plan
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-2">
              Select the perfect plan for your needs. All plans include our core features with different usage limits and support levels.
            </p>
            <div className="flex items-center justify-center gap-2 mb-6">
              <Sparkles className="h-5 w-5 text-accent" />
              <p className="text-lg font-semibold text-accent">
                All plans include a 3-day free trial
              </p>
              <Sparkles className="h-5 w-5 text-accent" />
            </div>
            
            {/* 3D Billing Period Toggle */}
            <div className="flex justify-center mb-4">
              <div className="flex items-center gap-4">
                <span className={`text-sm font-medium transition-all ${billingPeriod === 'monthly' ? 'text-primary' : 'text-muted-foreground'}`}>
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
                  <span className={`text-sm font-medium transition-all ${billingPeriod === 'annual' ? 'text-primary' : 'text-muted-foreground'}`}>
                    Annual
                  </span>
                  <span className={`text-xs bg-accent text-accent-foreground px-2 py-0.5 rounded-full shadow-sm transition-opacity ${billingPeriod === 'annual' ? 'opacity-100' : 'opacity-70'}`}>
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
                className="bg-card border border-border/50 hover:border-primary/30 transition-all duration-500 hover:scale-[1.02] hover:-translate-y-2 relative overflow-hidden cursor-pointer rounded-2xl shadow-lg hover:shadow-2xl transform-gpu perspective-1000"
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
                    <div className="p-4 rounded-full bg-gradient-to-br from-muted to-muted/70 shadow-inner border border-white/20">
                      <div className="drop-shadow-md">
                        {plan.id === 'creator' && <Video className="h-8 w-8 text-primary" />}
                        {plan.id === 'brand' && <ShoppingBag className="h-8 w-8 text-primary" />}
                        {plan.id === 'publisher' && <BookOpen className="h-8 w-8 text-primary" />}
                      </div>
                    </div>
                  </div>
                  <CardTitle className="text-4xl font-black text-card-foreground mb-2 drop-shadow-sm">
                    {plan.title}
                  </CardTitle>
                  <p className="text-muted-foreground mb-3 drop-shadow-sm">{plan.description}</p>
                  
                  {/* Free Trial Badge */}
                  <div className="mb-3">
                    <Badge className="bg-accent text-accent-foreground border-accent font-medium px-3 py-1 text-sm shadow-sm">
                      <Sparkles className="h-3 w-3 mr-1" />
                      3-Day Free Trial
                    </Badge>
                  </div>
                  
                  <div className="text-3xl font-bold text-primary mb-2 drop-shadow-lg">
                    <span className="text-primary">
                      ${calculatePrice(plan.price).displayPrice}
                    </span>
                    <span className="text-lg text-muted-foreground">/{billingPeriod === 'annual' ? 'month' : 'month'}</span>
                  </div>
                  
                  <div className="text-sm text-muted-foreground mb-3">
                    Free for 3 days, then ${calculatePrice(plan.price).displayPrice}/month
                  </div>
                  
                  {billingPeriod === 'annual' && (
                    <div className="text-sm text-accent font-medium drop-shadow-sm mb-2">
                      Save ${calculatePrice(plan.price).savings}/year
                    </div>
                  )}
                </CardHeader>
                
                <CardContent className="relative z-10">
                  <div className="space-y-3 mb-6">
                    {plan.features.map((feature, index) => (
                      <div key={index} className="flex items-center gap-3 text-card-foreground">
                        <div className="p-1 rounded-full bg-accent shadow-sm">
                          <CheckCircle className="w-3 h-3 text-accent-foreground" />
                        </div>
                        <span className="text-sm drop-shadow-sm">{feature}</span>
                      </div>
                    ))}
                  </div>
                  
                  <Button
                    className="w-full bg-black/80 hover:bg-black text-white font-bold py-3 px-6 rounded-xl transition-all duration-300 transform hover:scale-105 shadow-2xl hover:shadow-3xl border-2 border-white/20 hover:border-white/40 backdrop-blur-sm disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                    style={{
                      background: 'linear-gradient(145deg, rgba(26,26,26,0.9), rgba(0,0,0,0.9))',
                      boxShadow: '0 8px 32px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.1)'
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

      {/* Video of the Week Section - Portrait iPhone Style */}
      <section 
        className="py-20" 
        style={{
          background: `linear-gradient(135deg, 
            #c7d2cc 0%, 
            #b8b8b8 15%, 
            #a8b5a8 25%, 
            #9984a8 40%, 
            #8b7ba8 55%, 
            #6a5d7a 70%, 
            #a8a8a8 85%, 
            #c7d2cc 100%
          )`
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            {/* Portrait Video Player - Left Side */}
            <div className="order-2 lg:order-1 flex justify-center">
              <div className="relative bg-black rounded-3xl overflow-hidden shadow-2xl" style={{ aspectRatio: '9/16', width: '300px', maxWidth: '90vw' }}>
                <video
                  src={fashionVideoPath}
                  controls
                  className="w-full h-full object-cover"
                  poster="data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjcwIiBoZWlnaHQ9IjQ4MCIgdmlld0JveD0iMCAwIDI3MCA0ODAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIyNzAiIGhlaWdodD0iNDgwIiBmaWxsPSIjMDAwMDAwIi8+CjxjaXJjbGUgY3g9IjEzNSIgY3k9IjI0MCIgcj0iNDAiIGZpbGw9IiNmZmZmZmYiIGZpbGwtb3BhY2l0eT0iMC44Ii8+Cjwvc3ZnPgo="
                  data-testid="video-of-the-week-portrait"
                >
                  Your browser does not support the video tag.
                </video>
                
                {/* AI Recognition Badge */}
                <div className="absolute top-4 right-4 bg-black/80 backdrop-blur-sm rounded-xl px-3 py-1">
                  <span className="text-white text-xs font-medium flex items-center gap-1">
                    <Zap className="w-3 h-3" />
                    AI Recognition
                  </span>
                </div>
                
                {/* Video Title */}
                <div className="absolute top-4 left-4">
                  <Badge className="bg-gradient-to-r from-primary/90 to-secondary/90 text-white hover:from-primary hover:to-secondary flex items-center gap-1 px-2 py-1 text-xs">
                    <Video className="w-3 h-3" />
                    Video of the Week
                  </Badge>
                </div>
              </div>
            </div>
            
            {/* Content - Right Side */}
            <div className="order-1 lg:order-2">
              <Badge className="text-black mb-6 backdrop-blur-sm" style={{ backgroundColor: 'rgba(199, 210, 204, 0.8)' }}>
                Featured Demo
              </Badge>
              <h2 className="text-4xl font-black text-black mb-6">
                Video of the Week
              </h2>
              <p className="text-xl text-black/80 mb-8">
                Experience our AI-powered product recognition in action. Watch how luxury fashion and lifestyle items are automatically detected and transformed into interactive shopping experiences.
              </p>
              
              <div className="space-y-4">
                <p className="text-sm text-black/70">
                  ✨ Watch our AI-powered product recognition technology in action with real product overlays and interactive shopping experiences
                </p>
                <div className="flex flex-wrap gap-2">
                  <Badge variant="secondary" className="text-xs bg-black/10 text-black">Real-time AI Detection</Badge>
                  <Badge variant="secondary" className="text-xs bg-black/10 text-black">Interactive Product Overlays</Badge>
                  <Badge variant="secondary" className="text-xs bg-black/10 text-black">Seamless Shopping Experience</Badge>
                  <Badge variant="secondary" className="text-xs bg-black/10 text-black">Revenue Optimization</Badge>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer 
        className="text-white py-12" 
        style={{
          background: `linear-gradient(135deg, 
            #c7d2cc 0%, 
            #b8b8b8 15%, 
            #a8b5a8 25%, 
            #9984a8 40%, 
            #8b7ba8 55%, 
            #6a5d7a 70%, 
            #a8a8a8 85%, 
            #c7d2cc 100%
          )`
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="md:col-span-2">
              <img 
                src={materializedLogoPath} 
                alt="Materialized" 
                className="h-8 w-auto mb-4 filter brightness-0 invert"
              />
              <p className="text-muted/80 mb-4">
                The future of video commerce is here. Transform your content into revenue with AI-powered interactive experiences.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-4 text-primary-foreground">Company</h4>
              <ul className="space-y-2 text-sm">
                <li>
                  <Link 
                    href="/about" 
                    className="text-muted/80 hover:text-primary-foreground transition-colors"
                    data-testid="footer-about"
                  >
                    About
                  </Link>
                </li>
                <li>
                  <Link 
                    href="/mission" 
                    className="text-muted/80 hover:text-primary-foreground transition-colors"
                    data-testid="footer-mission"
                  >
                    Mission
                  </Link>
                </li>
                <li>
                  <Link 
                    href="/careers" 
                    className="text-muted/80 hover:text-primary-foreground transition-colors"
                    data-testid="footer-careers"
                  >
                    Careers
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4 text-primary-foreground">Support</h4>
              <ul className="space-y-2 text-sm">
                <li>
                  <Link 
                    href="/help" 
                    className="text-muted/80 hover:text-primary-foreground transition-colors"
                    data-testid="footer-help"
                  >
                    Help Center
                  </Link>
                </li>
                <li>
                  <Link 
                    href="/status" 
                    className="text-muted/80 hover:text-primary-foreground transition-colors"
                    data-testid="footer-status"
                  >
                    System Status
                  </Link>
                </li>
              </ul>
            </div>
          </div>
          <div className="border-t border-muted/30 mt-8 pt-8 text-center text-sm text-muted/80">
            <p>&copy; 2025 Materialized. All rights reserved.</p>
          </div>
        </div>
      </footer>
      {/* Payment Popup */}
      {selectedPlan && (
        <PaymentPopup
          isOpen={showPaymentPopup}
          onClose={handleClosePaymentPopup}
          plan={selectedPlan}
          billingPeriod={billingPeriod}
        />
      )}
    </div>
  );
}