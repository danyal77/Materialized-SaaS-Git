import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Upload, Camera, Save, User, Building2, Video } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function ProfileEdit() {
  const { toast } = useToast();
  
  // Mock current user data - in production this would come from auth context
  const [userProfile, setUserProfile] = useState({
    name: "Brand Manager",
    email: "brand@materialized.com",
    avatar: "",
    profileType: "brand" // "creator", "brand", or "publisher"
  });

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const profileTypes = [
    { 
      id: "creator", 
      label: "Creator", 
      description: "Content creators and filmmakers",
      price: "$129",
      icon: <Video className="w-4 h-4" />
    },
    { 
      id: "brand", 
      label: "Brand", 
      description: "Brands and retailers",
      price: "$249",
      icon: <Building2 className="w-4 h-4" />
    },
    { 
      id: "publisher", 
      label: "Publisher", 
      description: "Publishers and media companies",
      price: "$499",
      icon: <User className="w-4 h-4" />
    }
  ];

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
    }
  };

  const handleSaveProfile = () => {
    // In production, this would make API calls to update the user profile
    toast({
      title: "Profile Updated",
      description: "Your profile has been successfully updated.",
    });
  };

  const currentProfileType = profileTypes.find(type => type.id === userProfile.profileType);

  return (
    <div className="min-h-screen bg-section p-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="font-black text-gray-900 mb-2" data-testid="page-title">
            Edit Profile
          </h1>
          <p className="text-gray-600">
            Update your profile information, avatar, and profile type settings.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Profile Avatar Section */}
          <Card className="lg:col-span-1">
            <CardHeader>
              <CardTitle className="text-lg font-semibold">Profile Picture</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-col items-center space-y-4">
                <Avatar className="w-32 h-32">
                  <AvatarImage 
                    src={previewUrl || userProfile.avatar} 
                    alt={userProfile.name} 
                  />
                  <AvatarFallback className="bg-[#404040] text-white text-2xl">
                    {userProfile.name.split(' ').map(n => n[0]).join('')}
                  </AvatarFallback>
                </Avatar>
                
                <div className="space-y-2 w-full">
                  <label htmlFor="avatar-upload" className="cursor-pointer">
                    <Button 
                      variant="outline" 
                      className="w-full border-[#404040] text-[#404040] hover:bg-[#404040] hover:text-white"
                      asChild
                    >
                      <span>
                        <Camera className="w-4 h-4 mr-2" />
                        Choose New Photo
                      </span>
                    </Button>
                  </label>
                  <input
                    id="avatar-upload"
                    type="file"
                    accept="image/*"
                    onChange={handleFileSelect}
                    className="hidden"
                    data-testid="avatar-upload"
                  />
                  
                  {selectedFile && (
                    <p className="text-xs text-gray-500 text-center">
                      Selected: {selectedFile.name}
                    </p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Profile Information Section */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="text-lg font-semibold">Profile Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Name Field */}
              <div className="space-y-2">
                <Label htmlFor="name">Full Name</Label>
                <Input
                  id="name"
                  value={userProfile.name}
                  onChange={(e) => setUserProfile(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="Enter your full name"
                  className="border-gray-300 focus:ring-[#404040] focus:border-[#404040]"
                  data-testid="input-name"
                />
              </div>

              {/* Email Field (Read-only) */}
              <div className="space-y-2">
                <Label htmlFor="email">Email Address</Label>
                <Input
                  id="email"
                  value={userProfile.email}
                  disabled
                  className="bg-gray-100 text-gray-500"
                  data-testid="input-email"
                />
                <p className="text-xs text-gray-500">
                  Email cannot be changed. Contact support if you need to update your email.
                </p>
              </div>

              {/* Profile Type Selection */}
              <div className="space-y-2">
                <Label htmlFor="profile-type">Profile Type</Label>
                <Select 
                  value={userProfile.profileType} 
                  onValueChange={(value) => setUserProfile(prev => ({ ...prev, profileType: value }))}
                >
                  <SelectTrigger className="border-gray-300 focus:ring-[#404040] focus:border-[#404040]" data-testid="select-profile-type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {profileTypes.map((type) => (
                      <SelectItem key={type.id} value={type.id}>
                        <div className="flex items-center space-x-2">
                          {type.icon}
                          <span>{type.label}</span>
                          <Badge variant="secondary" className="ml-2 text-xs">
                            {type.price}
                          </Badge>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {currentProfileType && (
                  <p className="text-xs text-gray-500">
                    {currentProfileType.description} - {currentProfileType.price} per month
                  </p>
                )}
              </div>

              {/* Current Profile Type Info */}
              {currentProfileType && (
                <div className="p-4 bg-[#eeeae3] rounded-lg">
                  <div className="flex items-center space-x-2 mb-2">
                    {currentProfileType.icon}
                    <span className="font-medium">{currentProfileType.label} Profile</span>
                    <Badge className="bg-[#404040] text-white">
                      {currentProfileType.price}
                    </Badge>
                  </div>
                  <p className="text-sm text-gray-600">
                    {currentProfileType.description}
                  </p>
                </div>
              )}

              {/* Save Button */}
              <div className="pt-4">
                <Button
                  onClick={handleSaveProfile}
                  className="btn-materialized w-full"
                  data-testid="button-save-profile"
                >
                  <Save className="w-4 h-4 mr-2" />
                  Save Profile Changes
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}