import { useState, useRef, useEffect, useCallback } from "react";
import { Play, Pause, Volume2, Maximize, Star, Grid3X3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import ProductOverlay from "./ProductOverlay";
import FinalProductGrid from "./FinalProductGrid";
import type { Video, VideoAIAnalysis, SceneChange as SchemaSceneChange } from "@shared/schema";

// Use SceneChange from schema but keep local alias for compatibility
type SceneChange = SchemaSceneChange & {
  sceneId: string;
  description?: string;
};

interface YouTubeVideoPlayerProps {
  videoId: string;
  title?: string;
  showProductOverlays?: boolean;
  showFinalGrid?: boolean;
  enableSceneRetraction?: boolean;
  videoData?: Video | null; // Full video object with AI analysis
  onProductClick?: (productId: string) => void;
  className?: string;
}

// Sample product overlays for demonstration
const sampleProductOverlays = [
  {
    id: "demo-product-1",
    videoId: "demo-video",
    productId: "sample-product-1",
    xPosition: 25,
    yPosition: 35,
    startTime: 5,
    endTime: 15,
    createdAt: new Date().toISOString(),
  },
  {
    id: "demo-product-2", 
    videoId: "demo-video",
    productId: "sample-product-2",
    xPosition: 75,
    yPosition: 65,
    startTime: 10,
    endTime: 25,
    createdAt: new Date().toISOString(),
  },
  {
    id: "demo-product-3",
    videoId: "demo-video", 
    productId: "sample-product-3",
    xPosition: 50,
    yPosition: 80,
    startTime: 20,
    endTime: 35,
    createdAt: new Date().toISOString(),
  }
];

// Sample products for demonstration
const sampleProducts = {
  "sample-product-1": {
    id: "sample-product-1",
    title: "Professional Camera",
    price: 899.99,
    imageUrl: "https://images.unsplash.com/photo-1502920917128-1aa500764cbd?w=400&h=400&fit=crop",
    category: "Electronics",
    description: "High-quality professional camera for content creators",
    createdAt: new Date().toISOString(),
  },
  "sample-product-2": {
    id: "sample-product-2", 
    title: "Studio Lighting Kit",
    price: 249.99,
    imageUrl: "https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?w=400&h=400&fit=crop",
    category: "Photography",
    description: "Complete studio lighting setup for video production",
    createdAt: new Date().toISOString(),
  },
  "sample-product-3": {
    id: "sample-product-3",
    title: "Wireless Microphone",
    price: 129.99, 
    imageUrl: "https://images.unsplash.com/photo-1590602847861-f357a9332bbc?w=400&h=400&fit=crop",
    category: "Audio",
    description: "Crystal clear wireless microphone for streaming",
    createdAt: new Date().toISOString(),
  }
};

export default function YouTubeVideoPlayer({ 
  videoId, 
  title = "Featured Video",
  showProductOverlays = true,
  showFinalGrid = true,
  enableSceneRetraction = true,
  videoData = null,
  onProductClick,
  className = ""
}: YouTubeVideoPlayerProps) {
  const [currentTime, setCurrentTime] = useState(0);
  const [showControls, setShowControls] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentScene, setCurrentScene] = useState<string | null>(null);
  const [showProductGrid, setShowProductGrid] = useState(false);
  const [isVideoEnded, setIsVideoEnded] = useState(false);
  const [sceneChangeTriggered, setSceneChangeTriggered] = useState(false);
  const [videoDuration, setVideoDuration] = useState(0);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const timeoutRef = useRef<NodeJS.Timeout>();
  const lastSceneChangeRef = useRef<number>(0);

  // Parse AI analysis data for scene changes (if available)
  const aiAnalysis = videoData?.aiAnalysis as VideoAIAnalysis | null;
  const sceneChanges: SceneChange[] = (aiAnalysis?.sceneChanges || []).map(sc => ({
    ...sc,
    sceneId: sc.sceneId || `scene_${sc.timestamp}`,
    description: sc.sceneDescription
  }));
  
  // Detect scene changes based on current time
  const detectSceneChange = useCallback((currentTime: number): string | null => {
    if (!enableSceneRetraction || sceneChanges.length === 0) return null;
    
    const currentSceneData = sceneChanges.find((scene, index) => {
      const nextScene = sceneChanges[index + 1];
      return currentTime >= scene.timestamp && (!nextScene || currentTime < nextScene.timestamp);
    });
    
    return currentSceneData ? currentSceneData.sceneId : null;
  }, [sceneChanges, enableSceneRetraction]);
  
  // Handle scene change events
  const handleSceneChange = useCallback((newSceneId: string | null, timestamp: number) => {
    if (newSceneId !== currentScene) {
      console.log(`YouTube Scene change detected: ${currentScene} -> ${newSceneId} at ${timestamp}s`);
      
      // Track scene change analytics
      if (videoData?.id) {
        fetch('/api/analytics', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            videoId: videoData.id,
            eventType: 'youtube_scene_change',
            metadata: { 
              previousScene: currentScene,
              newScene: newSceneId,
              timestamp,
              sceneChangeMethod: 'ai_analysis',
              youtubeVideoId: videoId
            }
          })
        });
      }
      
      setCurrentScene(newSceneId);
      setSceneChangeTriggered(true);
      lastSceneChangeRef.current = timestamp;
      
      // Reset scene change trigger after animation
      setTimeout(() => setSceneChangeTriggered(false), 500);
    }
  }, [currentScene, videoData?.id, videoId]);
  
  // Handle video end detection
  const handleVideoEnd = useCallback(() => {
    setIsVideoEnded(true);
    setIsPlaying(false);
    
    // Show final product grid after a short delay
    if (showFinalGrid && videoData) {
      setTimeout(() => {
        setShowProductGrid(true);
        
        // Track video completion analytics
        if (videoData?.id) {
          fetch('/api/analytics', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              videoId: videoData.id,
              eventType: 'youtube_video_completed',
              metadata: { 
                duration: videoDuration,
                scenesWatched: sceneChanges.length,
                finalGridShown: true,
                youtubeVideoId: videoId
              }
            })
          });
        }
      }, 1000);
    }
  }, [videoDuration, sceneChanges.length, showFinalGrid, videoData, videoId]);
  
  // Simulate time tracking for product overlays
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPlaying) {
      interval = setInterval(() => {
        setCurrentTime(prev => {
          const newTime = prev + 1;
          
          // Detect scene changes
          const newScene = detectSceneChange(newTime);
          if (newScene !== currentScene) {
            handleSceneChange(newScene, newTime);
          }
          
          // Check if video is near end (simulate 60 second video)
          if (newTime >= 58 && !isVideoEnded) {
            handleVideoEnd();
          }
          
          return newTime;
        });
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isPlaying, currentScene, detectSceneChange, handleSceneChange, handleVideoEnd, isVideoEnded]);
  
  // Set simulated video duration
  useEffect(() => {
    setVideoDuration(60); // Simulate 60 second video
  }, []);

  const handleMouseMove = () => {
    setShowControls(true);
    clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => {
      if (isPlaying) setShowControls(false);
    }, 3000);
  };

  const visibleProducts = showProductOverlays && !isVideoEnded ? sampleProductOverlays.filter(overlay => {
    // Filter products based on scene changes if enabled
    if (enableSceneRetraction && sceneChangeTriggered) {
      return false; // Hide all products during scene changes
    }
    return currentTime >= overlay.startTime && currentTime <= overlay.endTime;
  }) : [];

  const handleProductClick = (productId: string) => {
    const product = sampleProducts[productId as keyof typeof sampleProducts];
    if (product) {
      onProductClick?.(productId);
      
      // Track analytics
      if (videoData?.id) {
        fetch('/api/analytics', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            videoId: videoData.id,
            eventType: 'youtube_product_click',
            productId,
            metadata: { 
              currentTime,
              sceneId: currentScene,
              youtubeVideoId: videoId,
              productTitle: product.title,
              productPrice: product.price
            }
          })
        });
      }
      
      // In a real implementation, this would open a product modal or redirect
      console.log("Product clicked:", product);
      alert(`You clicked on: ${product.title} - $${product.price}`);
    }
  };

  // Custom ProductOverlay component for demo
  const DemoProductOverlay = ({ overlay }: { overlay: any }) => {
    const product = sampleProducts[overlay.productId as keyof typeof sampleProducts];
    if (!product) return null;

    return (
      <div 
        className="absolute bg-white/95 backdrop-blur-sm rounded-lg p-3 shadow-xl cursor-pointer hover:scale-105 transition-all duration-300 product-carousel border border-gray-200"
        style={{
          left: `${overlay.xPosition}%`,
          top: `${overlay.yPosition}%`,
          transform: 'translate(-50%, -50%)',
          zIndex: 10
        }}
        onClick={() => handleProductClick(overlay.productId)}
        data-testid={`demo-product-overlay-${overlay.productId}`}
      >
        <div className="flex items-center space-x-3">
          <img 
            src={product.imageUrl} 
            alt={product.title}
            className="w-12 h-12 object-cover rounded-lg"
          />
          <div>
            <p className="text-sm font-semibold text-gray-900">
              {product.title}
            </p>
            <p className="text-sm text-green-600 font-bold">
              ${product.price}
            </p>
          </div>
        </div>
        <Button 
          className="w-full mt-2 bg-black text-white text-xs px-3 py-1 hover:bg-gray-800 transition-colors"
          onClick={(e) => {
            e.stopPropagation();
            handleProductClick(overlay.productId);
          }}
        >
          Add to Cart
        </Button>
      </div>
    );
  };

  return (
    <div 
      className={`relative bg-black rounded-lg overflow-hidden aspect-video group ${className}`}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setShowControls(false)}
      data-testid="youtube-video-player"
    >
      {/* YouTube iframe without branding */}
      <iframe
        ref={iframeRef}
        src={`https://www.youtube.com/embed/${videoId}?autoplay=0&controls=1&showinfo=0&rel=0&modestbranding=1&iv_load_policy=3`}
        className="w-full h-full"
        frameBorder="0"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
        title={title}
        data-testid="youtube-iframe"
      />

      {/* Demo Product Overlays */}
      {visibleProducts.map((overlay) => (
        <DemoProductOverlay
          key={overlay.id}
          overlay={overlay}
        />
      ))}
      
      {/* Final Product Grid */}
      {showProductGrid && videoData && (
        <FinalProductGrid
          video={videoData}
          onProductClick={handleProductClick}
          onClose={() => setShowProductGrid(false)}
          className={`transition-all duration-500 ${
            showProductGrid ? 'opacity-100' : 'opacity-0 pointer-events-none'
          }`}
        />
      )}

      {/* Scene Indicator (during scene changes) */}
      {sceneChangeTriggered && currentScene && (
        <div className="absolute top-4 left-4 bg-blue-500/90 backdrop-blur-sm rounded px-3 py-1 animate-pulse">
          <span className="text-white text-xs font-medium">
            Scene: {currentScene}
          </span>
        </div>
      )}
      
      {/* Final Grid Toggle Button (when video is near end but grid not shown) */}
      {isVideoEnded && !showProductGrid && videoData && (
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
          <Button
            onClick={() => setShowProductGrid(true)}
            className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-semibold px-6 py-3 rounded-lg shadow-lg animate-pulse"
            data-testid="button-show-products-youtube"
          >
            <Grid3X3 className="w-5 h-5 mr-2" />
            View All Products ({aiAnalysis?.analysisMetadata?.totalProductsDetected || 0})
          </Button>
        </div>
      )}
      
      {/* Materialized Branding */}
      <div className="absolute top-4 right-4 bg-black/80 backdrop-blur-sm rounded px-3 py-1">
        <span className="text-white text-xs font-medium">
          AI Product Recognition by MATERIALIZED
        </span>
      </div>

      {/* Video Title Badge */}
      <div className="absolute top-4 left-4">
        <Badge className="bg-white/90 text-black hover:bg-white/95 flex items-center gap-1">
          <Star className="w-3 h-3 fill-current text-yellow-500" />
          {title}
        </Badge>
      </div>

      {/* Demo Controls - Simulate video playback */}
      <div 
        className={`absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 to-transparent p-4 transition-opacity duration-300 ${
          showControls ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <div className="flex items-center justify-between text-white text-xs mb-2">
          <div className="flex items-center space-x-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsPlaying(!isPlaying)}
              className="text-white hover:text-yellow-400 w-6 h-6"
            >
              {isPlaying ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
            </Button>
            <span className="text-xs">Demo: {Math.floor(currentTime / 60)}:{(currentTime % 60).toString().padStart(2, '0')}</span>
          </div>
          
          {showProductOverlays && visibleProducts.length > 0 && (
            <Badge variant="secondary" className="bg-yellow-500/20 text-yellow-300 text-xs">
              AI Products: {visibleProducts.length} detected
            </Badge>
          )}
        </div>

        {/* Simulated Progress Bar */}
        <div className="w-full bg-gray-600/50 h-1 rounded-full">
          <div 
            className="bg-red-500 h-1 rounded-full transition-all duration-1000"
            style={{ width: `${(currentTime / 45) * 100}%` }} // 45 second demo
          />
        </div>
      </div>
    </div>
  );
}