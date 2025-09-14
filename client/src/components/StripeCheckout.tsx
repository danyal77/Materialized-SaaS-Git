import { useState, useEffect } from 'react';
import {
  PaymentElement,
  useStripe,
  useElements
} from '@stripe/react-stripe-js';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import { useLocation } from 'wouter';

interface StripeCheckoutProps {
  plan: {
    id: string;
    name: string;
    price: number;
    billingPeriod: 'monthly' | 'annual';
  };
  customerData: {
    firstName: string;
    lastName: string;
    email: string;
    businessName?: string;
    businessType?: string;
  };
}

export default function StripeCheckout({ plan, customerData }: StripeCheckoutProps) {
  const stripe = useStripe();
  const elements = useElements();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  
  const [isLoading, setIsLoading] = useState(false);
  const [paymentProcessing, setPaymentProcessing] = useState(false);
  const [clientSecret, setClientSecret] = useState<string>('');
  const [paymentStatus, setPaymentStatus] = useState<'idle' | 'processing' | 'succeeded' | 'failed'>('idle');

  // Initialize payment intent
  useEffect(() => {
    const createPaymentIntent = async () => {
      setIsLoading(true);
      try {
        const response = await apiRequest('POST', '/api/create-subscription', {
          planId: plan.id,
          billingPeriod: plan.billingPeriod,
          customerData: {
            name: `${customerData.firstName} ${customerData.lastName}`,
            email: customerData.email,
            businessName: customerData.businessName,
            businessType: customerData.businessType,
          },
        });

        if (response.ok) {
          const data = await response.json();
          setClientSecret(data.clientSecret);
        } else {
          const errorData = await response.json();
          toast({
            title: "Setup Failed",
            description: errorData.message || "Failed to initialize payment",
            variant: "destructive",
          });
        }
      } catch (error) {
        console.error('Error creating payment intent:', error);
        toast({
          title: "Setup Failed",
          description: "Failed to initialize payment. Please try again.",
          variant: "destructive",
        });
      } finally {
        setIsLoading(false);
      }
    };

    createPaymentIntent();
  }, [plan, customerData]);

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
          return_url: `${window.location.origin}/subscribe/success`,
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
        toast({
          title: "Payment Failed",
          description: error.message || "Your payment could not be processed. Please try again.",
          variant: "destructive",
        });
      } else if (paymentIntent && paymentIntent.status === 'succeeded') {
        setPaymentStatus('succeeded');
        toast({
          title: "Payment Successful!",
          description: `Welcome to ${plan.name}! Your subscription is now active.`,
        });
        
        // Redirect to success page after a short delay
        setTimeout(() => {
          setLocation('/subscribe/success');
        }, 2000);
      }
    } catch (error) {
      console.error('Payment error:', error);
      setPaymentStatus('failed');
      toast({
        title: "Payment Error",
        description: "An unexpected error occurred. Please try again.",
        variant: "destructive",
      });
    } finally {
      setPaymentProcessing(false);
    }
  };

  // Show loading state while setting up payment
  if (isLoading || !clientSecret) {
    return (
      <div className="flex items-center justify-center py-12" data-testid="stripe-loading">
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
          Welcome to {plan.name}! Your subscription is now active.
        </p>
        <p className="text-sm text-gray-500">
          Redirecting you to your dashboard...
        </p>
      </div>
    );
  }

  // Show payment form
  return (
    <form onSubmit={handleSubmit} className="space-y-6" data-testid="stripe-payment-form">
      <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
        <div className="flex items-center justify-between mb-2">
          <span className="font-semibold text-[#404040]">{plan.name} Plan</span>
          <span className="font-bold text-[#404040]">
            ${plan.price}/{plan.billingPeriod === 'annual' ? 'year' : 'month'}
          </span>
        </div>
        <p className="text-sm text-gray-600">
          {plan.billingPeriod === 'annual' 
            ? 'Billed annually with 10% savings' 
            : 'Billed monthly'}
        </p>
      </div>

      <div className="space-y-4">
        <PaymentElement 
          id="payment-element"
          options={{
            layout: 'tabs',
          }}
        />
      </div>

      <div className="space-y-4">
        <Button
          type="submit"
          disabled={!stripe || !elements || paymentProcessing || paymentStatus === 'processing'}
          className="w-full text-lg py-6 transform transition-all duration-300 bg-gradient-to-r from-[#404040] via-[#303030] to-[#404040] hover:from-[#303030] hover:via-[#404040] hover:to-[#303030] text-white shadow-lg hover:shadow-xl"
          data-cta="true"
          data-testid="submit-payment"
        >
          {paymentProcessing || paymentStatus === 'processing' ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin mr-2" />
              Processing Payment...
            </>
          ) : (
            <>
              Subscribe to {plan.name} - ${plan.price}/{plan.billingPeriod === 'annual' ? 'year' : 'month'}
            </>
          )}
        </Button>

        {paymentStatus === 'failed' && (
          <div className="flex items-center justify-center text-red-600 bg-red-50 p-3 rounded-lg border border-red-200">
            <AlertCircle className="h-5 w-5 mr-2" />
            <span className="text-sm">Payment failed. Please check your payment details and try again.</span>
          </div>
        )}

        <div className="text-center">
          <p className="text-xs text-gray-500 flex items-center justify-center">
            <span className="mr-1">🔒</span>
            Your payment information is secure and encrypted
          </p>
        </div>
      </div>
    </form>
  );
}