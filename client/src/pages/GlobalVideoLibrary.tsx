import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { 
  Globe, Search, Filter, Play, Plus, Heart, Eye, Clock, Tag,
  BarChart3, Users, TrendingUp, PlayCircle, BookmarkPlus, Check,
  List, Grid3x3, ArrowUpDown, SlidersHorizontal, Upload, DollarSign,
  Star, Zap, TrendingUp as TrendingUpIcon, Settings, Palette, Sparkles,
  Target, Layers, ShoppingBag, MousePointer, Hash, Package,
  PieChart, Activity, CreditCard, Briefcase, Megaphone, Loader2
} from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import YouTubeVideoPlayer from "@/components/YouTubeVideoPlayer";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { Video } from "@shared/schema";

// Video categories for filtering
const videoCategories = [
  { id: 'all', name: 'All Categories', count: 150 },
  { id: 'travel', name: 'Travel', count: 45 },
  { id: 'fashion', name: 'Fashion', count: 38 },
  { id: 'fashion-week', name: 'Fashion Week', count: 12 },
  { id: 'beauty', name: 'Beauty & Wellness', count: 24 },
  { id: 'lifestyle', name: 'Lifestyle', count: 31 },
  { id: 'food', name: 'Food & Dining', count: 18 },
  { id: 'tech', name: 'Technology', count: 15 },
  { id: 'home', name: 'Home & Garden', count: 22 }
];

// Publisher-specific trending hashtags
const trendingHashtags = [
  { tag: '#luxury', count: 2345, trending: true },
  { tag: '#fashion', count: 1892, trending: true },
  { tag: '#travel', count: 1654, trending: false },
  { tag: '#beauty', count: 1432, trending: true },
  { tag: '#lifestyle', count: 1287, trending: false },
  { tag: '#shopping', count: 1156, trending: true },
  { tag: '#designer', count: 987, trending: false },
  { tag: '#wellness', count: 876, trending: false },
  { tag: '#gourmet', count: 765, trending: true },
  { tag: '#tech', count: 654, trending: false },
];

// Product categories for enhanced filtering
const productCategories = [
  { id: 'all-products', name: 'All Products', count: 5420 },
  { id: 'fashion-apparel', name: 'Fashion & Apparel', count: 1850 },
  { id: 'beauty-cosmetics', name: 'Beauty & Cosmetics', count: 1240 },
  { id: 'luxury-goods', name: 'Luxury Goods', count: 890 },
  { id: 'travel-experiences', name: 'Travel & Experiences', count: 675 },
  { id: 'home-lifestyle', name: 'Home & Lifestyle', count: 560 },
  { id: 'tech-gadgets', name: 'Tech & Gadgets', count: 345 },
  { id: 'food-dining', name: 'Food & Dining', count: 280 },
];

// Publisher analytics data
const publisherAnalytics = {
  totalVideos: 1248,
  totalViews: 15600000,
  avgEngagement: 8.4,
  totalRevenue: 245680,
  topPerformingCategory: 'Fashion',
  conversionRate: 3.2,
  avgOrderValue: 156,
  monthlyGrowth: 18.5
};

// Video Card Component
const VideoCard = ({ video, selectedVideos, handleVideoSelect }: { 
  video: Video; 
  selectedVideos: string[]; 
  handleVideoSelect: (videoId: string) => void; 
}) => (
  <Card className={`cursor-pointer transition-all duration-200 hover:shadow-lg ${
    selectedVideos.includes(video.id) ? 'ring-2 ring-[#404040] bg-blue-50' : ''
  }`}>
    <div className="relative">
      <img 
        src={video.thumbnailPath || 'https://images.unsplash.com/photo-1611162617474-5b21e879e113?w=400&h=225&fit=crop'} 
        alt={video.title}
        className="w-full h-48 object-cover rounded-t-lg"
      />
      <div className="absolute inset-0 bg-black/40 opacity-0 hover:opacity-100 transition-opacity duration-200 rounded-t-lg flex items-center justify-center">
        <PlayCircle className="w-12 h-12 text-white" />
      </div>
      <div className="absolute top-2 right-2 flex gap-2">
        {video.status === 'ready' && video.views && video.views > 10000 && (
          <Badge className="bg-red-500 text-white text-xs">
            Popular
          </Badge>
        )}
        <Badge variant="secondary" className="bg-black/70 text-white text-xs">
          {video.duration ? `${Math.floor(video.duration / 60)}:${(video.duration % 60).toString().padStart(2, '0')}` : '0:00'}
        </Badge>
      </div>
      <Button
        variant="ghost"
        size="sm"
        className={`absolute top-2 left-2 ${
          selectedVideos.includes(video.id) 
            ? 'bg-[#404040] text-white hover:bg-[#303030]' 
            : 'bg-white/80 text-gray-700 hover:bg-white'
        }`}
        onClick={(e) => {
          e.stopPropagation();
          handleVideoSelect(video.id);
        }}
        data-testid={`select-video-${video.id}`}
      >
        {selectedVideos.includes(video.id) ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
      </Button>
    </div>
    <CardContent className="p-4">
      <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2">{video.title}</h3>
      <p className="text-sm text-gray-600 mb-3 line-clamp-2">{video.description || 'No description available'}</p>
      
      <div className="flex items-center justify-between text-xs text-gray-500 mb-3">
        <span className="font-medium">Status: {video.status}</span>
        <span>{new Date(video.createdAt).toLocaleDateString()}</span>
      </div>
      
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4 text-xs text-gray-500">
          <div className="flex items-center gap-1">
            <Eye className="w-3 h-3" />
            {(video.views || 0).toLocaleString()}
          </div>
        </div>
        <Badge variant="outline" className="text-xs">
          {video.status}
        </Badge>
      </div>
      
      <div className="flex flex-wrap gap-1 mt-2">
        {(video.hashtags || []).slice(0, 3).map((tag: string) => (
          <Badge key={tag} variant="secondary" className="text-xs bg-gray-100 text-gray-600">
            #{tag}
          </Badge>
        ))}
      </div>
    </CardContent>
  </Card>
);

// Video List Item Component
const VideoListItem = ({ video, selectedVideos, handleVideoSelect }: { 
  video: Video; 
  selectedVideos: string[]; 
  handleVideoSelect: (videoId: string) => void; 
}) => (
  <Card className={`cursor-pointer transition-all duration-200 hover:shadow-md ${
    selectedVideos.includes(video.id) ? 'ring-2 ring-[#404040] bg-blue-50' : ''
  }`}>
    <CardContent className="p-4">
      <div className="flex gap-4">
        <div className="relative flex-shrink-0">
          <img 
            src={video.thumbnailPath || 'https://images.unsplash.com/photo-1611162617474-5b21e879e113?w=200&h=112&fit=crop'} 
            alt={video.title}
            className="w-32 h-20 object-cover rounded"
          />
          <div className="absolute inset-0 bg-black/40 opacity-0 hover:opacity-100 transition-opacity duration-200 rounded flex items-center justify-center">
            <PlayCircle className="w-8 h-8 text-white" />
          </div>
          <Badge variant="secondary" className="absolute bottom-1 right-1 bg-black/70 text-white text-xs">
            {video.duration ? `${Math.floor(video.duration / 60)}:${(video.duration % 60).toString().padStart(2, '0')}` : '0:00'}
          </Badge>
        </div>
        
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <h3 className="font-semibold text-gray-900 mb-1">{video.title}</h3>
              <p className="text-sm text-gray-600 mb-2 line-clamp-2">{video.description || 'No description available'}</p>
              
              <div className="flex items-center gap-4 text-xs text-gray-500 mb-2">
                <span className="font-medium">Status: {video.status}</span>
                <span>{new Date(video.createdAt).toLocaleDateString()}</span>
                <div className="flex items-center gap-1">
                  <Eye className="w-3 h-3" />
                  {(video.views || 0).toLocaleString()}
                </div>
              </div>
              
              <div className="flex items-center gap-2">
                {video.status === 'ready' && video.views && video.views > 10000 && (
                  <Badge className="bg-red-500 text-white text-xs">
                    Popular
                  </Badge>
                )}
                <Badge variant="outline" className="text-xs">
                  {video.status}
                </Badge>
                {(video.hashtags || []).slice(0, 2).map((tag: string) => (
                  <Badge key={tag} variant="secondary" className="text-xs bg-gray-100 text-gray-600">
                    #{tag}
                  </Badge>
                ))}
              </div>
            </div>
            
            <Button
              variant="ghost"
              size="sm"
              className={`ml-4 ${
                selectedVideos.includes(video.id) 
                  ? 'bg-[#404040] text-white hover:bg-[#303030]' 
                  : 'border border-gray-300 text-gray-700 hover:bg-gray-50'
              }`}
              onClick={(e) => {
                e.stopPropagation();
                handleVideoSelect(video.id);
              }}
              data-testid={`select-video-${video.id}`}
            >
              {selectedVideos.includes(video.id) ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            </Button>
          </div>
        </div>
      </div>
    </CardContent>
  </Card>
);

export default function GlobalVideoLibrary() {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('trending'); // trending, recent, views, likes
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedVideos, setSelectedVideos] = useState<string[]>([]);
  const [playlistName, setPlaylistName] = useState('');
  const [showPlaylistCreator, setShowPlaylistCreator] = useState(false);
  
  // Publisher-specific filters
  const [selectedHashtags, setSelectedHashtags] = useState<string[]>([]);
  const [selectedProductCategory, setSelectedProductCategory] = useState('all-products');
  const [priceRange, setPriceRange] = useState([0, 500]);
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [brandKitPreview, setBrandKitPreview] = useState(false);
  const [shoppableDemo, setShoppableDemo] = useState(true);
  
  // TODO: Replace with real user type from auth context
  const userType = "publisher"; // "creator", "brand", or "publisher"
  const [showImportModal, setShowImportModal] = useState(false);
  const [selectedVideoToImport, setSelectedVideoToImport] = useState('');

  // Fetch global videos with server-side filtering
  const { data: globalVideos = [], isLoading, error } = useQuery<Video[]>({
    queryKey: [
      '/api/global-videos/search', 
      searchQuery,
      selectedCategory,
      selectedHashtags,
      sortBy
    ],
    queryFn: async () => {
      const params = new URLSearchParams();
      
      if (searchQuery) params.set('q', searchQuery);
      if (selectedCategory !== 'all') params.set('category', selectedCategory);
      if (selectedHashtags.length > 0) {
        params.set('hashtags', selectedHashtags.map(tag => tag.replace('#', '')).join(','));
      }
      params.set('limit', '50');
      
      const response = await fetch(`/api/global-videos/search?${params}`);
      if (!response.ok) {
        throw new Error('Failed to fetch global videos');
      }
      return response.json();
    },
  });

  // Fetch trending hashtags
  const { data: liveHashtags = [] } = useQuery({
    queryKey: ['/api/hashtags/trending'],
    queryFn: async () => {
      const response = await fetch('/api/hashtags/trending?limit=20');
      if (!response.ok) throw new Error('Failed to fetch trending hashtags');
      return response.json();
    },
  });

  // Client-side sorting of fetched videos (server returns basic results)
  const sortedVideos = [...globalVideos].sort((a, b) => {
    switch (sortBy) {
      case 'recent':
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      case 'views':
        return (b.views || 0) - (a.views || 0);
      default:
        // Default to recency for 'trending' and other cases
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    }
  });

  // Publisher-specific handlers
  const handleHashtagToggle = (hashtag: string) => {
    setSelectedHashtags(prev => 
      prev.includes(hashtag) 
        ? prev.filter(h => h !== hashtag)
        : [...prev, hashtag]
    );
  };

  const handleBrandKitCustomize = () => {
    // In real app, this would navigate to Brand Kit page
    alert('Redirecting to Brand Kit customization...');
  };

  const handleAnalyticsDashboard = () => {
    // In real app, this would navigate to Analytics page
    alert('Opening Analytics Dashboard...');
  };

  const handleVideoSelect = (videoId: string) => {
    setSelectedVideos(prev => 
      prev.includes(videoId) 
        ? prev.filter(id => id !== videoId)
        : [...prev, videoId]
    );
  };

  const handleCreatePlaylist = () => {
    if (playlistName && selectedVideos.length > 0) {
      // Here you would typically call an API to create the playlist
      alert(`Playlist "${playlistName}" created with ${selectedVideos.length} videos!`);
      setPlaylistName('');
      setSelectedVideos([]);
      setShowPlaylistCreator(false);
    }
  };

  const handleVideoImport = async () => {
    if (!selectedVideoToImport) {
      alert('Please select a video to import.');
      return;
    }

    try {
      // In a real app, this would integrate with Stripe for payment processing
      // For now, we'll simulate the payment process
      const confirmed = confirm(
        `Import video to Global Video Library for $49?\n\nThis will:\n• Make your video searchable by distributors worldwide\n• Increase visibility and potential customers\n• Enable higher commission earnings\n\nContinue with payment?`
      );

      if (confirmed) {
        // Simulate payment processing
        alert('Payment processed successfully! Your video will be imported to the Global Video Library within 24 hours. You will receive a confirmation email shortly.');
        setShowImportModal(false);
        setSelectedVideoToImport('');
      }
    } catch (error) {
      console.error('Payment failed:', error);
      alert('Payment failed. Please try again.');
    }
  };

  // Fetch user's own videos for import functionality
  const { data: userVideos = [] } = useQuery<Video[]>({
    queryKey: ['/api/videos'],
    queryFn: async () => {
      const response = await fetch('/api/videos');
      if (!response.ok) throw new Error('Failed to fetch user videos');
      return response.json();
    },
  });

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="p-6">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
                <Globe className="w-8 h-8 text-[#404040]" />
                Global Video Library
              </h1>
              <p className="text-gray-600 mt-2">
                Discover and curate videos from creators worldwide. Filter by category and create custom playlists.
              </p>
            </div>
            
            {selectedVideos.length > 0 && (
              <div className="flex items-center gap-3">
                <Badge className="bg-[#404040] text-white">
                  {selectedVideos.length} selected
                </Badge>
                <Button
                  onClick={() => setShowPlaylistCreator(true)}
                  className="bg-[#404040] hover:bg-[#303030] text-white"
                  data-testid="create-playlist-btn"
                >
                  <BookmarkPlus className="w-4 h-4 mr-2" />
                  Create Playlist
                </Button>
              </div>
            )}
          </div>

          {/* Creator Video Import Section */}
          {userType === "creator" && (
            <Card className="mb-6 border-2 border-[#404040] bg-gradient-to-r from-blue-50 to-purple-50">
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-3">
                      <Upload className="w-6 h-6 text-[#404040]" />
                      <h3 className="text-xl font-bold text-gray-900">Import Your Shoppable Videos</h3>
                      <Badge className="bg-[#404040] text-white">
                        <DollarSign className="w-3 h-3 mr-1" />
                        $49
                      </Badge>
                    </div>
                    <p className="text-gray-700 mb-4">
                      Get your videos discovered by distributors worldwide. Import your shoppable videos to our Global Video Library 
                      for greater visibility, more customers, and bigger commissions.
                    </p>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                      <div className="flex items-center gap-3 p-3 bg-white rounded-lg border">
                        <Star className="w-5 h-5 text-yellow-500" />
                        <div>
                          <h4 className="font-semibold text-sm">Greater Visibility</h4>
                          <p className="text-xs text-gray-600">Reach distributors globally</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 p-3 bg-white rounded-lg border">
                        <Users className="w-5 h-5 text-blue-500" />
                        <div>
                          <h4 className="font-semibold text-sm">More Customers</h4>
                          <p className="text-xs text-gray-600">Expand your audience reach</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 p-3 bg-white rounded-lg border">
                        <TrendingUpIcon className="w-5 h-5 text-green-500" />
                        <div>
                          <h4 className="font-semibold text-sm">Bigger Commissions</h4>
                          <p className="text-xs text-gray-600">Increase your earnings</p>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="ml-6">
                    <Button
                      onClick={() => setShowImportModal(true)}
                      className="bg-[#404040] hover:bg-[#303030] text-white px-6 py-3"
                      data-testid="import-video-btn"
                    >
                      <Upload className="w-4 h-4 mr-2" />
                      Import Video - $49
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Publisher Hero Section with Shoppable Video Demo */}
          {userType === "publisher" && (
            <div className="mb-8">
              {/* Analytics Overview */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-gray-600 mb-1">Total Videos</p>
                        <p className="text-2xl font-bold text-gray-900">{publisherAnalytics.totalVideos.toLocaleString()}</p>
                      </div>
                      <BarChart3 className="w-8 h-8 text-blue-500" />
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-gray-600 mb-1">Total Revenue</p>
                        <p className="text-2xl font-bold text-green-600">${publisherAnalytics.totalRevenue.toLocaleString()}</p>
                      </div>
                      <DollarSign className="w-8 h-8 text-green-500" />
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-gray-600 mb-1">Conversion Rate</p>
                        <p className="text-2xl font-bold text-purple-600">{publisherAnalytics.conversionRate}%</p>
                      </div>
                      <Target className="w-8 h-8 text-purple-500" />
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-gray-600 mb-1">Monthly Growth</p>
                        <p className="text-2xl font-bold text-orange-600">+{publisherAnalytics.monthlyGrowth}%</p>
                      </div>
                      <TrendingUpIcon className="w-8 h-8 text-orange-500" />
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Shoppable Video Demo */}
              <Card className="mb-6 border-2 border-gradient-to-r from-purple-500 to-pink-500 bg-gradient-to-br from-purple-50 to-pink-50">
                <CardContent className="p-8">
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
                    <div className="order-2 lg:order-1">
                      <div className="flex items-center gap-3 mb-4">
                        <Sparkles className="w-8 h-8 text-purple-600" />
                        <div>
                          <h2 className="text-2xl font-bold text-gray-900">Interactive Shoppable Videos</h2>
                          <p className="text-purple-600 font-medium">Experience the Future of Video Commerce</p>
                        </div>
                      </div>
                      
                      <p className="text-gray-700 mb-6 text-lg">
                        Watch how AI-powered object recognition transforms any video into an interactive shopping experience. 
                        Products are automatically detected and overlaid with purchase options.
                      </p>
                      
                      <div className="space-y-3 mb-6">
                        <div className="flex items-center gap-3">
                          <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                          <span className="text-gray-700">Real-time product detection & overlay</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                          <span className="text-gray-700">One-click purchase from video content</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                          <span className="text-gray-700">Seamless brand integration</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                          <span className="text-gray-700">Advanced analytics & conversion tracking</span>
                        </div>
                      </div>
                      
                      <div className="flex gap-3">
                        <Button
                          onClick={handleBrandKitCustomize}
                          className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-3"
                          data-testid="customize-brand-kit-btn"
                        >
                          <Palette className="w-4 h-4 mr-2" />
                          Customize Brand Kit
                        </Button>
                        <Button
                          onClick={handleAnalyticsDashboard}
                          variant="outline"
                          className="border-purple-600 text-purple-600 hover:bg-purple-50 px-6 py-3"
                          data-testid="view-analytics-btn"
                        >
                          <BarChart3 className="w-4 h-4 mr-2" />
                          View Analytics
                        </Button>
                      </div>
                    </div>
                    
                    <div className="order-1 lg:order-2">
                      <div className="relative bg-black rounded-xl overflow-hidden shadow-2xl">
                        {shoppableDemo && (
                          <YouTubeVideoPlayer
                            videoId="dQw4w9WgXcQ"
                            title="Shoppable Video Demo"
                            showProductOverlays={true}
                            showFinalGrid={false}
                            enableSceneRetraction={true}
                            className="w-full aspect-video"
                            data-testid="shoppable-demo-player"
                          />
                        )}
                        <div className="absolute -top-2 -right-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white px-3 py-1 rounded-full text-sm font-medium shadow-lg">
                          ✨ LIVE DEMO
                        </div>
                      </div>
                      <p className="text-center text-sm text-gray-600 mt-3">
                        Click on product overlays to see shopping interaction
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Brand Kit Integration Promotion */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                <Card className="border-2 border-orange-200 bg-gradient-to-br from-orange-50 to-yellow-50">
                  <CardContent className="p-6">
                    <div className="flex items-center gap-3 mb-4">
                      <Settings className="w-6 h-6 text-orange-600" />
                      <h3 className="text-xl font-bold text-gray-900">Brand Kit Customization</h3>
                    </div>
                    <p className="text-gray-700 mb-4">
                      Personalize your video presentations with custom colors, fonts, and overlay styles. 
                      Maintain brand consistency across all distributed content.
                    </p>
                    <div className="flex gap-2 mb-4">
                      <Badge className="bg-orange-100 text-orange-700">Colors</Badge>
                      <Badge className="bg-orange-100 text-orange-700">Fonts</Badge>
                      <Badge className="bg-orange-100 text-orange-700">Overlays</Badge>
                      <Badge className="bg-orange-100 text-orange-700">Buttons</Badge>
                    </div>
                    <Button
                      onClick={handleBrandKitCustomize}
                      className="w-full bg-orange-600 hover:bg-orange-700 text-white"
                      data-testid="brand-kit-customize-btn"
                    >
                      <Palette className="w-4 h-4 mr-2" />
                      Customize Now
                    </Button>
                  </CardContent>
                </Card>
                
                <Card className="border-2 border-blue-200 bg-gradient-to-br from-blue-50 to-cyan-50">
                  <CardContent className="p-6">
                    <div className="flex items-center gap-3 mb-4">
                      <Megaphone className="w-6 h-6 text-blue-600" />
                      <h3 className="text-xl font-bold text-gray-900">Distribution Network</h3>
                    </div>
                    <p className="text-gray-700 mb-4">
                      Connect with premium publishers and distributors. Expand your reach through our 
                      curated network of high-quality content platforms.
                    </p>
                    <div className="flex gap-2 mb-4">
                      <Badge className="bg-blue-100 text-blue-700">Premium</Badge>
                      <Badge className="bg-blue-100 text-blue-700">Curated</Badge>
                      <Badge className="bg-blue-100 text-blue-700">Global</Badge>
                      <Badge className="bg-blue-100 text-blue-700">Quality</Badge>
                    </div>
                    <Button
                      onClick={() => alert('Opening Distribution Dashboard...')}
                      className="w-full bg-blue-600 hover:bg-blue-700 text-white"
                      data-testid="distribution-network-btn"
                    >
                      <Briefcase className="w-4 h-4 mr-2" />
                      Explore Network
                    </Button>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}

          {/* Enhanced Search and Filters for Publishers */}
          {userType === "publisher" ? (
            <div className="space-y-4 mb-6">
              {/* Primary Search Bar */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 w-4 h-4" />
                <Input
                  placeholder="Search videos by title, description, hashtags, or product categories..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 text-lg py-3"
                  data-testid="search-videos-publisher"
                />
              </div>
              
              {/* Filter Tabs */}
              <Tabs defaultValue="categories" className="w-full">
                <div className="flex items-center justify-between mb-4">
                  <TabsList className="grid w-full max-w-md grid-cols-3">
                    <TabsTrigger value="categories">Categories</TabsTrigger>
                    <TabsTrigger value="hashtags">Hashtags</TabsTrigger>
                    <TabsTrigger value="products">Products</TabsTrigger>
                  </TabsList>
                  
                  <div className="flex items-center gap-3">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
                      data-testid="toggle-advanced-filters"
                    >
                      <SlidersHorizontal className="w-4 h-4 mr-2" />
                      {showAdvancedFilters ? 'Simple' : 'Advanced'} Filters
                    </Button>
                    
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="outline" data-testid="sort-menu-publisher">
                          <ArrowUpDown className="w-4 h-4 mr-2" />
                          Sort by
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent>
                        <DropdownMenuItem onClick={() => setSortBy('trending')}>
                          <TrendingUp className="w-4 h-4 mr-2" />
                          Trending
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => setSortBy('recent')}>
                          <Clock className="w-4 h-4 mr-2" />
                          Most Recent
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => setSortBy('views')}>
                          <Eye className="w-4 h-4 mr-2" />
                          Most Viewed
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => setSortBy('likes')}>
                          <Heart className="w-4 h-4 mr-2" />
                          Most Liked
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                    
                    <div className="flex bg-gray-100 rounded-lg p-1">
                      <Button
                        variant={viewMode === 'grid' ? "default" : "ghost"}
                        size="sm"
                        onClick={() => setViewMode('grid')}
                        className="text-xs"
                        data-testid="grid-view-publisher"
                      >
                        <Grid3x3 className="w-4 h-4" />
                      </Button>
                      <Button
                        variant={viewMode === 'list' ? "default" : "ghost"}
                        size="sm"
                        onClick={() => setViewMode('list')}
                        className="text-xs"
                        data-testid="list-view-publisher"
                      >
                        <List className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
                
                <TabsContent value="categories">
                  <div className="flex flex-wrap gap-2">
                    {videoCategories.map(category => (
                      <Button
                        key={category.id}
                        variant={selectedCategory === category.id ? "default" : "outline"}
                        size="sm"
                        onClick={() => setSelectedCategory(category.id)}
                        className="flex items-center gap-2"
                        data-testid={`category-${category.id}`}
                      >
                        {category.name}
                        <Badge variant="secondary" className="text-xs">
                          {category.count}
                        </Badge>
                      </Button>
                    ))}
                  </div>
                </TabsContent>
                
                <TabsContent value="hashtags">
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Hash className="w-4 h-4" />
                      <span>Trending hashtags</span>
                      <Badge className="bg-red-100 text-red-700">Live</Badge>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {trendingHashtags.map(({ tag, count, trending }) => (
                        <Button
                          key={tag}
                          variant={selectedHashtags.includes(tag) ? "default" : "outline"}
                          size="sm"
                          onClick={() => handleHashtagToggle(tag)}
                          className={`flex items-center gap-2 ${
                            trending ? 'ring-2 ring-red-200 ring-opacity-50' : ''
                          }`}
                          data-testid={`hashtag-${tag.replace('#', '')}`}
                        >
                          {trending && <Sparkles className="w-3 h-3 text-red-500" />}
                          {tag}
                          <Badge variant="secondary" className="text-xs">
                            {count}
                          </Badge>
                        </Button>
                      ))}
                    </div>
                    {selectedHashtags.length > 0 && (
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-gray-600">Selected:</span>
                        {selectedHashtags.map(tag => (
                          <Badge key={tag} className="bg-blue-100 text-blue-700">
                            {tag}
                            <button
                              onClick={() => handleHashtagToggle(tag)}
                              className="ml-1 text-blue-500 hover:text-blue-700"
                            >
                              ×
                            </button>
                          </Badge>
                        ))}
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setSelectedHashtags([])}
                          className="text-xs"
                        >
                          Clear all
                        </Button>
                      </div>
                    )}
                  </div>
                </TabsContent>
                
                <TabsContent value="products">
                  <div className="space-y-3">
                    <Select value={selectedProductCategory} onValueChange={setSelectedProductCategory}>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="All Product Categories" />
                      </SelectTrigger>
                      <SelectContent>
                        {productCategories.map(category => (
                          <SelectItem key={category.id} value={category.id}>
                            <div className="flex items-center justify-between w-full">
                              <span>{category.name}</span>
                              <Badge variant="secondary" className="ml-2 text-xs">
                                {category.count}
                              </Badge>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    
                    {showAdvancedFilters && (
                      <div className="bg-gray-50 p-4 rounded-lg space-y-4">
                        <div className="space-y-2">
                          <label className="text-sm font-medium text-gray-700">Price Range</label>
                          <div className="px-2">
                            <Slider
                              value={priceRange}
                              onValueChange={setPriceRange}
                              max={1000}
                              min={0}
                              step={10}
                              className="w-full"
                            />
                            <div className="flex justify-between text-xs text-gray-500 mt-1">
                              <span>${priceRange[0]}</span>
                              <span>${priceRange[1]}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </TabsContent>
              </Tabs>
            </div>
          ) : (
            <div className="flex flex-col lg:flex-row gap-4 mb-6">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 w-4 h-4" />
                <Input
                  placeholder="Search videos by title, description, or tags..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                  data-testid="search-videos"
                />
              </div>
              
              <div className="flex gap-3">
                <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                  <SelectTrigger className="w-48" data-testid="category-filter">
                    <SelectValue placeholder="All Categories" />
                  </SelectTrigger>
                  <SelectContent>
                    {videoCategories.map(category => (
                      <SelectItem key={category.id} value={category.id}>
                        <div className="flex items-center justify-between w-full">
                          <span>{category.name}</span>
                          <Badge variant="secondary" className="ml-2 text-xs">
                            {category.count}
                          </Badge>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" data-testid="sort-menu">
                      <ArrowUpDown className="w-4 h-4 mr-2" />
                      Sort by
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent>
                    <DropdownMenuItem onClick={() => setSortBy('trending')}>
                      <TrendingUp className="w-4 h-4 mr-2" />
                      Trending
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setSortBy('recent')}>
                      <Clock className="w-4 h-4 mr-2" />
                      Most Recent
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setSortBy('views')}>
                      <Eye className="w-4 h-4 mr-2" />
                      Most Viewed
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setSortBy('likes')}>
                      <Heart className="w-4 h-4 mr-2" />
                      Most Liked
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
                
                <div className="flex bg-gray-100 rounded-lg p-1">
                  <Button
                    variant={viewMode === 'grid' ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => setViewMode('grid')}
                    className="text-xs"
                    data-testid="grid-view"
                  >
                    <Grid3x3 className="w-4 h-4" />
                  </Button>
                  <Button
                    variant={viewMode === 'list' ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => setViewMode('list')}
                    className="text-xs"
                    data-testid="list-view"
                  >
                    <List className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </div>
          )}

        {/* Results Summary */}
        <div className="flex items-center justify-between mb-6">
          <p className="text-sm text-gray-600">
            Showing {sortedVideos.length} videos
            {selectedCategory !== 'all' && (
              <> in {videoCategories.find(cat => cat.id === selectedCategory)?.name}</>
            )}
            {searchQuery && <> matching "{searchQuery}"</>}
          </p>
          
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <SlidersHorizontal className="w-4 h-4" />
            <span>Sorted by {sortBy === 'trending' ? 'Trending' : sortBy === 'recent' ? 'Most Recent' : sortBy === 'views' ? 'Most Viewed' : 'Most Liked'}</span>
          </div>
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="flex items-center justify-center py-12">
            <div className="flex items-center gap-3">
              <Loader2 className="w-6 h-6 animate-spin text-[#404040]" />
              <span className="text-gray-600">Loading videos...</span>
            </div>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <div className="text-red-500 mb-2">
                <svg className="w-12 h-12 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.694-.833-2.464 0L3.34 16.5c-.77.833.192 2.5 1.732 2.5z" />
                </svg>
              </div>
              <p className="text-gray-600 mb-4">Failed to load videos</p>
              <Button onClick={() => window.location.reload()} variant="outline">
                Try Again
              </Button>
            </div>
          </div>
        )}

        {/* No Results State */}
        {!isLoading && !error && sortedVideos.length === 0 && (
          <div className="text-center py-12">
            <div className="text-gray-400 mb-4">
              <Globe className="w-16 h-16 mx-auto" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No videos found</h3>
            <p className="text-gray-600 mb-4">
              Try adjusting your search filters or check back later for new content.
            </p>
            <Button onClick={() => {
              setSearchQuery('');
              setSelectedCategory('all');
              setSelectedHashtags([]);
            }} variant="outline">
              Clear Filters
            </Button>
          </div>
        )}

        {/* Video Grid/List */}
        {!isLoading && !error && sortedVideos.length > 0 && (
          <div className={viewMode === 'grid' 
            ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6' 
            : 'space-y-4'
          }>
            {sortedVideos.map((video) => (
              viewMode === 'grid' 
                ? <VideoCard key={video.id} video={video} selectedVideos={selectedVideos} handleVideoSelect={handleVideoSelect} />
                : <VideoListItem key={video.id} video={video} selectedVideos={selectedVideos} handleVideoSelect={handleVideoSelect} />
            ))}
          </div>
        )}

        {/* Playlist Creator Modal */}
        {showPlaylistCreator && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <Card className="w-full max-w-md mx-4">
              <CardHeader>
                <CardTitle>Create New Playlist</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-2 block">
                    Playlist Name
                  </label>
                  <Input
                    placeholder="Enter playlist name..."
                    value={playlistName}
                    onChange={(e) => setPlaylistName(e.target.value)}
                    data-testid="playlist-name-input"
                  />
                </div>
                
                <div>
                  <p className="text-sm text-gray-600">
                    {selectedVideos.length} videos selected
                  </p>
                </div>
                
                <div className="flex gap-3">
                  <Button
                    variant="outline"
                    onClick={() => setShowPlaylistCreator(false)}
                    className="flex-1"
                    data-testid="cancel-playlist"
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleCreatePlaylist}
                    disabled={!playlistName || selectedVideos.length === 0}
                    className="flex-1 bg-[#404040] hover:bg-[#303030] text-white"
                    data-testid="save-playlist"
                  >
                    Create Playlist
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Video Import Modal */}
        <Dialog open={showImportModal} onOpenChange={setShowImportModal}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-3">
                <Upload className="w-6 h-6 text-[#404040]" />
                Import Video to Global Library
              </DialogTitle>
              <DialogDescription>
                Import your shoppable video to the Global Video Library for $49. Your video will be discoverable by distributors worldwide, increasing your visibility and commission potential.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-6">
              {/* Video Selection */}
              <div>
                <h4 className="font-semibold mb-3">Select Video to Import</h4>
                <div className="grid grid-cols-1 gap-3 max-h-64 overflow-y-auto">
                  {userVideos.map(video => (
                    <div
                      key={video.id}
                      className={`flex items-center gap-3 p-3 border rounded-lg cursor-pointer transition-colors ${
                        selectedVideoToImport === video.id
                          ? 'border-[#404040] bg-blue-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                      onClick={() => setSelectedVideoToImport(video.id)}
                    >
                      <input
                        type="radio"
                        checked={selectedVideoToImport === video.id}
                        onChange={() => setSelectedVideoToImport(video.id)}
                        className="text-[#404040]"
                      />
                      <img
                        src={video.thumbnail}
                        alt={video.title}
                        className="w-16 h-9 object-cover rounded"
                      />
                      <div>
                        <h5 className="font-medium">{video.title}</h5>
                        <p className="text-sm text-gray-600">Ready for import</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Benefits Summary */}
              <div className="bg-gradient-to-r from-blue-50 to-purple-50 p-4 rounded-lg">
                <h4 className="font-semibold mb-3 flex items-center gap-2">
                  <Star className="w-5 h-5 text-yellow-500" />
                  What You Get for $49
                </h4>
                <ul className="space-y-2 text-sm text-gray-700">
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-green-500" />
                    Global visibility to distributors and publishers
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-green-500" />
                    Searchable in our curated video library
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-green-500" />
                    Increased customer reach and engagement
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-green-500" />
                    Higher commission potential from distributor partnerships
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-green-500" />
                    Performance analytics and insights
                  </li>
                </ul>
              </div>

              {/* Payment Information */}
              <div className="border rounded-lg p-4 bg-gray-50">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium">Import Fee</span>
                  <span className="text-2xl font-bold text-[#404040]">$49</span>
                </div>
                <p className="text-sm text-gray-600">
                  One-time fee for permanent inclusion in Global Video Library. Secure payment processed via Stripe.
                </p>
              </div>
            </div>

            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setShowImportModal(false)}
              >
                Cancel
              </Button>
              <Button
                onClick={handleVideoImport}
                disabled={!selectedVideoToImport}
                className="bg-[#404040] hover:bg-[#303030] text-white"
                data-testid="confirm-import-btn"
              >
                <DollarSign className="w-4 h-4 mr-2" />
                Pay $49 & Import Video
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

      </div>
    </div>
  );
}