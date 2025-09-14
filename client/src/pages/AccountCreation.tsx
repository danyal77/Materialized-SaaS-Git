import { useState } from "react";
import { useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Check, Users, Building2, Truck, Camera, ShoppingBag, Globe, Star, Zap } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

// User Profile Types
const USER_PROFILES = [
  {
    id: "creator",
    title: "Creator/Filmmaker",
    description: "Content creators, influencers, and independent filmmakers",
    icon: Camera,
    features: [
      "Video upload and AI analysis",
      "Product overlay creation",
      "Basic analytics dashboard",
      "Embed video players",
      "Community support"
    ],
    idealFor: "YouTubers, TikTok creators, independent filmmakers, content creators"
  },
  {
    id: "brand",
    title: "Brand/Retailer",
    description: "Brands, retailers, and e-commerce businesses",
    icon: ShoppingBag,
    features: [
      "Advanced product management",
      "Multi-video campaigns",
      "Detailed analytics & reporting",
      "Affiliate network management",
      "Priority customer support"
    ],
    idealFor: "E-commerce stores, fashion brands, product manufacturers"
  },
  {
    id: "distributor",
    title: "Publisher/Distributor",
    description: "Publishers, distributors, and enterprise content networks",
    icon: Globe,
    features: [
      "Enterprise video management",
      "White-label solutions",
      "Advanced CRM integration",
      "Custom API access",
      "Dedicated account manager"
    ],
    idealFor: "Media companies, content distributors, enterprise networks"
  }
];

// Subscription Tiers (same structure for all user types)
const SUBSCRIPTION_TIERS = [
  {
    id: "basic",
    name: "Basic",
    creator_price: 129,
    brand_price: 250,
    distributor_price: 450.00,
    features: [
      "Sales Reporting",
      "Up to 10 videos/month",
      "Basic analytics",
      "Email support",
      "Standard video quality"
    ]
  },
  {
    id: "professional",
    name: "Professional",
    creator_price: 129, // Creators only have one tier
    brand_price: 299.99,
    distributor_price: 1499.00,
    features: [
      "Sales Reporting",
      "Up to 100 videos/month",
      "Advanced analytics",
      "Priority support",
      "HD video quality",
      "Custom branding"
    ]
  },
  {
    id: "enterprise",
    name: "Enterprise",
    creator_price: 129, // Creators only have one tier
    brand_price: 1250.00,
    distributor_price: 8990.00,
    features: [
      "Sales Reporting",
      "Unlimited videos",
      "Premium analytics & insights",
      "Dedicated support",
      "4K video quality",
      "White-label options",
      "API access"
    ]
  }
];

interface AccountCreationData {
  profileType: string;
  businessName: string;
  industry: string;
  description: string;
  website: string;
  subscriptionTier: string;
}

export default function AccountCreation() {
  const [step, setStep] = useState<'profile' | 'details' | 'subscription' | 'oauth'>('profile');
  const [selectedProfile, setSelectedProfile] = useState<string>("");
  const [subscriptionTier, setSubscriptionTier] = useState<string>("");
  const [formData, setFormData] = useState({
    businessName: "",
    industry: "",
    description: "",
    website: ""
  });
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const createAccountMutation = useMutation({
    mutationFn: async (accountData: AccountCreationData) => {
      return apiRequest('POST', '/api/account/create', accountData);
    },
    onSuccess: () => {
      toast({
        title: "Account Created",
        description: "Your account has been created successfully!",
      });
      setLocation('/dashboard');
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create account",
        variant: "destructive",
      });
    }
  });

  const handleProfileSelect = (profileId: string) => {
    setSelectedProfile(profileId);
  };
  
  const handleContinueAfterProfile = () => {
    if (selectedProfile) {
      setStep('details');
    }
  };

  const handleDetailsSubmit = () => {
    if (!formData.businessName) {
      toast({
        title: "Missing Information",
        description: "Please enter your business name",
        variant: "destructive",
      });
      return;
    }
    setStep('subscription');
  };

  const handleSubscriptionSelect = (tierId: string) => {
    setSubscriptionTier(tierId);
    setStep('oauth');
  };

  const handleCreateAccount = () => {
    const accountData: AccountCreationData = {
      profileType: selectedProfile,
      businessName: formData.businessName,
      industry: formData.industry,
      description: formData.description,
      website: formData.website,
      subscriptionTier: subscriptionTier
    };
    
    createAccountMutation.mutate(accountData);
  };

  const getSubscriptionPrice = (tier: any, profileType: string) => {
    switch (profileType) {
      case 'creator':
        return tier.creator_price;
      case 'brand':
        return tier.brand_price;
      case 'distributor':
        return tier.distributor_price;
      default:
        return 0;
    }
  };

  const selectedProfileData = USER_PROFILES.find(p => p.id === selectedProfile);

  return (
    <div className="min-h-screen bg-section">
      <div className="container max-w-6xl mx-auto p-8">
        {/* Progress Steps */}
        <div className="flex justify-center mb-8">
          <div className="flex items-center space-x-4">
            {['profile', 'details', 'subscription', 'oauth'].map((stepName, index) => (
              <div key={stepName} className="flex items-center">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                  step === stepName ? 'bg-primary text-white' :
                  ['profile', 'details', 'subscription', 'oauth'].indexOf(step) > index ? 'bg-green-500 text-white' :
                  'bg-gray-300 text-gray-600'
                }`}>
                  {['profile', 'details', 'subscription', 'oauth'].indexOf(step) > index ? <Check className="h-4 w-4" /> : index + 1}
                </div>
                {index < 3 && <div className="w-8 h-1 bg-gray-300 mx-2" />}
              </div>
            ))}
          </div>
        </div>

        {/* Step 1: Profile Selection */}
        {step === 'profile' && (
          <div>
            <div className="text-center mb-8">
              <h1 className="text-4xl lg:text-5xl font-black text-gray-900 mb-4" data-testid="page-title">
                Choose Your Profile
              </h1>
              <p className="text-xl text-gray-600 max-w-2xl mx-auto">
                Select the profile that best describes your business or content creation goals
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {USER_PROFILES.map((profile) => {
                const Icon = profile.icon;
                return (
                  <Card 
                    key={profile.id}
                    className={`cursor-pointer transition-all duration-300 hover:shadow-lg hover:scale-105 border-2 ${
                      selectedProfile === profile.id ? 'border-primary bg-primary/5 shadow-lg' : 'hover:border-primary'
                    }`}
                    onClick={() => handleProfileSelect(profile.id)}
                    data-testid={`profile-${profile.id}`}
                  >
                    <CardHeader className="text-center">
                      <div className="mx-auto mb-4 p-3 bg-primary/10 rounded-full w-fit">
                        <Icon className="h-8 w-8 text-primary" />
                      </div>
                      <CardTitle className="text-xl font-heading">{profile.title}</CardTitle>
                      <p className="text-gray-600 text-sm">{profile.description}</p>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        <h4 className="font-semibold text-sm text-gray-800">Key Features:</h4>
                        <ul className="space-y-2">
                          {profile.features.map((feature, index) => (
                            <li key={index} className="flex items-center text-sm text-gray-600">
                              <Check className="h-4 w-4 text-green-500 mr-2 flex-shrink-0" />
                              {feature}
                            </li>
                          ))}
                        </ul>
                        <div className="pt-3 border-t">
                          <p className="text-xs text-gray-500">
                            <strong>Ideal for:</strong> {profile.idealFor}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
            
            {/* 3D Let's Go Button */}
            {selectedProfile && (
              <div className="flex justify-center mt-12">
                <Button
                  onClick={handleContinueAfterProfile}
                  className="text-white font-bold py-6 px-12 text-xl transform hover:scale-105 transition-all duration-300 hover:shadow-2xl"
                  data-testid="button-lets-go-profile"
                  style={{
                    background: 'linear-gradient(145deg, #2a2a2a, #000000, #1a1a1a)',
                    borderRadius: '15px',
                    boxShadow: '0 15px 35px rgba(0,0,0,0.5), 0 5px 15px rgba(0,0,0,0.3), inset 0 2px 4px rgba(255,255,255,0.1), inset 0 -2px 4px rgba(0,0,0,0.3), 0 0 20px rgba(64,64,64,0.2)'
                  }}
                >
                  <Zap className="mr-3 h-5 w-5" />
                  Let's Go!
                </Button>
              </div>
            )}
          </div>
        )}

        {/* Step 2: Business Details */}
        {step === 'details' && selectedProfileData && (
          <div className="max-w-2xl mx-auto">
            <div className="text-center mb-8">
              <h1 className="text-4xl lg:text-5xl font-black text-gray-900 mb-4">
                Business Details
              </h1>
              <p className="text-xl text-gray-600">
                Tell us about your {selectedProfileData.title.toLowerCase()} business
              </p>
            </div>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <selectedProfileData.icon className="h-5 w-5" />
                  {selectedProfileData.title} Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <Label htmlFor="businessName">Business Name *</Label>
                  <Input
                    id="businessName"
                    value={formData.businessName}
                    onChange={(e) => setFormData(prev => ({ ...prev, businessName: e.target.value }))}
                    placeholder="Enter your business or brand name"
                    data-testid="input-business-name"
                  />
                </div>

                <div>
                  <Label htmlFor="industry">Industry</Label>
                  <Select value={formData.industry} onValueChange={(value) => setFormData(prev => ({ ...prev, industry: value }))}>
                    <SelectTrigger data-testid="select-industry">
                      <SelectValue placeholder="Select your industry" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="fashion">Fashion & Apparel</SelectItem>
                      <SelectItem value="technology">Technology</SelectItem>
                      <SelectItem value="food_beverage">Food & Beverage</SelectItem>
                      <SelectItem value="health_fitness">Health & Fitness</SelectItem>
                      <SelectItem value="lifestyle">Lifestyle</SelectItem>
                      <SelectItem value="beauty">Beauty & Cosmetics</SelectItem>
                      <SelectItem value="home_garden">Home & Garden</SelectItem>
                      <SelectItem value="automotive">Automotive</SelectItem>
                      <SelectItem value="education">Education</SelectItem>
                      <SelectItem value="entertainment">Entertainment</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="website">Website URL</Label>
                  <Input
                    id="website"
                    type="url"
                    value={formData.website}
                    onChange={(e) => setFormData(prev => ({ ...prev, website: e.target.value }))}
                    placeholder="https://your-website.com"
                    data-testid="input-website"
                  />
                </div>

                <div>
                  <Label htmlFor="description">Business Description</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                    placeholder="Brief description of your business or content focus"
                    className="min-h-[100px]"
                    data-testid="textarea-description"
                  />
                </div>

                <div className="flex gap-4">
                  <Button
                    variant="outline"
                    onClick={() => setStep('profile')}
                    data-testid="button-back"
                  >
                    Back
                  </Button>
                  <Button
                    onClick={handleDetailsSubmit}
                    className="flex-1"
                    data-testid="button-continue-details"
                  >
                    Continue to Subscription
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Step 3: Subscription Selection */}
        {step === 'subscription' && (
          <div>
            <div className="text-center mb-8">
              <h1 className="text-4xl lg:text-5xl font-black text-gray-900 mb-4">
                Choose Your Plan
              </h1>
              <p className="text-xl text-gray-600">
                All plans include Sales Reporting and core features
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
              {SUBSCRIPTION_TIERS.map((tier, index) => {
                const price = getSubscriptionPrice(tier, selectedProfile);
                const isPopular = index === 1;
                
                return (
                  <Card 
                    key={tier.id}
                    className={`cursor-pointer transition-all duration-300 hover:shadow-lg hover:scale-105 border-2 relative ${
                      isPopular ? 'border-primary shadow-lg' : 'hover:border-primary'
                    }`}
                    onClick={() => handleSubscriptionSelect(tier.id)}
                    data-testid={`subscription-${tier.id}`}
                  >
                    {isPopular && (
                      <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                        <Badge className="bg-primary text-white px-4 py-1">
                          <Star className="h-3 w-3 mr-1" />
                          Most Popular
                        </Badge>
                      </div>
                    )}
                    <CardHeader className="text-center">
                      <CardTitle className="text-2xl font-heading">{tier.name}</CardTitle>
                      <div className="text-3xl font-bold text-primary">
                        ${price.toFixed(2)}
                        <span className="text-sm text-gray-500 font-normal">/month</span>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <ul className="space-y-3">
                        {tier.features.map((feature, index) => (
                          <li key={index} className="flex items-center text-sm">
                            <Check className="h-4 w-4 text-green-500 mr-3 flex-shrink-0" />
                            {feature}
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                );
              })}
            </div>

            <div className="flex justify-center mt-8">
              <Button
                variant="outline"
                onClick={() => setStep('details')}
                data-testid="button-back-subscription"
              >
                Back to Details
              </Button>
            </div>
          </div>
        )}

        {/* Step 4: OAuth Selection */}
        {step === 'oauth' && (
          <div className="max-w-md mx-auto">
            <div className="text-center mb-8">
              <h1 className="text-4xl lg:text-5xl font-black text-gray-900 mb-4">
                Create Your Account
              </h1>
              <p className="text-xl text-gray-600">
                Sign up with your preferred method to get started
              </p>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Account Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="bg-gray-50 p-4 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-semibold">Profile:</span>
                    <Badge>{selectedProfileData?.title}</Badge>
                  </div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-semibold">Business:</span>
                    <span>{formData.businessName}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="font-semibold">Plan:</span>
                    <span>${getSubscriptionPrice(SUBSCRIPTION_TIERS.find(t => t.id === subscriptionTier)!, selectedProfile).toFixed(2)}/month</span>
                  </div>
                </div>

                <Separator />

                <div className="space-y-3">
                  <Button
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white"
                    onClick={handleCreateAccount}
                    disabled={createAccountMutation.isPending}
                    data-testid="button-signup-google"
                  >
                    {createAccountMutation.isPending ? "Creating Account..." : "Continue with Google"}
                  </Button>
                  
                  <Button
                    className="w-full bg-blue-800 hover:bg-blue-900 text-white"
                    onClick={handleCreateAccount}
                    disabled={createAccountMutation.isPending}
                    data-testid="button-signup-meta"
                  >
                    {createAccountMutation.isPending ? "Creating Account..." : "Continue with Meta"}
                  </Button>
                </div>

                <div className="flex justify-center">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setStep('subscription')}
                    data-testid="button-back-oauth"
                  >
                    Back to Plans
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}