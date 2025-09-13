import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { updateUserProfileSchema, type UpdateUserProfile, type User as UserType } from "@shared/schema";
import { User, Users, MapPin, Building, Globe, Phone, Calendar, DollarSign, Gift } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import ReferralForm from "@/components/ReferralForm";

const profileTypeOptions = [
  { value: "brand-retailer", label: "Brand & Retailer" },
  { value: "creator-filmmaker", label: "Creator & Filmmaker" },
  { value: "publisher-distributor", label: "Publisher & Distributor" },
];

const genderOptions = [
  { value: "male", label: "Male" },
  { value: "female", label: "Female" },
  { value: "other", label: "Other" },
  { value: "prefer_not_to_say", label: "Prefer not to say" },
];

const industryOptions = [
  { value: "fashion", label: "Fashion & Apparel" },
  { value: "beauty", label: "Beauty & Cosmetics" },
  { value: "tech", label: "Technology" },
  { value: "lifestyle", label: "Lifestyle" },
  { value: "fitness", label: "Health & Fitness" },
  { value: "food", label: "Food & Beverage" },
  { value: "travel", label: "Travel & Tourism" },
  { value: "home", label: "Home & Garden" },
  { value: "automotive", label: "Automotive" },
  { value: "finance", label: "Finance & Business" },
  { value: "education", label: "Education" },
  { value: "entertainment", label: "Entertainment" },
  { value: "other", label: "Other" },
];

const companySizeOptions = [
  { value: "1-10", label: "1-10 employees" },
  { value: "11-50", label: "11-50 employees" },
  { value: "51-200", label: "51-200 employees" },
  { value: "201-1000", label: "201-1,000 employees" },
  { value: "1000+", label: "1,000+ employees" },
];

const contentCategoryOptions = [
  "Fashion", "Beauty", "Lifestyle", "Technology", "Fitness", "Food", 
  "Travel", "Home", "Business", "Entertainment", "Education", "Sports",
];

const primaryGoalsOptions = [
  "increase_sales", "brand_awareness", "content_monetization", 
  "audience_growth", "lead_generation", "customer_engagement",
];

export default function UserProfile() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedContentCategories, setSelectedContentCategories] = useState<string[]>([]);
  const [selectedPrimaryGoals, setSelectedPrimaryGoals] = useState<string[]>([]);
  const [isReferralModalOpen, setIsReferralModalOpen] = useState(false);

  const { data: currentUser, isLoading } = useQuery<UserType>({
    queryKey: ["/api/user/profile"],
  });

  const form = useForm<UpdateUserProfile>({
    resolver: zodResolver(updateUserProfileSchema),
    defaultValues: {
      profileType: currentUser?.profileType ?? "",
      gender: currentUser?.gender ?? "",
      location: currentUser?.location ?? "",
      country: currentUser?.country ?? "",
      audienceSize: currentUser?.audienceSize ?? 0,
      monthlyRevenueMedian: currentUser?.monthlyRevenueMedian ?? "0",
      businessName: currentUser?.businessName ?? "",
      industry: currentUser?.industry ?? "",
      websiteUrl: currentUser?.websiteUrl ?? "",
      socialMediaHandles: currentUser?.socialMediaHandles ?? {},
      contentCategories: currentUser?.contentCategories ?? [],
      targetAudience: currentUser?.targetAudience ?? "",
      primaryGoals: currentUser?.primaryGoals ?? [],
      phoneNumber: currentUser?.phoneNumber ?? "",
      companySize: currentUser?.companySize ?? "",
      yearsInBusiness: currentUser?.yearsInBusiness ?? 0,
    },
  });

  const updateProfileMutation = useMutation({
    mutationFn: async (data: UpdateUserProfile) => {
      return apiRequest("PUT", "/api/user/profile", {
        ...data,
        contentCategories: selectedContentCategories,
        primaryGoals: selectedPrimaryGoals,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/user/profile"] });
      toast({
        title: "Profile Updated",
        description: "Your profile information has been saved successfully.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Update Failed",
        description: error.message || "Failed to update profile",
        variant: "destructive",
      });
    },
  });

  const handleContentCategoryToggle = (category: string) => {
    setSelectedContentCategories(prev => 
      prev.includes(category) 
        ? prev.filter(c => c !== category)
        : [...prev, category]
    );
  };

  const handlePrimaryGoalToggle = (goal: string) => {
    setSelectedPrimaryGoals(prev => 
      prev.includes(goal) 
        ? prev.filter(g => g !== goal)
        : [...prev, goal]
    );
  };

  const onSubmit = (data: UpdateUserProfile) => {
    updateProfileMutation.mutate(data);
  };

  if (isLoading) {
    return <div className="flex items-center justify-center min-h-screen">Loading profile...</div>;
  }

  return (
    <div className="min-h-screen bg-section p-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl lg:text-5xl font-black text-gray-900">User Profile & CRM Data</h1>
          <p className="text-gray-600 mt-2">Complete your profile to help us provide better services and analytics</p>
        </div>

        <>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          {/* Basic Profile Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="w-5 h-5" />
                Basic Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="profileType">Profile Type</Label>
                  <Select 
                    value={form.watch("profileType") ?? ""} 
                    onValueChange={(value) => form.setValue("profileType", value)}
                  >
                    <SelectTrigger data-testid="select-profile-type">
                      <SelectValue placeholder="Select profile type" />
                    </SelectTrigger>
                    <SelectContent>
                      {profileTypeOptions.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="gender">Gender</Label>
                  <Select 
                    value={form.watch("gender") ?? ""} 
                    onValueChange={(value) => form.setValue("gender", value)}
                  >
                    <SelectTrigger data-testid="select-gender">
                      <SelectValue placeholder="Select gender" />
                    </SelectTrigger>
                    <SelectContent>
                      {genderOptions.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="location">Location (City, State)</Label>
                  <Input 
                    {...form.register("location")}
                    placeholder="e.g., New York, NY"
                    data-testid="input-location"
                  />
                </div>
                <div>
                  <Label htmlFor="country">Country</Label>
                  <Input 
                    {...form.register("country")}
                    placeholder="e.g., United States"
                    data-testid="input-country"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="phoneNumber">Phone Number</Label>
                <Input 
                  {...form.register("phoneNumber")}
                  placeholder="+1 (555) 123-4567"
                  data-testid="input-phone"
                />
              </div>
            </CardContent>
          </Card>

          {/* Business Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building className="w-5 h-5" />
                Business Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="businessName">Business Name</Label>
                  <Input 
                    {...form.register("businessName")}
                    placeholder="Your business or brand name"
                    data-testid="input-business-name"
                  />
                </div>
                <div>
                  <Label htmlFor="industry">Industry</Label>
                  <Select 
                    value={form.watch("industry") ?? ""} 
                    onValueChange={(value) => form.setValue("industry", value)}
                  >
                    <SelectTrigger data-testid="select-industry">
                      <SelectValue placeholder="Select industry" />
                    </SelectTrigger>
                    <SelectContent>
                      {industryOptions.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="companySize">Company Size</Label>
                  <Select 
                    value={form.watch("companySize") ?? ""} 
                    onValueChange={(value) => form.setValue("companySize", value)}
                  >
                    <SelectTrigger data-testid="select-company-size">
                      <SelectValue placeholder="Select company size" />
                    </SelectTrigger>
                    <SelectContent>
                      {companySizeOptions.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="yearsInBusiness">Years in Business</Label>
                  <Input 
                    {...form.register("yearsInBusiness", { valueAsNumber: true })}
                    type="number"
                    placeholder="0"
                    data-testid="input-years-business"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="websiteUrl">Website URL</Label>
                <Input 
                  {...form.register("websiteUrl")}
                  placeholder="https://your-website.com"
                  data-testid="input-website"
                />
              </div>
            </CardContent>
          </Card>

          {/* Audience & Revenue */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="w-5 h-5" />
                Audience & Revenue
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="audienceSize">Audience Size (Total Followers/Subscribers)</Label>
                  <Input 
                    {...form.register("audienceSize", { valueAsNumber: true })}
                    type="number"
                    placeholder="0"
                    data-testid="input-audience-size"
                  />
                </div>
                <div>
                  <Label htmlFor="monthlyRevenueMedian">Monthly Revenue Median ($)</Label>
                  <Input 
                    {...form.register("monthlyRevenueMedian")}
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    data-testid="input-monthly-revenue"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="targetAudience">Target Audience Description</Label>
                <Textarea 
                  {...form.register("targetAudience")}
                  placeholder="Describe your target audience (age, interests, demographics)"
                  data-testid="textarea-target-audience"
                />
              </div>
            </CardContent>
          </Card>

          {/* Content & Goals */}
          <Card>
            <CardHeader>
              <CardTitle>Content Categories & Goals</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Content Categories</Label>
                <div className="mt-2 flex flex-wrap gap-2">
                  {contentCategoryOptions.map((category) => (
                    <Badge
                      key={category}
                      variant={selectedContentCategories.includes(category) ? "default" : "outline"}
                      className="cursor-pointer"
                      onClick={() => handleContentCategoryToggle(category)}
                      data-testid={`badge-category-${category.toLowerCase()}`}
                    >
                      {category}
                    </Badge>
                  ))}
                </div>
              </div>

              <div>
                <Label>Primary Goals</Label>
                <div className="mt-2 flex flex-wrap gap-2">
                  {primaryGoalsOptions.map((goal) => (
                    <Badge
                      key={goal}
                      variant={selectedPrimaryGoals.includes(goal) ? "default" : "outline"}
                      className="cursor-pointer"
                      onClick={() => handlePrimaryGoalToggle(goal)}
                      data-testid={`badge-goal-${goal.replace("_", "-")}`}
                    >
                      {goal.replace("_", " ").replace(/\b\w/g, l => l.toUpperCase())}
                    </Badge>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Save Button */}
          <div className="flex justify-end">
            <Button 
              type="submit" 
              className="btn-materialized px-8"
              disabled={updateProfileMutation.isPending}
              data-testid="button-save-profile"
            >
              {updateProfileMutation.isPending ? "Saving..." : "Save Profile"}
            </Button>
          </div>
          </form>

          {/* Referral Card */}
          <Card className="mt-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Gift className="w-5 h-5" />
              Invite Friends & Earn Rewards
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-700 mb-2">
                  Know someone who would benefit from our platform? Refer them and receive a 10% discount on your next subscription!
                </p>
                <p className="text-sm text-gray-500">
                  You'll get your discount when they successfully sign up.
                </p>
              </div>
              <Button 
                className="btn-materialized ml-4"
                onClick={() => setIsReferralModalOpen(true)}
                data-testid="button-refer-friend-profile"
              >
                <Gift className="w-4 h-4 mr-2" />
                Refer Friend
              </Button>
            </div>
          </CardContent>
          </Card>
        </>
      </div>

      {/* Referral Modal */}
      <Dialog open={isReferralModalOpen} onOpenChange={setIsReferralModalOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Gift className="h-6 w-6 text-[#404040]" />
              Refer a Friend
            </DialogTitle>
            <DialogDescription>
              Share our platform with someone you know and receive a 10% discount on your next subscription when they sign up!
            </DialogDescription>
          </DialogHeader>
          <ReferralForm onSuccess={() => setIsReferralModalOpen(false)} />
        </DialogContent>
      </Dialog>
    </div>
  );
}