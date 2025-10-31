import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { 
  Search, 
  Filter, 
  Grid, 
  List, 
  BookmarkPlus,
  Play,
  Eye,
  Clock,
  Hash,
  Sparkles,
  TrendingUp,
  Users,
  DollarSign,
  Upload,
  Palette,
  Target,
  BarChart3,
  Calendar,
  Star,
  Heart,
  Share,
  ShoppingCart,
  PlayCircle,
  ExternalLink
} from 'lucide-react';
import chromeHeartPath from "@assets/ChatGPT Image Sep 13, 2025 at 04_47_41 PM_1757844468645.png";
import chromeHeartBurstPath from "@assets/ChatGPT Image Sep 13, 2025 at 04_47_45 PM_1757844468645.png";

// Types
interface Video {
  id: string;
  title: string;
  creator: string;
  thumbnail: string;
  duration: string;
  views: number;
  likes: number;
  uploadDate: string;
  category: string;
  description: string;
  tags: string[];
  hashtags: string[];
  originalHashtags?: string[];
  aiHashtags?: string[];
}

interface TrendingHashtag {
  tag: string;
  count: number;
  trending: boolean;
}

interface Category {
  id: string;
  name: string;
  count: number;
}

interface PublisherAnalytics {
  totalViews: number;
  conversionRate: number;
  revenue: number;
  engagement: number;
}

export default function GlobalVideoLibrary() {
  const { toast } = useToast();
  
  // State management
  const [userType] = useState<"creator" | "brand" | "publisher">("publisher");
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedVideos, setSelectedVideos] = useState<string[]>([]);
  const [selectedHashtags, setSelectedHashtags] = useState<string[]>([]);
  const [favoritedVideos, setFavoritedVideos] = useState<string[]>([]);
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);
  const [showPlaylistCreator, setShowPlaylistCreator] = useState(false);
  const [playlistName, setPlaylistName] = useState('');
  const [playlistDescription, setPlaylistDescription] = useState('');
  const [showImportModal, setShowImportModal] = useState(false);
  const [selectedVideoToImport, setSelectedVideoToImport] = useState('');

  // Mock data
  const mockVideos: Video[] = [
    {
      id: '1',
      title: 'Fashion Trends 2024: Latest Styles & Must-Have Items',
      creator: 'StyleGuru',
      thumbnail: '/api/placeholder/300/200',
      duration: '8:45',
      views: 125000,
      likes: 8900,
      uploadDate: '2024-01-15',
      category: 'fashion',
      description: 'Discover the hottest fashion trends for 2024',
      tags: ['fashion', 'trends', '2024', 'style'],
      hashtags: ['#fashion2024', '#trends', '#style', '#musthave'],
      originalHashtags: ['#fashion2024', '#trends'],
      aiHashtags: ['#style', '#musthave', '#trendy', '#fashionista']
    },
    {
      id: '2',
      title: 'Tech Gadgets Review: Best Smartphones of 2024',
      creator: 'TechReviewer',
      thumbnail: '/api/placeholder/300/200',
      duration: '12:30',
      views: 89000,
      likes: 6700,
      uploadDate: '2024-01-20',
      category: 'tech',
      description: 'Comprehensive review of the latest smartphones',
      tags: ['tech', 'smartphones', 'review', '2024'],
      hashtags: ['#tech2024', '#smartphones', '#review', '#gadgets'],
      originalHashtags: ['#tech2024', '#smartphones'],
      aiHashtags: ['#review', '#gadgets', '#innovation', '#mobile']
    },
    {
      id: '3',
      title: 'Home Decor Ideas: Transform Your Living Space',
      creator: 'HomeDesigner',
      thumbnail: '/api/placeholder/300/200',
      duration: '6:15',
      views: 67000,
      likes: 4500,
      uploadDate: '2024-01-25',
      category: 'home',
      description: 'Creative home decoration ideas and tips',
      tags: ['home', 'decor', 'design', 'interior'],
      hashtags: ['#homedecor', '#design', '#interior', '#makeover'],
      originalHashtags: ['#homedecor', '#design'],
      aiHashtags: ['#interior', '#makeover', '#styling', '#cozy']
    }
  ];

  const categories: Category[] = [
    { id: 'all', name: 'All Categories', count: 1247 },
    { id: 'fashion', name: 'Fashion', count: 342 },
    { id: 'tech', name: 'Technology', count: 289 },
    { id: 'home', name: 'Home & Living', count: 156 },
    { id: 'beauty', name: 'Beauty', count: 203 },
    { id: 'food', name: 'Food & Cooking', count: 178 },
    { id: 'fitness', name: 'Fitness', count: 79 }
  ];

  const trendingHashtags: TrendingHashtag[] = [
    { tag: '#fashion2024', count: 1250, trending: true },
    { tag: '#tech', count: 890, trending: false },
    { tag: '#homedecor', count: 756, trending: true },
    { tag: '#beauty', count: 623, trending: false },
    { tag: '#fitness', count: 445, trending: true },
    { tag: '#food', count: 389, trending: false }
  ];

  const publisherAnalytics: PublisherAnalytics = {
    totalViews: 2456789,
    conversionRate: 3.2,
    revenue: 45678,
    engagement: 87.5
  };

  // Load favorites from localStorage on component mount
  useEffect(() => {
    const savedFavorites = localStorage.getItem('favoritedVideos');
    if (savedFavorites) {
      try {
        setFavoritedVideos(JSON.parse(savedFavorites));
      } catch (error) {
        console.error('Failed to parse saved favorites:', error);
      }
    }
  }, []);

  // Save favorites to localStorage whenever favorites change
  useEffect(() => {
    localStorage.setItem('favoritedVideos', JSON.stringify(favoritedVideos));
  }, [favoritedVideos]);

  // Event handlers
  const handleSearch = (query: string) => {
    setSearchQuery(query);
  };

  const handleVideoSelect = (videoId: string) => {
    setSelectedVideos(prev =>
      prev.includes(videoId)
        ? prev.filter(id => id !== videoId)
        : [...prev, videoId]
    );
  };

  const handleHashtagToggle = (hashtag: string) => {
    setSelectedHashtags(prev =>
      prev.includes(hashtag)
        ? prev.filter(h => h !== hashtag)
        : [...prev, hashtag]
    );
  };

  const handleCreatePlaylist = async () => {
    try {
      const playlistData = {
        name: playlistName,
        description: playlistDescription,
        videoIds: selectedVideos,
        createdAt: new Date().toISOString()
      };

      console.log('Creating playlist:', playlistData);
      
      toast({
        title: "Playlist Created",
        description: `Successfully created "${playlistName}" with ${selectedVideos.length} videos.`
      });

      setShowPlaylistCreator(false);
      setPlaylistName('');
      setPlaylistDescription('');
      setSelectedVideos([]);
    } catch (error) {
      console.error('Failed to create playlist:', error);
      toast({
        title: "Error",
        description: "Failed to create playlist. Please try again.",
        variant: "destructive"
      });
    }
  };

  const handleImportVideo = async () => {
    try {
      const confirmed = window.confirm(
        `Import video to Global Video Library for $49?\n\nThis will:\n• Make your video searchable by distributors worldwide\n• Increase visibility and potential customers\n• Enable higher commission earnings\n\nContinue with payment?`
      );

      if (confirmed) {
        alert('Payment processed successfully! Your video will be imported to the Global Video Library within 24 hours. You will receive a confirmation email shortly.');
        setShowImportModal(false);
        setSelectedVideoToImport('');
      }
    } catch (error) {
      console.error('Payment failed:', error);
      alert('Payment failed. Please try again.');
    }
  };

  // Favorites handlers
  const handleToggleFavorite = (videoId: string) => {
    setFavoritedVideos(prev => {
      const isFavorited = prev.includes(videoId);
      if (isFavorited) {
        return prev.filter(id => id !== videoId);
      } else {
        return [...prev, videoId];
      }
    });
    
    toast({
      title: favoritedVideos.includes(videoId) ? "Removed from Favorites" : "Added to Favorites",
      description: favoritedVideos.includes(videoId) 
        ? "Video removed from your favorites list."
        : "Video saved to your favorites for easy access."
    });
  };

  const handleToggleFavoritesFilter = () => {
    setShowFavoritesOnly(!showFavoritesOnly);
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

  // Filter videos based on search, category, hashtags, and favorites
  const filteredVideos = mockVideos.filter(video => {
    const matchesSearch = video.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         video.creator.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         video.hashtags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesCategory = selectedCategory === 'all' || video.category === selectedCategory;
    const matchesHashtags = selectedHashtags.length === 0 || 
                           selectedHashtags.some(tag => video.hashtags.includes(tag));
    const matchesFavorites = !showFavoritesOnly || favoritedVideos.includes(video.id);
    
    return matchesSearch && matchesCategory && matchesHashtags && matchesFavorites;
  });

  return (
    <div className="min-h-screen bg-section">
      <div className="max-w-7xl mx-auto main-content">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="font-black text-gray-900">
                Global Video Library
              </h1>
              <p className="text-gray-600">Discover and curate a video playlist from creators worldwide. Filter by category, select content for your audience & generate a new revenue stream.</p>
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
                        Earn More
                      </Badge>
                    </div>
                    <p className="text-gray-700 mb-4">
                      Get your videos discovered by distributors worldwide. Import to the Global Video Library for just $49 per video.
                    </p>
                    <div className="grid grid-cols-3 gap-4 mb-4">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-[#404040]">500%</div>
                        <div className="text-sm text-gray-600">Avg. Visibility Increase</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-[#404040]">$2.5k</div>
                        <div className="text-sm text-gray-600">Avg. Monthly Revenue</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-[#404040]">48h</div>
                        <div className="text-sm text-gray-600">Processing Time</div>
                      </div>
                    </div>
                  </div>
                  <Button
                    onClick={() => setShowImportModal(true)}
                    className="bg-[#404040] hover:bg-[#303030] text-white ml-6"
                    data-testid="import-video-btn"
                  >
                    <Upload className="w-4 h-4 mr-2" />
                    Import Video ($49)
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Publisher Hero Section with Shoppable Video Demo */}
          {userType === "publisher" && (
            <Card className="mb-6 bg-gradient-to-r from-purple-900/20 to-blue-900/20 text-gray-800 border-0">
              {/* Analytics Overview */}
              <CardContent className="p-6">
                <div className="grid grid-cols-4 gap-6 mb-6">
                  <div className="text-center">
                    <div className="text-2xl font-bold">{publisherAnalytics.totalViews.toLocaleString()}</div>
                    <div className="text-gray-600 text-sm">Total Views</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold">{publisherAnalytics.conversionRate}%</div>
                    <div className="text-gray-600 text-sm">Conversion Rate</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold">${publisherAnalytics.revenue.toLocaleString()}</div>
                    <div className="text-gray-600 text-sm">Revenue</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold">{publisherAnalytics.engagement}%</div>
                    <div className="text-gray-600 text-sm">Engagement</div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-8 items-center">
                  <div>
                    <h3 className="text-2xl font-bold mb-4">Transform Any Video Into a Shopping Experience</h3>
                    <p className="text-gray-700 mb-6">
                      See how shoppable videos increase engagement by 300% and conversions by 85%. 
                      Watch this demo to see our AI-powered product recognition in action.
                    </p>
                    <div className="flex gap-4">
                      <Button className="bg-white text-gray-900 hover:bg-gray-50" data-testid="watch-demo-btn">
                        <PlayCircle className="w-4 h-4 mr-2" />
                        Watch Demo
                      </Button>
                      <Button variant="outline" className="border-gray-400 text-gray-700 hover:bg-gray-100 hover:text-gray-900" data-testid="get-started-btn">
                        Get Started
                      </Button>
                    </div>
                  </div>
                  
                  {/* Shoppable Video Demo */}
                  <div className="relative">
                    <div className="aspect-video bg-black rounded-lg overflow-hidden relative">
                      <img 
                        src="/api/placeholder/400/225" 
                        alt="Shoppable Video Demo"
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 flex items-center justify-center">
                        <Button 
                          size="lg" 
                          className="bg-white/20 backdrop-blur-sm hover:bg-white/30 text-white border-white"
                          data-testid="play-demo-btn"
                        >
                          <Play className="w-6 h-6 mr-2" />
                          Play Demo
                        </Button>
                      </div>
                      
                      {/* Sample Product Overlays */}
                      <div className="absolute top-4 right-4 bg-white rounded-lg p-2 shadow-lg max-w-48">
                        <div className="flex items-center gap-2">
                          <img src="/api/placeholder/40/40" alt="Product" className="w-10 h-10 rounded" />
                          <div className="flex-1 min-w-0">
                            <div className="text-xs font-medium text-gray-900 truncate">Stylish Sunglasses</div>
                            <div className="text-xs text-gray-600">$89.99</div>
                          </div>
                          <Button size="sm" className="text-xs px-2 py-1 h-6">
                            <ShoppingCart className="w-3 h-3" />
                          </Button>
                        </div>
                      </div>
                      
                      <div className="absolute bottom-4 left-4 bg-white rounded-lg p-2 shadow-lg max-w-48">
                        <div className="flex items-center gap-2">
                          <img src="/api/placeholder/40/40" alt="Product" className="w-10 h-10 rounded" />
                          <div className="flex-1 min-w-0">
                            <div className="text-xs font-medium text-gray-900 truncate">Designer Handbag</div>
                            <div className="text-xs text-gray-600">$249.99</div>
                          </div>
                          <Button size="sm" className="text-xs px-2 py-1 h-6">
                            <ExternalLink className="w-3 h-3" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Brand Kit Integration Promotion */}
                <div className="mt-8 p-4 bg-white/30 rounded-lg backdrop-blur-sm">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Palette className="w-5 h-5" />
                      <div>
                        <div className="font-semibold">Custom Brand Kit Integration</div>
                        <div className="text-gray-600 text-sm">Match videos to your brand colors, fonts, and style automatically</div>
                      </div>
                    </div>
                    <Button variant="outline" className="border-gray-400 text-black hover:bg-gray-100 hover:text-gray-900" data-testid="brand-kit-btn">
                      <Palette className="w-4 h-4 mr-2" />
                      Set Up Brand Kit
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Enhanced Search and Filters for Publishers */}
          {userType === "publisher" && (
            <Card className="mb-6">
              {/* Primary Search Bar */}
              <CardContent className="p-6">
                <div className="flex items-center gap-4 mb-6">
                  <div className="flex-1 relative">
                    <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                    <Input
                      placeholder="Search..."
                      value={searchQuery}
                      onChange={(e) => handleSearch(e.target.value)}
                      className="pl-10 pr-4 py-2 text-lg search-typewriter"
                      style={{ color: "#000000", borderRadius: "30px" }}
                      data-testid="search-input"
                    />
                  </div>
                  <Button
                    variant={viewMode === 'grid' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setViewMode('grid')}
                    className="px-3"
                    data-testid="grid-view-btn"
                  >
                    <Grid className="w-4 h-4" />
                  </Button>
                  <Button
                    variant={viewMode === 'list' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setViewMode('list')}
                    className="px-3"
                    data-testid="list-view-btn"
                  >
                    <List className="w-4 h-4" />
                  </Button>
                </div>

                {/* Favorites Filter Toggle */}
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-4">
                    <Button
                      variant={showFavoritesOnly ? "default" : "outline"}
                      size="sm"
                      onClick={handleToggleFavoritesFilter}
                      className={`flex items-center gap-2 ${showFavoritesOnly ? 'bg-red-500 hover:bg-red-600 text-white' : 'hover:bg-red-50 hover:text-red-600 border-red-200'}`}
                      data-testid="favorites-filter-btn"
                    >
                      <Heart className={`w-4 h-4 ${showFavoritesOnly ? 'fill-current' : ''}`} />
                      {showFavoritesOnly ? 'Show All Videos' : 'Show Favorites Only'}
                      {favoritedVideos.length > 0 && (
                        <Badge 
                          variant="secondary" 
                          className={`ml-1 ${showFavoritesOnly ? 'bg-red-400 text-red-900' : 'bg-red-100 text-red-700'}`}
                        >
                          {favoritedVideos.length}
                        </Badge>
                      )}
                    </Button>
                    {showFavoritesOnly && (
                      <div className="text-sm text-gray-600 flex items-center gap-1">
                        <Heart className="w-4 h-4 text-red-500 fill-current" />
                        Showing {filteredVideos.length} favorite video{filteredVideos.length !== 1 ? 's' : ''}
                      </div>
                    )}
                  </div>
                </div>

                {/* Filter Tabs */}
                <Tabs defaultValue="categories" className="w-full">
                  <TabsList className="grid w-full grid-cols-3">
                    <TabsTrigger value="categories" className="flex items-center gap-2">
                      <Filter className="w-4 h-4" />
                      Categories
                    </TabsTrigger>
                    <TabsTrigger value="hashtags" className="flex items-center gap-2">
                      <Hash className="w-4 h-4" />
                      Hashtags
                    </TabsTrigger>
                    <TabsTrigger value="performance" className="flex items-center gap-2">
                      <TrendingUp className="w-4 h-4" />
                      Performance
                    </TabsTrigger>
                  </TabsList>

                  <TabsContent value="categories" className="mt-4">
                    <div className="flex flex-wrap gap-2">
                      {categories.map(category => (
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
                            className={`flex items-center gap-2 ${trending ? 'ring-2 ring-red-200 ring-opacity-50' : ''}`}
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

                  <TabsContent value="performance">
                    <div className="grid grid-cols-5 gap-4">
                      <Button variant="outline" size="sm" className="flex items-center gap-2">
                        <Eye className="w-4 h-4" />
                        Most Viewed
                      </Button>
                      <Button variant="outline" size="sm" className="flex items-center gap-2">
                        <Heart className="w-4 h-4" />
                        Most Liked
                      </Button>
                      <Button variant="outline" size="sm" className="flex items-center gap-2">
                        <TrendingUp className="w-4 h-4" />
                        Trending
                      </Button>
                      <Button variant="outline" size="sm" className="flex items-center gap-2">
                        <Calendar className="w-4 h-4" />
                        Recent
                      </Button>
                      <Button variant="outline" size="sm" className="flex items-center gap-2">
                        <DollarSign className="w-4 h-4" />
                        High Converting
                      </Button>
                    </div>
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Results Summary */}
        <div className="flex items-center justify-between mb-6">
          <div className="text-gray-600">
            Found {filteredVideos.length} video{filteredVideos.length !== 1 ? 's' : ''}
            {selectedCategory !== 'all' && ` in ${categories.find(c => c.id === selectedCategory)?.name}`}
            {selectedHashtags.length > 0 && ` with hashtags: ${selectedHashtags.join(', ')}`}
            {showFavoritesOnly && ' in your favorites'}
          </div>
          {favoritedVideos.length > 0 && !showFavoritesOnly && (
            <div className="text-sm text-gray-500 flex items-center gap-1">
              <Heart className="w-4 h-4 text-red-500 fill-current" />
              {favoritedVideos.length} video{favoritedVideos.length !== 1 ? 's' : ''} favorited
            </div>
          )}
        </div>

        {/* Loading State */}
        {false && (
          <div className="text-center py-12">
            <div className="text-gray-500">Loading videos...</div>
          </div>
        )}

        {/* Error State */}
        {false && (
          <div className="text-center py-12">
            <div className="text-red-500">Failed to load videos. Please try again.</div>
          </div>
        )}

        {/* No Results State */}
        {filteredVideos.length === 0 && searchQuery && (
          <div className="text-center py-12">
            <div className="text-gray-500">
              No videos found for "{searchQuery}". Try adjusting your search terms or filters.
            </div>
          </div>
        )}

        {/* No Favorites State */}
        {filteredVideos.length === 0 && showFavoritesOnly && favoritedVideos.length === 0 && (
          <div className="text-center py-12">
            <Heart className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <div className="text-gray-500 text-lg mb-2">No Favorite Videos Yet</div>
            <div className="text-gray-400 text-sm">
              Click the heart icon on any video to add it to your favorites.
            </div>
          </div>
        )}

        {/* Empty Favorites Filter State */}
        {filteredVideos.length === 0 && showFavoritesOnly && favoritedVideos.length > 0 && (
          <div className="text-center py-12">
            <div className="text-gray-500">
              No favorite videos match your current filters. Try adjusting your search or category selection.
            </div>
          </div>
        )}

        {/* Video Grid/List */}
        {filteredVideos.length > 0 && (
          <div className={viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6' : 'space-y-4'}>
            {filteredVideos.map(video => (
              viewMode === 'grid' ? (
                <VideoCard
                  key={video.id}
                  video={video}
                  isSelected={selectedVideos.includes(video.id)}
                  onSelect={handleVideoSelect}
                  isFavorited={favoritedVideos.includes(video.id)}
                  onToggleFavorite={handleToggleFavorite}
                />
              ) : (
                <VideoListItem
                  key={video.id}
                  video={video}
                  isSelected={selectedVideos.includes(video.id)}
                  onSelect={handleVideoSelect}
                  isFavorited={favoritedVideos.includes(video.id)}
                  onToggleFavorite={handleToggleFavorite}
                />
              )
            ))}
          </div>
        )}

        {/* Modals */}
        <Dialog open={showPlaylistCreator} onOpenChange={setShowPlaylistCreator}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Create New Playlist</DialogTitle>
              <DialogDescription>
                Create a custom playlist with {selectedVideos.length} selected videos.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="playlist-name">Playlist Name</Label>
                <Input
                  id="playlist-name"
                  value={playlistName}
                  onChange={(e) => setPlaylistName(e.target.value)}
                  placeholder="Enter playlist name..."
                  data-testid="playlist-name-input"
                />
              </div>
              <div>
                <Label htmlFor="playlist-description">Description (Optional)</Label>
                <Textarea
                  id="playlist-description"
                  value={playlistDescription}
                  onChange={(e) => setPlaylistDescription(e.target.value)}
                  placeholder="Describe your playlist..."
                  data-testid="playlist-description-input"
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setShowPlaylistCreator(false)}>
                  Cancel
                </Button>
                <Button 
                  onClick={handleCreatePlaylist}
                  disabled={!playlistName.trim()}
                  data-testid="create-playlist-confirm-btn"
                >
                  Create Playlist
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        <Dialog open={showImportModal} onOpenChange={setShowImportModal}>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>Import Video to Global Library</DialogTitle>
              <DialogDescription>
                Select a video from your library to import for $49.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="max-h-60 overflow-y-auto space-y-2">
                {userVideos.map(video => (
                  <Card 
                    key={video.id}
                    className={`cursor-pointer transition-colors ${selectedVideoToImport === video.id ? 'ring-2 ring-blue-500' : ''}`}
                    onClick={() => setSelectedVideoToImport(video.id)}
                  >
                    <CardContent className="p-3">
                      <div className="flex items-center gap-3">
                        <img src={video.thumbnail} alt={video.title} className="w-16 h-12 object-cover rounded" />
                        <div className="flex-1 min-w-0">
                          <div className="font-medium truncate">{video.title}</div>
                          <div className="text-sm text-gray-500">{video.duration}</div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setShowImportModal(false)}>
                  Cancel
                </Button>
                <Button 
                  onClick={handleImportVideo}
                  disabled={!selectedVideoToImport}
                  className="bg-[#404040] hover:bg-[#303030]"
                >
                  Import for $49
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}

// Video Card Component for Grid View
function VideoCard({ 
  video, 
  isSelected, 
  onSelect,
  isFavorited,
  onToggleFavorite
}: { 
  video: Video; 
  isSelected: boolean; 
  onSelect: (id: string) => void;
  isFavorited: boolean;
  onToggleFavorite: (id: string) => void;
}) {
  return (
    <Card className={`cursor-pointer transition-all duration-200 hover:shadow-lg ${isSelected ? 'ring-2 ring-blue-500' : ''}`}>
      <div className="relative">
        <img 
          src={video.thumbnail} 
          alt={video.title}
          className="w-full h-48 object-cover rounded-t-lg"
        />
        <div className="absolute top-2 right-2 bg-black/70 text-white px-2 py-1 rounded text-xs">
          {video.duration}
        </div>
        
        {/* Favorite Heart Icon */}
        <Button
          size="sm"
          variant="secondary"
          className="absolute top-2 right-14 bg-white/90 hover:bg-white p-2 transition-all duration-200 hover:scale-110"
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavorite(video.id);
          }}
          data-testid={`favorite-video-${video.id}`}
        >
          <img 
            src={isFavorited ? chromeHeartBurstPath : chromeHeartPath}
            alt={isFavorited ? "Favorited" : "Add to favorites"}
            className={`w-4 h-4 transition-all duration-200 ${
              isFavorited 
                ? 'opacity-100' 
                : 'opacity-70 hover:opacity-100'
            }`} 
          />
        </Button>
        
        <Button
          size="sm"
          variant={isSelected ? "default" : "secondary"}
          className={`absolute top-2 left-2 ${isSelected ? 'bg-blue-600 hover:bg-blue-700' : 'bg-white/90 hover:bg-white'}`}
          onClick={(e) => {
            e.stopPropagation();
            onSelect(video.id);
          }}
          data-testid={`select-video-${video.id}`}
        >
          {isSelected ? '✓' : '+'}
        </Button>
      </div>
      <CardContent className="p-4">
        <h3 className="font-semibold text-sm mb-2 line-clamp-2">{video.title}</h3>
        <p className="text-xs text-gray-600 mb-2">{video.creator}</p>
        <div className="flex items-center justify-between text-xs text-gray-500 mb-3">
          <div className="flex items-center gap-1">
            <Eye className="w-3 h-3" />
            {video.views.toLocaleString()}
          </div>
          <div className="flex items-center gap-1">
            <Heart className="w-3 h-3" />
            {video.likes.toLocaleString()}
          </div>
        </div>
        
        {/* AI-Generated Hashtags */}
        <div className="space-y-2">
          {video.originalHashtags && video.originalHashtags.length > 0 && (
            <div className="flex flex-wrap gap-1">
              <span className="text-xs text-gray-500">Original:</span>
              {video.originalHashtags.slice(0, 2).map(tag => (
                <Badge key={tag} variant="outline" className="text-xs py-0 px-1">
                  {tag}
                </Badge>
              ))}
            </div>
          )}
          
          {video.aiHashtags && video.aiHashtags.length > 0 && (
            <div className="flex flex-wrap gap-1">
              <span className="text-xs text-[#404040] font-medium flex items-center gap-1">
                <Sparkles className="w-3 h-3" />
                AI:
              </span>
              {video.aiHashtags.slice(0, 2).map(tag => (
                <Badge key={tag} className="text-xs py-0 px-1 bg-[#404040] text-white">
                  {tag}
                </Badge>
              ))}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

// Video List Item Component for List View
function VideoListItem({ 
  video, 
  isSelected, 
  onSelect,
  isFavorited,
  onToggleFavorite
}: { 
  video: Video; 
  isSelected: boolean; 
  onSelect: (id: string) => void;
  isFavorited: boolean;
  onToggleFavorite: (id: string) => void;
}) {
  return (
    <Card className={`cursor-pointer transition-all duration-200 hover:shadow-md ${isSelected ? 'ring-2 ring-blue-500' : ''}`}>
      <CardContent className="p-4">
        <div className="flex items-start gap-4">
          <div className="relative flex-shrink-0">
            <img 
              src={video.thumbnail} 
              alt={video.title}
              className="w-32 h-20 object-cover rounded"
            />
            <div className="absolute bottom-1 right-1 bg-black/70 text-white px-1 py-0.5 rounded text-xs">
              {video.duration}
            </div>
          </div>
          
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between mb-2">
              <h3 className="font-semibold text-lg line-clamp-2 flex-1 mr-4">{video.title}</h3>
              <div className="flex items-center gap-2">
                {/* Favorite Heart Icon */}
                <Button
                  size="sm"
                  variant="ghost"
                  className="p-2 hover:bg-red-50 transition-all duration-200 hover:scale-110"
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleFavorite(video.id);
                  }}
                  data-testid={`favorite-video-${video.id}`}
                >
                  <img 
                    src={isFavorited ? chromeHeartBurstPath : chromeHeartPath}
                    alt={isFavorited ? "Favorited" : "Add to favorites"}
                    className={`w-5 h-5 transition-all duration-200 ${
                      isFavorited 
                        ? 'opacity-100' 
                        : 'opacity-70 hover:opacity-100'
                    }`} 
                  />
                </Button>
                
                <Button
                  size="sm"
                  variant={isSelected ? "default" : "outline"}
                  className={`ml-2 ${isSelected ? 'bg-blue-600 hover:bg-blue-700' : ''}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelect(video.id);
                  }}
                  data-testid={`select-video-${video.id}`}
                >
                  {isSelected ? '✓ Selected' : '+ Select'}
                </Button>
              </div>
            </div>
            
            <p className="text-gray-600 mb-2">{video.creator}</p>
            <p className="text-sm text-gray-500 mb-3 line-clamp-2">{video.description}</p>
            
            <div className="flex items-center gap-4 text-sm text-gray-500 mb-3">
              <div className="flex items-center gap-1">
                <Eye className="w-4 h-4" />
                {video.views.toLocaleString()} views
              </div>
              <div className="flex items-center gap-1">
                <Heart className="w-4 h-4" />
                {video.likes.toLocaleString()} likes
              </div>
              <div className="flex items-center gap-1">
                <Clock className="w-4 h-4" />
                {new Date(video.uploadDate).toLocaleDateString()}
              </div>
            </div>
            
            {/* Enhanced Hashtag Display for List View */}
            <div className="space-y-2">
              {video.originalHashtags && video.originalHashtags.length > 0 && (
                <div className="flex flex-wrap items-center gap-1">
                  <span className="text-sm text-gray-500">Original:</span>
                  {video.originalHashtags.map(tag => (
                    <Badge key={tag} variant="outline" className="text-sm">
                      {tag}
                    </Badge>
                  ))}
                </div>
              )}
              
              {video.aiHashtags && video.aiHashtags.length > 0 && (
                <div className="flex flex-wrap items-center gap-1">
                  <span className="text-sm text-[#404040] font-medium flex items-center gap-1">
                    <Sparkles className="w-4 h-4" />
                    AI-Generated:
                  </span>
                  {video.aiHashtags.map(tag => (
                    <Badge key={tag} className="text-sm bg-[#404040] text-white">
                      {tag}
                    </Badge>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}