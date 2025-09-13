import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { z } from "zod";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { insertReferralSchema } from "@shared/schema";
import { UserPlus, Gift, Loader2 } from "lucide-react";

// Frontend form schema that omits referrerUserId (handled server-side)
const referralFormSchema = insertReferralSchema.omit({ referrerUserId: true });
type ReferralFormData = z.infer<typeof referralFormSchema>;

// Common countries list
const countries = [
  "United States",
  "Canada", 
  "United Kingdom",
  "Australia",
  "Germany",
  "France",
  "Spain",
  "Italy",
  "Netherlands",
  "Sweden",
  "Norway",
  "Denmark",
  "Finland",
  "Japan",
  "South Korea",
  "Singapore",
  "New Zealand",
  "Ireland",
  "Switzerland",
  "Austria",
  "Belgium",
  "Portugal",
  "Brazil",
  "Mexico",
  "Argentina",
  "India",
  "Other"
];

// Profile type options
const profileTypeOptions = [
  { value: "creator", label: "Creator", description: "Content creators, influencers, filmmakers" },
  { value: "brand", label: "Brand", description: "Brands, retailers, businesses" },
  { value: "publisher", label: "Publisher", description: "Publishers, distributors, media companies" }
];

interface ReferralFormProps {
  onSuccess?: () => void;
}

export default function ReferralForm({ onSuccess }: ReferralFormProps) {
  const { toast } = useToast();

  const form = useForm<ReferralFormData>({
    resolver: zodResolver(referralFormSchema),
    defaultValues: {
      referredFullName: "",
      referredEmail: "",
      referredCountry: "",
      referredInstagramHandle: "",
      referredProfileType: "creator",
    },
  });

  const referralMutation = useMutation({
    mutationFn: async (data: ReferralFormData) => {
      // Ensure Instagram handle has @ prefix
      const processedData = {
        ...data,
        referredInstagramHandle: data.referredInstagramHandle.startsWith("@") 
          ? data.referredInstagramHandle 
          : `@${data.referredInstagramHandle}`
      };
      return apiRequest("POST", "/api/referrals", processedData);
    },
    onSuccess: () => {
      toast({
        title: "Referral Sent Successfully!",
        description: "Your referral has been sent. You'll receive a 10% discount when they subscribe.",
      });
      form.reset();
      onSuccess?.();
    },
    onError: (error: any) => {
      toast({
        title: "Referral Failed",
        description: error.message || "Failed to send referral. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: ReferralFormData) => {
    referralMutation.mutate(data);
  };

  const handleInstagramChange = (value: string) => {
    // Auto-add @ prefix if not present
    const processedValue = value.startsWith("@") || value === "" ? value : `@${value}`;
    form.setValue("referredInstagramHandle", processedValue);
  };

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader className="space-y-2 text-center">
        <div className="flex items-center justify-center space-x-2">
          <Gift className="h-6 w-6 text-primary" />
          <CardTitle className="text-2xl font-semibold" data-testid="title-refer-friend">
            Refer a Friend
          </CardTitle>
        </div>
        <CardDescription className="text-base text-muted-foreground" data-testid="text-referral-description">
          Refer someone to join our platform and receive a 10% discount on your next subscription when they sign up!
        </CardDescription>
      </CardHeader>
      
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6" data-testid="form-referral">
            
            {/* Full Name Field */}
            <FormField
              control={form.control}
              name="referredFullName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Full Name *</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Enter their full name"
                      data-testid="input-full-name"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Email Field */}
            <FormField
              control={form.control}
              name="referredEmail"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email Address *</FormLabel>
                  <FormControl>
                    <Input
                      type="email"
                      placeholder="Enter their email address"
                      data-testid="input-email"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Country Field */}
            <FormField
              control={form.control}
              name="referredCountry"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Country of Origin *</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                    data-testid="select-country"
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select country" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent className="max-h-60">
                      {countries.map((country) => (
                        <SelectItem key={country} value={country}>
                          {country}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Instagram Handle Field */}
            <FormField
              control={form.control}
              name="referredInstagramHandle"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Instagram Handle *</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="@username"
                      data-testid="input-instagram"
                      {...field}
                      onChange={(e) => handleInstagramChange(e.target.value)}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Profile Type Field */}
            <FormField
              control={form.control}
              name="referredProfileType"
              render={({ field }) => (
                <FormItem className="space-y-4">
                  <FormLabel>Profile Type *</FormLabel>
                  <FormControl>
                    <RadioGroup
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                      className="grid grid-cols-1 gap-4"
                      data-testid="radio-profile-type"
                    >
                      {profileTypeOptions.map((option) => (
                        <div key={option.value} className="flex items-start space-x-3">
                          <RadioGroupItem 
                            value={option.value} 
                            id={option.value}
                            className="mt-1"
                            data-testid={`radio-${option.value}`}
                          />
                          <div className="grid gap-1.5 leading-none">
                            <Label
                              htmlFor={option.value}
                              className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                            >
                              {option.label}
                            </Label>
                            <p className="text-xs text-muted-foreground">
                              {option.description}
                            </p>
                          </div>
                        </div>
                      ))}
                    </RadioGroup>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Submit Button */}
            <div className="flex justify-center pt-4">
              <Button 
                type="submit" 
                className="w-full sm:w-auto px-8"
                disabled={referralMutation.isPending}
                data-testid="button-send-referral"
              >
                {referralMutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Sending Referral...
                  </>
                ) : (
                  <>
                    <UserPlus className="mr-2 h-4 w-4" />
                    Send Referral
                  </>
                )}
              </Button>
            </div>

          </form>
        </Form>
      </CardContent>
    </Card>
  );
}