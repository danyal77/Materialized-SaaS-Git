import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Link } from "wouter";
import { Video, Edit, Copy, Trash2, BarChart3, Search, Palette, Grid3X3, List, Calendar, SortAsc, SortDesc, Filter, Globe, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import VideoPlayer from "@/components/VideoPlayer";
import { CarouselEditor } from "@/components/CarouselEditor";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { Video as VideoType } from "@shared/schema";

export default function VideoLibrary() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedVideo, setSelectedVideo] = useState<VideoType | null>(null);
  const [editingCarousel, setEditingCarousel] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest'>('newest');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const { toast} = useToast();
  const queryClient = useQueryClient();
  
  // Check authentication status
  const { data: authUser, error: authError } = useQuery({
    queryKey: ['/api/auth/user'],
    retry: false,
  });
  
  const isAuthenticated = !!authUser && !authError;

  const { data: videos, isLoading } = useQuery<VideoType[]>({
    queryKey: ['/api/videos'],
    enabled: isAuthenticated, // Only fetch videos if authenticated
  });
  
  const { data: currentUser } = useQuery<any>({
    queryKey: ['/api/profile/current'],
    enabled: isAuthenticated,
  });

  const deleteVideoMutation = useMutation({
    mutationFn: async (videoId: string) => {
      const response = await fetch(`/api/videos/${videoId}`, {
        method: 'DELETE',
      });
      if (!response.ok) throw new Error('Failed to delete video');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/videos'] });
      toast({
        title: "Video deleted",
        description: "The video has been successfully deleted.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete video.",
        variant: "destructive",
      });
    },
  });
  
  const importToGlobalMutation = useMutation({
    mutationFn: async (videoId: string) => {
      return await apiRequest(`/api/videos/${videoId}/import-to-global`, 'POST');
    },
    onSuccess: (data: any) => {
      // Redirect to Stripe checkout
      if (data.sessionUrl) {
        window.location.href = data.sessionUrl;
      }
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to initiate import payment.",
        variant: "destructive",
      });
    },
  });

  const filteredAndSortedVideos = (videos || [])
    .filter((video: VideoType) => {
      // Search filter
      const matchesSearch = video.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (video.description || '').toLowerCase().includes(searchTerm.toLowerCase());
      
      // Category filter
      const matchesCategory = categoryFilter === 'all' || video.category === categoryFilter;
      
      return matchesSearch && matchesCategory;
    })
    .sort((a: VideoType, b: VideoType) => {
      const dateA = new Date(a.createdAt || '').getTime();
      const dateB = new Date(b.createdAt || '').getTime();
      return sortBy === 'newest' ? dateB - dateA : dateA - dateB;
    });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ready': return 'bg-green-100 text-green-800';
      case 'processing': return 'bg-yellow-100 text-yellow-800';
      case 'error': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (isLoading) {
    return <div className="flex items-center justify-center min-h-screen" data-testid="loading-spinner">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-section">
      <div className="max-w-7xl mx-auto main-content">
        {/* Page Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="font-black text-gray-900" data-testid="page-title">My Videos</h1>
            <p className="text-gray-600">Manage your video content and product overlays</p>
          </div>
        </div>
        
        {/* Upload Limit Banner for Creator Tier */}
        {currentUser && (currentUser.subscriptionTier === 'basic' || currentUser.subscriptionTier === 'creator') && (
          <Alert className="mb-6 border-blue-200 bg-blue-50">
            <AlertCircle className="h-4 w-4 text-blue-600" />
            <AlertDescription className="text-blue-900">
              <strong>Creator Tier Limit:</strong> {currentUser.monthlyUploadCount || 0}/4 videos uploaded this month. 
              {currentUser.uploadCountResetDate && (
                <span className="ml-2">Resets on {new Date(currentUser.uploadCountResetDate).toLocaleDateString()}</span>
              )}
              <Link href="/profile/settings" className="ml-2 underline font-medium">
                Upgrade for unlimited uploads
              </Link>
            </AlertDescription>
          </Alert>
        )}

        {/* Filters and Controls */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-4 flex-wrap gap-y-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                placeholder="Search..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 w-64 search-typewriter"
                style={{ color: "#000000", borderRadius: "30px" }}
                data-testid="search-videos"
              />
            </div>

            <div className="flex items-center space-x-2">
              <Filter className="h-4 w-4 text-gray-500" />
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger className="w-[160px] auth-select-no-hover" data-testid="filter-category">
                  <SelectValue placeholder="All Categories" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  <SelectItem value="Travel">Travel</SelectItem>
                  <SelectItem value="Fashion">Fashion</SelectItem>
                  <SelectItem value="Beauty">Beauty</SelectItem>
                  <SelectItem value="Fashion Week">Fashion Week</SelectItem>
                  <SelectItem value="Sport">Sport</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="flex items-center space-x-2">
              <Calendar className="h-4 w-4 text-gray-500" />
              <Button
                variant={sortBy === 'newest' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSortBy('newest')}
                className="flex items-center gap-1"
                data-testid="sort-newest"
              >
                <SortDesc className="h-3 w-3" />
                Newest
              </Button>
              <Button
                variant={sortBy === 'oldest' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSortBy('oldest')}
                className="flex items-center gap-1"
                data-testid="sort-oldest"
              >
                <SortAsc className="h-3 w-3" />
                Oldest
              </Button>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <Button
              variant={viewMode === 'grid' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setViewMode('grid')}
              className="flex items-center gap-1"
              data-testid="view-grid"
            >
              <Grid3X3 className="h-3 w-3" />
              Grid
            </Button>
            <Button
              variant={viewMode === 'list' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setViewMode('list')}
              className="flex items-center gap-1"
              data-testid="view-list"
            >
              <List className="h-3 w-3" />
              List
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Video List */}
          <div className="lg:col-span-2">
            {filteredAndSortedVideos.length === 0 ? (
              <Card data-testid="empty-state">
                <CardContent className="p-12 text-center">
                  <Video className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No videos found</h3>
                  <p className="text-gray-600 mb-6">
                    {searchTerm ? 'Try adjusting your search terms.' : 'No videos available.'}
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className={`${
                viewMode === 'grid' 
                  ? 'grid grid-cols-1 md:grid-cols-2 gap-6' 
                  : 'space-y-4'
              }`}>
                {filteredAndSortedVideos.map((video: VideoType) => (
                  <Card key={video.id} className="overflow-hidden" data-testid={`video-card-${video.id}`}>
                    <CardContent className="p-6">
                      <div className={`${
                        viewMode === 'list' 
                          ? 'flex items-start space-x-4' 
                          : 'space-y-4'
                      }`}>
                        {/* Video Thumbnail */}
                        <div 
                          className={`relative bg-gray-900 rounded group cursor-pointer ${
                            viewMode === 'list' 
                              ? 'w-40 h-24 flex-shrink-0' 
                              : 'w-full h-48'
                          }`}
                          onClick={() => setSelectedVideo(video)}
                        >
                          <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center group-hover:bg-opacity-30 transition-all">
                            <Video className="text-white h-6 w-6" />
                          </div>
                          {video.duration && (
                            <div className="absolute top-2 right-2">
                              <span className="bg-black text-white px-2 py-1 text-xs font-medium rounded">
                                {Math.floor(video.duration / 60)}:{(video.duration % 60).toString().padStart(2, '0')}
                              </span>
                            </div>
                          )}
                        </div>
                        
                        <div className={`${viewMode === 'list' ? 'flex-1' : ''}`}>
                          <div className="flex items-start justify-between">
                            <div>
                              <h3 className="font-semibold text-gray-900 mb-1" data-testid="video-title">{video.title}</h3>
                              {video.description && (
                                <p className="text-sm text-gray-600 mb-2" data-testid="video-description">{video.description}</p>
                              )}
                              <div className="flex items-center space-x-4 text-sm text-gray-500">
                                <span data-testid="video-views">{video.views || 0} views</span>
                                <span data-testid="video-date">
                                  {video.createdAt ? new Date(video.createdAt).toLocaleDateString() : 'No date'}
                                </span>
                                <Badge className={getStatusColor(video.status)} data-testid="video-status">
                                  {video.status}
                                </Badge>
                              </div>
                            </div>
                            
                            <div className="flex items-center space-x-2">
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => setSelectedVideo(video)}
                                data-testid={`button-edit-${video.id}`}
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => setEditingCarousel(video.id)}
                                data-testid={`button-carousel-${video.id}`}
                              >
                                <Palette className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                data-testid={`button-analytics-${video.id}`}
                              >
                                <BarChart3 className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                data-testid={`button-copy-${video.id}`}
                              >
                                <Copy className="h-4 w-4" />
                              </Button>
                              {!video.isGlobal && (
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => importToGlobalMutation.mutate(video.id)}
                                  title="Import to Global Library ($25)"
                                  data-testid={`button-import-${video.id}`}
                                >
                                  <Globe className="h-4 w-4 text-green-600" />
                                </Button>
                              )}
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => deleteVideoMutation.mutate(video.id)}
                                className="text-red-600 hover:text-red-700"
                                data-testid={`button-delete-${video.id}`}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                          
                          {video.isGlobal && (
                            <Badge className="bg-green-100 text-green-800 mt-2">
                              <Globe className="h-3 w-3 mr-1" />
                              In Global Library
                            </Badge>
                          )}
                          
                          {video.aiAnalysis && typeof video.aiAnalysis === 'object' && 'totalProducts' in video.aiAnalysis ? (
                            <div className="mt-3 text-sm text-gray-600">
                              <span className="font-medium">AI Analysis: </span>
                              <span>{String((video.aiAnalysis as any).totalProducts)} products identified</span>
                            </div>
                          ) : null}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
            
            {/* Carousel Editor Modal */}
            {editingCarousel && (
              <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                <div className="bg-white rounded-lg max-w-6xl w-full max-h-[90vh] overflow-auto">
                  <div className="p-6">
                    <div className="flex items-center justify-between mb-6">
                      <h2 className="text-2xl font-bold text-black">Carousel Editor</h2>
                      <Button
                        onClick={() => setEditingCarousel(null)}
                        variant="outline"
                        data-testid="button-close-carousel-editor"
                      >
                        Close
                      </Button>
                    </div>
                    <CarouselEditor
                      videoId={editingCarousel}
                      onSave={() => {
                        setEditingCarousel(null);
                        toast({
                          title: "Carousel Updated",
                          description: "Your carousel settings have been saved successfully.",
                        });
                      }}
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Video Preview/Editor */}
          <div className="lg:col-span-1">
            <Card data-testid="video-preview-panel">
              <CardHeader>
                <CardTitle>
                  {selectedVideo ? 'Video Preview' : 'Select a Video'}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {selectedVideo ? (
                  <div className="space-y-4">
                    <VideoPlayer
                      video={selectedVideo}
                      showBranding={true}
                      data-testid="selected-video-player"
                    />
                    
                    <div className="space-y-3">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Video Title
                        </label>
                        <Input
                          value={selectedVideo.title}
                          className="w-full"
                          data-testid="input-video-title"
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Description
                        </label>
                        <Input
                          value={selectedVideo.description || ''}
                          placeholder="Enter video description..."
                          className="w-full"
                          data-testid="input-video-description"
                        />
                      </div>
                      
                      <div className="flex space-x-2">
                        <Button className="flex-1 btn-materialized" data-testid="button-save-changes">
                          Save Changes
                        </Button>
                        <Link href="/embed">
                          <Button variant="outline" className="flex-1" data-testid="button-get-embed">
                            Get Embed Code
                          </Button>
                        </Link>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <Video className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600">Select a video to preview and edit</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
