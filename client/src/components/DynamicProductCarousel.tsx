import { useState, useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight, ShoppingCart, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import ProductOverlay from "@/components/ProductOverlay";
import type { Video, Product, VideoProduct, ExternalProduct, VideoAIAnalysis, DetectedProduct } from "@shared/schema";

// Use DetectedProduct from schema with additional display properties
type AIDetectedProduct = DetectedProduct & {
  firstSeenAt: number;
  lastSeenAt: number;
  sceneId: string;
};

interface DynamicProductCarouselProps {
  video: Video;
  currentTime: number;
  isVisible: boolean;
  onProductClick?: (productId: string) => void;
  sceneChangeTriggered?: boolean;
  currentScene?: string | null;
  className?: string;
  showVideoOverlays?: boolean; // New prop to show VideoProduct overlays instead of AI products
}

interface ProductDisplayState {
  productId: string;
  firstDisplayedAt: number;
  sceneId: string;
  isRetracting?: boolean;
  retractionStartedAt?: number;
}

export default function DynamicProductCarousel({
  video,
  currentTime,
  isVisible,
  onProductClick,
  sceneChangeTriggered = false,
  currentScene = null,
  className = "",
  showVideoOverlays = false
}: DynamicProductCarouselProps) {
  const [displayedProducts, setDisplayedProducts] = useState<ProductDisplayState[]>([]);
  const [currentSceneId, setCurrentSceneId] = useState<string>("");
  const [scrollPosition, setScrollPosition] = useState(0);
  const [retractingProducts, setRetractingProducts] = useState<Set<string>>(new Set());
  const carouselRef = useRef<HTMLDivElement>(null);
  const retractTimeoutRef = useRef<NodeJS.Timeout>();
  const MAX_DISPLAY_DURATION = 10; // 10 seconds
  const RETRACTION_ANIMATION_DURATION = 500; // 500ms for smooth retraction

  // Fetch video overlay products when showVideoOverlays is true
  const { data: videoOverlays = [] } = useQuery<VideoProduct[]>({
    queryKey: [`/api/videos/${video.id}/overlays`],
    enabled: showVideoOverlays,
  });

  // Parse AI analysis data - safely handle potentially missing or empty AI analysis
  const aiAnalysis = video.aiAnalysis as VideoAIAnalysis | null;
  const aiProducts: AIDetectedProduct[] = (aiAnalysis?.detectedProducts || []).map(product => ({
    ...product,
    firstSeenAt: product.firstSeenAt || 0,
    lastSeenAt: product.lastSeenAt || 10,
    sceneId: product.sceneContext || 'default_scene'
  }));

  // Get currently visible overlays based on video timing (startTime/endTime)
  const getVisibleVideoOverlays = (): VideoProduct[] => {
    if (!showVideoOverlays || retractingProducts.size > 0) {
      return [];
    }

    return videoOverlays.filter(overlay => {
      // Check if overlay should be visible based on startTime/endTime
      const startTime = overlay.startTime ?? 0;
      const endTime = overlay.endTime ?? Number.MAX_SAFE_INTEGER;
      return currentTime >= startTime && currentTime <= endTime;
    });
  };

  // Get currently visible products based on AI analysis and timing rules
  const getVisibleProducts = (): AIDetectedProduct[] => {
    // If retraction is in progress, return empty array to trigger smooth fade-out
    if (retractingProducts.size > 0) {
      return [];
    }
    
    const currentProducts = aiProducts.filter(product => {
      // Check if product should be visible based on AI timing
      const isInTimeRange = currentTime >= product.firstSeenAt && currentTime <= product.lastSeenAt;
      if (!isInTimeRange) return false;

      // Check 10-second maximum display rule
      const displayState = displayedProducts.find(dp => dp.productId === product.productId);
      if (displayState) {
        const timeSinceFirstDisplay = currentTime - displayState.firstDisplayedAt;
        if (timeSinceFirstDisplay > MAX_DISPLAY_DURATION) {
          return false;
        }
      }

      return true;
    });

    return currentProducts;
  };

  const visibleProducts = getVisibleProducts();

  // Handle external scene changes from VideoPlayer
  useEffect(() => {
    if (sceneChangeTriggered && currentScene !== currentSceneId) {
      console.log(`Scene change triggered in carousel: ${currentSceneId} -> ${currentScene}`);
      
      // Start retraction animation for all currently displayed products
      const currentlyDisplayed = displayedProducts.map(dp => dp.productId);
      if (currentlyDisplayed.length > 0) {
        setRetractingProducts(new Set(currentlyDisplayed));
        
        // Track scene retraction analytics
        fetch('/api/analytics', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            videoId: video.id,
            eventType: 'scene_retraction',
            metadata: { 
              previousScene: currentSceneId,
              newScene: currentScene,
              retractedProductCount: currentlyDisplayed.length,
              currentTime,
              retractedProducts: currentlyDisplayed
            }
          })
        });
        
        // Clear retraction state after animation
        retractTimeoutRef.current = setTimeout(() => {
          setRetractingProducts(new Set());
          setDisplayedProducts([]);
          setCurrentSceneId(currentScene || "");
        }, RETRACTION_ANIMATION_DURATION);
      } else {
        setCurrentSceneId(currentScene || "");
      }
    }
    
    return () => {
      if (retractTimeoutRef.current) {
        clearTimeout(retractTimeoutRef.current);
      }
    };
  }, [sceneChangeTriggered, currentScene, currentSceneId, displayedProducts, video.id, currentTime]);
  
  // Handle scene changes and product display tracking
  useEffect(() => {
    // Skip processing if retraction is in progress
    if (retractingProducts.size > 0) return;
    
    const currentProducts = aiProducts.filter(product => 
      currentTime >= product.firstSeenAt && currentTime <= product.lastSeenAt
    );

    // Detect scene changes (fallback for when VideoPlayer doesn't handle it)
    const newSceneIds = Array.from(new Set(currentProducts.map(p => p.sceneId)));
    const primarySceneId = newSceneIds[0] || "";

    if (primarySceneId !== currentSceneId && primarySceneId && !currentScene) {
      // Scene change detected via internal logic - retract products smoothly
      const currentlyDisplayed = displayedProducts.map(dp => dp.productId);
      if (currentlyDisplayed.length > 0) {
        setRetractingProducts(new Set(currentlyDisplayed));
        
        setTimeout(() => {
          setRetractingProducts(new Set());
          setDisplayedProducts([]);
          setCurrentSceneId(primarySceneId);
        }, RETRACTION_ANIMATION_DURATION);
      } else {
        setCurrentSceneId(primarySceneId);
      }
    }

    // Track new products that start displaying (only if not retracting)
    if (retractingProducts.size === 0) {
      currentProducts.forEach(product => {
        const alreadyDisplayed = displayedProducts.find(dp => dp.productId === product.productId);
        if (!alreadyDisplayed) {
          setDisplayedProducts(prev => [...prev, {
            productId: product.productId,
            firstDisplayedAt: currentTime,
            sceneId: product.sceneId
          }]);
        }
      });

      // Remove products that are no longer visible or exceeded display time
      setDisplayedProducts(prev => prev.filter(displayState => {
        const product = currentProducts.find(p => p.productId === displayState.productId);
        if (!product) return false;
        
        const timeSinceFirstDisplay = currentTime - displayState.firstDisplayedAt;
        return timeSinceFirstDisplay <= MAX_DISPLAY_DURATION;
      }));
    }
  }, [currentTime, aiProducts, currentSceneId, displayedProducts, retractingProducts, currentScene]);

  const visibleOverlays = getVisibleVideoOverlays();

  // Fetch product details for visible products
  const productIds = visibleProducts.map(p => p.productId);
  const { data: products = [] } = useQuery<Product[]>({
    queryKey: ['/api/products', productIds],
    enabled: productIds.length > 0,
  });

  // For video overlays mode, we directly use the overlay components
  const renderMode = showVideoOverlays ? 'overlays' : 'carousel';

  const handleProductClick = (productId: string) => {
    onProductClick?.(productId);
    
    // Track analytics
    fetch('/api/analytics', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        videoId: video.id,
        eventType: 'carousel_product_click',
        productId,
        metadata: { 
          currentTime,
          sceneId: currentSceneId,
          carouselPosition: scrollPosition
        }
      })
    });
  };

  const handleOverlayClick = (overlayId: string) => {
    // Video overlays use their own click handling in ProductOverlay component
    // Track analytics for overlay clicks
    fetch('/api/analytics', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        videoId: video.id,
        eventType: 'overlay_click',
        metadata: { 
          overlayId,
          currentTime,
          sceneId: currentSceneId
        }
      })
    });
  };

  const scrollCarousel = (direction: 'left' | 'right') => {
    if (!carouselRef.current) return;
    
    const scrollAmount = 280; // Width of one product card
    const newPosition = direction === 'left' 
      ? Math.max(0, scrollPosition - scrollAmount)
      : scrollPosition + scrollAmount;
    
    carouselRef.current.scrollTo({
      left: newPosition,
      behavior: 'smooth'
    });
    setScrollPosition(newPosition);
  };

  // Don't render if no products or carousel is hidden (but continue showing during retraction)
  // For overlay mode, check visibleOverlays instead of products
  if (!isVisible) return null;
  
  if (showVideoOverlays) {
    // In overlay mode, render overlay components directly
    if (visibleOverlays.length === 0) return null;
    
    return (
      <div className="absolute inset-0 pointer-events-none">
        {visibleOverlays.map(overlay => (
          <div key={overlay.id} className="pointer-events-auto">
            <ProductOverlay 
              videoProduct={overlay} 
              onClick={handleOverlayClick}
            />
          </div>
        ))}
      </div>
    );
  }
  
  // Original AI product carousel logic
  if ((visibleProducts.length === 0 && retractingProducts.size === 0) || products.length === 0) {
    return null;
  }

  return (
    <div 
      className={`absolute bottom-20 left-0 right-0 z-10 transition-all duration-500 ease-in-out dynamic-carousel-mobile ${
        retractingProducts.size > 0 ? 'animate-fade-out-down' : 'animate-fade-in-up'
      } ${className}`}
      data-testid="dynamic-product-carousel"
    >
      {/* AI Detection Badge */}
      <div className="flex justify-center mb-2">
        <Badge 
          className="bg-gradient-to-r from-purple-500 to-blue-500 text-white px-3 py-1 rounded-full text-xs md:text-sm"
          data-testid="ai-detection-badge"
        >
          <Eye className="w-3 h-3 mr-1" />
          AI Detected {visibleProducts.length} Product{visibleProducts.length !== 1 ? 's' : ''}
        </Badge>
      </div>

      {/* Carousel Container */}
      <div className="relative px-2 md:px-4">
        {/* Left Arrow - Hidden on mobile */}
        {scrollPosition > 0 && (
          <Button
            variant="outline"
            size="icon"
            className="absolute left-0 top-1/2 -translate-y-1/2 z-20 bg-white/90 backdrop-blur-sm border-gray-200 hover:bg-white shadow-lg hidden md:flex carousel-controls"
            onClick={() => scrollCarousel('left')}
            data-testid="carousel-scroll-left"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
        )}

        {/* Right Arrow - Hidden on mobile */}
        <Button
          variant="outline"
          size="icon"
          className="absolute right-0 top-1/2 -translate-y-1/2 z-20 bg-white/90 backdrop-blur-sm border-gray-200 hover:bg-white shadow-lg hidden md:flex carousel-controls"
          onClick={() => scrollCarousel('right')}
          data-testid="carousel-scroll-right"
        >
          <ChevronRight className="h-4 w-4" />
        </Button>

        {/* Products Carousel */}
        <div
          ref={carouselRef}
          className="flex space-x-2 md:space-x-3 overflow-x-auto scrollbar-hide px-2 md:px-8 py-2"
          style={{ scrollSnapType: 'x mandatory' }}
          data-testid="products-carousel-container"
        >
          {products.map((product: Product) => {
            const aiProduct = visibleProducts.find(vp => vp.productId === product.id);
            const displayState = displayedProducts.find(dp => dp.productId === product.id);
            const timeRemaining = displayState ? 
              Math.max(0, MAX_DISPLAY_DURATION - (currentTime - displayState.firstDisplayedAt)) : 
              MAX_DISPLAY_DURATION;

            return (
              <div
                key={product.id}
                className={`flex-shrink-0 w-48 md:w-64 bg-white/95 backdrop-blur-sm rounded-xl shadow-lg border border-gray-200 overflow-hidden cursor-pointer transition-all duration-300 carousel-product-card ${
                  retractingProducts.has(product.id) 
                    ? 'opacity-0 scale-75 -translate-y-4' 
                    : 'opacity-100 scale-100 translate-y-0 hover:scale-105 animate-slide-in'
                }`}
                style={{ scrollSnapAlign: 'start' }}
                onClick={() => handleProductClick(product.id)}
                data-testid={`carousel-product-${product.id}`}
              >
                {/* Product Image */}
                {product.imageUrl && (
                  <div className="relative">
                    <img
                      src={product.imageUrl}
                      alt={product.title}
                      className="w-full h-24 md:h-32 object-cover"
                      data-testid="carousel-product-image"
                    />
                    
                    {/* Confidence Badge */}
                    {aiProduct && (
                      <Badge 
                        className="absolute top-2 left-2 bg-green-500/90 text-white text-xs"
                        data-testid="confidence-badge"
                      >
                        {Math.round(aiProduct.confidence * 100)}% match
                      </Badge>
                    )}

                    {/* Time Remaining Badge */}
                    <Badge 
                      className="absolute top-2 right-2 bg-red-500/90 text-white text-xs"
                      data-testid="time-remaining-badge"
                    >
                      {Math.ceil(timeRemaining)}s
                    </Badge>
                  </div>
                )}

                {/* Product Info */}
                <div className="p-2 md:p-3">
                  <h3 
                    className="font-semibold text-xs md:text-sm text-gray-900 truncate mb-1 leading-tight"
                    data-testid="carousel-product-title"
                  >
                    {product.title}
                  </h3>
                  
                  <p 
                    className="text-sm md:text-lg font-bold text-green-600 mb-1 md:mb-2"
                    data-testid="carousel-product-price"
                  >
                    ${Number(product.price).toFixed(2)}
                  </p>

                  {/* Category and Style - Simplified for mobile */}
                  <div className="flex flex-wrap gap-1 mb-1 md:mb-2">
                    {product.category && (
                      <Badge variant="secondary" className="text-xs py-0 px-1">
                        {product.category}
                      </Badge>
                    )}
                    {product.style && window.innerWidth >= 768 && (
                      <Badge variant="outline" className="text-xs py-0 px-1">
                        {product.style}
                      </Badge>
                    )}
                  </div>

                  {/* Action Button */}
                  <Button
                    className="w-full bg-black text-white hover:bg-gray-800 text-xs py-1 h-6 md:h-8"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleProductClick(product.id);
                    }}
                    data-testid="carousel-add-to-cart-button"
                  >
                    <ShoppingCart className="w-2 h-2 md:w-3 md:h-3 mr-1" />
                    Add to Cart
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Materialized AI Branding */}
      <div className="text-center mt-2">
        <span className="text-xs text-white/70 bg-black/30 px-2 py-1 rounded">
          AI Product Recognition by MATERIALIZED
        </span>
      </div>
    </div>
  );
}