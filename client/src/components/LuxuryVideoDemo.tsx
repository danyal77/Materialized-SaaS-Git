import { useState, useRef, useEffect } from "react";
import { Play, Pause, MapPin, ShoppingBag, Calendar, Star, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

// Import generated luxury images
import hotelRoomImage from "@assets/generated_images/Luxury_resort_hotel_room_94d9736f.png";
import eveningDressImage from "@assets/generated_images/Designer_evening_dress_9f9ff978.png";
import jewelryImage from "@assets/generated_images/Luxury_diamond_jewelry_ae90be45.png";
import handbagImage from "@assets/generated_images/Designer_leather_handbag_f8b7a443.png";

interface LuxuryVideoDemoProps {
  className?: string;
}

// Luxury product overlays for demonstration
const luxuryProductOverlays = [
  {
    id: "luxury-hotel-1",
    type: "hotel",
    xPosition: 20,
    yPosition: 25,
    startTime: 3,
    endTime: 12,
    product: {
      id: "aman-nevada-suite",
      title: "Aman Nevada Presidential Suite",
      price: 2890,
      priceUnit: "per night",
      imageUrl: hotelRoomImage,
      category: "Hotel Booking",
      description: "Exclusive presidential suite with private terrace and infinity pool",
      rating: 5,
      location: "Lake Tahoe, Nevada"
    }
  },
  {
    id: "luxury-fashion-1",
    type: "fashion",
    xPosition: 75,
    yPosition: 35,
    startTime: 8,
    endTime: 18,
    product: {
      id: "designer-evening-dress",
      title: "Valentino Silk Evening Gown",
      price: 4200,
      priceUnit: "each",
      imageUrl: eveningDressImage,
      category: "Designer Fashion",
      description: "Handcrafted silk evening gown with intricate beadwork",
      rating: 5,
      designer: "Valentino"
    }
  },
  {
    id: "luxury-jewelry-1",
    type: "jewelry",
    xPosition: 50,
    yPosition: 65,
    startTime: 15,
    endTime: 25,
    product: {
      id: "diamond-collection",
      title: "Cartier Diamond Collection",
      price: 18500,
      priceUnit: "set",
      imageUrl: jewelryImage,
      category: "Fine Jewelry", 
      description: "Exquisite diamond necklace and earring set",
      rating: 5,
      brand: "Cartier"
    }
  },
  {
    id: "luxury-accessory-1",
    type: "accessory",
    xPosition: 85,
    yPosition: 75,
    startTime: 20,
    endTime: 30,
    product: {
      id: "hermes-handbag",
      title: "Hermès Birkin Handbag",
      price: 12800,
      priceUnit: "each",
      imageUrl: handbagImage,
      category: "Luxury Accessories",
      description: "Iconic leather handbag crafted by master artisans",
      rating: 5,
      brand: "Hermès"
    }
  }
];

export default function LuxuryVideoDemo({ className = "" }: LuxuryVideoDemoProps) {
  const [currentTime, setCurrentTime] = useState(0);
  const [showControls, setShowControls] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);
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
    }, 4000);
  };

  const visibleProducts = luxuryProductOverlays.filter(overlay => {
    return currentTime >= overlay.startTime && currentTime <= overlay.endTime;
  });

  const handleProductClick = (overlay: any) => {
    const { product, type } = overlay;
    if (type === 'hotel') {
      alert(`Book ${product.title} - $${product.price.toLocaleString()}/${product.priceUnit}\n${product.location}\n\n${product.description}`);
    } else {
      alert(`Shop ${product.title} - $${product.price.toLocaleString()}\n${product.brand || product.designer}\n\n${product.description}`);
    }
  };

  // Custom Luxury Product Overlay component
  const LuxuryProductOverlay = ({ overlay }: { overlay: any }) => {
    const { product, type } = overlay;
    
    return (
      <div 
        className="absolute bg-white/95 backdrop-blur-md rounded-xl p-4 shadow-2xl cursor-pointer hover:scale-105 transition-all duration-500 product-carousel border border-gold/20 max-w-xs"
        style={{
          left: `${overlay.xPosition}%`,
          top: `${overlay.yPosition}%`,
          transform: 'translate(-50%, -50%)',
          zIndex: 10,
          background: 'linear-gradient(135deg, rgba(255,255,255,0.95) 0%, rgba(250,248,246,0.95) 100%)'
        }}
        onClick={() => handleProductClick(overlay)}
        data-testid={`luxury-product-overlay-${overlay.id}`}
      >
        <div className="flex items-start space-x-4">
          <img 
            src={product.imageUrl} 
            alt={product.title}
            className="w-16 h-16 object-cover rounded-lg shadow-md"
          />
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <Badge 
                variant="secondary" 
                className="text-xs bg-black/10 text-gray-700 px-2"
              >
                {product.category}
              </Badge>
              <div className="flex">
                {[...Array(product.rating)].map((_, i) => (
                  <Star key={i} className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                ))}
              </div>
            </div>
            <h4 className="font-bold text-gray-900 text-sm leading-tight mb-1">
              {product.title}
            </h4>
            <p className="text-xs text-gray-600 mb-2 line-clamp-2">
              {product.description}
            </p>
            <div className="flex items-center justify-between">
              <p className="text-lg font-bold text-green-700">
                ${product.price.toLocaleString()}
                <span className="text-xs text-gray-500 ml-1">/{product.priceUnit}</span>
              </p>
              {type === 'hotel' && (
                <MapPin className="w-4 h-4 text-blue-600" />
              )}
            </div>
          </div>
        </div>
        
        <Button 
          className={`w-full mt-3 text-xs font-medium py-2 transition-all duration-300 ${
            type === 'hotel' 
              ? 'bg-blue-600 hover:bg-blue-700 text-white'
              : 'bg-black hover:bg-gray-800 text-white'
          }`}
          onClick={(e) => {
            e.stopPropagation();
            handleProductClick(overlay);
          }}
        >
          {type === 'hotel' ? (
            <>
              <Calendar className="w-4 h-4 mr-2" />
              Book Now
            </>
          ) : (
            <>
              <ShoppingBag className="w-4 h-4 mr-2" />
              Shop Now
            </>
          )}
        </Button>
      </div>
    );
  };

  return (
    <div 
      className={`relative bg-gradient-to-br from-amber-50 via-orange-50 to-rose-50 rounded-xl overflow-hidden aspect-video group ${className}`}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setShowControls(false)}
      data-testid="luxury-video-demo"
    >
      {/* Luxury Video Background - Mediterranean Resort Scene */}
      <div 
        className="w-full h-full bg-cover bg-center relative"
        style={{
          backgroundImage: `linear-gradient(45deg, rgba(0,0,0,0.3) 0%, rgba(0,0,0,0.1) 50%, rgba(0,0,0,0.3) 100%), 
                           url('https://images.unsplash.com/photo-1520637836862-4d197d17c50a?w=1200&h=675&fit=crop&crop=center')`
        }}
      >
        {/* Luxury overlay pattern */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-black/10"></div>
        
        {/* Animated luxury elements */}
        <div className="absolute top-1/4 right-1/4 animate-pulse">
          <Sparkles className="w-6 h-6 text-yellow-400 opacity-70" />
        </div>
        <div className="absolute bottom-1/3 left-1/5 animate-bounce" style={{ animationDelay: '1s' }}>
          <Sparkles className="w-4 h-4 text-rose-300 opacity-60" />
        </div>
      </div>

      {/* Demo Product Overlays */}
      {visibleProducts.map((overlay) => (
        <LuxuryProductOverlay
          key={overlay.id}
          overlay={overlay}
        />
      ))}

      {/* Materialized AI Branding */}
      <div className="absolute top-4 right-4 bg-black/80 backdrop-blur-sm rounded-lg px-4 py-2">
        <span className="text-white text-xs font-medium flex items-center gap-2">
          <Sparkles className="w-3 h-3" />
          AI Luxury Product Recognition
        </span>
      </div>

      {/* Video Title */}
      <div className="absolute top-4 left-4">
        <Badge className="bg-gradient-to-r from-yellow-400/90 to-orange-500/90 text-white hover:from-yellow-500/90 hover:to-orange-600/90 flex items-center gap-1 px-3 py-1">
          <Star className="w-3 h-3 fill-current" />
          Mediterranean Luxury Experience
        </Badge>
      </div>

      {/* Luxury Demo Controls */}
      <div 
        className={`absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 via-black/70 to-transparent p-6 transition-opacity duration-300 ${
          showControls ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <div className="flex items-center justify-between text-white text-sm mb-3">
          <div className="flex items-center space-x-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsPlaying(!isPlaying)}
              className="text-white hover:text-yellow-400 w-8 h-8"
            >
              {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            </Button>
            <span className="text-sm text-yellow-200">
              {Math.floor(currentTime / 60)}:{(currentTime % 60).toString().padStart(2, '0')} / 0:35
            </span>
          </div>
          
          {visibleProducts.length > 0 && (
            <Badge variant="secondary" className="bg-gradient-to-r from-yellow-500/20 to-orange-500/20 text-yellow-200 text-xs border-yellow-400/30">
              <ShoppingBag className="w-3 h-3 mr-1" />
              {visibleProducts.length} luxury item{visibleProducts.length > 1 ? 's' : ''} available
            </Badge>
          )}
        </div>

        {/* Luxury Progress Bar */}
        <div className="w-full bg-gradient-to-r from-gray-600/50 to-gray-700/50 h-1.5 rounded-full overflow-hidden">
          <div 
            className="bg-gradient-to-r from-yellow-400 to-orange-500 h-1.5 rounded-full transition-all duration-1000 shadow-lg"
            style={{ width: `${(currentTime / 35) * 100}%` }}
          />
        </div>

        <div className="text-xs text-yellow-200/80 mt-2 text-center">
          Experience luxury shopping directly from video content
        </div>
      </div>
    </div>
  );
}