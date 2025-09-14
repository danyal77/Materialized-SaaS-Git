import { useState, useEffect } from 'react';
import {
  Elements,
  PaymentElement,
  useStripe,
  useElements
} from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { CheckCircle, AlertCircle, Loader2, X, CreditCard } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

// Get the Stripe publishable key from environment variables
const getStripeKey = () => {
  const key = import.meta.env.VITE_STRIPE_PUBLIC_KEY || import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY;
  // Only use the test key if no environment key is available
  if (!key || key.trim() === '') {
    console.warn('No Stripe publishable key found in environment variables. Using test key for development.');
    return 'pk_test_TYooMQauvdEDq54NiTphI7jx';
  }
  return key;
};

const stripePromise = loadStripe(getStripeKey());

// Countries list for Location dropdown
const countries = [
  'United States', 'Canada', 'United Kingdom', 'Australia', 'Germany', 'France', 'Italy', 'Spain',
  'Netherlands', 'Belgium', 'Switzerland', 'Austria', 'Sweden', 'Norway', 'Denmark', 'Finland',
  'Japan', 'South Korea', 'Singapore', 'Hong Kong', 'Brazil', 'Mexico', 'Argentina', 'Chile',
  'Colombia', 'Peru', 'Ecuador', 'Uruguay', 'Venezuela', 'Costa Rica', 'Panama', 'Guatemala',
  'New Zealand', 'Ireland', 'Portugal', 'Greece', 'Poland', 'Czech Republic', 'Hungary',
  'Slovakia', 'Slovenia', 'Croatia', 'Estonia', 'Latvia', 'Lithuania', 'Luxembourg',
  'Malta', 'Cyprus', 'Iceland', 'Israel', 'United Arab Emirates', 'Saudi Arabia', 'Qatar',
  'Kuwait', 'Bahrain', 'Oman', 'Jordan', 'Lebanon', 'Turkey', 'India', 'China', 'Thailand',
  'Malaysia', 'Indonesia', 'Philippines', 'Vietnam', 'Taiwan', 'South Africa', 'Kenya',
  'Nigeria', 'Ghana', 'Morocco', 'Egypt', 'Tunisia', 'Algeria', 'Ethiopia', 'Uganda',
  'Tanzania', 'Rwanda', 'Botswana', 'Namibia', 'Zambia', 'Zimbabwe', 'Mauritius', 'Seychelles'
].sort();

// Dynamic validation schemas based on plan type
const getCustomerDataSchema = (planId: string) => {
  const baseSchema = {
    firstName: z.string().min(1, 'First name is required'),
    lastName: z.string().min(1, 'Last name is required'),
    email: z.string().email('Valid email is required'),
    instagramHandle: z.string().min(1, 'Instagram handle is required'),
    website: z.string().min(1, 'Website is required')
  };

  if (planId === 'creator') {
    return z.object({
      ...baseSchema,
      location: z.string().min(1, 'Location is required')
    });
  } else {
    return z.object({
      ...baseSchema,
      businessName: z.string().min(1, 'Company name is required')
    });
  }
};

type CustomerDataCreator = {
  firstName: string;
  lastName: string;
  email: string;
  instagramHandle: string;
  website: string;
  location: string;
};

type CustomerDataBusiness = {
  firstName: string;
  lastName: string;
  email: string;
  instagramHandle: string;
  website: string;
  businessName: string;
};

type CustomerData = CustomerDataCreator | CustomerDataBusiness;

interface Plan {
  id: 'creator' | 'brand' | 'publisher';
  title: string;
  price: number;
  description: string;
  features: string[];
  popular?: boolean;
}

interface PaymentPopupProps {
  isOpen: boolean;
  onClose: () => void;
  plan: Plan;
  billingPeriod: 'monthly' | 'annual';
}

// Check if we're in development mode without proper Stripe configuration
const isDevelopmentMode = () => {
  const key = getStripeKey();
  return !key || key === 'pk_test_TYooMQauvdEDq54NiTphI7jx' || key.startsWith('pk_test_');
};

// Development mode component
function DevelopmentPaymentForm({ plan, billingPeriod, customerData, onSuccess }: {
  plan: Plan;
  billingPeriod: 'monthly' | 'annual';
  customerData: CustomerData;
  onSuccess: () => void;
}) {
  const [isProcessing, setIsProcessing] = useState(false);
  
  const priceInfo = {
    monthly: billingPeriod === 'annual' ? Math.round(plan.price * 0.9) : plan.price,
    annual: plan.price * 12 * (billingPeriod === 'annual' ? 0.9 : 1),
    savings: billingPeriod === 'annual' ? plan.price * 12 * 0.1 : 0
  };

  const handleMockPayment = () => {
    setIsProcessing(true);
    // Simulate payment processing
    setTimeout(() => {
      setIsProcessing(false);
      onSuccess();
    }, 2000);
  };

  return (
    <div className="space-y-6">
      {/* Development Notice */}
      <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
        <div className="flex items-center">
          <AlertCircle className="h-5 w-5 text-amber-600 mr-2" />
          <div>
            <h4 className="font-medium text-amber-800">Development Mode</h4>
            <p className="text-sm text-amber-700 mt-1">
              This is a demo environment. Real payments are disabled.
            </p>
          </div>
        </div>
      </div>

      {/* Plan Summary */}
      <div className="bg-gradient-to-r from-gray-50 to-[#eeeae3]/20 p-6 rounded-lg border border-gray-200">
        <div className="flex items-center justify-between mb-3">
          <div>
            <span className="font-bold text-[#404040] text-lg">{plan.title} Plan</span>
            {billingPeriod === 'annual' && priceInfo.savings > 0 && (
              <span className="ml-2 text-sm bg-green-100 text-green-700 px-2 py-1 rounded-full">
                Save ${priceInfo.savings}
              </span>
            )}
          </div>
          <div className="text-right">
            <div className="font-bold text-[#404040] text-xl">
              ${priceInfo.monthly}
              <span className="text-sm font-normal text-gray-600">
                /{billingPeriod === 'annual' ? 'mo' : 'month'}
              </span>
            </div>
            {billingPeriod === 'annual' && (
              <div className="text-sm text-gray-600">
                Billed ${priceInfo.annual} annually
              </div>
            )}
          </div>
        </div>
        <div className="flex items-center text-sm text-green-700 bg-green-50 px-3 py-2 rounded-md">
          <CheckCircle className="h-4 w-4 mr-2" />
          <span className="font-medium">3-day free trial included</span>
        </div>
      </div>

      {/* Mock Payment Form */}
      <div className="space-y-4">
        <div className="flex items-center space-x-2 mb-4">
          <CreditCard className="h-5 w-5 text-[#404040]" />
          <Label className="text-base font-medium text-[#404040]">Payment Information (Demo)</Label>
        </div>
        
        <div className="border border-gray-300 rounded-md p-4 bg-gray-50">
          <div className="text-center text-gray-600">
            <CreditCard className="h-8 w-8 mx-auto mb-2 text-gray-400" />
            <p className="text-sm">Payment form would appear here in production</p>
            <p className="text-xs text-gray-500 mt-1">Configure VITE_STRIPE_PUBLIC_KEY to enable</p>
          </div>
        </div>
      </div>

      {/* Submit Button */}
      <Button
        onClick={handleMockPayment}
        disabled={isProcessing}
        className="w-full text-lg py-6 transform transition-all duration-300 bg-gradient-to-r from-[#404040] via-[#303030] to-[#404040] hover:from-[#303030] hover:via-[#404040] hover:to-[#303030] text-white shadow-lg hover:shadow-xl"
        data-testid="submit-demo-payment"
      >
        {isProcessing ? (
          <>
            <Loader2 className="h-5 w-5 animate-spin mr-2" />
            Processing Demo Payment...
          </>
        ) : (
          <>Demo: Start Free Trial - ${priceInfo.monthly}/month</>
        )}
      </Button>

      <div className="text-center">
        <p className="text-xs text-gray-500 flex items-center justify-center">
          <span className="mr-1">🧪</span>
          Development Mode - No real transactions will be processed
        </p>
      </div>
    </div>
  );
}

// Payment form component that uses Stripe Elements
function PaymentForm({ plan, billingPeriod, customerData, onSuccess, onError }: {
  plan: Plan;
  billingPeriod: 'monthly' | 'annual';
  customerData: CustomerData;
  onSuccess: () => void;
  onError: (error: string) => void;
}) {
  const stripe = useStripe();
  const elements = useElements();
  const { toast } = useToast();
  
  const [isLoading, setIsLoading] = useState(false);
  const [paymentProcessing, setPaymentProcessing] = useState(false);
  const [clientSecret, setClientSecret] = useState<string>('');
  const [paymentStatus, setPaymentStatus] = useState<'idle' | 'processing' | 'succeeded' | 'failed'>('idle');
  const [stripeError, setStripeError] = useState<string | null>(null);
  
  // Check for Stripe initialization errors
  useEffect(() => {
    if (!stripe) {
      setStripeError('Stripe failed to initialize. Please check your configuration.');
    }
  }, [stripe]);

  // Calculate display price
  const calculateDisplayPrice = () => {
    if (billingPeriod === 'annual') {
      const annualPrice = Math.round(plan.price * 12 * 0.9); // 10% discount
      return {
        monthly: Math.round(annualPrice / 12),
        annual: annualPrice,
        savings: (plan.price * 12) - annualPrice
      };
    }
    return {
      monthly: plan.price,
      annual: plan.price * 12,
      savings: 0
    };
  };

  const priceInfo = calculateDisplayPrice();

  // Initialize payment intent
  useEffect(() => {
    const createPaymentIntent = async () => {
      setIsLoading(true);
      try {
        const response = await apiRequest('POST', '/api/create-subscription', {
          planId: plan.id,
          billingPeriod: billingPeriod,
          customerData: {
            name: `${customerData.firstName} ${customerData.lastName}`,
            email: customerData.email,
            businessName: 'businessName' in customerData ? customerData.businessName : undefined,
            location: 'location' in customerData ? customerData.location : undefined,
            instagramHandle: customerData.instagramHandle,
            website: customerData.website,
          },
        });

        if (response.ok) {
          const data = await response.json();
          setClientSecret(data.clientSecret);
        } else {
          const errorData = await response.json();
          onError(errorData.message || "Failed to initialize payment");
        }
      } catch (error) {
        console.error('Error creating payment intent:', error);
        onError("Failed to initialize payment. Please try again.");
      } finally {
        setIsLoading(false);
      }
    };

    createPaymentIntent();
  }, [plan, billingPeriod, customerData, onError]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!stripe || !elements || !clientSecret) {
      return;
    }

    setPaymentProcessing(true);
    setPaymentStatus('processing');

    try {
      const { error, paymentIntent } = await stripe.confirmPayment({
        elements,
        confirmParams: {
          return_url: `${window.location.origin}/dashboard`,
          payment_method_data: {
            billing_details: {
              name: `${customerData.firstName} ${customerData.lastName}`,
              email: customerData.email,
            },
          },
        },
        redirect: 'if_required',
      });

      if (error) {
        console.error('Payment failed:', error);
        setPaymentStatus('failed');
        
        // Handle specific Stripe error types
        let errorMessage = "Your payment could not be processed. Please try again.";
        if (error.type === 'card_error') {
          errorMessage = error.message || "Your card was declined. Please check your payment details.";
        } else if (error.type === 'validation_error') {
          errorMessage = "Please check your payment information and try again.";
        } else if (error.type === 'api_connection_error') {
          errorMessage = "Unable to connect to payment processor. Please check your internet connection.";
        } else if (error.type === 'api_error') {
          errorMessage = "Payment service is temporarily unavailable. Please try again later.";
        }
        
        onError(errorMessage);
      } else if (paymentIntent && paymentIntent.status === 'succeeded') {
        setPaymentStatus('succeeded');
        toast({
          title: "Payment Successful!",
          description: `Welcome to ${plan.title}! Your 3-day free trial has started.`,
        });
        
        // Call onSuccess to handle popup close and redirect
        setTimeout(onSuccess, 1500);
      }
    } catch (error) {
      console.error('Payment error:', error);
      setPaymentStatus('failed');
      onError("An unexpected error occurred. Please try again.");
    } finally {
      setPaymentProcessing(false);
    }
  };

  // Show error state for Stripe initialization issues
  if (stripeError) {
    return (
      <div className="text-center py-12" data-testid="stripe-error">
        <AlertCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
        <h3 className="text-xl font-bold text-[#404040] mb-2">Payment Setup Error</h3>
        <p className="text-gray-600 mb-4">{stripeError}</p>
        <div className="text-sm text-gray-500 bg-gray-50 p-3 rounded-lg">
          <p>This appears to be a configuration issue.</p>
          <p className="mt-1">Please contact support if you continue to see this error.</p>
        </div>
      </div>
    );
  }

  // Show loading state while setting up payment
  if (isLoading || !clientSecret) {
    return (
      <div className="flex items-center justify-center py-12" data-testid="payment-loading">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-[#404040]" />
          <p className="text-gray-600">Setting up secure payment...</p>
        </div>
      </div>
    );
  }

  // Show success state
  if (paymentStatus === 'succeeded') {
    return (
      <div className="text-center py-12" data-testid="payment-success">
        <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
        <h3 className="text-2xl font-bold text-[#404040] mb-2">Payment Successful!</h3>
        <p className="text-gray-600 mb-4">
          Welcome to {plan.title}! Your 3-day free trial has started.
        </p>
        <p className="text-sm text-gray-500">
          Redirecting you to your dashboard...
        </p>
      </div>
    );
  }

  // Show payment form
  return (
    <form onSubmit={handleSubmit} className="space-y-6" data-testid="payment-form">
      {/* Plan Summary */}
      <div className="bg-gradient-to-r from-gray-50 to-[#eeeae3]/20 p-6 rounded-lg border border-gray-200">
        <div className="flex items-center justify-between mb-3">
          <div>
            <span className="font-bold text-[#404040] text-lg">{plan.title} Plan</span>
            {billingPeriod === 'annual' && priceInfo.savings > 0 && (
              <span className="ml-2 text-sm bg-green-100 text-green-700 px-2 py-1 rounded-full">
                Save ${priceInfo.savings}
              </span>
            )}
          </div>
          <div className="text-right">
            <div className="font-bold text-[#404040] text-xl">
              ${billingPeriod === 'annual' ? priceInfo.monthly : plan.price}
              <span className="text-sm font-normal text-gray-600">
                /{billingPeriod === 'annual' ? 'mo' : 'month'}
              </span>
            </div>
            {billingPeriod === 'annual' && (
              <div className="text-sm text-gray-600">
                Billed ${priceInfo.annual} annually
              </div>
            )}
          </div>
        </div>
        <div className="flex items-center text-sm text-green-700 bg-green-50 px-3 py-2 rounded-md">
          <CheckCircle className="h-4 w-4 mr-2" />
          <span className="font-medium">3-day free trial included</span>
        </div>
      </div>

      {/* Stripe Payment Element */}
      <div className="space-y-4">
        <div className="flex items-center space-x-2 mb-4">
          <CreditCard className="h-5 w-5 text-[#404040]" />
          <Label className="text-base font-medium text-[#404040]">Payment Information</Label>
        </div>
        <PaymentElement 
          id="payment-element"
          options={{
            layout: 'tabs',
            paymentMethodOrder: ['card'],
          }}
        />
      </div>

      {/* Submit Button */}
      <div className="space-y-4">
        <Button
          type="submit"
          disabled={!stripe || !elements || paymentProcessing || paymentStatus === 'processing'}
          className="w-full text-lg py-6 transform transition-all duration-300 bg-gradient-to-r from-[#404040] via-[#303030] to-[#404040] hover:from-[#303030] hover:via-[#404040] hover:to-[#303030] text-white shadow-lg hover:shadow-xl"
          data-testid="submit-payment"
        >
          {paymentProcessing || paymentStatus === 'processing' ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin mr-2" />
              Processing Payment...
            </>
          ) : (
            <>
              Start Free Trial - ${billingPeriod === 'annual' ? priceInfo.monthly : plan.price}/month
            </>
          )}
        </Button>

        {paymentStatus === 'failed' && (
          <div className="flex items-center justify-center text-red-600 bg-red-50 p-3 rounded-lg border border-red-200">
            <AlertCircle className="h-5 w-5 mr-2" />
            <span className="text-sm">Payment failed. Please check your details and try again.</span>
          </div>
        )}

        <div className="text-center">
          <p className="text-xs text-gray-500 flex items-center justify-center">
            <span className="mr-1">🔒</span>
            Secured by Stripe • Your payment information is encrypted
          </p>
        </div>
      </div>
    </form>
  );
}

// Main payment popup component
export default function PaymentPopup({ isOpen, onClose, plan, billingPeriod }: PaymentPopupProps) {
  const [currentStep, setCurrentStep] = useState<'customer-info' | 'payment'>('customer-info');
  const [customerData, setCustomerData] = useState<CustomerData | null>(null);
  const { toast } = useToast();

  // Get dynamic schema and default values based on plan
  const customerDataSchema = getCustomerDataSchema(plan.id);
  const getDefaultValues = () => {
    const base = {
      firstName: '',
      lastName: '',
      email: '',
      instagramHandle: '',
      website: ''
    };
    
    if (plan.id === 'creator') {
      return { ...base, location: '' };
    } else {
      return { ...base, businessName: '' };
    }
  };

  const form = useForm<CustomerData>({
    resolver: zodResolver(customerDataSchema),
    defaultValues: getDefaultValues()
  });

  // Reset form when popup closes
  useEffect(() => {
    if (!isOpen) {
      setCurrentStep('customer-info');
      setCustomerData(null);
      form.reset();
    }
  }, [isOpen, form]);

  const handleCustomerInfoSubmit = (data: CustomerData) => {
    setCustomerData(data);
    setCurrentStep('payment');
  };

  const handlePaymentSuccess = () => {
    // Close popup and redirect to dashboard
    onClose();
    setTimeout(() => {
      window.location.href = '/dashboard';
    }, 500);
  };

  const handlePaymentError = (error: string) => {
    toast({
      title: "Payment Failed",
      description: error,
      variant: "destructive",
    });
  };

  const handleBack = () => {
    setCurrentStep('customer-info');
    setCustomerData(null);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent 
        className="max-w-lg max-h-[90vh] overflow-y-auto border-0 bg-gradient-to-br from-violet-100/40 via-gray-100/60 to-violet-50/30 [&>button]:!hidden [&_button[aria-label*='Close']]:!hidden" 
        style={{
          boxShadow: '0 20px 40px rgba(139,69,195,0.15), 0 8px 16px rgba(107,114,128,0.1), inset 0 2px 4px rgba(255,255,255,0.3), inset 0 -2px 4px rgba(139,69,195,0.1)',
          backdropFilter: 'blur(8px)',
          background: 'linear-gradient(135deg, rgba(196,181,253,0.2), rgba(229,231,235,0.4), rgba(221,214,254,0.15))'
        }}
        data-testid="payment-popup"
      >
        <DialogHeader>
          <div className="relative flex items-center justify-center">
            <DialogTitle className="text-2xl font-black text-black font-heading text-center">
              {currentStep === 'customer-info' ? 'Start Your Free Trial' : 'Complete Your Subscription'}
            </DialogTitle>
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
              className="absolute right-0 h-8 w-8 p-0 hover:bg-black/10 rounded-full"
              data-testid="close-popup"
            >
              <X className="h-5 w-5 text-black" />
            </Button>
          </div>
        </DialogHeader>

        {currentStep === 'customer-info' ? (
          // Customer Information Step
          <div className="space-y-6">
            <div className="text-center">
              <h1 className="text-xl font-black text-black mb-2 font-heading">
                {plan.title} Plan
              </h1>
              {/* Plan-specific "Ideal for" text */}
              <div className="bg-gradient-to-r from-gray-50/80 to-[#eeeae3]/40 p-4 rounded-lg border border-gray-200/50">
                <p className="text-sm text-gray-600 font-medium">
                  {plan.id === 'creator' && "Ideal for content creators, stylists, and filmmakers"}
                  {plan.id === 'brand' && "Ideal for Beauty, Fashion, Lifestyle, Hotels, and brands who provide Products or Services"}
                  {plan.id === 'publisher' && "Ideal for digital magazines and online distributors"}
                </p>
              </div>
            </div>

            <form onSubmit={form.handleSubmit(handleCustomerInfoSubmit)} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Input
                    id="firstName"
                    {...form.register('firstName')}
                    placeholder="First Name"
                    className="border-gray-300 focus:border-[#404040] focus:ring-[#404040]"
                    data-testid="input-firstName"
                  />
                  {form.formState.errors.firstName && (
                    <p className="text-sm text-red-600 mt-1">
                      {form.formState.errors.firstName.message}
                    </p>
                  )}
                </div>
                <div>
                  <Input
                    id="lastName"
                    {...form.register('lastName')}
                    placeholder="Last Name"
                    className="border-gray-300 focus:border-[#404040] focus:ring-[#404040]"
                    data-testid="input-lastName"
                  />
                  {form.formState.errors.lastName && (
                    <p className="text-sm text-red-600 mt-1">
                      {form.formState.errors.lastName.message}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <Input
                  id="email"
                  type="email"
                  {...form.register('email')}
                  placeholder="Email Address"
                  className="border-gray-300 focus:border-[#404040] focus:ring-[#404040]"
                  data-testid="input-email"
                />
                {form.formState.errors.email && (
                  <p className="text-sm text-red-600 mt-1">
                    {form.formState.errors.email.message}
                  </p>
                )}
              </div>

              {/* Conditional fields based on plan type */}
              {plan.id === 'creator' ? (
                // Location dropdown for Creators
                <div>
                  <Select
                    onValueChange={(value) => form.setValue('location', value)}
                    defaultValue={form.watch('location')}
                  >
                    <SelectTrigger 
                      className="border-gray-300 focus:border-[#404040] focus:ring-[#404040]"
                      data-testid="select-location"
                    >
                      <SelectValue placeholder="Select your location" />
                    </SelectTrigger>
                    <SelectContent>
                      {countries.map((country) => (
                        <SelectItem key={country} value={country}>
                          {country}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {form.formState.errors.location && (
                    <p className="text-sm text-red-600 mt-1">
                      {form.formState.errors.location.message}
                    </p>
                  )}
                </div>
              ) : (
                // Company Name for Brands and Publishers
                <div>
                  <Input
                    id="businessName"
                    {...form.register('businessName')}
                    placeholder="Company Name"
                    className="border-gray-300 focus:border-[#404040] focus:ring-[#404040]"
                    data-testid="input-businessName"
                  />
                  {form.formState.errors.businessName && (
                    <p className="text-sm text-red-600 mt-1">
                      {form.formState.errors.businessName.message}
                    </p>
                  )}
                </div>
              )}

              <div>
                <Input
                  id="instagramHandle"
                  {...form.register('instagramHandle')}
                  placeholder="Instagram Handle (@username)"
                  className="border-gray-300 focus:border-[#404040] focus:ring-[#404040]"
                  data-testid="input-instagramHandle"
                />
                {form.formState.errors.instagramHandle && (
                  <p className="text-sm text-red-600 mt-1">
                    {form.formState.errors.instagramHandle.message}
                  </p>
                )}
              </div>

              <div>
                <Input
                  id="website"
                  {...form.register('website')}
                  placeholder="Website URL (https://...)"
                  className="border-gray-300 focus:border-[#404040] focus:ring-[#404040]"
                  data-testid="input-website"
                />
                {form.formState.errors.website && (
                  <p className="text-sm text-red-600 mt-1">
                    {form.formState.errors.website.message}
                  </p>
                )}
              </div>

              <Button
                type="submit"
                className="apply-now-3d text-white w-full text-lg py-6 mt-6"
                data-testid="continue-to-payment"
              >
                Continue
              </Button>
            </form>
          </div>
        ) : (
          // Payment Step
          <div className="space-y-6">
            {/* Back button */}
            <div className="flex items-center">
              <Button
                variant="ghost"
                onClick={handleBack}
                className="text-[#404040] hover:text-[#303030]"
                data-testid="back-to-customer-info"
              >
                ← Back to Customer Info
              </Button>
            </div>

            {/* Payment Form - Development or Production */}
            {customerData && (
              <>
                {isDevelopmentMode() ? (
                  <DevelopmentPaymentForm
                    plan={plan}
                    billingPeriod={billingPeriod}
                    customerData={customerData}
                    onSuccess={handlePaymentSuccess}
                  />
                ) : (
                  <Elements
                    stripe={stripePromise}
                    options={{
                      mode: 'subscription',
                      currency: 'usd',
                      appearance: {
                        theme: 'stripe',
                        variables: {
                          colorPrimary: '#404040',
                          borderRadius: '8px',
                        },
                      },
                    }}
                  >
                    <PaymentForm
                      plan={plan}
                      billingPeriod={billingPeriod}
                      customerData={customerData}
                      onSuccess={handlePaymentSuccess}
                      onError={handlePaymentError}
                    />
                  </Elements>
                )}
              </>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}