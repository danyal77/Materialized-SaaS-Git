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
  Apple, Search, Filter, MoreHorizontal, ExternalLink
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

  // Payouts Section Component
  const PayoutsSection = () => {
    const filteredPayouts = mockPayouts.filter(payout => {
      const matchesFilter = payoutFilter === "all" || payout.status === payoutFilter;
      const matchesSearch = payout.description.toLowerCase().includes(payoutSearch.toLowerCase());
      return matchesFilter && matchesSearch;
    });

    const totalEarnings = mockPayouts.reduce((sum, payout) => sum + payout.amount, 0);

    return (
      <div className="space-y-6">
        {/* Earnings Summary */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="w-5 h-5" />
              Earnings Summary
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-sm text-gray-500">Total Earnings</Label>
                <p className="text-2xl font-bold">${totalEarnings.toFixed(2)}</p>
              </div>
              <div>
                <Label className="text-sm text-gray-500">This Month</Label>
                <p className="text-2xl font-bold">$125.50</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Filters and Search */}
        <Card>
          <CardHeader>
            <CardTitle>Payout History</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <Input
                    placeholder="Search payouts..."
                    value={payoutSearch}
                    onChange={(e) => setPayoutSearch(e.target.value)}
                    className="pl-10"
                    data-testid="input-payout-search"
                  />
                </div>
              </div>
              <Select value={payoutFilter} onValueChange={setPayoutFilter}>
                <SelectTrigger className="w-32" data-testid="select-payout-filter">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="failed">Failed</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Payout List */}
            <div className="space-y-2">
              {filteredPayouts.map((payout) => (
                <div key={payout.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex-1">
                    <p className="font-medium">{payout.description}</p>
                    <p className="text-sm text-gray-500">
                      {new Date(payout.date).toLocaleDateString()} • {payout.method}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold">${payout.amount.toFixed(2)}</p>
                    <Badge 
                      variant={payout.status === "completed" ? "default" : "secondary"}
                      className={payout.status === "completed" ? "bg-green-600" : ""}
                    >
                      {payout.status}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>

            {filteredPayouts.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                <DollarSign className="w-12 h-12 mx-auto mb-2 opacity-50" />
                <p>No payouts found matching your criteria</p>
              </div>
            )}
          </CardContent>
        </Card>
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