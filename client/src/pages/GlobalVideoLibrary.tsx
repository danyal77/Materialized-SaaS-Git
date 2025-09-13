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
  PieChart, Activity, CreditCard, Briefcase, Megaphone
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

// Mock global video data
const mockGlobalVideos = [
  {
    id: 'gv-001',
    title: 'Luxury Fashion Week Milan 2024',
    description: 'Behind the scenes of Milan Fashion Week featuring the latest luxury collections',
    thumbnail: 'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?w=400&h=225&fit=crop',
    category: 'fashion-week',
    duration: '8:45',
    views: 125000,
    likes: 3200,
    channel: 'Fashion Central',
    tags: ['luxury', 'milan', 'runway', 'designer'],
    uploadedAt: '2024-09-10',
    trending: true
  },
  {
    id: 'gv-002',
    title: 'Mediterranean Travel Guide: Hidden Gems',
    description: 'Discover secret destinations across the Mediterranean coast',
    thumbnail: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=225&fit=crop',
    category: 'travel',
    duration: '12:30',
    views: 89000,
    likes: 2100,
    channel: 'Wanderlust Videos',
    tags: ['mediterranean', 'travel', 'coastline', 'destinations'],
    uploadedAt: '2024-09-08',
    trending: false
  },
  {
    id: 'gv-003',
    title: 'Skincare Routine for Glowing Skin',
    description: 'Professional makeup artist shares secrets for radiant, healthy skin',
    thumbnail: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=400&h=225&fit=crop',
    category: 'beauty',
    duration: '15:20',
    views: 156000,
    likes: 4500,
    channel: 'Beauty Experts',
    tags: ['skincare', 'beauty', 'routine', 'glowing'],
    uploadedAt: '2024-09-07',
    trending: true
  },
  {
    id: 'gv-004',
    title: 'Street Style Fashion from Paris',
    description: 'The best street fashion looks spotted around Paris during fashion week',
    thumbnail: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=400&h=225&fit=crop',
    category: 'fashion',
    duration: '6:15',
    views: 78000,
    likes: 1800,
    channel: 'Style Hunters',
    tags: ['paris', 'street-style', 'fashion', 'trends'],
    uploadedAt: '2024-09-06',
    trending: false
  },
  {
    id: 'gv-005',
    title: 'Tokyo Food Tour: Best Ramen Shops',
    description: 'Explore Tokyo\'s most authentic ramen shops with local food experts',
    thumbnail: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=400&h=225&fit=crop',
    category: 'food',
    duration: '18:45',
    views: 203000,
    likes: 5200,
    channel: 'Food Adventures',
    tags: ['tokyo', 'food', 'ramen', 'authentic'],
    uploadedAt: '2024-09-05',
    trending: true
  },
  {
    id: 'gv-006',
    title: 'Modern Minimalist Home Tour',
    description: 'Tour a stunning minimalist home featuring sustainable design elements',
    thumbnail: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=400&h=225&fit=crop',
    category: 'home',
    duration: '11:30',
    views: 67000,
    likes: 1900,
    channel: 'Design Stories',
    tags: ['minimalist', 'home', 'design', 'sustainable'],
    uploadedAt: '2024-09-04',
    trending: false
  }
];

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
  
  // Mock user type - in real app this would come from auth context
  const userType = "publisher"; // "creator", "brand", or "publisher"
  const [showImportModal, setShowImportModal] = useState(false);
  const [selectedVideoToImport, setSelectedVideoToImport] = useState('');

  // Enhanced filtering for Publishers
  const filteredVideos = mockGlobalVideos
    .filter(video => {
      const matchesCategory = selectedCategory === 'all' || video.category === selectedCategory;
      const matchesSearch = video.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           video.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           video.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
      
      // Publisher-specific hashtag filtering
      const matchesHashtags = selectedHashtags.length === 0 || 
                             selectedHashtags.some(hashtag => 
                               video.tags.some(tag => tag.toLowerCase().includes(hashtag.toLowerCase().replace('#', ''))));
      
      return matchesCategory && matchesSearch && matchesHashtags;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'trending':
          return (b.trending ? 1 : 0) - (a.trending ? 1 : 0) || b.views - a.views;
        case 'recent':
          return new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime();
        case 'views':
          return b.views - a.views;
        case 'likes':
          return b.likes - a.likes;
        default:
          return 0;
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

  // Mock user videos - in real app this would come from API
  const userVideos = [
    { id: 'uv-1', title: 'My Fashion Haul Video', thumbnail: 'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?w=200&h=112&fit=crop' },
    { id: 'uv-2', title: 'Travel Vlog: Tokyo Adventures', thumbnail: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=200&h=112&fit=crop' },
    { id: 'uv-3', title: 'Beauty Tutorial: Evening Look', thumbnail: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=200&h=112&fit=crop' },
  ];

  const VideoCard = ({ video }: { video: any }) => (
    <Card className={`cursor-pointer transition-all duration-200 hover:shadow-lg ${
      selectedVideos.includes(video.id) ? 'ring-2 ring-[#404040] bg-blue-50' : ''
    }`}>
      <div className="relative">
        <img 
          src={video.thumbnail} 
          alt={video.title}
          className="w-full h-48 object-cover rounded-t-lg"
        />
        <div className="absolute inset-0 bg-black/40 opacity-0 hover:opacity-100 transition-opacity duration-200 rounded-t-lg flex items-center justify-center">
          <PlayCircle className="w-12 h-12 text-white" />
        </div>
        <div className="absolute top-2 right-2 flex gap-2">
          {video.trending && (
            <Badge className="bg-red-500 text-white text-xs">
              Trending
            </Badge>
          )}
          <Badge variant="secondary" className="bg-black/70 text-white text-xs">
            {video.duration}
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
        <p className="text-sm text-gray-600 mb-3 line-clamp-2">{video.description}</p>
        
        <div className="flex items-center justify-between text-xs text-gray-500 mb-3">
          <span className="font-medium">{video.channel}</span>
          <span>{video.uploadedAt}</span>
        </div>
        
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4 text-xs text-gray-500">
            <div className="flex items-center gap-1">
              <Eye className="w-3 h-3" />
              {video.views.toLocaleString()}
            </div>
            <div className="flex items-center gap-1">
              <Heart className="w-3 h-3" />
              {video.likes.toLocaleString()}
            </div>
          </div>
          <Badge variant="outline" className="text-xs">
            {videoCategories.find(cat => cat.id === video.category)?.name}
          </Badge>
        </div>
        
        <div className="flex flex-wrap gap-1 mt-2">
          {video.tags.slice(0, 3).map((tag: string) => (
            <Badge key={tag} variant="secondary" className="text-xs bg-gray-100 text-gray-600">
              #{tag}
            </Badge>
          ))}
        </div>
      </CardContent>
    </Card>
  );

  const VideoListItem = ({ video }: { video: any }) => (
    <Card className={`cursor-pointer transition-all duration-200 hover:shadow-md ${
      selectedVideos.includes(video.id) ? 'ring-2 ring-[#404040] bg-blue-50' : ''
    }`}>
      <CardContent className="p-4">
        <div className="flex gap-4">
          <div className="relative flex-shrink-0">
            <img 
              src={video.thumbnail} 
              alt={video.title}
              className="w-32 h-20 object-cover rounded"
            />
            <div className="absolute inset-0 bg-black/40 opacity-0 hover:opacity-100 transition-opacity duration-200 rounded flex items-center justify-center">
              <PlayCircle className="w-8 h-8 text-white" />
            </div>
            <Badge variant="secondary" className="absolute bottom-1 right-1 bg-black/70 text-white text-xs">
              {video.duration}
            </Badge>
          </div>
          
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <h3 className="font-semibold text-gray-900 mb-1">{video.title}</h3>
                <p className="text-sm text-gray-600 mb-2 line-clamp-2">{video.description}</p>
                
                <div className="flex items-center gap-4 text-xs text-gray-500 mb-2">
                  <span className="font-medium">{video.channel}</span>
                  <span>{video.uploadedAt}</span>
                  <div className="flex items-center gap-1">
                    <Eye className="w-3 h-3" />
                    {video.views.toLocaleString()}
                  </div>
                  <div className="flex items-center gap-1">
                    <Heart className="w-3 h-3" />
                    {video.likes.toLocaleString()}
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  {video.trending && (
                    <Badge className="bg-red-500 text-white text-xs">
                      Trending
                    </Badge>
                  )}
                  <Badge variant="outline" className="text-xs">
                    {videoCategories.find(cat => cat.id === video.category)?.name}
                  </Badge>
                  {video.tags.slice(0, 2).map((tag: string) => (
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
        </div>

        {/* Results Summary */}
        <div className="flex items-center justify-between mb-6">
          <p className="text-sm text-gray-600">
            Showing {filteredVideos.length} videos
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

        {/* Video Grid/List */}
        <div className={viewMode === 'grid' 
          ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6' 
          : 'space-y-4'
        }>
          {filteredVideos.map(video => 
            viewMode === 'grid' 
              ? <VideoCard key={video.id} video={video} />
              : <VideoListItem key={video.id} video={video} />
          )}
        </div>

        {filteredVideos.length === 0 && (
          <div className="text-center py-12">
            <Globe className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No videos found</h3>
            <p className="text-gray-500">
              Try adjusting your search or filter criteria to find more videos.
            </p>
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