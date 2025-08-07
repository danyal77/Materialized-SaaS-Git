import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Plus, ExternalLink, Share2, BarChart3, Settings, Trash2, PlayCircle } from "lucide-react";
import type { DistributionPlatform, VideoDistribution, SyndicationAnalytics } from "@shared/schema";

const PLATFORM_ICONS = {
  youtube: "🎥",
  tiktok: "🎵",
  instagram: "📷",
  facebook: "👤",
  twitter: "🐦",
  linkedin: "💼",
  website: "🌐",
  custom: "⚡"
};

const PLATFORM_COLORS = {
  youtube: "bg-red-500",
  tiktok: "bg-[#dcd5cf]",
  instagram: "bg-pink-500",
  facebook: "bg-blue-600",
  twitter: "bg-blue-400",
  linkedin: "bg-blue-700",
  website: "bg-gray-600",
  custom: "bg-purple-500"
};

export default function Distribution() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isAddPlatformOpen, setIsAddPlatformOpen] = useState(false);
  const [selectedVideo, setSelectedVideo] = useState<string>("");
  const [newPlatform, setNewPlatform] = useState({
    platform: "",
    platformName: "",
    credentials: {},
    settings: {}
  });

  // Fetch distribution platforms
  const { data: platforms = [], isLoading: platformsLoading } = useQuery<DistributionPlatform[]>({
    queryKey: ["/api/distribution/platforms"]
  });

  // Fetch videos for distribution selection
  const { data: videos = [] } = useQuery<any[]>({
    queryKey: ["/api/videos"]
  });

  // Fetch video distributions for selected video
  const { data: distributions = [] } = useQuery<VideoDistribution[]>({
    queryKey: ["/api/videos", selectedVideo, "distributions"],
    enabled: !!selectedVideo
  });

  // Fetch syndication performance
  const { data: performance = [] } = useQuery<any[]>({
    queryKey: ["/api/syndication/performance"],
    queryFn: () => apiRequest("GET", "/api/syndication/performance?timeRange=week")
  });

  // Add platform mutation
  const addPlatformMutation = useMutation({
    mutationFn: (platform: any) => apiRequest("POST", "/api/distribution/platforms", platform),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/distribution/platforms"] });
      setIsAddPlatformOpen(false);
      setNewPlatform({ platform: "", platformName: "", credentials: {}, settings: {} });
      toast({
        title: "Platform Added",
        description: "Distribution platform has been successfully configured."
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to add distribution platform.",
        variant: "destructive"
      });
    }
  });

  // Delete platform mutation
  const deletePlatformMutation = useMutation({
    mutationFn: (id: string) => apiRequest("DELETE", `/api/distribution/platforms/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/distribution/platforms"] });
      toast({
        title: "Platform Removed",
        description: "Distribution platform has been removed."
      });
    }
  });

  // Distribute video mutation
  const distributeVideoMutation = useMutation({
    mutationFn: ({ videoId, platformId }: { videoId: string; platformId: string }) =>
      apiRequest("POST", `/api/videos/${videoId}/distributions`, {
        platformId,
        status: "pending"
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/videos", selectedVideo, "distributions"] });
      toast({
        title: "Distribution Queued",
        description: "Video has been queued for distribution to the selected platform."
      });
    }
  });

  const handleAddPlatform = () => {
    if (!newPlatform.platform || !newPlatform.platformName) {
      toast({
        title: "Missing Information",
        description: "Please provide platform type and display name.",
        variant: "destructive"
      });
      return;
    }
    addPlatformMutation.mutate(newPlatform);
  };

  const handleDistributeVideo = (platformId: string) => {
    if (!selectedVideo) {
      toast({
        title: "No Video Selected",
        description: "Please select a video to distribute.",
        variant: "destructive"
      });
      return;
    }
    distributeVideoMutation.mutate({ videoId: selectedVideo, platformId });
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-black" style={{ fontFamily: "'SCR-N Five', Aileron, sans-serif" }}>
            Video Distribution & Syndication
          </h1>
          <p className="text-gray-400 mt-1">
            Distribute your interactive videos across multiple platforms and track performance
          </p>
        </div>
        
        <Dialog open={isAddPlatformOpen} onOpenChange={setIsAddPlatformOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-add-platform" className="bg-[#eeeae3] hover:bg-[#885646] text-black hover:text-black">
              <Plus className="w-4 h-4 mr-2" />
              Add Platform
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-[#dcd5cf] border border-[#eeeae3]/20">
            <DialogHeader>
              <DialogTitle className="text-black">Add Distribution Platform</DialogTitle>
              <DialogDescription className="text-gray-400">
                Configure a new platform for video distribution
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-4">
              <div>
                <Label htmlFor="platform-type" className="text-black">Platform Type</Label>
                <Select 
                  value={newPlatform.platform} 
                  onValueChange={(value) => setNewPlatform({ ...newPlatform, platform: value })}
                >
                  <SelectTrigger data-testid="select-platform-type" className="bg-gray-900 border-[#eeeae3]/20 text-black">
                    <SelectValue placeholder="Select platform" />
                  </SelectTrigger>
                  <SelectContent className="bg-gray-900 border-[#eeeae3]/20">
                    <SelectItem value="youtube">YouTube</SelectItem>
                    <SelectItem value="tiktok">TikTok</SelectItem>
                    <SelectItem value="instagram">Instagram</SelectItem>
                    <SelectItem value="facebook">Facebook</SelectItem>
                    <SelectItem value="twitter">Twitter</SelectItem>
                    <SelectItem value="linkedin">LinkedIn</SelectItem>
                    <SelectItem value="website">Website</SelectItem>
                    <SelectItem value="custom">Custom Platform</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <Label htmlFor="platform-name" className="text-black">Display Name</Label>
                <Input
                  id="platform-name"
                  data-testid="input-platform-name"
                  value={newPlatform.platformName}
                  onChange={(e) => setNewPlatform({ ...newPlatform, platformName: e.target.value })}
                  placeholder="e.g., My YouTube Channel"
                  className="bg-gray-900 border-[#eeeae3]/20 text-black"
                />
              </div>
            </div>
            
            <DialogFooter>
              <Button 
                onClick={handleAddPlatform}
                data-testid="button-save-platform"
                className="bg-[#eeeae3] hover:bg-[#885646] text-black hover:text-black"
                disabled={addPlatformMutation.isPending}
              >
                {addPlatformMutation.isPending ? "Adding..." : "Add Platform"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Distribution Platforms */}
      <Card className="bg-[#dcd5cf] border border-[#eeeae3]/20">
        <CardHeader>
          <CardTitle className="text-black flex items-center">
            <Share2 className="w-5 h-5 mr-2" />
            Connected Platforms
          </CardTitle>
          <CardDescription className="text-gray-400">
            Your configured distribution platforms
          </CardDescription>
        </CardHeader>
        <CardContent>
          {platformsLoading ? (
            <div className="text-center py-8 text-gray-400">Loading platforms...</div>
          ) : platforms.length === 0 ? (
            <div className="text-center py-8 text-gray-400">
              No platforms configured. Add your first distribution platform to get started.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {platforms.map((platform) => (
                <Card key={platform.id} className="bg-gray-900 border border-[#eeeae3]/10">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center space-x-2">
                        <div className={`w-8 h-8 rounded-full ${PLATFORM_COLORS[platform.platform as keyof typeof PLATFORM_COLORS] || 'bg-gray-600'} flex items-center justify-center text-black text-sm`}>
                          {PLATFORM_ICONS[platform.platform as keyof typeof PLATFORM_ICONS] || "⚡"}
                        </div>
                        <div>
                          <p className="text-black font-medium">{platform.platformName}</p>
                          <p className="text-gray-400 text-sm capitalize">{platform.platform}</p>
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => deletePlatformMutation.mutate(platform.id)}
                        data-testid={`button-delete-platform-${platform.id}`}
                        className="text-gray-400 hover:text-red-400"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <Badge 
                        variant={platform.isActive ? "default" : "secondary"}
                        className={platform.isActive ? "bg-green-600" : "bg-gray-600"}
                      >
                        {platform.isActive ? "Active" : "Inactive"}
                      </Badge>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDistributeVideo(platform.id)}
                        data-testid={`button-distribute-${platform.id}`}
                        className="text-[#eeeae3] hover:text-[#885646]"
                        disabled={!selectedVideo}
                      >
                        <PlayCircle className="w-4 h-4 mr-1" />
                        Distribute
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Video Selection for Distribution */}
      <Card className="bg-[#dcd5cf] border border-[#eeeae3]/20">
        <CardHeader>
          <CardTitle className="text-black">Select Video for Distribution</CardTitle>
          <CardDescription className="text-gray-400">
            Choose a video to distribute across your connected platforms
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Select value={selectedVideo} onValueChange={setSelectedVideo}>
            <SelectTrigger data-testid="select-video" className="bg-gray-900 border-[#eeeae3]/20 text-black">
              <SelectValue placeholder="Select a video" />
            </SelectTrigger>
            <SelectContent className="bg-gray-900 border-[#eeeae3]/20">
              {Array.isArray(videos) && videos.map((video: any) => (
                <SelectItem key={video.id} value={video.id}>
                  {video.title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {/* Distribution Status */}
      {selectedVideo && (
        <Card className="bg-[#dcd5cf] border border-[#eeeae3]/20">
          <CardHeader>
            <CardTitle className="text-black">Distribution Status</CardTitle>
            <CardDescription className="text-gray-400">
              Track the distribution status of your selected video
            </CardDescription>
          </CardHeader>
          <CardContent>
            {distributions.length === 0 ? (
              <div className="text-center py-8 text-gray-400">
                No distributions for this video yet. Use the "Distribute" buttons above to start.
              </div>
            ) : (
              <div className="space-y-4">
                {distributions.map((dist) => {
                  const platform = platforms.find(p => p.id === dist.platformId);
                  return (
                    <Card key={dist.id} className="bg-gray-900 border border-[#eeeae3]/10">
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-3">
                            <div className={`w-8 h-8 rounded-full ${PLATFORM_COLORS[platform?.platform as keyof typeof PLATFORM_COLORS] || 'bg-gray-600'} flex items-center justify-center text-black text-sm`}>
                              {PLATFORM_ICONS[platform?.platform as keyof typeof PLATFORM_ICONS] || "⚡"}
                            </div>
                            <div>
                              <p className="text-black font-medium">{platform?.platformName}</p>
                              <p className="text-gray-400 text-sm">
                                {dist.distributionUrl ? (
                                  <a href={dist.distributionUrl} target="_blank" rel="noopener noreferrer" className="hover:text-[#eeeae3] flex items-center">
                                    View on platform <ExternalLink className="w-3 h-3 ml-1" />
                                  </a>
                                ) : (
                                  "No URL available"
                                )}
                              </p>
                            </div>
                          </div>
                          <div className="text-right">
                            <Badge 
                              variant="secondary" 
                              className={
                                dist.status === "uploaded" ? "bg-green-600" :
                                dist.status === "uploading" ? "bg-yellow-600" :
                                dist.status === "failed" ? "bg-red-600" :
                                "bg-gray-600"
                              }
                            >
                              {dist.status}
                            </Badge>
                            {dist.lastUpdatedAt && (
                              <p className="text-gray-400 text-xs mt-1">
                                Updated {new Date(dist.lastUpdatedAt).toLocaleDateString()}
                              </p>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Performance Overview */}
      <Card className="bg-[#dcd5cf] border border-[#eeeae3]/20">
        <CardHeader>
          <CardTitle className="text-black flex items-center">
            <BarChart3 className="w-5 h-5 mr-2" />
            Syndication Performance
          </CardTitle>
          <CardDescription className="text-gray-400">
            Cross-platform performance overview
          </CardDescription>
        </CardHeader>
        <CardContent>
          {!Array.isArray(performance) || performance.length === 0 ? (
            <div className="text-center py-8 text-gray-400">
              No performance data available yet. Distribute some videos to see analytics.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-gray-900 p-4 rounded-lg">
                <p className="text-gray-400 text-sm">Total Views</p>
                <p className="text-black text-2xl font-bold">
                  {Array.isArray(performance) ? performance.reduce((sum: number, p: any) => sum + (p.views || 0), 0).toLocaleString() : '0'}
                </p>
              </div>
              <div className="bg-gray-900 p-4 rounded-lg">
                <p className="text-gray-400 text-sm">Total Likes</p>
                <p className="text-black text-2xl font-bold">
                  {Array.isArray(performance) ? performance.reduce((sum: number, p: any) => sum + (p.likes || 0), 0).toLocaleString() : '0'}
                </p>
              </div>
              <div className="bg-gray-900 p-4 rounded-lg">
                <p className="text-gray-400 text-sm">Click-Throughs</p>
                <p className="text-black text-2xl font-bold">
                  {Array.isArray(performance) ? performance.reduce((sum: number, p: any) => sum + (p.clickThroughs || 0), 0).toLocaleString() : '0'}
                </p>
              </div>
              <div className="bg-gray-900 p-4 rounded-lg">
                <p className="text-gray-400 text-sm">Total Revenue</p>
                <p className="text-black text-2xl font-bold">
                  ${Array.isArray(performance) ? performance.reduce((sum: number, p: any) => sum + (p.revenue || 0), 0).toFixed(2) : '0.00'}
                </p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}