import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { 
  Video, 
  ShoppingBag, 
  TrendingUp, 
  Shield, 
  Users, 
  Sparkles, 
  CheckCircle,
  ArrowRight,
  CreditCard,
  Building2,
  Mail,
  User
} from "lucide-react";
import materializedLogoPath from "@assets/Materialized short logo_1757844362772.png";
import { Elements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import StripeCheckout from "@/components/StripeCheckout";

// Initialize Stripe
const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY);

export default function Subscribe() {
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);
  const [billingPeriod, setBillingPeriod] = useState<'monthly' | 'annual'>('monthly');
  const [customerData, setCustomerData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    businessName: '',
    businessType: ''
  });

  // Subscription plans matching Landing page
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
      popular: false,
      icon: Video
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
      popular: true,
      icon: ShoppingBag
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
      popular: false,
      icon: TrendingUp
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

  const handlePlanSelect = (planId: string) => {
    setSelectedPlan(planId);
  };

  const handleCustomerDataChange = (field: string, value: string) => {
    setCustomerData(prev => ({ ...prev, [field]: value }));
  };

  const selectedPlanData = plans.find(plan => plan.id === selectedPlan);
  const isFormValid = customerData.firstName && customerData.lastName && customerData.email && selectedPlan;

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#eeeae3] via-white to-[#dcd5cf]">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-[#404040]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center">
              <img 
                src={materializedLogoPath} 
                alt="Materialized" 
                className="h-10 w-auto"
              />
            </div>
            <Badge className="bg-[#404040] text-white">
              Subscription Plans
            </Badge>
          </div>
        </div>
      </header>

      {!selectedPlan ? (
        /* Plan Selection */
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          {/* Hero Section */}
          <div className="text-center mb-12">
            <h1 className="text-4xl lg:text-6xl font-black text-[#404040] mb-6">
              Choose Your Plan
            </h1>
            <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
              Transform your videos into revenue streams with our powerful video commerce platform. 
              Choose the plan that fits your business needs.
            </p>

            {/* Billing Toggle */}
            <div className="flex items-center justify-center mb-8">
              <Button
                variant={billingPeriod === 'monthly' ? 'default' : 'outline'}
                onClick={() => setBillingPeriod('monthly')}
                className="rounded-l-xl rounded-r-none"
                data-testid="billing-monthly"
              >
                Monthly
              </Button>
              <Button
                variant={billingPeriod === 'annual' ? 'default' : 'outline'}
                onClick={() => setBillingPeriod('annual')}
                className="rounded-r-xl rounded-l-none relative"
                data-testid="billing-annual"
              >
                Annual
                <Badge className="absolute -top-2 -right-2 bg-green-500 text-white text-xs">
                  Save 10%
                </Badge>
              </Button>
            </div>
          </div>

          {/* Pricing Plans */}
          <div className="grid md:grid-cols-3 gap-8 mb-16">
            {plans.map((plan) => {
              const pricing = calculatePrice(plan.price);
              const IconComponent = plan.icon;
              
              return (
                <Card 
                  key={plan.id} 
                  className={`relative transition-all duration-300 transform hover:scale-105 cursor-pointer border-2 ${
                    plan.popular 
                      ? 'border-[#404040] shadow-2xl ring-4 ring-[#404040]/10' 
                      : 'border-gray-200 hover:border-[#404040]/50 hover:shadow-xl'
                  }`}
                  onClick={() => handlePlanSelect(plan.id)}
                  data-testid={`plan-${plan.id}`}
                >
                  {plan.popular && (
                    <Badge className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-[#404040] text-white">
                      Most Popular
                    </Badge>
                  )}
                  
                  <CardHeader className="text-center pb-8">
                    <div className="flex justify-center mb-4">
                      <div className="p-3 rounded-full bg-[#eeeae3]">
                        <IconComponent className="h-8 w-8 text-[#404040]" />
                      </div>
                    </div>
                    <CardTitle className="text-2xl font-bold text-[#404040]">
                      {plan.title}
                    </CardTitle>
                    <div className="flex items-baseline justify-center mb-2">
                      <span className="text-4xl font-black text-[#404040]">
                        ${billingPeriod === 'annual' ? pricing.displayPrice : plan.price}
                      </span>
                      <span className="text-lg text-gray-600 ml-1">
                        /month
                      </span>
                    </div>
                    {billingPeriod === 'annual' && pricing.savings > 0 && (
                      <div className="text-sm text-green-600 font-semibold">
                        Save ${pricing.savings} annually
                      </div>
                    )}
                    <p className="text-gray-600 mt-2">{plan.description}</p>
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
                      className={`w-full text-lg py-6 transform transition-all duration-300 ${
                        plan.popular 
                          ? 'bg-gradient-to-r from-[#404040] via-[#303030] to-[#404040] hover:from-[#303030] hover:via-[#404040] hover:to-[#303030] text-white shadow-lg hover:shadow-xl' 
                          : ''
                      }`}
                      data-cta="true"
                      data-testid={`select-plan-${plan.id}`}
                    >
                      Select {plan.title}
                      <ArrowRight className="ml-2 h-5 w-5" />
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      ) : (
        /* Checkout Form */
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid lg:grid-cols-2 gap-12">
            {/* Customer Information */}
            <div>
              <div className="mb-8">
                <Button
                  variant="outline"
                  onClick={() => setSelectedPlan(null)}
                  className="mb-4"
                  data-testid="back-to-plans"
                >
                  ← Back to Plans
                </Button>
                <h2 className="text-3xl font-bold text-[#404040] mb-2">
                  Complete Your Subscription
                </h2>
                <p className="text-gray-600">
                  Enter your details to get started with your {selectedPlanData?.title} plan
                </p>
              </div>

              <Card className="mb-8">
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <User className="h-5 w-5 mr-2" />
                    Contact Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="firstName">First Name</Label>
                      <Input
                        id="firstName"
                        value={customerData.firstName}
                        onChange={(e) => handleCustomerDataChange('firstName', e.target.value)}
                        placeholder="John"
                        required
                        data-testid="input-first-name"
                      />
                    </div>
                    <div>
                      <Label htmlFor="lastName">Last Name</Label>
                      <Input
                        id="lastName"
                        value={customerData.lastName}
                        onChange={(e) => handleCustomerDataChange('lastName', e.target.value)}
                        placeholder="Doe"
                        required
                        data-testid="input-last-name"
                      />
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="email">Email Address</Label>
                    <Input
                      id="email"
                      type="email"
                      value={customerData.email}
                      onChange={(e) => handleCustomerDataChange('email', e.target.value)}
                      placeholder="john@example.com"
                      required
                      data-testid="input-email"
                    />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Building2 className="h-5 w-5 mr-2" />
                    Business Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="businessName">Business Name (Optional)</Label>
                    <Input
                      id="businessName"
                      value={customerData.businessName}
                      onChange={(e) => handleCustomerDataChange('businessName', e.target.value)}
                      placeholder="Your Company LLC"
                      data-testid="input-business-name"
                    />
                  </div>
                  <div>
                    <Label htmlFor="businessType">Business Type (Optional)</Label>
                    <Input
                      id="businessType"
                      value={customerData.businessType}
                      onChange={(e) => handleCustomerDataChange('businessType', e.target.value)}
                      placeholder="Content Creator, E-commerce, etc."
                      data-testid="input-business-type"
                    />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Payment Information */}
            <div>
              <Card className="mb-6">
                <CardHeader>
                  <CardTitle>Order Summary</CardTitle>
                </CardHeader>
                <CardContent>
                  {selectedPlanData && (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold">{selectedPlanData.title} Plan</span>
                        <span className="text-[#404040] font-bold">
                          ${calculatePrice(selectedPlanData.price).displayPrice}/month
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-sm text-gray-600">
                        <span>Billing Period</span>
                        <span className="capitalize">{billingPeriod}</span>
                      </div>
                      {billingPeriod === 'annual' && (
                        <div className="flex items-center justify-between text-sm text-green-600">
                          <span>Annual Savings</span>
                          <span>-${calculatePrice(selectedPlanData.price).savings}</span>
                        </div>
                      )}
                      <Separator />
                      <div className="flex items-center justify-between font-bold text-lg">
                        <span>Total</span>
                        <span className="text-[#404040]">
                          ${billingPeriod === 'annual' 
                            ? calculatePrice(selectedPlanData.price).annual 
                            : selectedPlanData.price}
                          {billingPeriod === 'annual' ? '/year' : '/month'}
                        </span>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <CreditCard className="h-5 w-5 mr-2" />
                    Payment Information
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {isFormValid && selectedPlanData ? (
                    <Elements stripe={stripePromise}>
                      <StripeCheckout
                        plan={{
                          id: selectedPlanData.id,
                          name: selectedPlanData.title,
                          price: selectedPlanData.price,
                          billingPeriod
                        }}
                        customerData={customerData}
                      />
                    </Elements>
                  ) : (
                    <div className="text-center py-8 text-gray-500">
                      <p>Please complete your contact information above to continue with payment.</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}