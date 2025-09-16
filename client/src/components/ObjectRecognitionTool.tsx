import { useState, useRef, useCallback, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { 
  Eye,
  Zap, 
  Settings, 
  Target,
  Package,
  BarChart3,
  Monitor,
  Play,
  Pause,
  RotateCcw,
  Download,
  Upload,
  Sparkles,
  Brain,
  Activity
} from "lucide-react";
import VideoPlayerWithRecognition from "@/components/VideoPlayerWithRecognition";
import ProductCarouselOverlay from "@/components/ProductCarouselOverlay";
import ObjectRecognitionPanel from "@/components/ObjectRecognitionPanel";
import type { Video, Product } from "@shared/schema";
import type { ProductIdentification } from "@/components/ObjectRecognitionPanel";
import { apiRequest } from "@/lib/queryClient";

// Enhanced interfaces for recognized products
interface RecognizedProduct {
  id: string;
  name: string;
  category: string;
  confidence: number;
  timestamp: number;
  boundingBox: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
  suggestedProducts: any[];
}

interface ObjectRecognitionToolProps {
  videoUrl?: string;
  videoId?: string;
  className?: string;
}

export default function ObjectRecognitionTool({ 
  videoUrl, 
  videoId = "demo-video-1",
  className = "" 
}: ObjectRecognitionToolProps) {
  // State management
  const [recognizedProducts, setRecognizedProducts] = useState<ProductIdentification[]>([]);
  const [realtimeRecognitions, setRealtimeRecognitions] = useState<RecognizedProduct[]>([]);
  const [carouselVisible, setCarouselVisible] = useState(true);
  const [carouselPosition, setCarouselPosition] = useState<'bottom' | 'top' | 'left' | 'right'>('bottom');
  const [currentTime, setCurrentTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeTab, setActiveTab] = useState('recognize');
  const [recognitionStats, setRecognitionStats] = useState({
    totalRecognitions: 0,
    mappedProducts: 0,
    confidenceAverage: 0,
    scenesCovered: 0
  });

  const videoRef = useRef<HTMLVideoElement>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Demo video configuration
  const mockVideo: Video = {
    id: videoId,
    userId: 'demo-user',
    title: 'AI Recognition Demo Video',
    description: 'Demonstration video for AI object recognition and product mapping',
    filename: 'demo-video.mp4',
    objectPath: videoUrl || 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    thumbnailPath: 'https://images.unsplash.com/photo-1574375927938-d5a98e8ffe85?w=400',
    duration: 596,
    createdAt: new Date(),
    status: 'published' as const,
    aiAnalysis: null,
    hashtags: [],
    hashtagMetadata: null,
    views: 0,
    isPublic: true,
    publishedAt: new Date(),
    totalClicks: 0,
    totalConversions: 0,
    totalRevenue: '0.00',
    carouselConfig: null,
    distributionSettings: null,
    syncStatus: 'pending',
    lastSyncedAt: null,
    affiliateUrl: null,
    utmSource: null,
    utmMedium: null,
    utmCampaign: null,
    utmTerm: null,
    utmContent: null,
    baseAffiliateUrl: null,
    trackingId: null
  };

  // Fetch available products for mapping
  const { data: availableProducts = [] } = useQuery<Product[]>({
    queryKey: ['/api/products'],
  });

  // Fetch existing recognition data
  const { data: existingRecognitions = [] } = useQuery<ProductIdentification[]>({
    queryKey: [`/api/videos/${videoId}/recognition`],
    enabled: !!videoId,
  });

  // Analytics mutation for tracking recognition events
  const trackEventMutation = useMutation({
    mutationFn: async (eventData: any) => {
      return apiRequest('/api/analytics', 'POST', {
        videoId: mockVideo.id,
        eventType: eventData.type,
        metadata: eventData.metadata
      });
    },
    onError: () => {
      console.warn('Analytics tracking failed');
    }
  });

  // Handle new AI recognitions from VideoPlayerWithRecognition
  const handleProductsRecognized = useCallback((products: RecognizedProduct[]) => {
    console.log('New products recognized:', products);
    setRealtimeRecognitions(prev => [...prev, ...products]);
    
    // Convert to ProductIdentification format and add to main list
    const newRecognitions: ProductIdentification[] = products.map(product => ({
      confidence: product.confidence,
      boundingBox: product.boundingBox,
      description: product.name,
      suggestedTags: [product.category],
      estimatedPrice: "Unknown",
      productId: product.id,
      firstSeenAt: product.timestamp,
      lastSeenAt: product.timestamp + 10,
      sceneContext: `Scene at ${Math.floor(product.timestamp)}s`
    }));

    setRecognizedProducts(prev => [...prev, ...newRecognitions]);

    // Track analytics
    trackEventMutation.mutate({
      type: 'product_view',
      metadata: {
        productCount: products.length,
        avgConfidence: products.reduce((sum, p) => sum + p.confidence, 0) / products.length,
        timestamp: currentTime
      }
    });

    toast({
      title: "AI Recognition Complete",
      description: `Detected ${products.length} products with high confidence.`,
    });
  }, [currentTime, trackEventMutation, toast]);

  // Handle recognition management
  const handleUpdateRecognition = useCallback((productId: string, updates: Partial<ProductIdentification>) => {
    setRecognizedProducts(prev => 
      prev.map(product => 
        (product.productId || '') === productId 
          ? { ...product, ...updates }
          : product
      )
    );
  }, []);

  const handleDeleteRecognition = useCallback((productId: string) => {
    setRecognizedProducts(prev => 
      prev.filter(product => (product.productId || '') !== productId)
    );
    
    // Track deletion
    trackEventMutation.mutate({
      type: 'click',
      metadata: { productId, action: 'delete' }
    });
  }, [trackEventMutation]);

  const handleMapProduct = useCallback((recognizedProductId: string, inventoryProductId: string) => {
    const inventoryProduct = availableProducts.find(p => p.id === inventoryProductId);
    if (inventoryProduct) {
      setRecognizedProducts(prev =>
        prev.map(product => 
          (product.productId || '') === recognizedProductId
            ? {
                ...product,
                inventoryMatch: {
                  productId: inventoryProduct.id,
                  confidence: 0.95,
                  title: inventoryProduct.title,
                  price: inventoryProduct.price.toString()
                }
              }
            : product
        )
      );

      // Track mapping
      trackEventMutation.mutate({
        type: 'click',
        metadata: { recognizedProductId, inventoryProductId, action: 'map' }
      });
    }
  }, [availableProducts, trackEventMutation]);

  // Handle video time updates
  const handleTimeUpdate = useCallback((time: number) => {
    setCurrentTime(time);
  }, []);

  // Update statistics when recognitions change
  useEffect(() => {
    const total = recognizedProducts.length;
    const mapped = recognizedProducts.filter(p => p.inventoryMatch).length;
    const avgConfidence = total > 0 
      ? recognizedProducts.reduce((sum, p) => sum + p.confidence, 0) / total 
      : 0;
    const scenes = new Set(recognizedProducts.map(p => p.sceneContext)).size;

    setRecognitionStats({
      totalRecognitions: total,
      mappedProducts: mapped,
      confidenceAverage: avgConfidence,
      scenesCovered: scenes
    });
  }, [recognizedProducts]);

  // Initialize with demo data
  useEffect(() => {
    if (existingRecognitions.length > 0) {
      setRecognizedProducts(existingRecognitions);
    } else {
      // Add demo recognition data
      const demoRecognitions: ProductIdentification[] = [
        {
          confidence: 0.89,
          boundingBox: { x: 25, y: 15, width: 30, height: 45 },
          description: "Black Leather Handbag",
          suggestedTags: ["fashion", "accessories", "handbag", "leather"],
          estimatedPrice: "$120-150",
          productId: "demo_recognition_1",
          firstSeenAt: 45,
          lastSeenAt: 67,
          sceneContext: "Fashion Showcase Scene"
        },
        {
          confidence: 0.76,
          boundingBox: { x: 60, y: 30, width: 25, height: 40 },
          description: "Designer Sunglasses",
          suggestedTags: ["accessories", "sunglasses", "fashion"],
          estimatedPrice: "$80-120",
          productId: "demo_recognition_2",
          firstSeenAt: 120,
          lastSeenAt: 145,
          sceneContext: "Outdoor Scene"
        }
      ];
      setRecognizedProducts(demoRecognitions);
    }
  }, [existingRecognitions]);

  return (
    <div className={`container mx-auto px-4 py-8 max-w-7xl ${className}`}>
      {/* Header Section */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold flex items-center gap-3 text-violet-800 dark:text-violet-200">
              <Brain className="w-10 h-10 text-violet-600" />
              AI Object Recognition Tool
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-2 text-lg">
              Comprehensive AI-powered object detection, product recognition, and interactive overlay management
            </p>
          </div>
          <div className="flex items-center gap-4">
            <Badge variant="outline" className="border-violet-200 text-violet-700 text-lg px-4 py-2">
              <Sparkles className="w-4 h-4 mr-2" />
              AI Powered
            </Badge>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
          <Card className="bg-gradient-to-r from-violet-50 to-purple-50 border-violet-200">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-violet-600">{recognitionStats.totalRecognitions}</div>
              <div className="text-sm text-gray-600">Detected Objects</div>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-r from-green-50 to-emerald-50 border-green-200">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-green-600">{recognitionStats.mappedProducts}</div>
              <div className="text-sm text-gray-600">Mapped Products</div>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-r from-blue-50 to-cyan-50 border-blue-200">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-blue-600">{Math.round(recognitionStats.confidenceAverage * 100)}%</div>
              <div className="text-sm text-gray-600">Avg Confidence</div>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-r from-orange-50 to-red-50 border-orange-200">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-orange-600">{recognitionStats.scenesCovered}</div>
              <div className="text-sm text-gray-600">Scenes Analyzed</div>
            </CardContent>
          </Card>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-3 lg:w-[600px] bg-violet-50 border-violet-200">
          <TabsTrigger 
            value="recognize" 
            className="flex items-center gap-2 data-[state=active]:bg-violet-600 data-[state=active]:text-white"
            data-testid="tab-recognize"
          >
            <Zap className="w-4 h-4" />
            AI Recognition
          </TabsTrigger>
          <TabsTrigger 
            value="manage" 
            className="flex items-center gap-2 data-[state=active]:bg-violet-600 data-[state=active]:text-white"
            data-testid="tab-manage"
          >
            <Target className="w-4 h-4" />
            Product Management
          </TabsTrigger>
          <TabsTrigger 
            value="preview" 
            className="flex items-center gap-2 data-[state=active]:bg-violet-600 data-[state=active]:text-white"
            data-testid="tab-preview"
          >
            <Monitor className="w-4 h-4" />
            Live Preview
          </TabsTrigger>
        </TabsList>

        {/* AI Recognition Tab */}
        <TabsContent value="recognize" className="space-y-6">
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            {/* Video Player with Recognition */}
            <div className="xl:col-span-2">
              <Card className="bg-gradient-to-br from-white to-violet-50 border-violet-200 shadow-lg">
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span className="flex items-center gap-2 text-violet-800">
                      <Brain className="w-5 h-5" />
                      AI Video Analysis
                    </span>
                    <Badge variant="secondary" className="bg-violet-100 text-violet-700">
                      Real-time Detection
                    </Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="relative bg-black rounded-lg overflow-hidden shadow-xl">
                    <VideoPlayerWithRecognition
                      videoUrl={mockVideo.objectPath}
                      onProductsRecognized={handleProductsRecognized}
                    />
                    
                    {/* Real-time overlay */}
                    {carouselVisible && (
                      <ProductCarouselOverlay
                        video={mockVideo}
                        currentTime={currentTime}
                        isVisible={true}
                        recognizedProducts={realtimeRecognitions}
                        position={carouselPosition}
                        onProductClick={(productId) => {
                          console.log('Product clicked:', productId);
                          trackEventMutation.mutate({
                            type: 'overlay_click',
                            metadata: { productId, currentTime }
                          });
                        }}
                        className="pointer-events-auto"
                      />
                    )}
                  </div>

                  {/* Video Controls */}
                  <div className="flex items-center justify-between p-4 bg-violet-50 rounded-lg">
                    <div className="flex items-center gap-2 text-sm text-violet-700">
                      <Activity className="w-4 h-4" />
                      Current Time: {Math.floor(currentTime)}s
                    </div>
                    <div className="flex items-center gap-2 text-sm text-violet-700">
                      <Package className="w-4 h-4" />
                      Live Detections: {realtimeRecognitions.length}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Recognition Controls */}
            <div className="space-y-6">
              {/* Overlay Settings */}
              <Card className="border-violet-200">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-violet-800">
                    <Settings className="w-5 h-5" />
                    Overlay Settings
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="carousel-toggle" className="text-sm font-medium">
                      Show Carousel
                    </Label>
                    <Switch
                      id="carousel-toggle"
                      checked={carouselVisible}
                      onCheckedChange={setCarouselVisible}
                      data-testid="switch-carousel-visible"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label className="text-sm font-medium">Position</Label>
                    <Select 
                      value={carouselPosition} 
                      onValueChange={(value: any) => setCarouselPosition(value)}
                    >
                      <SelectTrigger data-testid="select-carousel-position">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="bottom">Bottom</SelectItem>
                        <SelectItem value="top">Top</SelectItem>
                        <SelectItem value="left">Left</SelectItem>
                        <SelectItem value="right">Right</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <Button 
                    className="w-full bg-violet-600 hover:bg-violet-700 text-white shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 cta-button"
                    onClick={() => {
                      // Reset all recognitions
                      setRecognizedProducts([]);
                      setRealtimeRecognitions([]);
                      toast({
                        title: "Recognition Reset",
                        description: "All recognition data has been cleared.",
                      });
                    }}
                    data-testid="button-reset-recognition"
                  >
                    <RotateCcw className="w-4 h-4 mr-2" />
                    Reset Recognition
                  </Button>
                </CardContent>
              </Card>

              {/* Recognition Analytics */}
              <Card className="border-violet-200">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-violet-800">
                    <BarChart3 className="w-5 h-5" />
                    Recognition Analytics
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Total Objects</span>
                      <Badge variant="outline" className="border-violet-200 text-violet-700">
                        {recognitionStats.totalRecognitions}
                      </Badge>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Mapped Products</span>
                      <Badge variant="outline" className="border-green-200 text-green-700">
                        {recognitionStats.mappedProducts}
                      </Badge>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Avg Confidence</span>
                      <Badge variant="outline" className="border-blue-200 text-blue-700">
                        {Math.round(recognitionStats.confidenceAverage * 100)}%
                      </Badge>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Scenes Covered</span>
                      <Badge variant="outline" className="border-orange-200 text-orange-700">
                        {recognitionStats.scenesCovered}
                      </Badge>
                    </div>
                  </div>

                  <Button 
                    variant="outline" 
                    className="w-full border-violet-200 hover:bg-violet-50"
                    data-testid="button-export-data"
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Export Data
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        {/* Product Management Tab */}
        <TabsContent value="manage" className="space-y-6">
          <ObjectRecognitionPanel
            videoId={mockVideo.id}
            recognizedProducts={recognizedProducts}
            availableProducts={availableProducts}
            onUpdateRecognition={handleUpdateRecognition}
            onDeleteRecognition={handleDeleteRecognition}
            onMapProduct={handleMapProduct}
            className="border-violet-200"
            data-testid="object-recognition-panel"
          />
        </TabsContent>

        {/* Live Preview Tab */}
        <TabsContent value="preview" className="space-y-6">
          <Card className="bg-gradient-to-br from-white to-violet-50 border-violet-200 shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-violet-800">
                <Monitor className="w-5 h-5" />
                Live Preview Mode
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <p className="text-gray-600">
                    Preview how overlays appear during video playback with real-time product recognition.
                  </p>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      onClick={() => setCarouselVisible(!carouselVisible)}
                      className="border-violet-200 hover:bg-violet-50"
                      data-testid="toggle-preview-overlay"
                    >
                      <Eye className="w-4 h-4 mr-2" />
                      {carouselVisible ? 'Hide' : 'Show'} Overlays
                    </Button>
                  </div>
                </div>

                {/* Full Preview Video */}
                <div className="relative bg-black rounded-lg aspect-video overflow-hidden shadow-xl">
                  <video
                    ref={videoRef}
                    className="w-full h-full"
                    controls
                    poster={mockVideo.thumbnailPath ?? undefined}
                    onTimeUpdate={(e) => {
                      const video = e.target as HTMLVideoElement;
                      handleTimeUpdate(video.currentTime);
                      setIsPlaying(!video.paused);
                    }}
                    data-testid="preview-video-player"
                  >
                    <source src={mockVideo.objectPath} type="video/mp4" />
                    Your browser does not support the video tag.
                  </video>

                  {/* Full Overlay Preview */}
                  {carouselVisible && (
                    <ProductCarouselOverlay
                      video={mockVideo}
                      currentTime={currentTime}
                      isVisible={true}
                      recognizedProducts={[...realtimeRecognitions]}
                      position={carouselPosition}
                      onProductClick={(productId) => {
                        console.log('Preview product clicked:', productId);
                        trackEventMutation.mutate({
                          type: 'click',
                          metadata: { productId, currentTime, context: 'preview' }
                        });
                      }}
                      className="pointer-events-auto"
                    />
                  )}
                </div>

                {/* Preview Status */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-4">
                  <div className="flex items-center gap-2 text-sm text-gray-600 bg-violet-50 p-3 rounded-lg">
                    <Activity className="w-4 h-4 text-violet-600" />
                    Time: {Math.floor(currentTime)}s
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-600 bg-green-50 p-3 rounded-lg">
                    <Package className="w-4 h-4 text-green-600" />
                    Mapped: {recognitionStats.mappedProducts}
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-600 bg-blue-50 p-3 rounded-lg">
                    <Target className="w-4 h-4 text-blue-600" />
                    Detected: {recognitionStats.totalRecognitions}
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-600 bg-orange-50 p-3 rounded-lg">
                    <Sparkles className="w-4 h-4 text-orange-600" />
                    Live: {realtimeRecognitions.length}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}