import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Link } from "wouter";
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
  Trash2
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
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import type { Affiliate, InsertAffiliate } from "@shared/schema";

export default function Affiliates() {
  const [searchTerm, setSearchTerm] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [newAffiliate, setNewAffiliate] = useState<Partial<InsertAffiliate>>({
    name: "",
    email: "",
    type: "talent",
    commissionRate: "",
  });
  
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: affiliates, isLoading } = useQuery({
    queryKey: ['/api/affiliates'],
  });

  const createAffiliateMutation = useMutation({
    mutationFn: async (affiliateData: InsertAffiliate) => {
      const response = await fetch('/api/affiliates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(affiliateData),
      });
      if (!response.ok) throw new Error('Failed to create affiliate');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/affiliates'] });
      setIsCreateDialogOpen(false);
      setNewAffiliate({
        name: "",
        email: "",
        type: "talent",
        commissionRate: "",
      });
      toast({
        title: "Affiliate created",
        description: "The affiliate partner has been successfully added.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create affiliate partner.",
        variant: "destructive",
      });
    },
  });

  const filteredAffiliates = affiliates?.filter((affiliate: Affiliate) => {
    const matchesSearch = affiliate.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         affiliate.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = typeFilter === "all" || affiliate.type === typeFilter;
    
    return matchesSearch && matchesType;
  }) || [];

  const handleCreateAffiliate = () => {
    if (!newAffiliate.name || !newAffiliate.email || !newAffiliate.commissionRate) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      return;
    }

    createAffiliateMutation.mutate({
      name: newAffiliate.name,
      email: newAffiliate.email,
      type: newAffiliate.type || "talent",
      commissionRate: newAffiliate.commissionRate,
    });
  };

  const getAffiliateTypeIcon = (type: string) => {
    return type === "talent" ? <Crown className="h-4 w-4" /> : <Building className="h-4 w-4" />;
  };

  const getAffiliateTypeBadge = (type: string) => {
    return type === "talent" 
      ? <Badge className="bg-purple-100 text-purple-800">A-Z Talent</Badge>
      : <Badge className="bg-blue-100 text-blue-800">Distributor</Badge>;
  };

  const totalSales = affiliates?.reduce((sum: number, a: Affiliate) => sum + parseFloat(a.totalSales), 0) || 0;
  const totalCommissions = affiliates?.reduce((sum: number, a: Affiliate) => sum + parseFloat(a.totalCommission), 0) || 0;
  const activeAffiliates = affiliates?.filter((a: Affiliate) => a.isActive).length || 0;

  if (isLoading) {
    return <div className="flex items-center justify-center min-h-screen" data-testid="loading-spinner">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-section">
      {/* Navigation Header */}
      <nav className="bg-section-contrast border-b border-gray-200 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-8">
            <Link href="/" className="flex items-center space-x-3">
              <img 
                src="data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHZpZXdCb3g9IjAgMCA0MCA0MCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3Qgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiBmaWxsPSIjMDAwMDAwIi8+Cjx0ZXh0IHg9IjIwIiB5PSIyNCIgZm9udC1mYW1pbHk9IkFpbGVyb24iIGZvbnQtc2l6ZT0iOCIgZmlsbD0iI2ZmZmZmZiIgdGV4dC1hbmNob3I9Im1pZGRsZSI+TTwvdGV4dD4KPHN2Zz4K" 
                alt="Materialized Logo" 
                className="w-10 h-10"
                data-testid="logo"
              />
              <span className="text-xl font-heading font-semibold text-gray-900">MATERIALIZED</span>
            </Link>
            
            <div className="hidden md:flex space-x-6">
              <Link href="/" className="text-gray-600 hover:text-brand-brown transition-colors" data-testid="nav-dashboard">Dashboard</Link>
              <Link href="/videos" className="text-gray-600 hover:text-brand-brown transition-colors" data-testid="nav-videos">Videos</Link>
              <Link href="/products" className="text-gray-600 hover:text-brand-brown transition-colors" data-testid="nav-products">Products</Link>
              <Link href="/analytics" className="text-gray-600 hover:text-brand-brown transition-colors" data-testid="nav-analytics">Analytics</Link>
              <Link href="/affiliates" className="text-gray-900 hover:text-brand-brown transition-colors font-medium" data-testid="nav-affiliates">Affiliates</Link>
            </div>
          </div>
          
          <div className="w-8 h-8 bg-gray-300 rounded-full" data-testid="user-avatar"></div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Page Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-heading font-bold text-gray-900" data-testid="page-title">Affiliate Partners</h1>
            <p className="text-gray-600">Manage commission tiers and track performance</p>
          </div>
          
          <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button className="btn-materialized" data-testid="button-add-affiliate">
                <Plus className="w-4 h-4 mr-2" />
                Add Partner
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>Add New Affiliate Partner</DialogTitle>
                <DialogDescription>
                  Create a new affiliate partnership
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="name" className="text-right">Name *</Label>
                  <Input
                    id="name"
                    value={newAffiliate.name}
                    onChange={(e) => setNewAffiliate({ ...newAffiliate, name: e.target.value })}
                    className="col-span-3"
                    data-testid="input-affiliate-name"
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="email" className="text-right">Email *</Label>
                  <Input
                    id="email"
                    type="email"
                    value={newAffiliate.email}
                    onChange={(e) => setNewAffiliate({ ...newAffiliate, email: e.target.value })}
                    className="col-span-3"
                    data-testid="input-affiliate-email"
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="type" className="text-right">Type *</Label>
                  <Select 
                    value={newAffiliate.type} 
                    onValueChange={(value) => setNewAffiliate({ ...newAffiliate, type: value as "talent" | "distributor" })}
                  >
                    <SelectTrigger className="col-span-3" data-testid="select-affiliate-type">
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="talent">A-Z Talent (10%)</SelectItem>
                      <SelectItem value="distributor">Distributor (2%)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="commissionRate" className="text-right">Commission *</Label>
                  <Input
                    id="commissionRate"
                    type="number"
                    step="0.01"
                    max="1"
                    min="0"
                    placeholder="0.10 for 10%"
                    value={newAffiliate.commissionRate}
                    onChange={(e) => setNewAffiliate({ ...newAffiliate, commissionRate: e.target.value })}
                    className="col-span-3"
                    data-testid="input-affiliate-commission"
                  />
                </div>
              </div>
              <DialogFooter>
                <Button 
                  onClick={handleCreateAffiliate}
                  className="btn-materialized"
                  disabled={createAffiliateMutation.isPending}
                  data-testid="button-create-affiliate"
                >
                  {createAffiliateMutation.isPending ? 'Creating...' : 'Create Partner'}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        {/* Commission Structure */}
        <Card className="mb-8" data-testid="commission-structure">
          <CardHeader>
            <CardTitle className="flex items-center">
              <DollarSign className="text-brand-brown mr-2 h-5 w-5" />
              Commission Structure
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="bg-brand-lighter p-6 rounded-lg">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="text-center">
                  <div className="flex items-center justify-center mb-2">
                    <Crown className="text-brand-brown h-6 w-6 mr-2" />
                    <h3 className="font-medium text-gray-900">A-Z Talent Partners</h3>
                  </div>
                  <p className="text-2xl font-bold text-brand-brown">10%</p>
                  <p className="text-sm text-gray-600">Commission Rate</p>
                </div>
                <div className="text-center">
                  <div className="flex items-center justify-center mb-2">
                    <Building className="text-brand-brown h-6 w-6 mr-2" />
                    <h3 className="font-medium text-gray-900">Distributor Partners</h3>
                  </div>
                  <p className="text-2xl font-bold text-brand-brown">2%</p>
                  <p className="text-sm text-gray-600">Commission Rate</p>
                </div>
                <div className="text-center">
                  <div className="flex items-center justify-center mb-2">
                    <TrendingUp className="text-brand-brown h-6 w-6 mr-2" />
                    <h3 className="font-medium text-gray-900">Total Payouts</h3>
                  </div>
                  <p className="text-2xl font-bold text-brand-brown">${totalCommissions.toLocaleString()}</p>
                  <p className="text-sm text-gray-600">This Month</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card data-testid="stat-active-affiliates">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Active Partners</p>
                  <p className="text-2xl font-bold text-gray-900">{activeAffiliates}</p>
                </div>
                <Users className="text-brand-brown h-8 w-8" />
              </div>
              <p className="text-sm text-gray-500 mt-2">Total partnerships</p>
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
              <p className="text-sm text-green-600 mt-2">↗ 15% from last month</p>
            </CardContent>
          </Card>

          <Card data-testid="stat-pending-payouts">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Pending Payouts</p>
                  <p className="text-2xl font-bold text-gray-900">$3,247</p>
                </div>
                <TrendingUp className="text-brand-brown h-8 w-8" />
              </div>
              <p className="text-sm text-gray-500 mt-2">Ready for payment</p>
            </CardContent>
          </Card>
        </div>

        {/* Search and Filters */}
        <Card className="mb-8">
          <CardContent className="p-6">
            <div className="flex items-center space-x-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  placeholder="Search affiliates..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                  data-testid="search-affiliates"
                />
              </div>
              
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger className="w-40" data-testid="filter-type">
                  <SelectValue placeholder="All Types" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="talent">A-Z Talent</SelectItem>
                  <SelectItem value="distributor">Distributor</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Affiliates Table */}
        {filteredAffiliates.length === 0 ? (
          <Card data-testid="empty-state">
            <CardContent className="p-12 text-center">
              <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No affiliate partners found</h3>
              <p className="text-gray-600 mb-6">
                {searchTerm || typeFilter !== "all" 
                  ? 'Try adjusting your search or filters.' 
                  : 'Add your first affiliate partner to get started.'}
              </p>
              {!searchTerm && typeFilter === "all" && (
                <Button 
                  onClick={() => setIsCreateDialogOpen(true)}
                  className="btn-materialized"
                  data-testid="button-add-first-affiliate"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add Partner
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
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Partner
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Type
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Sales
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Commission
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {filteredAffiliates.map((affiliate: Affiliate) => (
                      <tr key={affiliate.id} className="hover:bg-gray-50" data-testid={`affiliate-row-${affiliate.id}`}>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <Avatar className="h-10 w-10">
                              <AvatarImage src={`https://api.dicebear.com/7.x/initials/svg?seed=${affiliate.name}`} />
                              <AvatarFallback>
                                {affiliate.name.split(' ').map(n => n[0]).join('')}
                              </AvatarFallback>
                            </Avatar>
                            <div className="ml-4">
                              <div className="text-sm font-medium text-gray-900" data-testid="affiliate-name">
                                {affiliate.name}
                              </div>
                              <div className="text-sm text-gray-500" data-testid="affiliate-email">
                                {affiliate.email}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap" data-testid="affiliate-type">
                          {getAffiliateTypeBadge(affiliate.type)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900" data-testid="affiliate-sales">
                          ${parseFloat(affiliate.totalSales).toLocaleString()}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900" data-testid="affiliate-commission">
                          ${parseFloat(affiliate.totalCommission).toLocaleString()}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <Badge className={affiliate.isActive ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"} data-testid="affiliate-status">
                            {affiliate.isActive ? "Active" : "Inactive"}
                          </Badge>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <div className="flex items-center space-x-2">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8"
                              data-testid={`button-view-${affiliate.id}`}
                            >
                              <Eye className="h-4 w-4 text-gray-400 hover:text-brand-brown" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8"
                              data-testid={`button-edit-${affiliate.id}`}
                            >
                              <Edit className="h-4 w-4 text-gray-400 hover:text-brand-brown" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8"
                              data-testid={`button-delete-${affiliate.id}`}
                            >
                              <Trash2 className="h-4 w-4 text-gray-400 hover:text-red-600" />
                            </Button>
                          </div>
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
