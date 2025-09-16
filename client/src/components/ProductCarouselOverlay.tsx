import { useState, useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, ShoppingCart, Eye, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { Video, Product, VideoAIAnalysis, DetectedProduct } from "@shared/schema";

// Extended DetectedProduct type for display purposes
type AIDetectedProduct = DetectedProduct & {
  productId: string;
  firstSeenAt?: number;
  lastSeenAt?: number;
  sceneContext?: string;
  sceneId?: string;
};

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

interface ProductCarouselOverlayProps {
  video: Video;
  currentTime: number;
  isVisible: boolean;
  recognizedProducts?: RecognizedProduct[];
  position?: 'bottom' | 'top' | 'left' | 'right';
  onProductClick?: (productId: string) => void;
  sceneChangeTriggered?: boolean;
  currentScene?: string | null;
  className?: string;
  enableMagneticEffect?: boolean;
}

interface ProductDisplayState {
  productId: string;
  firstDisplayedAt: number;
  sceneId: string;
  isRetracting?: boolean;
}

export default function ProductCarouselOverlay({
  video,
  currentTime,
  isVisible,
  recognizedProducts = [],
  position = 'bottom',
  onProductClick,
  sceneChangeTriggered = false,
  currentScene = null,
  className = "",
  enableMagneticEffect = true
}: ProductCarouselOverlayProps) {
  const [displayedProducts, setDisplayedProducts] = useState<ProductDisplayState[]>([]);
  const [currentSceneId, setCurrentSceneId] = useState<string>("");
  const [scrollPosition, setScrollPosition] = useState(0);
  const [retractingProducts, setRetractingProducts] = useState<Set<string>>(new Set());
  const [hoveredProduct, setHoveredProduct] = useState<string | null>(null);
  const carouselRef = useRef<HTMLDivElement>(null);
  const retractTimeoutRef = useRef<NodeJS.Timeout>();
  const MAX_DISPLAY_DURATION = 10; // 10 seconds
  const RETRACTION_ANIMATION_DURATION = 500;

  // Parse AI analysis data - safely handle potentially missing or empty AI analysis
  const aiAnalysis = video.aiAnalysis as VideoAIAnalysis | null;
  const aiProducts: AIDetectedProduct[] = (aiAnalysis?.detectedProducts || []).map((product, index) => ({
    ...product,
    productId: product.productId || `ai_product_${index}`,
    firstSeenAt: product.firstSeenAt || 0,
    lastSeenAt: product.lastSeenAt || 10,
    sceneContext: product.sceneContext || 'default_scene',
    sceneId: product.sceneContext || `scene_${index}`
  }));

  // Combine AI products and recognized products
  const allProducts: AIDetectedProduct[] = [
    ...aiProducts,
    ...recognizedProducts.map(rp => ({
      productId: rp.id,
      confidence: rp.confidence,
      boundingBox: rp.boundingBox,
      description: rp.name,
      suggestedTags: [rp.category],
      estimatedPrice: "Unknown",
      firstSeenAt: rp.timestamp,
      lastSeenAt: rp.timestamp + 10,
      sceneContext: currentScene || `realtime_${Date.now()}`,
      sceneId: currentScene || `realtime_${Date.now()}`
    } as AIDetectedProduct))
  ];

  // Get currently visible products based on AI analysis and timing rules
  const getVisibleProducts = (): AIDetectedProduct[] => {
    // If retraction is in progress, return empty array to trigger smooth fade-out
    if (retractingProducts.size > 0) {
      return [];
    }
    
    const currentProducts = allProducts.filter(product => {
      // Check if product should be visible based on AI timing
      const firstSeen = product.firstSeenAt || 0;
      const lastSeen = product.lastSeenAt || 10;
      const isInTimeRange = currentTime >= firstSeen && currentTime <= lastSeen;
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
      console.log(`Scene change triggered in overlay: ${currentSceneId} -> ${currentScene}`);
      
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
            eventType: 'overlay_scene_retraction',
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
    
    const currentProducts = allProducts.filter(product => {
      const firstSeen = product.firstSeenAt || 0;
      const lastSeen = product.lastSeenAt || 10;
      return currentTime >= firstSeen && currentTime <= lastSeen;
    });

    // Track new products that start displaying (only if not retracting)
    if (retractingProducts.size === 0) {
      currentProducts.forEach(product => {
        const alreadyDisplayed = displayedProducts.find(dp => dp.productId === product.productId);
        if (!alreadyDisplayed) {
          setDisplayedProducts(prev => [...prev, {
            productId: product.productId,
            firstDisplayedAt: currentTime,
            sceneId: product.sceneId || 'default'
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
  }, [currentTime, allProducts, currentSceneId, displayedProducts, retractingProducts, currentScene]);

  // Fetch product details for visible products
  const productIds = visibleProducts.map(p => p.productId);
  const { data: products = [] } = useQuery<Product[]>({
    queryKey: ['/api/products', productIds],
    enabled: productIds.length > 0,
  });

  const handleProductClick = (productId: string) => {
    onProductClick?.(productId);
    
    // Track analytics
    fetch('/api/analytics', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        videoId: video.id,
        eventType: 'overlay_product_click',
        productId,
        metadata: { 
          currentTime,
          sceneId: currentSceneId,
          carouselPosition: scrollPosition,
          overlayPosition: position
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

  // Don't render if no products or carousel is hidden
  if (!isVisible || (visibleProducts.length === 0 && retractingProducts.size === 0) || products.length === 0) {
    return null;
  }

  // Position-specific styling and animations
  const getPositionStyles = () => {
    switch (position) {
      case 'top':
        return {
          containerClass: 'top-20 left-0 right-0',
          animateFrom: { y: -100, opacity: 0 },
          animateTo: { y: 0, opacity: 1 }
        };
      case 'left':
        return {
          containerClass: 'left-4 top-1/2 -translate-y-1/2 flex-col w-72',
          animateFrom: { x: -100, opacity: 0 },
          animateTo: { x: 0, opacity: 1 }
        };
      case 'right':
        return {
          containerClass: 'right-4 top-1/2 -translate-y-1/2 flex-col w-72',
          animateFrom: { x: 100, opacity: 0 },
          animateTo: { x: 0, opacity: 1 }
        };
      default: // bottom
        return {
          containerClass: 'bottom-20 left-0 right-0',
          animateFrom: { y: 100, opacity: 0 },
          animateTo: { y: 0, opacity: 1 }
        };
    }
  };

  const positionStyles = getPositionStyles();

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2,
      }
    },
    exit: {
      opacity: 0,
      transition: {
        staggerChildren: 0.05,
        staggerDirection: -1,
      }
    }
  };

  const itemVariants = {
    hidden: positionStyles.animateFrom,
    visible: {
      ...positionStyles.animateTo,
      transition: {
        type: "spring",
        stiffness: 400,
        damping: 25,
      }
    },
    exit: {
      ...positionStyles.animateFrom,
      transition: {
        duration: 0.2,
      }
    }
  };

  return (
    <AnimatePresence mode="wait">
      {isVisible && (
        <motion.div
          initial="hidden"
          animate="visible"
          exit="exit"
          variants={containerVariants}
          className={`absolute ${positionStyles.containerClass} z-20 ${className}`}
          data-testid="product-carousel-overlay"
        >
          {/* AI Detection Badge with Enhanced Styling */}
          <motion.div 
            className="flex justify-center mb-3"
            variants={itemVariants}
          >
            <Badge className="bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 text-white px-4 py-2 rounded-full text-sm font-semibold backdrop-blur-sm border border-violet-400/20 shadow-lg shadow-violet-500/20">
              <Sparkles className="w-4 h-4 mr-2 animate-pulse" />
              AI Detected {visibleProducts.length} Product{visibleProducts.length !== 1 ? 's' : ''}
            </Badge>
          </motion.div>

          {/* Carousel Container */}
          <motion.div 
            className="relative px-2 md:px-4"
            variants={itemVariants}
          >
            {/* Left Arrow */}
            <AnimatePresence>
              {scrollPosition > 0 && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  className="absolute left-0 top-1/2 -translate-y-1/2 z-30"
                >
                  <Button
                    variant="outline"
                    size="icon"
                    className="bg-white/10 backdrop-blur-md border-violet-300/20 hover:bg-violet-500/20 shadow-lg hover:shadow-violet-500/20 text-white hover:text-violet-100 transition-all duration-300 hidden md:flex"
                    onClick={() => scrollCarousel('left')}
                    data-testid="overlay-scroll-left"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Right Arrow */}
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              className="absolute right-0 top-1/2 -translate-y-1/2 z-30"
            >
              <Button
                variant="outline"
                size="icon"
                className="bg-white/10 backdrop-blur-md border-violet-300/20 hover:bg-violet-500/20 shadow-lg hover:shadow-violet-500/20 text-white hover:text-violet-100 transition-all duration-300 hidden md:flex"
                onClick={() => scrollCarousel('right')}
                data-testid="overlay-scroll-right"
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </motion.div>

            {/* Products Carousel */}
            <motion.div
              ref={carouselRef}
              className={`flex ${position === 'left' || position === 'right' ? 'flex-col space-y-3' : 'space-x-3'} overflow-x-auto scrollbar-hide px-2 md:px-12 py-3`}
              style={{ scrollSnapType: position === 'left' || position === 'right' ? 'y mandatory' : 'x mandatory' }}
              data-testid="overlay-products-container"
            >
              <AnimatePresence mode="popLayout">
                {products.map((product: Product, index: number) => {
                  const aiProduct = visibleProducts.find(vp => vp.productId === product.id);
                  const displayState = displayedProducts.find(dp => dp.productId === product.id);
                  const timeRemaining = displayState ? 
                    Math.max(0, MAX_DISPLAY_DURATION - (currentTime - displayState.firstDisplayedAt)) : 
                    MAX_DISPLAY_DURATION;

                  return (
                    <motion.div
                      key={product.id}
                      layout
                      initial={{ opacity: 0, scale: 0.8, rotateY: -15 }}
                      animate={{ 
                        opacity: 1, 
                        scale: hoveredProduct === product.id ? 1.05 : 1,
                        rotateY: 0,
                        z: hoveredProduct === product.id ? 50 : 0
                      }}
                      exit={{ opacity: 0, scale: 0.8, rotateY: 15 }}
                      whileHover={{ 
                        scale: 1.08,
                        rotateY: 5,
                        z: 60,
                        transition: { type: "spring", stiffness: 400, damping: 25 }
                      }}
                      transition={{
                        type: "spring",
                        stiffness: 300,
                        damping: 20,
                        delay: index * 0.1
                      }}
                      className={`flex-shrink-0 ${position === 'left' || position === 'right' ? 'w-full' : 'w-52 md:w-72'} bg-white/15 backdrop-blur-lg rounded-2xl shadow-xl border border-violet-200/20 overflow-hidden cursor-pointer transition-all duration-300 hover:shadow-2xl hover:shadow-violet-500/30`}
                      style={{ 
                        scrollSnapAlign: 'start',
                        transformStyle: 'preserve-3d'
                      }}
                      onMouseEnter={() => setHoveredProduct(product.id)}
                      onMouseLeave={() => setHoveredProduct(null)}
                      onClick={() => handleProductClick(product.id)}
                      data-testid={`overlay-product-${product.id}`}
                    >
                      {/* Product Image */}
                      {product.imageUrl && (
                        <div className="relative">
                          <motion.img
                            src={product.imageUrl}
                            alt={product.title}
                            className="w-full h-28 md:h-40 object-cover"
                            whileHover={{ scale: 1.1 }}
                            transition={{ duration: 0.3 }}
                            data-testid="overlay-product-image"
                          />
                          
                          {/* Gradient Overlay */}
                          <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                          
                          {/* Confidence Badge */}
                          {aiProduct && (
                            <motion.div
                              initial={{ opacity: 0, scale: 0.8 }}
                              animate={{ opacity: 1, scale: 1 }}
                              className="absolute top-3 left-3"
                            >
                              <Badge className="bg-emerald-500/90 text-white text-xs font-semibold px-2 py-1">
                                {Math.round(aiProduct.confidence * 100)}% match
                              </Badge>
                            </motion.div>
                          )}

                          {/* Time Remaining Badge */}
                          <motion.div
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="absolute top-3 right-3"
                          >
                            <Badge className="bg-orange-500/90 text-white text-xs font-semibold px-2 py-1">
                              {Math.ceil(timeRemaining)}s
                            </Badge>
                          </motion.div>
                        </div>
                      )}

                      {/* Product Info */}
                      <motion.div 
                        className="p-3 md:p-4"
                        whileHover={{ y: -2 }}
                        transition={{ duration: 0.2 }}
                      >
                        <h3 className="font-bold text-sm md:text-base text-white mb-2 line-clamp-2 leading-tight">
                          {product.title}
                        </h3>
                        
                        <p className="text-lg md:text-xl font-bold text-violet-300 mb-3">
                          ${Number(product.price).toFixed(2)}
                        </p>

                        {/* Category and Style */}
                        <div className="flex flex-wrap gap-2 mb-4">
                          {product.category && (
                            <Badge variant="secondary" className="text-xs bg-violet-500/20 text-violet-200 border-violet-400/30">
                              {product.category}
                            </Badge>
                          )}
                          {product.style && (
                            <Badge variant="outline" className="text-xs text-violet-300 border-violet-400/30">
                              {product.style}
                            </Badge>
                          )}
                        </div>

                        {/* 3D CTA Button */}
                        <motion.div
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                        >
                          <Button
                            className="w-full bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 text-white font-bold py-2 px-4 rounded-xl shadow-lg shadow-violet-500/30 hover:shadow-violet-500/50 transition-all duration-300 transform hover:-translate-y-0.5 cta-button text-sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleProductClick(product.id);
                            }}
                            data-testid="overlay-shop-button"
                          >
                            <ShoppingCart className="w-4 h-4 mr-2" />
                            Shop Now
                          </Button>
                        </motion.div>
                      </motion.div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </motion.div>
          </motion.div>

          {/* Enhanced Branding */}
          <motion.div 
            className="text-center mt-3"
            variants={itemVariants}
          >
            <span className="text-xs text-white/80 bg-violet-900/30 backdrop-blur-sm px-3 py-1 rounded-full border border-violet-400/20">
              ✨ AI Product Recognition by MATERIALIZED
            </span>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}