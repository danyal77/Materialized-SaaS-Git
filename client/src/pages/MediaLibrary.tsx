import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { DollarSign, Eye, Clock, Star, Video, Users, TrendingUp, Heart, PlayCircle, BarChart3, ArrowUpDown, FolderOpen, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { Video as VideoType, Playlist, PlaylistVideo } from "@shared/schema";

// Mock data for playlists with performance metrics
interface PlaylistWithMetrics extends Playlist {
  videoCount: number;
  videos?: (PlaylistVideo & { video: VideoType })[];
}

const mockPlaylistsData: PlaylistWithMetrics[] = [
  {
    id: "1",
    userId: "admin",
    name: "Fashion Forward Collection",
    description: "Latest fashion trends and styling tips",
    thumbnail: "/api/placeholder/300/200",
    isPublic: true,
    totalViews: 125000,
    totalClicks: 8900,
    totalRevenue: "2150.75" as any,
    conversionRate: "7.1200" as any,
    avgEngagementRate: "12.5000" as any,
    videoCount: 8,
    createdAt: new Date("2024-01-15"),
    updatedAt: new Date("2024-01-20"),
  },
  {
    id: "2",
    userId: "admin",
    name: "Tech Review Hub",
    description: "In-depth technology product reviews",
    thumbnail: "/api/placeholder/300/200",
    isPublic: false,
    totalViews: 89000,
    totalClicks: 6700,
    totalRevenue: "1890.25" as any,
    conversionRate: "7.5300" as any,
    avgEngagementRate: "15.2000" as any,
    videoCount: 12,
    createdAt: new Date("2024-01-10"),
    updatedAt: new Date("2024-01-18"),
  },
  {
    id: "3",
    userId: "admin",
    name: "Home & Lifestyle",
    description: "Home decor and lifestyle inspiration",
    thumbnail: "/api/placeholder/300/200",
    isPublic: true,
    totalViews: 67000,
    totalClicks: 4100,
    totalRevenue: "1245.50" as any,
    conversionRate: "6.1200" as any,
    avgEngagementRate: "9.8000" as any,
    videoCount: 6,
    createdAt: new Date("2024-01-12"),
    updatedAt: new Date("2024-01-16"),
  },
];

const mockPlaylistVideos = [
  {
    id: "pv1",
    playlistId: "1",
    videoId: "v1",
    position: 1,
    views: 45000,
    clicks: 3200,
    revenue: "780.25" as any,
    engagementRate: "7.1100" as any,
    addedAt: new Date("2024-01-15"),
    video: {
      id: "v1",
      title: "Fashion Trends 2024: Latest Styles & Must-Have Items",
      description: "Discover the hottest fashion trends for 2024",
      thumbnailPath: "/api/placeholder/300/200",
      duration: 525, // 8:45
      views: 45000,
    } as VideoType,
  },
  {
    id: "pv2",
    playlistId: "1",
    videoId: "v2",
    position: 2,
    views: 38000,
    clicks: 2850,
    revenue: "690.50" as any,
    engagementRate: "7.5000" as any,
    addedAt: new Date("2024-01-16"),
    video: {
      id: "v2",
      title: "Winter Style Guide: Cozy & Chic Outfits",
      description: "Stay stylish during the winter season",
      thumbnailPath: "/api/placeholder/300/200",
      duration: 415, // 6:55
      views: 38000,
    } as VideoType,
  },
];

export default function MediaLibrary() {
  const [sortBy, setSortBy] = useState<'newest' | 'performance' | 'revenue'>('performance');
  const [selectedPlaylist, setSelectedPlaylist] = useState<PlaylistWithMetrics | null>(null);
  const [showPlaylistDetail, setShowPlaylistDetail] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch playlists (using mock data for now)
  const { data: playlists = mockPlaylistsData } = useQuery({
    queryKey: ['/api/playlists'],
    queryFn: () => Promise.resolve(mockPlaylistsData),
  });

  // Fetch playlist videos when viewing details
  const { data: playlistVideos = [] } = useQuery({
    queryKey: ['/api/playlists', selectedPlaylist?.id, 'videos'],
    queryFn: () => Promise.resolve(mockPlaylistVideos.filter(pv => pv.playlistId === selectedPlaylist?.id)),
    enabled: !!selectedPlaylist,
  });

  // Calculate performance score for sorting
  const calculatePerformanceScore = (playlist: PlaylistWithMetrics): number => {
    const views = playlist.totalViews || 0;
    const clicks = playlist.totalClicks || 0;
    const revenue = parseFloat(playlist.totalRevenue as string) || 0;
    const conversionRate = parseFloat(playlist.conversionRate as string) || 0;
    const engagementRate = parseFloat(playlist.avgEngagementRate as string) || 0;
    
    // Weighted performance score
    return (views * 0.3) + (clicks * 2) + (revenue * 10) + (conversionRate * 1000) + (engagementRate * 500);
  };

  // Sort playlists based on selected criteria
  const sortedPlaylists = [...playlists].sort((a, b) => {
    switch (sortBy) {
      case 'performance':
        return calculatePerformanceScore(b) - calculatePerformanceScore(a);
      case 'revenue':
        return parseFloat(b.totalRevenue as string) - parseFloat(a.totalRevenue as string);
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

  const getPerformanceBadge = (playlist: PlaylistWithMetrics) => {
    const conversionRate = parseFloat(playlist.conversionRate as string) || 0;
    if (conversionRate >= 8) {
      return <Badge className="bg-green-600 text-white">High Performer</Badge>;
    } else if (conversionRate >= 5) {
      return <Badge className="bg-yellow-600 text-white">Good Performer</Badge>;
    }
    return <Badge variant="outline">Needs Optimization</Badge>;
  };

  const openPlaylistDetail = (playlist: PlaylistWithMetrics) => {
    setSelectedPlaylist(playlist);
    setShowPlaylistDetail(true);
  };

  // Calculate totals for stats cards
  const totalPlaylists = playlists.length;
  const totalViews = playlists.reduce((sum, playlist) => sum + (playlist.totalViews || 0), 0);
  const totalRevenue = playlists.reduce((sum, playlist) => sum + parseFloat(playlist.totalRevenue as string || "0"), 0);
  const avgConversionRate = totalPlaylists > 0 
    ? playlists.reduce((sum, playlist) => sum + parseFloat(playlist.conversionRate as string || "0"), 0) / totalPlaylists 
    : 0;

  return (
    <div className="min-h-screen bg-[#dcd5cf] text-black p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl lg:text-5xl font-black text-black mb-2">My Playlists</h1>
          <p className="text-gray-600">
            Track the performance of your video playlists and optimize for better engagement and revenue.
          </p>
        </div>

        {/* Stats Cards - Keep as requested by user */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="bg-gray-900 border-gray-700">
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <PlayCircle className="h-5 w-5 text-[#404040]" />
                <div>
                  <div className="text-2xl font-bold text-white">{totalPlaylists}</div>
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
                  <div className="text-2xl font-bold text-white">{totalViews.toLocaleString()}</div>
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
                  <div className="text-2xl font-bold text-white">${totalRevenue.toFixed(2)}</div>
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
                  <div className="text-2xl font-bold text-white">{avgConversionRate.toFixed(1)}%</div>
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
              <SelectTrigger className="w-48">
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
            <Card key={playlist.id} className="bg-gray-900 border-gray-700 cursor-pointer hover:bg-gray-800 transition-colors" onClick={() => openPlaylistDetail(playlist)}>
              <CardContent className="p-0">
                <div className="relative">
                  <img src={playlist.thumbnail || ''} alt={playlist.name} className="w-full h-48 object-cover rounded-t-lg" />
                  <div className="absolute top-4 right-4">
                    {getPerformanceBadge(playlist)}
                  </div>
                  <div className="absolute bottom-4 right-4 bg-black bg-opacity-75 px-2 py-1 rounded text-white text-sm">
                    {playlist.videoCount} videos
                  </div>
                </div>
                <div className="p-4">
                  <h3 className="text-lg font-bold text-white mb-2" data-testid={`playlist-title-${playlist.id}`}>{playlist.name}</h3>
                  <p className="text-sm text-gray-400 mb-3 line-clamp-2">{playlist.description}</p>
                  
                  {/* Performance Metrics */}
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div className="text-center">
                      <div className="text-lg font-bold text-white" data-testid={`playlist-views-${playlist.id}`}>{(playlist.totalViews || 0).toLocaleString()}</div>
                      <div className="text-xs text-gray-500">Views</div>
                    </div>
                    <div className="text-center">
                      <div className="text-lg font-bold text-white" data-testid={`playlist-revenue-${playlist.id}`}>${parseFloat(playlist.totalRevenue as string).toFixed(0)}</div>
                      <div className="text-xs text-gray-500">Revenue</div>
                    </div>
                    <div className="text-center">
                      <div className="text-lg font-bold text-white" data-testid={`playlist-conversion-${playlist.id}`}>{parseFloat(playlist.conversionRate as string).toFixed(1)}%</div>
                      <div className="text-xs text-gray-500">Conversion</div>
                    </div>
                    <div className="text-center">
                      <div className="text-lg font-bold text-white" data-testid={`playlist-engagement-${playlist.id}`}>{parseFloat(playlist.avgEngagementRate as string).toFixed(1)}%</div>
                      <div className="text-xs text-gray-500">Engagement</div>
                    </div>
                  </div>
                  
                  <Button className="w-full bg-[#404040] hover:bg-[#303030] text-white" data-testid={`button-open-playlist-${playlist.id}`}>
                    <FolderOpen className="w-4 h-4 mr-2" />
                    View Details
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {sortedPlaylists.length === 0 && (
          <div className="text-center py-12">
            <PlayCircle className="h-16 w-16 text-gray-500 mx-auto mb-4" />
            <p className="text-gray-600 text-lg">No playlists found. Create your first playlist to get started!</p>
          </div>
        )}

      </div>

      {/* Playlist Detail Modal */}
      <Dialog open={showPlaylistDetail} onOpenChange={setShowPlaylistDetail}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-auto bg-gray-900 text-white">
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
                  <div className="text-2xl font-bold">{selectedPlaylist.videoCount}</div>
                  <div className="text-sm text-gray-400">Videos</div>
                </div>
                <div className="text-center p-4 bg-gray-800 rounded-lg">
                  <div className="text-2xl font-bold">{(selectedPlaylist.totalViews || 0).toLocaleString()}</div>
                  <div className="text-sm text-gray-400">Total Views</div>
                </div>
                <div className="text-center p-4 bg-gray-800 rounded-lg">
                  <div className="text-2xl font-bold">${parseFloat(selectedPlaylist.totalRevenue as string).toFixed(2)}</div>
                  <div className="text-sm text-gray-400">Revenue</div>
                </div>
                <div className="text-center p-4 bg-gray-800 rounded-lg">
                  <div className="text-2xl font-bold">{parseFloat(selectedPlaylist.conversionRate as string).toFixed(1)}%</div>
                  <div className="text-sm text-gray-400">Conversion Rate</div>
                </div>
              </div>

              {/* Individual Video Performance */}
              <div>
                <h3 className="text-xl font-bold mb-4">Individual Video Performance</h3>
                <div className="space-y-3">
                  {playlistVideos.map((item) => (
                    <div key={item.id} className="flex items-center p-4 bg-gray-800 rounded-lg" data-testid={`playlist-video-${item.video.id}`}>
                      <img src={item.video.thumbnailPath || ''} alt={item.video.title} className="w-16 h-12 object-cover rounded mr-4" />
                      <div className="flex-1">
                        <h4 className="font-medium text-white mb-1">{item.video.title}</h4>
                        <div className="text-sm text-gray-400">
                          Duration: {formatDuration(item.video.duration || 0)}
                        </div>
                      </div>
                      <div className="grid grid-cols-4 gap-6 text-center">
                        <div>
                          <div className="font-bold text-white" data-testid={`video-views-${item.video.id}`}>{(item.views || 0).toLocaleString()}</div>
                          <div className="text-xs text-gray-500">Views</div>
                        </div>
                        <div>
                          <div className="font-bold text-white" data-testid={`video-clicks-${item.video.id}`}>{(item.clicks || 0).toLocaleString()}</div>
                          <div className="text-xs text-gray-500">Clicks</div>
                        </div>
                        <div>
                          <div className="font-bold text-white" data-testid={`video-revenue-${item.video.id}`}>${parseFloat(item.revenue as string).toFixed(2)}</div>
                          <div className="text-xs text-gray-500">Revenue</div>
                        </div>
                        <div>
                          <div className="font-bold text-white" data-testid={`video-engagement-${item.video.id}`}>{parseFloat(item.engagementRate as string).toFixed(1)}%</div>
                          <div className="text-xs text-gray-500">Engagement</div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}