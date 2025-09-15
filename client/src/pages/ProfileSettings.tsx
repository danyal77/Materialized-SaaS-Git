import { useState } from "react";
import { useUser } from "@/contexts/UserContext";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Switch } from "@/components/ui/switch";
import { 
  CreditCard, DollarSign, Settings, Trash2, LogOut, Download, 
  Plus, Check, X, Calendar, TrendingUp, AlertTriangle, Shield,
  Apple, Search, Filter, MoreHorizontal, ExternalLink, Banknote,
  Clock, CheckCircle, AlertCircle, Activity
} from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

// Mock data for development - in production, these would come from APIs
const mockPaymentMethods = [
  {
    id: "pm_1234",
    type: "card",
    brand: "visa",
    last4: "4242",
    exp_month: 12,
    exp_year: 2025,
    isDefault: true
  },
  {
    id: "pm_5678",
    type: "card", 
    brand: "mastercard",
    last4: "8888",
    exp_month: 6,
    exp_year: 2026,
    isDefault: false
  }
];

const mockSubscriptionData = {
  currentPlan: "brand",
  planName: "Brand",
  price: 249,
  billingCycle: "monthly",
  nextBilling: "2025-02-13",
  status: "active",
  features: [
    "Unlimited video uploads",
    "Advanced analytics",
    "Product integration",
    "Affiliate management",
    "Priority support"
  ]
};

const mockPayouts = [
  {
    id: "payout_1",
    amount: 125.50,
    date: "2025-01-08",
    status: "completed",
    description: "Affiliate commission - Q4 2024",
    method: "Stripe Transfer"
  },
  {
    id: "payout_2", 
    amount: 89.25,
    date: "2024-12-15",
    status: "completed",
    description: "Referral bonus",
    method: "Stripe Transfer"
  },
  {
    id: "payout_3",
    amount: 234.75,
    date: "2024-11-30",
    status: "completed", 
    description: "Affiliate commission - Q3 2024",
    method: "Stripe Transfer"
  }
];

const planDetails = {
  creator: { name: "Creator", price: 129, description: "Perfect for content creators and filmmakers" },
  brand: { name: "Brand", price: 249, description: "Ideal for brands and retailers" },
  publisher: { name: "Publisher", price: 499, description: "Built for publishers and media companies" }
};

export default function ProfileSettings() {
  const { user, isLoading: userLoading } = useUser();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("billing");
  const [isAddingPaymentMethod, setIsAddingPaymentMethod] = useState(false);
  const [payoutFilter, setPayoutFilter] = useState("all");

  // Add payout data query
  const { data: payoutsData, isLoading: isPayoutsLoading } = useQuery({
    queryKey: ["/api/dashboard/payouts"],
  }) as { data: any, isLoading: boolean };

  // Helper function for currency formatting
  const formatCurrency = (amount: string | number) => {
    const numAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
    }).format(numAmount);
  };
  const [payoutSearch, setPayoutSearch] = useState("");

  // Billing Section Component
  const BillingSection = () => (
    <div className="space-y-6">
      {/* Current Payment Methods */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CreditCard className="w-5 h-5" />
            Payment Methods
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {mockPaymentMethods.map((method) => (
            <div key={method.id} className="flex items-center justify-between p-4 border rounded-lg">
              <div className="flex items-center gap-3">
                <div className="w-10 h-6 bg-gray-200 rounded flex items-center justify-center text-xs font-medium">
                  {method.brand.toUpperCase()}
                </div>
                <div>
                  <p className="font-medium">•••• •••• •••• {method.last4}</p>
                  <p className="text-sm text-gray-500">Expires {method.exp_month}/{method.exp_year}</p>
                </div>
                {method.isDefault && (
                  <Badge variant="secondary" className="ml-2">Default</Badge>
                )}
              </div>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="sm" data-testid={`payment-method-menu-${method.id}`}>
                    <MoreHorizontal className="w-4 h-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  {!method.isDefault && (
                    <DropdownMenuItem>Set as Default</DropdownMenuItem>
                  )}
                  <DropdownMenuItem>Edit</DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem className="text-red-600">Remove</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          ))}
          
          {/* Add Payment Method */}
          <Button 
            variant="outline" 
            className="w-full border-dashed"
            onClick={() => setIsAddingPaymentMethod(true)}
            data-testid="button-add-payment-method"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Payment Method
          </Button>
        </CardContent>
      </Card>

      {/* Apple Pay */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Apple className="w-5 h-5" />
            Apple Pay
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Apple Pay</p>
              <p className="text-sm text-gray-500">Quick and secure payments</p>
            </div>
            <Switch defaultChecked data-testid="switch-apple-pay" />
          </div>
        </CardContent>
      </Card>
    </div>
  );

  // Subscription Section Component
  const SubscriptionSection = () => (
    <div className="space-y-6">
      {/* Current Plan */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5" />
            Current Plan
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xl font-semibold">{mockSubscriptionData.planName}</h3>
              <p className="text-gray-500">{planDetails[mockSubscriptionData.currentPlan as keyof typeof planDetails]?.description}</p>
            </div>
            <div className="text-right">
              <p className="text-2xl font-bold">${mockSubscriptionData.price}</p>
              <p className="text-sm text-gray-500">per month</p>
            </div>
          </div>
          
          <Separator />
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="text-sm text-gray-500">Status</Label>
              <p className="font-medium capitalize">{mockSubscriptionData.status}</p>
            </div>
            <div>
              <Label className="text-sm text-gray-500">Next Billing</Label>
              <p className="font-medium">{new Date(mockSubscriptionData.nextBilling).toLocaleDateString()}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Plan Features */}
      <Card>
        <CardHeader>
          <CardTitle>Plan Features</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2">
            {mockSubscriptionData.features.map((feature, index) => (
              <li key={index} className="flex items-center gap-2">
                <Check className="w-4 h-4 text-green-600" />
                <span>{feature}</span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      {/* Plan Options */}
      <Card>
        <CardHeader>
          <CardTitle>Available Plans</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {Object.entries(planDetails).map(([key, plan]) => (
            <div key={key} className={`p-4 border rounded-lg ${mockSubscriptionData.currentPlan === key ? 'border-[#404040] bg-[#404040]/5' : ''}`}>
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-semibold">{plan.name}</h4>
                  <p className="text-sm text-gray-500">{plan.description}</p>
                </div>
                <div className="text-right">
                  <p className="text-lg font-bold">${plan.price}</p>
                  <p className="text-sm text-gray-500">per month</p>
                </div>
              </div>
              {mockSubscriptionData.currentPlan === key ? (
                <Badge className="mt-2 bg-[#404040]">Current Plan</Badge>
              ) : (
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="mt-2"
                  data-testid={`button-upgrade-${key}`}
                >
                  {plan.price > planDetails[mockSubscriptionData.currentPlan as keyof typeof planDetails].price ? 'Upgrade' : 'Downgrade'}
                </Button>
              )}
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );

  // Comprehensive Payouts Section Component
  const PayoutsSection = () => {
    return (
      <div className="space-y-6">
        {isPayoutsLoading ? (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="bg-white rounded-lg p-4 animate-pulse" data-testid="payout-loading-card">
                  <div className="h-4 bg-gray-200 rounded mb-2"></div>
                  <div className="h-8 bg-gray-200 rounded mb-1"></div>
                  <div className="h-3 bg-gray-200 rounded w-3/4"></div>
                </div>
              ))}
            </div>
          </div>
        ) : payoutsData?.success ? (
          <>
            {/* Payout Status Cards */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <Card data-testid="available-balance-card">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
                      <Banknote className="w-4 h-4 text-gray-600" />
                    </div>
                    <Badge 
                      className={`text-xs ${
                        payoutsData.data.currentStatus.isEligibleForPayout 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-gray-100 text-gray-600'
                      }`}
                    >
                      {payoutsData.data.currentStatus.isEligibleForPayout ? 'Ready' : 'Pending'}
                    </Badge>
                  </div>
                  <div className="text-2xl font-bold text-[#404040]" data-testid="available-balance">
                    {formatCurrency(payoutsData.data.currentStatus.availableBalance)}
                  </div>
                  <p className="text-xs text-gray-600">Available Balance</p>
                </CardContent>
              </Card>

              <Card data-testid="next-payout-card">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
                      <Clock className="w-4 h-4 text-gray-600" />
                    </div>
                    <Badge className="bg-blue-100 text-blue-800 text-xs">Next</Badge>
                  </div>
                  <div className="text-2xl font-bold text-gray-700" data-testid="next-payout-date">
                    {payoutsData.data.currentStatus.nextPayoutDate 
                      ? new Date(payoutsData.data.currentStatus.nextPayoutDate).toLocaleDateString()
                      : 'N/A'
                    }
                  </div>
                  <p className="text-xs text-gray-600">Next Payout Date</p>
                </CardContent>
              </Card>

              <Card data-testid="lifetime-payouts-card">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
                      <CreditCard className="w-4 h-4 text-gray-600" />
                    </div>
                    <Badge className="bg-purple-100 text-purple-800 text-xs">Total</Badge>
                  </div>
                  <div className="text-2xl font-bold text-gray-700" data-testid="total-paid-out">
                    {formatCurrency(payoutsData.data.metrics.totalPaidOut)}
                  </div>
                  <p className="text-xs text-gray-600">Total Paid Out</p>
                </CardContent>
              </Card>
            </div>

            {/* Payout Eligibility Status */}
            <Card>
              <CardContent className="p-4">
                <h4 className="font-semibold text-[#404040] mb-3 flex items-center gap-2">
                  <Activity className="w-4 h-4" />
                  Payout Eligibility Status
                </h4>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">
                      Minimum payout threshold: {formatCurrency(payoutsData.data.currentStatus.minPayoutThreshold)}
                    </p>
                    <p className="text-lg font-semibold text-gray-900 mt-1">
                      {payoutsData.data.currentStatus.isEligibleForPayout 
                        ? `Ready for payout: ${formatCurrency(payoutsData.data.currentStatus.estimatedPayoutAmount)}`
                        : `Need ${formatCurrency(parseFloat(payoutsData.data.currentStatus.minPayoutThreshold) - parseFloat(payoutsData.data.currentStatus.availableBalance))} more to qualify`
                      }
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {payoutsData.data.currentStatus.isEligibleForPayout ? (
                      <CheckCircle className="w-8 h-8 text-green-600" />
                    ) : (
                      <Clock className="w-8 h-8 text-gray-400" />
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Payout History */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CreditCard className="w-4 h-4" />
                  Payout History ({payoutsData.data.payoutHistory?.length || 0})
                </CardTitle>
              </CardHeader>
              <CardContent>
                {payoutsData.data.payoutHistory?.length > 0 ? (
                  <div className="space-y-4 max-h-96 overflow-y-auto">
                    {payoutsData.data.payoutHistory.slice(0, 10).map((payout: any) => (
                      <div key={payout.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg" data-testid={`payout-${payout.id}`}>
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <h5 className="font-medium text-gray-900">{formatCurrency(payout.amount)}</h5>
                            <Badge 
                              className={`text-xs ${
                                payout.status === 'completed' 
                                  ? 'bg-green-100 text-green-800' 
                                  : 'bg-yellow-100 text-yellow-800'
                              }`}
                            >
                              {payout.status === 'completed' ? 'Completed' : 'Processing'}
                            </Badge>
                          </div>
                          <div className="flex items-center gap-4 mt-1">
                            <div className="text-sm text-gray-600">
                              Initiated: {new Date(payout.initiatedAt).toLocaleDateString()}
                            </div>
                            {payout.completedAt && (
                              <div className="text-sm text-gray-600">
                                Completed: {new Date(payout.completedAt).toLocaleDateString()}
                              </div>
                            )}
                            <div className="text-sm text-gray-600">
                              Method: {payout.method === 'stripe_transfer' ? 'Bank Transfer' : payout.method}
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          {payout.status === 'completed' ? (
                            <CheckCircle className="w-5 h-5 text-green-600" />
                          ) : (
                            <Clock className="w-5 h-5 text-yellow-500" />
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8" data-testid="no-payout-history">
                    <CreditCard className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No Payout History</h3>
                    <p className="text-gray-500">
                      Your first payout will appear here once you reach the minimum threshold.
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </>
        ) : (
          <div className="text-center py-8" data-testid="payout-error">
            <AlertCircle className="h-12 w-12 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Unable to Load Payout Data</h3>
            <p className="text-gray-500">
              There was an issue loading your payout information. Please try again later.
            </p>
          </div>
        )}
      </div>
    );
  };

  // Account Section Component
  const AccountSection = () => (
    <div className="space-y-6">
      {/* Account Info */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="w-5 h-5" />
            Account Information
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-4">
            <Avatar className="w-16 h-16">
              <AvatarImage src={user?.avatarUrl || undefined} alt={user?.username || "User"} />
              <AvatarFallback className="bg-[#404040] text-white text-lg">
                {user?.username?.charAt(0).toUpperCase() || 'U'}
              </AvatarFallback>
            </Avatar>
            <div>
              <p className="font-semibold">{user?.businessName || user?.username}</p>
              <p className="text-gray-500">{user?.email}</p>
              <Badge variant="secondary">{user?.userType?.charAt(0).toUpperCase()}{user?.userType?.slice(1)}</Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Data Export */}
      <Card>
        <CardHeader>
          <CardTitle>Data Export</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-gray-600 mb-4">
            Download a copy of your account data including videos, products, and analytics.
          </p>
          <Button variant="outline" data-testid="button-export-data">
            <Download className="w-4 h-4 mr-2" />
            Export My Data
          </Button>
        </CardContent>
      </Card>

      {/* Logout */}
      <Card>
        <CardHeader>
          <CardTitle>Session Management</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-gray-600 mb-4">
            Sign out of your account on this device.
          </p>
          <Button variant="outline" data-testid="button-logout">
            <LogOut className="w-4 h-4 mr-2" />
            Logout
          </Button>
        </CardContent>
      </Card>

      {/* Danger Zone */}
      <Card className="border-red-200">
        <CardHeader>
          <CardTitle className="text-red-600 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5" />
            Danger Zone
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Alert className="mb-4">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              Account deletion is permanent and cannot be undone. All your data will be permanently removed.
            </AlertDescription>
          </Alert>
          
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive" data-testid="button-delete-account">
                <Trash2 className="w-4 h-4 mr-2" />
                Delete Account
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                <AlertDialogDescription>
                  This action cannot be undone. This will permanently delete your account
                  and remove all your data from our servers, including:
                  <ul className="list-disc list-inside mt-2 space-y-1">
                    <li>All videos and content</li>
                    <li>Product listings and data</li>
                    <li>Analytics and reports</li>
                    <li>Subscription and billing information</li>
                  </ul>
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction className="bg-red-600 hover:bg-red-700">
                  Yes, delete my account
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </CardContent>
      </Card>
    </div>
  );

  if (userLoading) {
    return (
      <div className="min-h-screen bg-section p-8">
        <div className="max-w-4xl mx-auto">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-gray-200 rounded w-1/3"></div>
            <div className="h-64 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-section p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="font-black text-gray-900 mb-2" data-testid="page-title">
            Profile Settings
          </h1>
          <p className="text-gray-600">
            Manage your billing, subscription, payouts, and account settings.
          </p>
        </div>

        {/* Tabbed Interface */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="billing" data-testid="tab-billing">
              <CreditCard className="w-4 h-4 mr-2" />
              Billing
            </TabsTrigger>
            <TabsTrigger value="subscription" data-testid="tab-subscription">
              <TrendingUp className="w-4 h-4 mr-2" />
              Subscription
            </TabsTrigger>
            <TabsTrigger value="payouts" data-testid="tab-payouts">
              <DollarSign className="w-4 h-4 mr-2" />
              Payouts
            </TabsTrigger>
            <TabsTrigger value="account" data-testid="tab-account">
              <Settings className="w-4 h-4 mr-2" />
              Account
            </TabsTrigger>
          </TabsList>

          <TabsContent value="billing">
            <BillingSection />
          </TabsContent>

          <TabsContent value="subscription">
            <SubscriptionSection />
          </TabsContent>

          <TabsContent value="payouts">
            <PayoutsSection />
          </TabsContent>

          <TabsContent value="account">
            <AccountSection />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}