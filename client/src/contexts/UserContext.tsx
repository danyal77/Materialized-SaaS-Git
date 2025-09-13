import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { User, UpdateUserProfile } from "@shared/schema";

interface UserContextType {
  user: User | null;
  isLoading: boolean;
  updateProfile: (updates: UpdateUserProfile) => Promise<void>;
  uploadAvatar: (file: File) => Promise<string>;
  isUpdating: boolean;
  refetchUser: () => void;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

interface UserProviderProps {
  children: ReactNode;
}

export function UserProvider({ children }: UserProviderProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch current user data
  const {
    data: user,
    isLoading,
    refetch: refetchUser
  } = useQuery({
    queryKey: ["/api/profile/current"],
    retry: 3,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Profile update mutation
  const updateProfileMutation = useMutation({
    mutationFn: async (updates: UpdateUserProfile) => {
      const response = await apiRequest("PUT", "/api/profile", updates);
      return response.json();
    },
    onSuccess: (updatedUser) => {
      queryClient.setQueryData(["/api/profile/current"], updatedUser);
      toast({
        title: "Profile Updated",
        description: "Your profile has been successfully updated.",
      });
    },
    onError: (error: any) => {
      console.error("Profile update error:", error);
      toast({
        title: "Update Failed",
        description: error.message || "Failed to update profile. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Avatar upload mutation
  const avatarUploadMutation = useMutation({
    mutationFn: async (file: File): Promise<string> => {
      const formData = new FormData();
      formData.append("avatar", file);
      
      const response = await fetch("/api/profile/avatar", {
        method: "POST",
        body: formData,
        credentials: "include",
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Upload failed: ${response.status} ${errorText}`);
      }
      
      const result = await response.json();
      return result.avatarUrl;
    },
    onSuccess: (avatarUrl) => {
      // Update the user data with the new avatar URL
      if (user) {
        const updatedUser = { ...user, avatarUrl };
        queryClient.setQueryData(["/api/profile/current"], updatedUser);
      }
      
      toast({
        title: "Avatar Updated",
        description: "Your profile picture has been successfully updated.",
      });
    },
    onError: (error: any) => {
      console.error("Avatar upload error:", error);
      toast({
        title: "Upload Failed",
        description: error.message || "Failed to upload avatar. Please try again.",
        variant: "destructive",
      });
    },
  });

  const updateProfile = async (updates: UpdateUserProfile) => {
    await updateProfileMutation.mutateAsync(updates);
  };

  const uploadAvatar = async (file: File): Promise<string> => {
    return await avatarUploadMutation.mutateAsync(file);
  };

  const contextValue: UserContextType = {
    user: user || null,
    isLoading,
    updateProfile,
    uploadAvatar,
    isUpdating: updateProfileMutation.isPending || avatarUploadMutation.isPending,
    refetchUser,
  };

  return (
    <UserContext.Provider value={contextValue}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error("useUser must be used within a UserProvider");
  }
  return context;
}

// Helper function to get user display name
export function getUserDisplayName(user: User | null): string {
  if (!user) return "Guest User";
  return user.businessName || user.username || "User";
}

// Helper function to get user role display text
export function getUserRoleDisplay(user: User | null): string {
  if (!user) return "Guest";
  
  switch (user.profileType) {
    case "creator":
    case "creator-filmmaker":
      return "Creator";
    case "brand":
    case "brand-retailer":
      return "Brand";
    case "publisher":
    case "publisher-distributor":
      return "Publisher";
    default:
      return user.userType === "brand" ? "Brand" : "Creator";
  }
}

// Helper function to get subscription plan display
export function getSubscriptionPlanDisplay(user: User | null): string {
  if (!user || !user.subscriptionTier) return "Free";
  
  switch (user.subscriptionTier) {
    case "basic":
      return "Basic";
    case "premium":
      return "Premium";
    case "enterprise":
      return "Enterprise";
    default:
      return user.subscriptionTier.charAt(0).toUpperCase() + user.subscriptionTier.slice(1);
  }
}