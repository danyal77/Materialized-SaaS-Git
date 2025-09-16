import { useState, useRef, useEffect, useCallback } from "react";
import { Play, Pause, Volume2, Maximize, Grid3X3, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import ProductOverlay from "./ProductOverlay";
import DynamicProductCarousel from "./DynamicProductCarousel";
import ProductCarouselOverlay from "./ProductCarouselOverlay";
import FinalProductGrid from "./FinalProductGrid";
import type { Video, VideoProduct, VideoAIAnalysis, SceneChange as SchemaSceneChange } from "@shared/schema";

// Use SceneChange from schema but keep local alias for compatibility
type SceneChange = SchemaSceneChange & {
  sceneId: string;
  description?: string;
};

interface EmbeddedTrackingContext {
  trackingToken: string | null;
  affiliateId: string | null;
  utmSource: string | null;
  utmMedium: string | null;
  utmCampaign: string | null;
  utmTerm: string | null;
  utmContent: string | null;
  embedDomain: string | null;
  isEmbedded: boolean;
  showBranding: boolean;
  showControls: boolean;
  autoplay: boolean;
}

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

interface VideoPlayerProps {
  video: Video;
  videoProducts?: VideoProduct[];
  onProductClick?: (productId: string) => void;
  onProductsRecognized?: (products: RecognizedProduct[]) => void;
  showBranding?: boolean;
  showDynamicCarousel?: boolean;
  showFinalGrid?: boolean;
  enableSceneRetraction?: boolean;
  enableAIRecognition?: boolean;
  className?: string;
  embeddedContext?: EmbeddedTrackingContext;
  // New props for ProductCarouselOverlay
  useOverlayCarousel?: boolean;
  overlayCarouselPosition?: 'bottom' | 'top' | 'left' | 'right';
  enableMagneticEffect?: boolean;
}

export default function VideoPlayer({ 
  video, 
  videoProducts = [], 
  onProductClick, 
  onProductsRecognized,
  showBranding = true,
  showDynamicCarousel = true,
  showFinalGrid = true,
  enableSceneRetraction = true,
  enableAIRecognition = true,
  className = "",
  embeddedContext,
  // New ProductCarouselOverlay props
  useOverlayCarousel = false,
  overlayCarouselPosition = 'bottom',
  enableMagneticEffect = true
}: VideoPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [showControls, setShowControls] = useState(true);
  const [currentScene, setCurrentScene] = useState<string | null>(null);
  const [showProductGrid, setShowProductGrid] = useState(false);
  const [isVideoEnded, setIsVideoEnded] = useState(false);
  const [sceneChangeTriggered, setSceneChangeTriggered] = useState(false);
  // AI Recognition states
  const [recognizing, setRecognizing] = useState(false);
  const [recognizedProducts, setRecognizedProducts] = useState<RecognizedProduct[]>([]);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const timeoutRef = useRef<NodeJS.Timeout>();
  const lastSceneChangeRef = useRef<number>(0);

  // Parse AI analysis data for scene changes
  const aiAnalysis = video.aiAnalysis as VideoAIAnalysis | null;
  const sceneChanges: SceneChange[] = (aiAnalysis?.sceneChanges || []).map(sc => ({
    ...sc,
    sceneId: sc.sceneId || `scene_${sc.timestamp}`,
    description: sc.sceneDescription
  }));
  
  // Detect scene changes based on current time
  const detectSceneChange = useCallback((currentTime: number): string | null => {
    if (!enableSceneRetraction || sceneChanges.length === 0) return null;
    
    // Find the current scene based on timestamp
    const currentSceneData = sceneChanges.find((scene, index) => {
      const nextScene = sceneChanges[index + 1];
      return currentTime >= scene.timestamp && (!nextScene || currentTime < nextScene.timestamp);
    });
    
    return currentSceneData ? currentSceneData.sceneId : null;
  }, [sceneChanges, enableSceneRetraction]);
  
  // Handle scene change events with embedded context support
  const handleSceneChange = useCallback((newSceneId: string | null, timestamp: number) => {
    if (newSceneId !== currentScene) {
      console.log(`Scene change detected: ${currentScene} -> ${newSceneId} at ${timestamp}s`);
      
      // Track scene change analytics with embedded context
      const analyticsEndpoint = embeddedContext?.isEmbedded ? '/api/analytics/embedded' : '/api/analytics';
      const analyticsHeaders: Record<string, string> = { 'Content-Type': 'application/json' };
      
      // Add embedded tracking headers if in embedded context
      if (embeddedContext?.isEmbedded && embeddedContext.trackingToken) {
        analyticsHeaders['X-Tracking-Token'] = embeddedContext.trackingToken;
        if (embeddedContext.embedDomain) {
          analyticsHeaders['X-Embed-Domain'] = embeddedContext.embedDomain;
        }
      }
      
      fetch(analyticsEndpoint, {
        method: 'POST',
        headers: analyticsHeaders,
        body: JSON.stringify({
          videoId: video.id,
          eventType: embeddedContext?.isEmbedded ? 'embedded_scene_change' : 'scene_change',
          metadata: { 
            previousScene: currentScene,
            newScene: newSceneId,
            timestamp,
            sceneChangeMethod: 'ai_analysis',
            isEmbedded: embeddedContext?.isEmbedded || false,
            embedDomain: embeddedContext?.embedDomain,
            affiliateId: embeddedContext?.affiliateId
          }
        })
      }).catch(err => console.warn('Scene change analytics failed:', err));
      
      setCurrentScene(newSceneId);
      setSceneChangeTriggered(true);
      lastSceneChangeRef.current = timestamp;
      
      // Reset scene change trigger after animation
      setTimeout(() => setSceneChangeTriggered(false), 500);
    }
  }, [currentScene, video.id, embeddedContext]);
  
  // Handle video end detection with embedded context support
  const handleVideoEnd = useCallback(() => {
    setIsVideoEnded(true);
    setIsPlaying(false);
    
    // Show final product grid after a short delay
    if (showFinalGrid) {
      setTimeout(() => {
        setShowProductGrid(true);
        
        // Track video completion analytics with embedded context
        const analyticsEndpoint = embeddedContext?.isEmbedded ? '/api/analytics/embedded' : '/api/analytics';
        const analyticsHeaders: Record<string, string> = { 'Content-Type': 'application/json' };
        
        // Add embedded tracking headers if in embedded context
        if (embeddedContext?.isEmbedded && embeddedContext.trackingToken) {
          analyticsHeaders['X-Tracking-Token'] = embeddedContext.trackingToken;
          if (embeddedContext.embedDomain) {
            analyticsHeaders['X-Embed-Domain'] = embeddedContext.embedDomain;
          }
        }
        
        fetch(analyticsEndpoint, {
          method: 'POST',
          headers: analyticsHeaders,
          body: JSON.stringify({
            videoId: video.id,
            eventType: embeddedContext?.isEmbedded ? 'embedded_video_complete' : 'video_completed',
            metadata: { 
              duration,
              scenesWatched: sceneChanges.length,
              finalGridShown: true,
              isEmbedded: embeddedContext?.isEmbedded || false,
              embedDomain: embeddedContext?.embedDomain,
              affiliateId: embeddedContext?.affiliateId,
              utmParams: embeddedContext ? {
                source: embeddedContext.utmSource,
                medium: embeddedContext.utmMedium,
                campaign: embeddedContext.utmCampaign,
                term: embeddedContext.utmTerm,
                content: embeddedContext.utmContent
              } : undefined
            }
          })
        }).catch(err => console.warn('Video completion analytics failed:', err));
      }, 1000);
    }
  }, [duration, sceneChanges.length, showFinalGrid, video.id, embeddedContext]);
  
  // Frame capture function for AI recognition
  const captureFrame = useCallback(() => {
    if (!videoRef.current || !canvasRef.current) return null;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');

    if (!ctx) return null;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    ctx.drawImage(video, 0, 0);

    return canvas.toDataURL('image/jpeg', 0.8);
  }, []);

  // AI recognition function
  const recognizeProducts = useCallback(async () => {
    if (!videoRef.current || recognizing) return;

    setRecognizing(true);
    try {
      const frameData = captureFrame();
      if (!frameData) return;
      
      const currentTime = videoRef.current.currentTime;

      // Convert base64 to blob for API upload
      const response = await fetch(frameData);
      const blob = await response.blob();

      // Create FormData for upload
      const formData = new FormData();
      formData.append('image', blob);
      formData.append('timestamp', currentTime.toString());
      formData.append('videoId', video.id);

      // Call recognition API
      const recognitionResponse = await fetch('/api/recognize-objects', {
        method: 'POST',
        body: formData,
      });

      if (!recognitionResponse.ok) {
        throw new Error('Recognition failed');
      }

      const result = await recognitionResponse.json();
      const products = result.detectedObjects || [];
      
      setRecognizedProducts(products);
      onProductsRecognized?.(products);

      // ===== KEY INTEGRATION: Update video AI analysis with new detected products =====
      if (products.length > 0) {
        // Transform RecognizedProduct to DetectedProduct format
        const newDetectedProducts = products.map((product: RecognizedProduct) => ({
          productId: product.id,
          confidence: product.confidence,
          boundingBox: product.boundingBox,
          description: product.name,
          category: product.category,
          firstSeenAt: currentTime,
          lastSeenAt: currentTime + 10, // Show for 10 seconds
          sceneContext: currentScene || `realtime_${Date.now()}`,
          suggestedTags: [product.category],
          estimatedPrice: "Unknown"
        }));

        // Update video's AI analysis to include new products
        const currentAnalysis = video.aiAnalysis as VideoAIAnalysis | null;
        const existingProducts = currentAnalysis?.detectedProducts || [];
        
        // Merge with existing products, avoiding duplicates
        const allProducts = [...existingProducts];
        newDetectedProducts.forEach((newProduct: typeof newDetectedProducts[0]) => {
          const exists = allProducts.find(p => 
            p.productId === newProduct.productId || 
            (p.description === newProduct.description && Math.abs((p.firstSeenAt || 0) - newProduct.firstSeenAt) < 5)
          );
          if (!exists) {
            allProducts.push(newProduct);
          }
        });

        // Update the video object (this will trigger re-renders in DynamicProductCarousel and FinalProductGrid)
        const updatedAnalysis = {
          ...currentAnalysis,
          detectedProducts: allProducts,
          analysisMetadata: {
            ...currentAnalysis?.analysisMetadata,
            totalProductsDetected: allProducts.length,
            lastRecognitionAt: new Date().toISOString(),
            realtimeUpdatesCount: ((currentAnalysis?.analysisMetadata as any)?.realtimeUpdatesCount || 0) + 1
          }
        };
        
        // Update the video object to trigger re-renders
        (video as any).aiAnalysis = updatedAnalysis;
        
        console.log(`Added ${newDetectedProducts.length} new products via AI recognition. Total products: ${allProducts.length}`);
      }

      // Track analytics for recognition
      const analyticsEndpoint = embeddedContext?.isEmbedded ? '/api/analytics/embedded' : '/api/analytics';
      const analyticsHeaders: Record<string, string> = { 'Content-Type': 'application/json' };
      
      // Add embedded tracking headers if in embedded context
      if (embeddedContext?.isEmbedded && embeddedContext.trackingToken) {
        analyticsHeaders['X-Tracking-Token'] = embeddedContext.trackingToken;
        if (embeddedContext.embedDomain) {
          analyticsHeaders['X-Embed-Domain'] = embeddedContext.embedDomain;
        }
      }
      
      fetch(analyticsEndpoint, {
        method: 'POST',
        headers: analyticsHeaders,
        body: JSON.stringify({
          videoId: video.id,
          eventType: embeddedContext?.isEmbedded ? 'embedded_ai_recognition' : 'ai_recognition',
          metadata: { 
            productsRecognized: products.length,
            timestamp: currentTime,
            confidence: products.reduce((sum: number, p: RecognizedProduct) => sum + p.confidence, 0) / products.length,
            isEmbedded: embeddedContext?.isEmbedded || false,
            embedDomain: embeddedContext?.embedDomain,
            affiliateId: embeddedContext?.affiliateId
          }
        })
      }).catch(err => console.warn('AI recognition analytics failed:', err));
      
    } catch (error) {
      console.error('Recognition error:', error);
      // Could add toast notification here for user feedback
    } finally {
      setRecognizing(false);
    }
  }, [captureFrame, video.id, recognizing, onProductsRecognized, embeddedContext, currentScene]);
  
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const updateTime = () => {
      const currentTime = video.currentTime;
      setCurrentTime(currentTime);
      
      // Detect scene changes
      const newScene = detectSceneChange(currentTime);
      if (newScene !== currentScene) {
        handleSceneChange(newScene, currentTime);
      }
      
      // Check if video is near end (within 2 seconds)
      if (duration > 0 && currentTime >= duration - 2 && !isVideoEnded) {
        handleVideoEnd();
      }
    };
    
    const updateDuration = () => setDuration(video.duration);
    const handleEnded = () => handleVideoEnd();

    video.addEventListener('timeupdate', updateTime);
    video.addEventListener('loadedmetadata', updateDuration);
    video.addEventListener('ended', handleEnded);

    return () => {
      video.removeEventListener('timeupdate', updateTime);
      video.removeEventListener('loadedmetadata', updateDuration);
      video.removeEventListener('ended', handleEnded);
    };
  }, [currentScene, detectSceneChange, duration, handleSceneChange, handleVideoEnd, isVideoEnded]);

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;

    if (isPlaying) {
      video.pause();
    } else {
      video.play();
    }
    setIsPlaying(!isPlaying);
  };

  const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const video = videoRef.current;
    if (!video) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const width = rect.width;
    const newTime = (clickX / width) * duration;
    
    video.currentTime = newTime;
    setCurrentTime(newTime);
  };

  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const handleMouseMove = () => {
    setShowControls(true);
    clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => {
      if (isPlaying) setShowControls(false);
    }, 3000);
  };

  const visibleProducts = videoProducts.filter(vp => {
    if (!vp.startTime || !vp.endTime) return true;
    return currentTime >= vp.startTime && currentTime <= vp.endTime;
  });

  return (
    <div 
      className={`relative bg-black rounded-lg overflow-hidden aspect-video group ${className}`}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setShowControls(false)}
      data-testid="video-player"
    >
      <video
        ref={videoRef}
        src={video.objectPath}
        className="w-full h-full object-cover"
        onClick={togglePlay}
        crossOrigin="anonymous"
        data-testid="video-element"
      />
      
      {/* Hidden canvas for frame capture */}
      <canvas ref={canvasRef} className="hidden" />

      {/* Product Overlays */}
      {visibleProducts.map((videoProduct) => (
        <ProductOverlay
          key={videoProduct.id}
          videoProduct={videoProduct}
          onClick={onProductClick}
          data-testid={`product-overlay-${videoProduct.id}`}
        />
      ))}

      {/* Dynamic Product Carousel - Choose between original or enhanced overlay */}
      {showDynamicCarousel && (
        <>
          {useOverlayCarousel ? (
            <ProductCarouselOverlay
              video={video}
              currentTime={currentTime}
              isVisible={showControls && !isVideoEnded}
              recognizedProducts={recognizedProducts}
              position={overlayCarouselPosition}
              onProductClick={onProductClick}
              sceneChangeTriggered={sceneChangeTriggered}
              currentScene={currentScene}
              className="animate-fade-in-carousel"
              enableMagneticEffect={enableMagneticEffect}
            />
          ) : (
            <DynamicProductCarousel
              video={video}
              currentTime={currentTime}
              isVisible={showControls && !isVideoEnded}
              onProductClick={onProductClick}
              sceneChangeTriggered={sceneChangeTriggered}
              currentScene={currentScene}
              className="animate-fade-in-carousel"
            />
          )}
        </>
      )}
      
      {/* Final Product Grid */}
      {showProductGrid && (
        <FinalProductGrid
          video={video}
          onProductClick={onProductClick}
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
      {isVideoEnded && !showProductGrid && (
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
          <Button
            onClick={() => setShowProductGrid(true)}
            className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-semibold px-6 py-3 rounded-lg shadow-lg animate-pulse"
            data-testid="button-show-products"
          >
            <Grid3X3 className="w-5 h-5 mr-2" />
            View All Products ({aiAnalysis?.analysisMetadata?.totalProductsDetected || 0})
          </Button>
        </div>
      )}
      
      {/* AI Recognition Button */}
      {enableAIRecognition && (
        <div className="absolute top-4 left-4 z-40">
          <Button
            onClick={recognizeProducts}
            disabled={recognizing}
            className="bg-gradient-to-r from-violet-600 to-purple-700 hover:from-violet-700 hover:to-purple-800 text-white font-semibold px-4 py-2 rounded-lg shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 animate-pulse-glow backdrop-blur-sm"
            data-testid="button-ai-recognize"
          >
            <Zap className="w-4 h-4 mr-2" />
            {recognizing ? 'Recognizing...' : 'AI Recognize'}
          </Button>
        </div>
      )}

      {/* Materialized Branding */}
      {showBranding && (
        <div className="absolute top-4 right-4 bg-black/80 backdrop-blur-sm rounded px-3 py-1">
          <span className="text-white text-xs font-medium">
            Powered by MATERIALIZED
          </span>
        </div>
      )}

      {/* Video Controls */}
      <div 
        className={`absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4 transition-opacity duration-300 ${
          showControls ? 'opacity-100' : 'opacity-0'
        }`}
      >
        {/* Progress Bar */}
        <div 
          className="w-full bg-gray-600 h-1 rounded-full mb-3 cursor-pointer"
          onClick={handleProgressClick}
          data-testid="progress-bar"
        >
          <div 
            className="bg-brand-brown h-1 rounded-full transition-all duration-100"
            style={{ width: `${duration ? (currentTime / duration) * 100 : 0}%` }}
          />
        </div>

        <div className="flex items-center justify-between text-white">
          <div className="flex items-center space-x-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={togglePlay}
              className="text-white hover:text-brand-brown"
              data-testid="play-pause-button"
            >
              {isPlaying ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
            </Button>
            
            <span className="text-sm" data-testid="time-display">
              {formatTime(currentTime)} / {formatTime(duration)}
            </span>
            
            {/* Scene counter */}
            {sceneChanges.length > 0 && (
              <span className="text-xs text-gray-300 ml-2" data-testid="scene-counter">
                Scene {sceneChanges.findIndex(s => s.sceneId === currentScene) + 1}/{sceneChanges.length}
              </span>
            )}
          </div>

          <div className="flex items-center space-x-3">
            <Button
              variant="ghost"
              size="icon"
              className="text-white hover:text-brand-brown"
              data-testid="volume-button"
            >
              <Volume2 className="h-4 w-4" />
            </Button>
            
            <Button
              variant="ghost"
              size="icon"
              className="text-white hover:text-brand-brown"
              data-testid="fullscreen-button"
            >
              <Maximize className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
