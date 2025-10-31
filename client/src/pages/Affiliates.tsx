import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { 
  Users, 
  Plus, 
  Search, 
  Mail,
  DollarSign,
  TrendingUp,
  Crown,
  Building,
  Eye,
  Edit,
  Save,
  X,
  ExternalLink,
  Settings,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Filter,
  AlertCircle,
  CheckCircle2,
  Clock
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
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
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Separator } from "@/components/ui/separator";
import { Progress } from "@/components/ui/progress";
import { apiRequest } from "@/lib/queryClient";

// Import utility functions from shared schema
import {
  formatAudienceSize,
  extractInstagramHandle,
  decimalToPercentage,
  percentageToDecimal
} from "@shared/schema";

// Types for the data structures
interface BrandAffiliateRelationship {
  id: string;
  brandUserId: string;
  affiliateUserId: string;
  affiliateType: "creator" | "publisher";
  customCommissionRate?: string;
  relationshipStatus: "pending" | "active" | "inactive" | "terminated";
  totalSales: string;
  totalCommissionEarned: string;
  totalTransactions: number;
  lastSaleAt?: string;
  partnershipStartedAt?: string;
  notes?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  // Enriched data from backend
  affiliateUser: {
    id: string;
    username: string;
    email: string;
    userType: string;
    audienceSize?: number;
    socialMediaHandles?: any;
    businessName?: string;
    industry?: string;
    location?: string;
  };
  formatted: {
    audienceSize: string;
    totalSales: number;
    totalCommissionEarned: number;
    commissionRate?: number;
    conversionRate: string;
  };
}

interface BrandCommissionSettings {
  id?: string;
  brandUserId: string;
  defaultCreatorCommissionRate: string;
  defaultPublisherCommissionRate: string;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
  formatted: {
    defaultCreatorCommissionRate: number;
    defaultPublisherCommissionRate: number;
  };
}

type SortField = 'name' | 'audienceSize' | 'commissionRate' | 'totalSales' | 'totalCommissionEarned';
type SortDirection = 'asc' | 'desc';

export default function Affiliates() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Mock user data - in production this would come from auth context
  const currentUser = {
    id: "user-1",
    userType: "brand", // Change this to test role-based access
    profileType: "brand-retailer"
  };

  // State management
  const [searchTerm, setSearchTerm] = useState("");
  const [affiliateTypeFilter, setAffiliateTypeFilter] = useState<"all" | "creator" | "publisher">("all");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "pending" | "inactive" | "terminated">("all");
  const [sortField, setSortField] = useState<SortField>('name');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');
  
  // Commission editing state
  const [editingCommissionId, setEditingCommissionId] = useState<string | null>(null);
  const [editingCommissionValue, setEditingCommissionValue] = useState<number>(5);
  
  // Default commission settings state
  const [isDefaultSettingsDialogOpen, setIsDefaultSettingsDialogOpen] = useState(false);
  const [defaultCreatorRate, setDefaultCreatorRate] = useState<number>(5);
  const [defaultPublisherRate, setDefaultPublisherRate] = useState<number>(3);

  // Role-based access control
  const isBrandUser = currentUser.userType === "brand" || 
                      currentUser.profileType === "brand-retailer" ||
                      (currentUser.profileType && currentUser.profileType.includes("brand"));

  // Redirect non-brand users
  useEffect(() => {
    if (!isBrandUser) {
      toast({
        title: "Access Denied",
        description: "Only Brand users can access the Affiliates page.",
        variant: "destructive",
      });
      setLocation('/');
    }
  }, [isBrandUser, setLocation, toast]);

  // Fetch Brand Commission Settings
  const { data: commissionSettings, isLoading: isLoadingSettings } = useQuery({
    queryKey: ['/api/brand/commission-settings'],
    enabled: !!isBrandUser,
  });

  // Fetch Brand Affiliates
  const { data: affiliates, isLoading: isLoadingAffiliates, error: affiliatesError } = useQuery({
    queryKey: ['/api/brand/affiliates'],
    enabled: !!isBrandUser,
  });

  // Update default commission settings mutation
  const updateDefaultSettingsMutation = useMutation({
    mutationFn: async (settings: { defaultCreatorCommissionRate: number; defaultPublisherCommissionRate: number }) => {
      return await apiRequest('/api/brand/commission-settings', 'POST', {
        defaultCreatorCommissionRate: percentageToDecimal(settings.defaultCreatorCommissionRate),
        defaultPublisherCommissionRate: percentageToDecimal(settings.defaultPublisherCommissionRate)
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/brand/commission-settings'] });
      setIsDefaultSettingsDialogOpen(false);
      toast({
        title: "Settings Updated",
        description: "Default commission rates have been updated successfully.",
      });
    },
    onError: (error) => {
      toast({
        title: "Update Failed",
        description: error instanceof Error ? error.message : "Failed to update commission settings.",
        variant: "destructive",
      });
    },
  });

  // Update individual affiliate commission rate mutation
  const updateAffiliateCommissionMutation = useMutation({
    mutationFn: async ({ affiliateId, commissionRate }: { affiliateId: string; commissionRate: number }) => {
      return await apiRequest(`/api/brand/affiliates/${affiliateId}`, 'PUT', {
        customCommissionRate: percentageToDecimal(commissionRate)
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/brand/affiliates'] });
      setEditingCommissionId(null);
      toast({
        title: "Commission Updated",
        description: "Affiliate commission rate has been updated successfully.",
      });
    },
    onError: (error) => {
      toast({
        title: "Update Failed",
        description: error instanceof Error ? error.message : "Failed to update commission rate.",
        variant: "destructive",
      });
    },
  });

  // Set default values when settings load
  useEffect(() => {
    const settings = commissionSettings as BrandCommissionSettings;
    if (settings?.formatted) {
      setDefaultCreatorRate(settings.formatted.defaultCreatorCommissionRate);
      setDefaultPublisherRate(settings.formatted.defaultPublisherCommissionRate);
    }
  }, [commissionSettings]);

  // Handle sorting
  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const getSortIcon = (field: SortField) => {
    if (sortField !== field) return <ArrowUpDown className="w-4 h-4" />;
    return sortDirection === 'asc' ? <ArrowUp className="w-4 h-4" /> : <ArrowDown className="w-4 h-4" />;
  };

  // Filter and sort affiliates
  const affiliatesList = (affiliates as BrandAffiliateRelationship[]) || [];
  const filteredAndSortedAffiliates = affiliatesList
    .filter((affiliate: BrandAffiliateRelationship) => {
      const matchesSearch = affiliate.affiliateUser.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           affiliate.affiliateUser.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           affiliate.affiliateUser.businessName?.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesType = affiliateTypeFilter === "all" || affiliate.affiliateType === affiliateTypeFilter;
      const matchesStatus = statusFilter === "all" || affiliate.relationshipStatus === statusFilter;
      
      return matchesSearch && matchesType && matchesStatus;
    })
    .sort((a: BrandAffiliateRelationship, b: BrandAffiliateRelationship) => {
      let valueA: any;
      let valueB: any;
      
      switch (sortField) {
        case 'name':
          valueA = a.affiliateUser.username.toLowerCase();
          valueB = b.affiliateUser.username.toLowerCase();
          break;
        case 'audienceSize':
          valueA = a.affiliateUser.audienceSize || 0;
          valueB = b.affiliateUser.audienceSize || 0;
          break;
        case 'commissionRate':
          valueA = a.customCommissionRate ? parseFloat(a.customCommissionRate) : 0;
          valueB = b.customCommissionRate ? parseFloat(b.customCommissionRate) : 0;
          break;
        case 'totalSales':
          valueA = parseFloat(a.totalSales);
          valueB = parseFloat(b.totalSales);
          break;
        case 'totalCommissionEarned':
          valueA = parseFloat(a.totalCommissionEarned);
          valueB = parseFloat(b.totalCommissionEarned);
          break;
        default:
          return 0;
      }
      
      if (valueA < valueB) return sortDirection === 'asc' ? -1 : 1;
      if (valueA > valueB) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });

  // Handle commission editing
  const startEditingCommission = (affiliateId: string, currentRate?: string) => {
    setEditingCommissionId(affiliateId);
    const rate = currentRate ? decimalToPercentage(parseFloat(currentRate)) : 5;
    setEditingCommissionValue(rate);
  };

  const saveCommissionRate = (affiliateId: string) => {
    if (editingCommissionValue < 1 || editingCommissionValue > 50) {
      toast({
        title: "Invalid Rate",
        description: "Commission rate must be between 1% and 50%.",
        variant: "destructive",
      });
      return;
    }
    
    updateAffiliateCommissionMutation.mutate({
      affiliateId,
      commissionRate: editingCommissionValue
    });
  };

  const cancelEditingCommission = () => {
    setEditingCommissionId(null);
    setEditingCommissionValue(5);
  };

  const handleDefaultSettingsSave = () => {
    if (defaultCreatorRate < 1 || defaultCreatorRate > 50 || 
        defaultPublisherRate < 1 || defaultPublisherRate > 50) {
      toast({
        title: "Invalid Rates",
        description: "Commission rates must be between 1% and 50%.",
        variant: "destructive",
      });
      return;
    }

    updateDefaultSettingsMutation.mutate({
      defaultCreatorCommissionRate: defaultCreatorRate,
      defaultPublisherCommissionRate: defaultPublisherRate
    });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <Badge className="bg-green-100 text-green-800"><CheckCircle2 className="w-3 h-3 mr-1" />Active</Badge>;
      case 'pending':
        return <Badge className="bg-yellow-100 text-yellow-800"><Clock className="w-3 h-3 mr-1" />Pending</Badge>;
      case 'inactive':
        return <Badge className="bg-gray-100 text-gray-800">Inactive</Badge>;
      case 'terminated':
        return <Badge className="bg-red-100 text-red-800">Terminated</Badge>;
      default:
        return <Badge className="bg-gray-100 text-gray-800">{status}</Badge>;
    }
  };

  const getAffiliateTypeIcon = (type: string) => {
    return type === "creator" ? <Crown className="h-4 w-4" /> : <Building className="h-4 w-4" />;
  };

  const getInstagramLink = (socialMediaHandles: any) => {
    const handle = extractInstagramHandle(socialMediaHandles);
    if (!handle) return null;
    
    return (
      <a 
        href={`https://instagram.com/${handle}`}
        target="_blank"
        rel="noopener noreferrer"
        className="text-pink-600 hover:text-pink-800 flex items-center space-x-1"
        data-testid={`instagram-link-${handle}`}
      >
        <span>@{handle}</span>
        <ExternalLink className="w-3 h-3" />
      </a>
    );
  };

  // Loading states
  if (!isBrandUser) {
    return (
      <div className="min-h-screen bg-section flex items-center justify-center">
        <Card className="max-w-md mx-auto">
          <CardContent className="p-8 text-center">
            <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
            <h2 className="text-xl font-semibold mb-2">Access Restricted</h2>
            <p className="text-gray-600 mb-4">
              This page is only available to Brand users. Please contact your administrator if you believe this is an error.
            </p>
            <Button onClick={() => setLocation('/')} data-testid="button-return-home">
              Return to Dashboard
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isLoadingAffiliates || isLoadingSettings) {
    return (
      <div className="min-h-screen bg-section">
        <div className="max-w-7xl mx-auto p-8">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-1/4 mb-4"></div>
            <div className="h-4 bg-gray-200 rounded w-1/2 mb-8"></div>
            <div className="space-y-4">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="h-16 bg-gray-200 rounded"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Calculate summary metrics
  const totalAffiliates = filteredAndSortedAffiliates.length;
  const activeAffiliates = filteredAndSortedAffiliates.filter((a: BrandAffiliateRelationship) => a.relationshipStatus === 'active').length;
  const totalSales = filteredAndSortedAffiliates.reduce((sum: number, a: BrandAffiliateRelationship) => sum + parseFloat(a.totalSales), 0);
  const totalCommissions = filteredAndSortedAffiliates.reduce((sum: number, a: BrandAffiliateRelationship) => sum + parseFloat(a.totalCommissionEarned), 0);

  return (
    <div className="min-h-screen bg-section">
      <div className="max-w-7xl mx-auto p-8">
        {/* Page Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl lg:text-5xl font-black text-gray-900" data-testid="page-title">Brand Affiliates</h1>
            <p className="text-gray-600">Manage your affiliate partnerships and commission rates</p>
          </div>
          
          <div className="flex items-center space-x-4">
            <Dialog open={isDefaultSettingsDialogOpen} onOpenChange={setIsDefaultSettingsDialogOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" data-testid="button-default-settings">
                  <Settings className="w-4 h-4 mr-2" />
                  Default Rates
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-md">
                <DialogHeader>
                  <DialogTitle>Default Commission Settings</DialogTitle>
                  <DialogDescription>
                    Set default commission rates for new Creator and Publisher partnerships.
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="creator-rate" className="text-right flex items-center">
                      <Crown className="w-4 h-4 mr-2" />
                      Creators
                    </Label>
                    <div className="col-span-3 flex items-center space-x-2">
                      <Input
                        id="creator-rate"
                        type="number"
                        min="1"
                        max="50"
                        step="0.1"
                        value={defaultCreatorRate}
                        onChange={(e) => setDefaultCreatorRate(parseFloat(e.target.value) || 0)}
                        data-testid="input-default-creator-rate"
                      />
                      <span className="text-sm text-gray-500">%</span>
                    </div>
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="publisher-rate" className="text-right flex items-center">
                      <Building className="w-4 h-4 mr-2" />
                      Publishers
                    </Label>
                    <div className="col-span-3 flex items-center space-x-2">
                      <Input
                        id="publisher-rate"
                        type="number"
                        min="1"
                        max="50"
                        step="0.1"
                        value={defaultPublisherRate}
                        onChange={(e) => setDefaultPublisherRate(parseFloat(e.target.value) || 0)}
                        data-testid="input-default-publisher-rate"
                      />
                      <span className="text-sm text-gray-500">%</span>
                    </div>
                  </div>
                </div>
                <DialogFooter>
                  <Button 
                    onClick={handleDefaultSettingsSave}
                    disabled={updateDefaultSettingsMutation.isPending}
                    data-testid="button-save-default-settings"
                  >
                    {updateDefaultSettingsMutation.isPending ? 'Saving...' : 'Save Settings'}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>

            <Button data-testid="button-invite-affiliate">
              <Plus className="w-4 h-4 mr-2" />
              Invite Affiliate
            </Button>
          </div>
        </div>

        {/* Default Commission Settings Display */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center">
              <DollarSign className="text-brand-brown mr-2 h-5 w-5" />
              Current Default Commission Rates
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="text-center p-4 bg-purple-50 rounded-lg">
                <div className="flex items-center justify-center mb-2">
                  <Crown className="text-purple-600 h-6 w-6 mr-2" />
                  <h3 className="font-medium text-gray-900">Creator Partnerships</h3>
                </div>
                <p className="text-2xl font-bold text-purple-600" data-testid="display-creator-rate">
                  {(commissionSettings as BrandCommissionSettings)?.formatted?.defaultCreatorCommissionRate || 5}%
                </p>
                <p className="text-sm text-gray-600">Default commission rate</p>
              </div>
              <div className="text-center p-4 bg-blue-50 rounded-lg">
                <div className="flex items-center justify-center mb-2">
                  <Building className="text-blue-600 h-6 w-6 mr-2" />
                  <h3 className="font-medium text-gray-900">Publisher Partnerships</h3>
                </div>
                <p className="text-2xl font-bold text-blue-600" data-testid="display-publisher-rate">
                  {(commissionSettings as BrandCommissionSettings)?.formatted?.defaultPublisherCommissionRate || 3}%
                </p>
                <p className="text-sm text-gray-600">Default commission rate</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card data-testid="stat-total-affiliates">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Affiliates</p>
                  <p className="text-2xl font-bold text-gray-900">{totalAffiliates}</p>
                </div>
                <Users className="text-brand-brown h-8 w-8" />
              </div>
            </CardContent>
          </Card>

          <Card data-testid="stat-active-affiliates">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Active Partners</p>
                  <p className="text-2xl font-bold text-gray-900">{activeAffiliates}</p>
                </div>
                <CheckCircle2 className="text-green-600 h-8 w-8" />
              </div>
            </CardContent>
          </Card>

          <Card data-testid="stat-total-sales">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Sales</p>
                  <p className="text-2xl font-bold text-gray-900">${totalSales.toLocaleString()}</p>
                </div>
                <DollarSign className="text-brand-brown h-8 w-8" />
              </div>
            </CardContent>
          </Card>

          <Card data-testid="stat-total-commissions">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Commissions</p>
                  <p className="text-2xl font-bold text-gray-900">${totalCommissions.toLocaleString()}</p>
                </div>
                <TrendingUp className="text-brand-brown h-8 w-8" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Search and Filters */}
        <Card className="mb-8">
          <CardContent className="p-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center space-y-4 sm:space-y-0 sm:space-x-4">
              <div className="flex-1 relative min-w-0">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  placeholder="Search..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 search-typewriter"
                  style={{ color: "#000000", borderRadius: "30px" }}
                  data-testid="search-affiliates"
                />
              </div>
              
              <Select value={affiliateTypeFilter} onValueChange={(value: "all" | "creator" | "publisher") => setAffiliateTypeFilter(value)}>
                <SelectTrigger className="w-full sm:w-40 auth-select-no-hover" data-testid="filter-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="creator">Creators</SelectItem>
                  <SelectItem value="publisher">Publishers</SelectItem>
                </SelectContent>
              </Select>

              <Select value={statusFilter} onValueChange={(value: "all" | "active" | "pending" | "inactive" | "terminated") => setStatusFilter(value)}>
                <SelectTrigger className="w-full sm:w-40 auth-select-no-hover" data-testid="filter-status">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="inactive">Inactive</SelectItem>
                  <SelectItem value="terminated">Terminated</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Affiliates Table */}
        {filteredAndSortedAffiliates.length === 0 ? (
          <Card data-testid="empty-state">
            <CardContent className="p-12 text-center">
              <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No affiliates found</h3>
              <p className="text-gray-600 mb-6">
                {searchTerm || affiliateTypeFilter !== "all" || statusFilter !== "all"
                  ? 'Try adjusting your search or filters.'
                  : 'Invite your first affiliate partner to get started.'}
              </p>
              {!searchTerm && affiliateTypeFilter === "all" && statusFilter === "all" && (
                <Button data-testid="button-invite-first-affiliate">
                  <Plus className="w-4 h-4 mr-2" />
                  Invite Partner
                </Button>
              )}
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th 
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                        onClick={() => handleSort('name')}
                        data-testid="sort-name"
                      >
                        <div className="flex items-center space-x-1">
                          <span>Affiliate</span>
                          {getSortIcon('name')}
                        </div>
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Type
                      </th>
                      <th 
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                        onClick={() => handleSort('audienceSize')}
                        data-testid="sort-audience"
                      >
                        <div className="flex items-center space-x-1">
                          <span>Audience</span>
                          {getSortIcon('audienceSize')}
                        </div>
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Instagram
                      </th>
                      <th 
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                        onClick={() => handleSort('commissionRate')}
                        data-testid="sort-commission"
                      >
                        <div className="flex items-center space-x-1">
                          <span>Commission</span>
                          {getSortIcon('commissionRate')}
                        </div>
                      </th>
                      <th 
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                        onClick={() => handleSort('totalSales')}
                        data-testid="sort-sales"
                      >
                        <div className="flex items-center space-x-1">
                          <span>Total Sales</span>
                          {getSortIcon('totalSales')}
                        </div>
                      </th>
                      <th 
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                        onClick={() => handleSort('totalCommissionEarned')}
                        data-testid="sort-earned"
                      >
                        <div className="flex items-center space-x-1">
                          <span>Commission Earned</span>
                          {getSortIcon('totalCommissionEarned')}
                        </div>
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {filteredAndSortedAffiliates.map((affiliate: BrandAffiliateRelationship) => (
                      <tr key={affiliate.id} className="hover:bg-gray-50" data-testid={`affiliate-row-${affiliate.id}`}>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <Avatar className="h-10 w-10">
                              <AvatarImage src={`https://api.dicebear.com/7.x/initials/svg?seed=${affiliate.affiliateUser.username}`} />
                              <AvatarFallback>
                                {affiliate.affiliateUser.username.slice(0, 2).toUpperCase()}
                              </AvatarFallback>
                            </Avatar>
                            <div className="ml-4">
                              <div className="text-sm font-medium text-gray-900" data-testid="affiliate-name">
                                {affiliate.affiliateUser.businessName || affiliate.affiliateUser.username}
                              </div>
                              <div className="text-sm text-gray-500" data-testid="affiliate-email">
                                {affiliate.affiliateUser.email}
                              </div>
                              {affiliate.affiliateUser.location && (
                                <div className="text-xs text-gray-400">{affiliate.affiliateUser.location}</div>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap" data-testid="affiliate-type">
                          <div className="flex items-center space-x-1">
                            {getAffiliateTypeIcon(affiliate.affiliateType)}
                            <span className="text-sm capitalize">{affiliate.affiliateType}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900" data-testid="affiliate-audience">
                          {formatAudienceSize(affiliate.affiliateUser.audienceSize)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap" data-testid="affiliate-instagram">
                          {getInstagramLink(affiliate.affiliateUser.socialMediaHandles) || (
                            <span className="text-gray-400 text-sm">Not provided</span>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap" data-testid="affiliate-commission">
                          {editingCommissionId === affiliate.id ? (
                            <div className="flex items-center space-x-2">
                              <Input
                                type="number"
                                min="1"
                                max="50"
                                step="0.1"
                                value={editingCommissionValue}
                                onChange={(e) => setEditingCommissionValue(parseFloat(e.target.value) || 0)}
                                className="w-20 text-sm"
                                data-testid={`input-commission-${affiliate.id}`}
                              />
                              <span className="text-sm text-gray-500">%</span>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => saveCommissionRate(affiliate.id)}
                                disabled={updateAffiliateCommissionMutation.isPending}
                                data-testid={`button-save-commission-${affiliate.id}`}
                              >
                                <Save className="w-4 h-4" />
                              </Button>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={cancelEditingCommission}
                                data-testid={`button-cancel-commission-${affiliate.id}`}
                              >
                                <X className="w-4 h-4" />
                              </Button>
                            </div>
                          ) : (
                            <div className="flex items-center space-x-2">
                              <span className="text-sm font-medium">
                                {affiliate.customCommissionRate 
                                  ? `${decimalToPercentage(parseFloat(affiliate.customCommissionRate)).toFixed(1)}%`
                                  : 'Default'
                                }
                              </span>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => startEditingCommission(affiliate.id, affiliate.customCommissionRate)}
                                data-testid={`button-edit-commission-${affiliate.id}`}
                              >
                                <Edit className="w-4 h-4" />
                              </Button>
                            </div>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900" data-testid="affiliate-sales">
                          ${parseFloat(affiliate.totalSales).toLocaleString()}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900" data-testid="affiliate-earned">
                          ${parseFloat(affiliate.totalCommissionEarned).toLocaleString()}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap" data-testid="affiliate-status">
                          {getStatusBadge(affiliate.relationshipStatus)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}