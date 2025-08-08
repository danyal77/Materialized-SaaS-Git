import { useState, useRef, useEffect } from "react";
import { Play, Pause, Volume2, Maximize, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import ProductOverlay from "./ProductOverlay";

interface YouTubeVideoPlayerProps {
  videoId: string;
  title?: string;
  showProductOverlays?: boolean;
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
  className = ""
}: YouTubeVideoPlayerProps) {
  const [currentTime, setCurrentTime] = useState(0);
  const [showControls, setShowControls] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const timeoutRef = useRef<NodeJS.Timeout>();

  // Simulate time tracking for product overlays
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPlaying) {
      interval = setInterval(() => {
        setCurrentTime(prev => prev + 1);
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isPlaying]);

  const handleMouseMove = () => {
    setShowControls(true);
    clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => {
      if (isPlaying) setShowControls(false);
    }, 3000);
  };

  const visibleProducts = showProductOverlays ? sampleProductOverlays.filter(overlay => {
    return currentTime >= overlay.startTime && currentTime <= overlay.endTime;
  }) : [];

  const handleProductClick = (productId: string) => {
    const product = sampleProducts[productId as keyof typeof sampleProducts];
    if (product) {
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