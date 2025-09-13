import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { DollarSign, Eye, Clock, Star, Video, Users, TrendingUp, Heart, PlayCircle, BarChart3, ArrowUpDown, FolderOpen, Play, Plus, Edit, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Switch } from "@/components/ui/switch";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Video as VideoType, Playlist, PlaylistVideo, InsertPlaylist } from "@shared/schema";
import { insertPlaylistSchema } from "@shared/schema";

// Define types with proper decimal field handling
interface PlaylistWithMetrics extends Playlist {
  videoCount: number;
  videos?: (PlaylistVideo & { video: VideoType })[];
}

interface PlaylistFormData extends InsertPlaylist {}

export default function MediaLibrary() {
  const [sortBy, setSortBy] = useState<'newest' | 'performance' | 'revenue'>('performance');
  const [selectedPlaylist, setSelectedPlaylist] = useState<PlaylistWithMetrics | null>(null);
  const [showPlaylistDetail, setShowPlaylistDetail] = useState(false);
  const [showCreatePlaylist, setShowCreatePlaylist] = useState(false);
  const [showEditPlaylist, setShowEditPlaylist] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [playlistToDelete, setPlaylistToDelete] = useState<string | null>(null);
  const { toast } = useToast();

  // Form for playlist creation/editing
  const form = useForm<PlaylistFormData>({
    resolver: zodResolver(insertPlaylistSchema),
    defaultValues: {
      name: "",
      description: "",
      thumbnail: "",
      isPublic: false,
    },
  });

  // Fetch playlists with proper error handling
  const { 
    data: playlists = [], 
    isLoading: playlistsLoading, 
    error: playlistsError,
    refetch: refetchPlaylists
  } = useQuery({
    queryKey: ['/api/playlists'],
    staleTime: 1000 * 60 * 5, // 5 minutes
  });

  // Fetch playlist videos when viewing details
  const { 
    data: playlistVideosData,
    isLoading: playlistVideosLoading,
    error: playlistVideosError
  } = useQuery({
    queryKey: ['/api/playlists', selectedPlaylist?.id, 'videos'],
    enabled: !!selectedPlaylist?.id,
    staleTime: 1000 * 60 * 2, // 2 minutes
  });

  const playlistVideos = playlistVideosData?.videos || [];

  // Create playlist mutation
  const createPlaylistMutation = useMutation({
    mutationFn: (data: PlaylistFormData) => apiRequest(`/api/playlists`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/playlists'] });
      setShowCreatePlaylist(false);
      form.reset();
      toast({
        title: "Success",
        description: "Playlist created successfully!",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to create playlist. Please try again.",
        variant: "destructive",
      });
      console.error("Create playlist error:", error);
    },
  });

  // Update playlist mutation
  const updatePlaylistMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<PlaylistFormData> }) => 
      apiRequest(`/api/playlists/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/playlists'] });
      setShowEditPlaylist(false);
      setSelectedPlaylist(null);
      form.reset();
      toast({
        title: "Success",
        description: "Playlist updated successfully!",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to update playlist. Please try again.",
        variant: "destructive",
      });
      console.error("Update playlist error:", error);
    },
  });

  // Delete playlist mutation
  const deletePlaylistMutation = useMutation({
    mutationFn: (id: string) => apiRequest(`/api/playlists/${id}`, {
      method: 'DELETE',
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/playlists'] });
      setShowDeleteConfirm(false);
      setPlaylistToDelete(null);
      setSelectedPlaylist(null);
      setShowPlaylistDetail(false);
      toast({
        title: "Success",
        description: "Playlist deleted successfully!",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to delete playlist. Please try again.",
        variant: "destructive",
      });
      console.error("Delete playlist error:", error);
    },
  });

  // Helper functions for decimal field handling
  const parseDecimal = (value: string | number | undefined): number => {
    if (typeof value === 'number') return value;
    return parseFloat(value || '0') || 0;
  };

  // Calculate performance score for sorting
  const calculatePerformanceScore = (playlist: Playlist): number => {
    const views = playlist.totalViews || 0;
    const clicks = playlist.totalClicks || 0;
    const revenue = parseDecimal(playlist.totalRevenue);
    const conversionRate = parseDecimal(playlist.conversionRate);
    const engagementRate = parseDecimal(playlist.avgEngagementRate);
    
    // Weighted performance score
    return (views * 0.3) + (clicks * 2) + (revenue * 10) + (conversionRate * 1000) + (engagementRate * 500);
  };

  // Sort playlists based on selected criteria
  const sortedPlaylists = [...playlists].sort((a, b) => {
    switch (sortBy) {
      case 'performance':
        return calculatePerformanceScore(b) - calculatePerformanceScore(a);
      case 'revenue':
        return parseDecimal(b.totalRevenue) - parseDecimal(a.totalRevenue);
      case 'newest':
      default:
        return new Date(b.updatedAt!).getTime() - new Date(a.updatedAt!).getTime();
    }
  });

  const formatDuration = (seconds: number): string => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const getPublishDateBadge = (playlist: Playlist) => {
    const publishDate = playlist.createdAt ? new Date(playlist.createdAt) : null;
    if (!publishDate) return null;
    
    const formatDate = (date: Date) => {
      return date.toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric', 
        year: 'numeric' 
      });
    };
    
    return (
      <Badge 
        className="bg-gray-700 text-gray-200 border-gray-600" 
        data-testid={`badge-publish-date-${playlist.id}`}
      >
        Published {formatDate(publishDate)}
      </Badge>
    );
  };

  const openPlaylistDetail = (playlist: Playlist) => {
    setSelectedPlaylist(playlist as PlaylistWithMetrics);
    setShowPlaylistDetail(true);
  };

  const openEditPlaylist = (playlist: Playlist) => {
    form.reset({
      name: playlist.name,
      description: playlist.description || "",
      thumbnail: playlist.thumbnail || "",
      isPublic: playlist.isPublic || false,
    });
    setSelectedPlaylist(playlist as PlaylistWithMetrics);
    setShowEditPlaylist(true);
  };

  const openDeleteConfirm = (playlistId: string) => {
    setPlaylistToDelete(playlistId);
    setShowDeleteConfirm(true);
  };

  const handleCreatePlaylist = (data: PlaylistFormData) => {
    createPlaylistMutation.mutate(data);
  };

  const handleUpdatePlaylist = (data: PlaylistFormData) => {
    if (selectedPlaylist) {
      updatePlaylistMutation.mutate({ id: selectedPlaylist.id, data });
    }
  };

  const handleDeletePlaylist = () => {
    if (playlistToDelete) {
      deletePlaylistMutation.mutate(playlistToDelete);
    }
  };

  // Calculate totals for stats cards
  const totalPlaylists = playlists.length;
  const totalViews = playlists.reduce((sum, playlist) => sum + (playlist.totalViews || 0), 0);
  const totalRevenue = playlists.reduce((sum, playlist) => sum + parseDecimal(playlist.totalRevenue), 0);
  const avgConversionRate = totalPlaylists > 0 
    ? playlists.reduce((sum, playlist) => sum + parseDecimal(playlist.conversionRate), 0) / totalPlaylists 
    : 0;

  // Render loading skeleton
  if (playlistsLoading) {
    return (
      <div className="min-h-screen bg-[#dcd5cf] text-black p-8">
        <div className="max-w-7xl mx-auto">
          <div className="mb-8">
            <h1 className="text-4xl lg:text-5xl font-black text-black mb-2">My Playlists</h1>
            <p className="text-gray-600">
              Track the performance of your video playlists and optimize for better engagement and revenue.
            </p>
          </div>

          {/* Loading Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            {[...Array(4)].map((_, i) => (
              <Card key={i} className="bg-gray-900 border-gray-700">
                <CardContent className="p-4">
                  <div className="flex items-center space-x-2">
                    <Skeleton className="h-5 w-5" />
                    <div>
                      <Skeleton className="h-8 w-16 mb-1" />
                      <Skeleton className="h-4 w-20" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Loading Playlists Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <Card key={i} className="bg-gray-900 border-gray-700">
                <CardContent className="p-0">
                  <Skeleton className="w-full h-48 rounded-t-lg" />
                  <div className="p-4">
                    <Skeleton className="h-6 w-3/4 mb-2" />
                    <Skeleton className="h-4 w-full mb-3" />
                    <div className="grid grid-cols-2 gap-4 mb-4">
                      {[...Array(4)].map((_, j) => (
                        <div key={j} className="text-center">
                          <Skeleton className="h-6 w-12 mx-auto mb-1" />
                          <Skeleton className="h-3 w-16 mx-auto" />
                        </div>
                      ))}
                    </div>
                    <Skeleton className="h-10 w-full" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Render error state
  if (playlistsError) {
    return (
      <div className="min-h-screen bg-[#dcd5cf] text-black p-8">
        <div className="max-w-7xl mx-auto">
          <div className="mb-8">
            <h1 className="text-4xl lg:text-5xl font-black text-black mb-2">My Playlists</h1>
            <p className="text-gray-600">
              Track the performance of your video playlists and optimize for better engagement and revenue.
            </p>
          </div>
          
          <Alert className="mb-6" data-testid="playlists-error">
            <AlertDescription>
              Failed to load playlists. Please try again.
              <Button 
                variant="outline" 
                size="sm" 
                className="ml-4"
                onClick={() => refetchPlaylists()}
                data-testid="button-retry-playlists"
              >
                Retry
              </Button>
            </AlertDescription>
          </Alert>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#dcd5cf] text-black p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-4xl lg:text-5xl font-black text-black mb-2" data-testid="page-title">My Playlists</h1>
              <p className="text-gray-600">
                Track the performance of your video playlists and optimize for better engagement and revenue.
              </p>
            </div>
            <Button 
              onClick={() => setShowCreatePlaylist(true)}
              className="bg-[#404040] hover:bg-[#303030] text-white"
              data-testid="button-create-playlist"
            >
              <Plus className="w-4 h-4 mr-2" />
              Create Playlist
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="bg-gray-900 border-gray-700">
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <PlayCircle className="h-5 w-5 text-[#404040]" />
                <div>
                  <div className="text-2xl font-bold text-white" data-testid="stat-total-playlists">{totalPlaylists}</div>
                  <div className="text-sm text-gray-400">Total Playlists</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gray-900 border-gray-700">
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <Eye className="h-5 w-5 text-gray-400" />
                <div>
                  <div className="text-2xl font-bold text-white" data-testid="stat-total-views">{totalViews.toLocaleString()}</div>
                  <div className="text-sm text-gray-400">Total Views</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gray-900 border-gray-700">
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <DollarSign className="h-5 w-5 text-gray-400" />
                <div>
                  <div className="text-2xl font-bold text-white" data-testid="stat-total-revenue">${totalRevenue.toFixed(2)}</div>
                  <div className="text-sm text-gray-400">Total Revenue</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gray-900 border-gray-700">
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <TrendingUp className="h-5 w-5 text-gray-400" />
                <div>
                  <div className="text-2xl font-bold text-white" data-testid="stat-avg-conversion">{avgConversionRate.toFixed(1)}%</div>
                  <div className="text-sm text-gray-400">Avg. Conversion</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sort Controls */}
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-4">
            <ArrowUpDown className="h-5 w-5 text-gray-600" />
            <span className="text-lg font-medium text-black">Sort by:</span>
            <Select value={sortBy} onValueChange={(value: 'newest' | 'performance' | 'revenue') => setSortBy(value)}>
              <SelectTrigger className="w-48" data-testid="select-sort-by">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="performance">Best Performing</SelectItem>
                <SelectItem value="revenue">Highest Revenue</SelectItem>
                <SelectItem value="newest">Recently Updated</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Playlists Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sortedPlaylists.map((playlist) => (
            <Card key={playlist.id} className="bg-gray-900 border-gray-700 hover:bg-gray-800 transition-colors" data-testid={`card-playlist-${playlist.id}`}>
              <CardContent className="p-0">
                <div className="relative cursor-pointer" onClick={() => openPlaylistDetail(playlist)}>
                  <img 
                    src={playlist.thumbnail || '/api/placeholder/300/200'} 
                    alt={playlist.name} 
                    className="w-full h-48 object-cover rounded-t-lg" 
                    data-testid={`img-playlist-thumbnail-${playlist.id}`}
                  />
                  <div className="absolute top-4 right-4">
                    {getPublishDateBadge(playlist)}
                  </div>
                  <div className="absolute bottom-4 right-4 bg-black bg-opacity-75 px-2 py-1 rounded text-white text-sm" data-testid={`text-video-count-${playlist.id}`}>
                    {playlist.videoCount || 0} videos
                  </div>
                </div>
                <div className="p-4">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="text-lg font-bold text-white flex-1" data-testid={`text-playlist-name-${playlist.id}`}>{playlist.name}</h3>
                    <div className="flex gap-2 ml-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          openEditPlaylist(playlist);
                        }}
                        data-testid={`button-edit-playlist-${playlist.id}`}
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          openDeleteConfirm(playlist.id);
                        }}
                        data-testid={`button-delete-playlist-${playlist.id}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                  <p className="text-sm text-gray-400 mb-3 line-clamp-2" data-testid={`text-playlist-description-${playlist.id}`}>{playlist.description}</p>
                  
                  {/* Performance Metrics */}
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div className="text-center">
                      <div className="text-lg font-bold text-white" data-testid={`text-playlist-views-${playlist.id}`}>{(playlist.totalViews || 0).toLocaleString()}</div>
                      <div className="text-xs text-gray-500">Views</div>
                    </div>
                    <div className="text-center">
                      <div className="text-lg font-bold text-white" data-testid={`text-playlist-revenue-${playlist.id}`}>${parseDecimal(playlist.totalRevenue).toFixed(0)}</div>
                      <div className="text-xs text-gray-500">Revenue</div>
                    </div>
                    <div className="text-center">
                      <div className="text-lg font-bold text-white" data-testid={`text-playlist-conversion-${playlist.id}`}>{parseDecimal(playlist.conversionRate).toFixed(1)}%</div>
                      <div className="text-xs text-gray-500">Conversion</div>
                    </div>
                    <div className="text-center">
                      <div className="text-lg font-bold text-white" data-testid={`text-playlist-engagement-${playlist.id}`}>{parseDecimal(playlist.avgEngagementRate).toFixed(1)}%</div>
                      <div className="text-xs text-gray-500">Engagement</div>
                    </div>
                  </div>
                  
                  <Button 
                    className="w-full bg-[#404040] hover:bg-[#303030] text-white" 
                    onClick={() => openPlaylistDetail(playlist)}
                    data-testid={`button-view-playlist-${playlist.id}`}
                  >
                    <FolderOpen className="w-4 h-4 mr-2" />
                    View Details
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {sortedPlaylists.length === 0 && (
          <div className="text-center py-12" data-testid="empty-playlists-state">
            <PlayCircle className="h-16 w-16 text-gray-500 mx-auto mb-4" />
            <p className="text-gray-600 text-lg mb-4">No playlists found. Create your first playlist to get started!</p>
            <Button 
              onClick={() => setShowCreatePlaylist(true)}
              className="bg-[#404040] hover:bg-[#303030] text-white"
              data-testid="button-create-first-playlist"
            >
              <Plus className="w-4 h-4 mr-2" />
              Create Your First Playlist
            </Button>
          </div>
        )}

      </div>

      {/* Create Playlist Modal */}
      <Dialog open={showCreatePlaylist} onOpenChange={setShowCreatePlaylist}>
        <DialogContent className="max-w-md bg-gray-900 text-white" data-testid="dialog-create-playlist">
          <DialogHeader>
            <DialogTitle>Create New Playlist</DialogTitle>
            <DialogDescription>
              Create a new playlist to organize your videos.
            </DialogDescription>
          </DialogHeader>
          
          <Form {...form}>
            <form onSubmit={form.handleSubmit(handleCreatePlaylist)} className="space-y-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Playlist Name</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="Enter playlist name" data-testid="input-playlist-name" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description</FormLabel>
                    <FormControl>
                      <Textarea {...field} placeholder="Enter playlist description" data-testid="textarea-playlist-description" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="thumbnail"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Thumbnail URL (Optional)</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="Enter thumbnail URL" data-testid="input-playlist-thumbnail" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="isPublic"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                    <div className="space-y-0.5">
                      <FormLabel>Public Playlist</FormLabel>
                      <FormDescription>
                        Make this playlist visible to other users
                      </FormDescription>
                    </div>
                    <FormControl>
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                        data-testid="switch-playlist-public"
                      />
                    </FormControl>
                  </FormItem>
                )}
              />

              <div className="flex justify-end gap-2 pt-4">
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => setShowCreatePlaylist(false)}
                  data-testid="button-cancel-create"
                >
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  disabled={createPlaylistMutation.isPending}
                  data-testid="button-submit-create"
                >
                  {createPlaylistMutation.isPending ? "Creating..." : "Create Playlist"}
                </Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {/* Edit Playlist Modal */}
      <Dialog open={showEditPlaylist} onOpenChange={setShowEditPlaylist}>
        <DialogContent className="max-w-md bg-gray-900 text-white" data-testid="dialog-edit-playlist">
          <DialogHeader>
            <DialogTitle>Edit Playlist</DialogTitle>
            <DialogDescription>
              Update your playlist information.
            </DialogDescription>
          </DialogHeader>
          
          <Form {...form}>
            <form onSubmit={form.handleSubmit(handleUpdatePlaylist)} className="space-y-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Playlist Name</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="Enter playlist name" data-testid="input-edit-playlist-name" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description</FormLabel>
                    <FormControl>
                      <Textarea {...field} placeholder="Enter playlist description" data-testid="textarea-edit-playlist-description" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="thumbnail"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Thumbnail URL (Optional)</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="Enter thumbnail URL" data-testid="input-edit-playlist-thumbnail" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="isPublic"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                    <div className="space-y-0.5">
                      <FormLabel>Public Playlist</FormLabel>
                      <FormDescription>
                        Make this playlist visible to other users
                      </FormDescription>
                    </div>
                    <FormControl>
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                        data-testid="switch-edit-playlist-public"
                      />
                    </FormControl>
                  </FormItem>
                )}
              />

              <div className="flex justify-end gap-2 pt-4">
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => setShowEditPlaylist(false)}
                  data-testid="button-cancel-edit"
                >
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  disabled={updatePlaylistMutation.isPending}
                  data-testid="button-submit-edit"
                >
                  {updatePlaylistMutation.isPending ? "Updating..." : "Update Playlist"}
                </Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Modal */}
      <Dialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
        <DialogContent className="max-w-md bg-gray-900 text-white" data-testid="dialog-delete-playlist">
          <DialogHeader>
            <DialogTitle>Delete Playlist</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this playlist? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          
          <div className="flex justify-end gap-2 pt-4">
            <Button 
              variant="outline" 
              onClick={() => setShowDeleteConfirm(false)}
              data-testid="button-cancel-delete"
            >
              Cancel
            </Button>
            <Button 
              variant="destructive" 
              onClick={handleDeletePlaylist}
              disabled={deletePlaylistMutation.isPending}
              data-testid="button-confirm-delete"
            >
              {deletePlaylistMutation.isPending ? "Deleting..." : "Delete Playlist"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Playlist Detail Modal */}
      <Dialog open={showPlaylistDetail} onOpenChange={setShowPlaylistDetail}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-auto bg-gray-900 text-white" data-testid="dialog-playlist-details">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold">
              {selectedPlaylist?.name} - Video Performance
            </DialogTitle>
          </DialogHeader>
          
          {selectedPlaylist && (
            <div className="space-y-6">
              {/* Playlist Overview */}
              <div className="grid grid-cols-4 gap-4">
                <div className="text-center p-4 bg-gray-800 rounded-lg">
                  <div className="text-2xl font-bold" data-testid={`detail-video-count-${selectedPlaylist.id}`}>{selectedPlaylist.videoCount || 0}</div>
                  <div className="text-sm text-gray-400">Videos</div>
                </div>
                <div className="text-center p-4 bg-gray-800 rounded-lg">
                  <div className="text-2xl font-bold" data-testid={`detail-total-views-${selectedPlaylist.id}`}>{(selectedPlaylist.totalViews || 0).toLocaleString()}</div>
                  <div className="text-sm text-gray-400">Total Views</div>
                </div>
                <div className="text-center p-4 bg-gray-800 rounded-lg">
                  <div className="text-2xl font-bold" data-testid={`detail-total-revenue-${selectedPlaylist.id}`}>${parseDecimal(selectedPlaylist.totalRevenue).toFixed(2)}</div>
                  <div className="text-sm text-gray-400">Revenue</div>
                </div>
                <div className="text-center p-4 bg-gray-800 rounded-lg">
                  <div className="text-2xl font-bold" data-testid={`detail-conversion-rate-${selectedPlaylist.id}`}>{parseDecimal(selectedPlaylist.conversionRate).toFixed(1)}%</div>
                  <div className="text-sm text-gray-400">Conversion Rate</div>
                </div>
              </div>

              {/* Individual Video Performance */}
              <div>
                <h3 className="text-xl font-bold mb-4">Individual Video Performance</h3>
                
                {playlistVideosLoading && (
                  <div className="space-y-3">
                    {[...Array(3)].map((_, i) => (
                      <div key={i} className="flex items-center p-4 bg-gray-800 rounded-lg">
                        <Skeleton className="w-16 h-12 rounded mr-4" />
                        <div className="flex-1">
                          <Skeleton className="h-4 w-3/4 mb-1" />
                          <Skeleton className="h-3 w-1/2" />
                        </div>
                        <div className="grid grid-cols-4 gap-6 text-center">
                          {[...Array(4)].map((_, j) => (
                            <div key={j}>
                              <Skeleton className="h-6 w-12 mx-auto mb-1" />
                              <Skeleton className="h-3 w-16 mx-auto" />
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {playlistVideosError && (
                  <Alert data-testid="playlist-videos-error">
                    <AlertDescription>
                      Failed to load playlist videos. Please try again.
                    </AlertDescription>
                  </Alert>
                )}
                
                {!playlistVideosLoading && !playlistVideosError && (
                  <div className="space-y-3">
                    {playlistVideos.length > 0 ? (
                      playlistVideos.map((item: PlaylistVideo & { video: VideoType }) => (
                        <div key={item.id} className="flex items-center p-4 bg-gray-800 rounded-lg" data-testid={`detail-video-${item.video.id}`}>
                          <img 
                            src={item.video.thumbnailPath || '/api/placeholder/300/200'} 
                            alt={item.video.title} 
                            className="w-16 h-12 object-cover rounded mr-4" 
                            data-testid={`detail-video-thumbnail-${item.video.id}`}
                          />
                          <div className="flex-1">
                            <h4 className="font-medium text-white mb-1" data-testid={`detail-video-title-${item.video.id}`}>{item.video.title}</h4>
                            <div className="text-sm text-gray-400">
                              Duration: {formatDuration(item.video.duration || 0)}
                            </div>
                          </div>
                          <div className="grid grid-cols-4 gap-6 text-center">
                            <div>
                              <div className="font-bold text-white" data-testid={`detail-video-views-${item.video.id}`}>{(item.views || 0).toLocaleString()}</div>
                              <div className="text-xs text-gray-500">Views</div>
                            </div>
                            <div>
                              <div className="font-bold text-white" data-testid={`detail-video-clicks-${item.video.id}`}>{(item.clicks || 0).toLocaleString()}</div>
                              <div className="text-xs text-gray-500">Clicks</div>
                            </div>
                            <div>
                              <div className="font-bold text-white" data-testid={`detail-video-revenue-${item.video.id}`}>${parseDecimal(item.revenue).toFixed(2)}</div>
                              <div className="text-xs text-gray-500">Revenue</div>
                            </div>
                            <div>
                              <div className="font-bold text-white" data-testid={`detail-video-engagement-${item.video.id}`}>{parseDecimal(item.engagementRate).toFixed(1)}%</div>
                              <div className="text-xs text-gray-500">Engagement</div>
                            </div>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="text-center py-8" data-testid="empty-playlist-videos">
                        <Video className="h-12 w-12 text-gray-500 mx-auto mb-2" />
                        <p className="text-gray-400">No videos in this playlist yet.</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}