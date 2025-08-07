import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Heart, Search, Filter, Globe, Building2, Users, CheckCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

// Chunky M Logo Component
const MaterializedLogo = ({ className = "h-8 w-8" }: { className?: string }) => (
  <div className={`${className} flex items-center justify-center bg-primary rounded-lg`}>
    <span className="text-white font-heading font-black text-2xl tracking-tighter" style={{ fontFamily: 'SCR-N Five, sans-serif' }}>
      M
    </span>
  </div>
);

interface Charity {
  id: string;
  name: string;
  description: string;
  category: string;
  location: string;
  website: string;
  createdAt: string;
}

interface UserCharityCommitment {
  id: string;
  userId: string;
  charityId: string;
  donationPercentage: number;
  isActive: boolean;
  createdAt: string;
}

export default function CharityDonations() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedLocation, setSelectedLocation] = useState<string>("all");
  const [donationPercentage, setDonationPercentage] = useState([5]);
  const [isAnimating, setIsAnimating] = useState(false);

  // Trigger animation when percentage changes
  useEffect(() => {
    setIsAnimating(true);
    const timer = setTimeout(() => setIsAnimating(false), 300);
    return () => clearTimeout(timer);
  }, [donationPercentage[0]]);

  // Fetch charities with filters
  const { data: charities = [], isLoading: charitiesLoading } = useQuery<Charity[]>({
    queryKey: ['/api/charities', { 
      query: searchQuery,
      category: selectedCategory,
      location: selectedLocation
    }],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (searchQuery) params.append('query', searchQuery);
      if (selectedCategory && selectedCategory !== 'all') params.append('category', selectedCategory);
      if (selectedLocation && selectedLocation !== 'all') params.append('location', selectedLocation);
      
      const response = await fetch(`/api/charities?${params.toString()}`);
      return response.json();
    }
  });

  // Fetch user's current charity commitment
  const { data: currentCommitment } = useQuery<UserCharityCommitment | null>({
    queryKey: ['/api/user/charity-commitment'],
  });

  // Fetch total contributions
  const { data: contributionsTotal } = useQuery({
    queryKey: ['/api/user/charity-contributions-total'],
  });

  // Set up charity commitment mutation
  const setCommitmentMutation = useMutation({
    mutationFn: async ({ charityId, percentage }: { charityId: string; percentage: number }) => {
      return apiRequest('POST', '/api/user/charity-commitment', {
        charityId,
        percentage
      });
    },
    onSuccess: () => {
      toast({
        title: "Charity Commitment Set",
        description: "Your donation commitment has been activated successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/user/charity-commitment'] });
      queryClient.invalidateQueries({ queryKey: ['/api/user/charity-contributions-total'] });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to set charity commitment",
        variant: "destructive",
      });
    }
  });

  // Update charity commitment mutation
  const updateCommitmentMutation = useMutation({
    mutationFn: async ({ charityId, percentage }: { charityId: string; percentage: number }) => {
      return apiRequest('PUT', '/api/user/charity-commitment', {
        charityId,
        percentage
      });
    },
    onSuccess: () => {
      toast({
        title: "Commitment Updated",
        description: "Your charity commitment has been updated successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/user/charity-commitment'] });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update charity commitment",
        variant: "destructive",
      });
    }
  });

  // Remove charity commitment mutation
  const removeCommitmentMutation = useMutation({
    mutationFn: async () => {
      return apiRequest('DELETE', '/api/user/charity-commitment', {});
    },
    onSuccess: () => {
      toast({
        title: "Commitment Removed",
        description: "Your charity commitment has been removed.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/user/charity-commitment'] });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to remove charity commitment",
        variant: "destructive",
      });
    }
  });

  const handleCommitToCharity = (charityId: string) => {
    if (currentCommitment) {
      updateCommitmentMutation.mutate({ charityId, percentage: donationPercentage[0] });
    } else {
      setCommitmentMutation.mutate({ charityId, percentage: donationPercentage[0] });
    }
  };

  const handleRemoveCommitment = () => {
    removeCommitmentMutation.mutate();
  };

  // Get unique categories and locations for filters
  const categories = Array.from(new Set(charities.map(charity => charity.category)));
  const locations = Array.from(new Set(charities.map(charity => charity.location)));

  return (
    <div className="min-h-screen bg-section">
      <div className="p-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-heading font-black text-gray-900" data-testid="page-title" style={{ fontFamily: "'SCR-N Five', 'Aileron', sans-serif" }}>
              Charity Donations
            </h1>
            <p className="text-gray-600 mt-2">
              Support verified charities by donating a percentage of your sales
            </p>
          </div>
        </div>

        {/* Current Commitment Status */}
        {currentCommitment && (
          <div className="mb-8">
            <Card data-testid="current-commitment-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Heart className="h-5 w-5 text-red-500" />
                  Current Charity Commitment
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-4">
                      <div>
                        <p className="font-semibold text-lg">
                          {charities.find(c => c.id === currentCommitment.charityId)?.name || "Loading..."}
                        </p>
                        <p className="text-sm text-gray-500">
                          {currentCommitment.donationPercentage}% of gross sales
                        </p>
                        <Badge 
                          variant={currentCommitment.isActive ? "default" : "secondary"}
                          className="mt-2"
                        >
                          {currentCommitment.isActive ? "Active" : "Inactive"}
                        </Badge>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-600 mb-1">Total Contributed</p>
                    <p className="text-2xl font-bold text-green-600">
                      ${(contributionsTotal as any)?.total?.toFixed(2) || "0.00"}
                    </p>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleRemoveCommitment}
                      className="mt-2 text-red-600 hover:text-red-700"
                      data-testid="remove-commitment-btn"
                    >
                      Remove Commitment
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Donation Percentage Selector */}
        <div className="mb-8">
          <Card>
            <CardHeader>
              <CardTitle>Donation Percentage</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <MaterializedLogo className="h-8 w-8" />
                    <Label htmlFor="percentage-slider">
                      Percentage of gross sales to donate
                    </Label>
                  </div>
                  <div className="flex items-center gap-2">
                    <span 
                      className={`text-3xl font-heading font-black text-primary transition-all duration-300 ${
                        isAnimating ? 'scale-125 text-accent' : 'scale-100'
                      }`}
                      style={{ fontFamily: 'SCR-N Five, sans-serif' }}
                    >
                      {donationPercentage[0]}%
                    </span>
                  </div>
                </div>
                <Slider
                  id="percentage-slider"
                  min={1}
                  max={50}
                  step={1}
                  value={donationPercentage}
                  onValueChange={setDonationPercentage}
                  className="w-full"
                  data-testid="donation-slider"
                />
                <p className="text-sm text-gray-500">
                  Donations are deducted from your monthly affiliate payouts and sent directly to the charity.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Search and Filters */}
        <div className="mb-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Filter className="h-5 w-5" />
                Search & Filter Charities
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="search">Search Charities</Label>
                  <div className="relative">
                    <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                    <Input
                      id="search"
                      placeholder="Search by name or description..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-10"
                      data-testid="search-input"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="category-filter">Category</Label>
                  <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                    <SelectTrigger data-testid="category-filter">
                      <SelectValue placeholder="All categories" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All categories</SelectItem>
                      {categories.map(category => (
                        <SelectItem key={category} value={category}>
                          {category}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="location-filter">Location</Label>
                  <Select value={selectedLocation} onValueChange={setSelectedLocation}>
                    <SelectTrigger data-testid="location-filter">
                      <SelectValue placeholder="All locations" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All locations</SelectItem>
                      {locations.map(location => (
                        <SelectItem key={location} value={location}>
                          {location}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Charities List */}
        <div className="space-y-6">
          <h2 className="text-2xl font-heading font-bold text-gray-900">
            Available Charities ({charities.length})
          </h2>
          
          {charitiesLoading ? (
            <div className="text-center py-12">
              <div className="animate-spin w-8 h-8 border-4 border-brand-brown border-t-transparent rounded-full mx-auto mb-4" />
              <p className="text-gray-600">Loading charities...</p>
            </div>
          ) : charities.length === 0 ? (
            <Card>
              <CardContent className="text-center py-12">
                <Heart className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">No Charities Found</h3>
                <p className="text-gray-500">
                  Try adjusting your search criteria to find charities.
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {charities.map((charity) => (
                <Card key={charity.id} className="hover:shadow-md transition-shadow" data-testid={`charity-card-${charity.id}`}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="text-lg mb-2">{charity.name}</CardTitle>
                        <div className="flex items-center gap-4 text-sm text-gray-500 mb-3">
                          <div className="flex items-center gap-1">
                            <Building2 className="h-4 w-4" />
                            {charity.category}
                          </div>
                          <div className="flex items-center gap-1">
                            <Globe className="h-4 w-4" />
                            {charity.location}
                          </div>
                        </div>
                      </div>
                      {currentCommitment?.charityId === charity.id && (
                        <CheckCircle className="h-5 w-5 text-green-500 flex-shrink-0" />
                      )}
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-600 text-sm mb-4 line-clamp-3">
                      {charity.description}
                    </p>
                    
                    <div className="flex items-center justify-between">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => window.open(charity.website, '_blank')}
                        className="text-brand-brown-dark hover:text-brand-brown-darker border-brand-brown-dark hover:border-brand-brown-darker"
                        data-testid={`visit-website-${charity.id}`}
                      >
                        Visit Website
                      </Button>
                      
                      {currentCommitment?.charityId === charity.id ? (
                        <Badge variant="default" className="bg-green-100 text-green-800">
                          Currently Supporting
                        </Badge>
                      ) : (
                        <Button
                          className="btn-materialized"
                          size="sm"
                          onClick={() => handleCommitToCharity(charity.id)}
                          disabled={setCommitmentMutation.isPending || updateCommitmentMutation.isPending}
                          data-testid={`commit-btn-${charity.id}`}
                        >
                          <Heart className="w-4 h-4 mr-1" />
                          {currentCommitment ? 'Switch To' : 'Support'}
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}