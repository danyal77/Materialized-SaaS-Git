import { useState, useRef, useEffect } from "react";
import { Play, Pause, ShoppingBag, Calendar, Star, Anchor, Waves } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

// Import generated luxury fashion images
import swimsuitImage from "@assets/generated_images/Luxury_one-piece_swimsuit_73ac6a34.png";
import earringsImage from "@assets/generated_images/Luxury_gold_earrings_9b679603.png";
import silkDressImage from "@assets/generated_images/Silk_resort_dress_ba3be8d6.png";
import superyachtImage from "@assets/generated_images/Luxury_superyacht_exterior_dd383a86.png";

interface SuperyachtFashionVideoProps {
  className?: string;
}

// Luxury fashion and yacht product overlays
const fashionProductOverlays = [
  {
    id: "luxury-swimsuit",
    type: "fashion",
    xPosition: 35,
    yPosition: 45,
    startTime: 4,
    endTime: 14,
    product: {
      id: "designer-swimsuit",
      title: "La Perla One-Piece Swimsuit",
      price: 485,
      priceUnit: "each",
      imageUrl: swimsuitImage,
      category: "Luxury Swimwear",
      description: "Italian-crafted one-piece in premium stretch fabric",
      rating: 5,
      designer: "La Perla",
      sizes: ["XS", "S", "M", "L", "XL"]
    }
  },
  {
    id: "luxury-earrings",
    type: "jewelry",
    xPosition: 65,
    yPosition: 25,
    startTime: 8,
    endTime: 18,
    product: {
      id: "gold-pearl-earrings",
      title: "Mikimoto Pearl Drop Earrings",
      price: 1850,
      priceUnit: "pair",
      imageUrl: earringsImage,
      category: "Fine Jewelry",
      description: "18k gold earrings with cultured Akoya pearls",
      rating: 5,
      brand: "Mikimoto",
      material: "18k Gold & Cultured Pearls"
    }
  },
  {
    id: "silk-resort-dress",
    type: "fashion",
    xPosition: 25,
    yPosition: 70,
    startTime: 15,
    endTime: 25,
    product: {
      id: "silk-resort-dress",
      title: "Zimmermann Silk Resort Dress",
      price: 795,
      priceUnit: "each",
      imageUrl: silkDressImage,
      category: "Designer Resort Wear",
      description: "Flowing silk dress perfect for luxury resort occasions",
      rating: 5,
      designer: "Zimmermann",
      sizes: ["0", "2", "4", "6", "8", "10"]
    }
  },
  {
    id: "superyacht-charter",
    type: "experience",
    xPosition: 80,
    yPosition: 65,
    startTime: 20,
    endTime: 35,
    product: {
      id: "luxury-yacht-charter",
      title: "Superyacht Charter - Mediterranean",
      price: 45000,
      priceUnit: "per week",
      imageUrl: superyachtImage,
      category: "Luxury Charter",
      description: "150ft luxury superyacht with crew, full amenities",
      rating: 5,
      operator: "Fraser Yachts",
      specifications: "150ft | 12 guests | 8 crew"
    }
  }
];

export default function SuperyachtFashionVideo({ className = "" }: SuperyachtFashionVideoProps) {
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

  const visibleProducts = fashionProductOverlays.filter(overlay => {
    return currentTime >= overlay.startTime && currentTime <= overlay.endTime;
  });

  const handleProductPurchase = (overlay: any) => {
    const { product, type } = overlay;
    
    if (type === 'experience') {
      // Yacht booking
      const bookingDetails = `${product.title}\nPrice: $${product.price.toLocaleString()}/${product.priceUnit}\nOperator: ${product.operator}\n\n${product.description}\n\nSpecifications: ${product.specifications}`;
      if (confirm(`Book this luxury yacht charter?\n\n${bookingDetails}\n\nProceed to booking?`)) {
        alert("Redirecting to yacht charter booking system...");
      }
    } else {
      // Fashion/jewelry purchase
      const purchaseDetails = `${product.title}\nPrice: $${product.price.toLocaleString()}\nBrand: ${product.designer || product.brand}\n\n${product.description}`;
      if (confirm(`Add to cart?\n\n${purchaseDetails}\n\nProceed to checkout?`)) {
        alert("Added to cart! Redirecting to checkout...");
      }
    }
  };

  // Custom Luxury Fashion Overlay component
  const FashionProductOverlay = ({ overlay }: { overlay: any }) => {
    const { product, type } = overlay;
    
    const getActionButton = () => {
      switch (type) {
        case 'experience':
          return {
            icon: <Calendar className="w-4 h-4 mr-2" />,
            text: "Book Now",
            className: "bg-blue-600 hover:bg-blue-700"
          };
        case 'jewelry':
          return {
            icon: <ShoppingBag className="w-4 h-4 mr-2" />,
            text: "Add to Cart",
            className: "bg-yellow-600 hover:bg-yellow-700"
          };
        default:
          return {
            icon: <ShoppingBag className="w-4 h-4 mr-2" />,
            text: "Shop Now",
            className: "bg-black hover:bg-gray-800"
          };
      }
    };

    const actionButton = getActionButton();
    
    return (
      <div 
        className="absolute bg-white/95 backdrop-blur-md rounded-2xl p-4 shadow-2xl cursor-pointer hover:scale-105 transition-all duration-500 product-carousel border border-white/30 max-w-80"
        style={{
          left: `${overlay.xPosition}%`,
          top: `${overlay.yPosition}%`,
          transform: 'translate(-50%, -50%)',
          zIndex: 10,
          background: 'linear-gradient(135deg, rgba(255,255,255,0.95) 0%, rgba(248,250,252,0.95) 100%)'
        }}
        onClick={() => handleProductPurchase(overlay)}
        data-testid={`fashion-product-overlay-${overlay.id}`}
      >
        <div className="flex items-start space-x-4">
          <img 
            src={product.imageUrl} 
            alt={product.title}
            className="w-20 h-20 object-cover rounded-xl shadow-lg"
          />
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <Badge 
                variant="secondary" 
                className="text-xs bg-slate-100 text-slate-700 px-2 py-1"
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
            
            <p className="text-xs text-gray-600 mb-2">
              {product.designer && `by ${product.designer}`}
              {product.brand && `by ${product.brand}`}
              {product.operator && `by ${product.operator}`}
            </p>
            
            <p className="text-xs text-gray-600 mb-3 line-clamp-2">
              {product.description}
            </p>
            
            <div className="flex items-center justify-between mb-3">
              <p className="text-lg font-bold text-emerald-700">
                ${product.price.toLocaleString()}
                <span className="text-xs text-gray-500 ml-1">/{product.priceUnit}</span>
              </p>
              {type === 'experience' && <Anchor className="w-4 h-4 text-blue-600" />}
            </div>

            {/* Additional product details */}
            {product.sizes && (
              <p className="text-xs text-gray-500 mb-2">
                Sizes: {product.sizes.join(", ")}
              </p>
            )}
            {product.material && (
              <p className="text-xs text-gray-500 mb-2">
                Material: {product.material}
              </p>
            )}
            {product.specifications && (
              <p className="text-xs text-gray-500 mb-2">
                {product.specifications}
              </p>
            )}
          </div>
        </div>
        
        <Button 
          className={`w-full mt-3 text-sm font-medium py-2.5 transition-all duration-300 text-white ${actionButton.className}`}
          onClick={(e) => {
            e.stopPropagation();
            handleProductPurchase(overlay);
          }}
        >
          {actionButton.icon}
          {actionButton.text}
        </Button>
      </div>
    );
  };

  return (
    <div 
      className={`relative bg-gradient-to-br from-blue-50 via-cyan-50 to-blue-100 rounded-2xl overflow-hidden aspect-video group ${className}`}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setShowControls(false)}
      data-testid="superyacht-fashion-video"
    >
      {/* Superyacht Video Background - Mediterranean Luxury */}
      <div 
        className="w-full h-full bg-cover bg-center relative"
        style={{
          backgroundImage: `linear-gradient(45deg, rgba(0,0,0,0.2) 0%, rgba(0,0,0,0.1) 50%, rgba(0,0,0,0.2) 100%), 
                           url('https://images.unsplash.com/photo-1567899378494-47b22a2ae96a?w=1200&h=675&fit=crop&crop=center')`
        }}
      >
        {/* Ocean wave overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-blue-900/10 via-transparent to-cyan-200/10"></div>
        
        {/* Animated ocean elements */}
        <div className="absolute bottom-1/4 right-1/4 animate-pulse" style={{ animationDelay: '2s' }}>
          <Waves className="w-6 h-6 text-cyan-300 opacity-60" />
        </div>
        <div className="absolute top-1/3 left-1/5 animate-bounce" style={{ animationDelay: '1.5s' }}>
          <Waves className="w-4 h-4 text-blue-300 opacity-50" />
        </div>
      </div>

      {/* Fashion Product Overlays */}
      {visibleProducts.map((overlay) => (
        <FashionProductOverlay
          key={overlay.id}
          overlay={overlay}
        />
      ))}

      {/* Materialized AI Branding */}
      <div className="absolute top-4 right-4 bg-black/80 backdrop-blur-sm rounded-xl px-4 py-2">
        <span className="text-white text-xs font-medium flex items-center gap-2">
          <Anchor className="w-3 h-3" />
          AI Fashion & Lifestyle Recognition
        </span>
      </div>

      {/* Video Title */}
      <div className="absolute top-4 left-4">
        <Badge className="bg-gradient-to-r from-blue-500/90 to-cyan-500/90 text-white hover:from-blue-600/90 hover:to-cyan-600/90 flex items-center gap-2 px-3 py-2">
          <Waves className="w-3 h-3" />
          Superyacht Luxury Fashion
        </Badge>
      </div>

      {/* Luxury Fashion Demo Controls */}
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
              className="text-white hover:text-cyan-300 w-8 h-8"
            >
              {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            </Button>
            <span className="text-sm text-cyan-200">
              {Math.floor(currentTime / 60)}:{(currentTime % 60).toString().padStart(2, '0')} / 0:40
            </span>
          </div>
          
          {visibleProducts.length > 0 && (
            <Badge variant="secondary" className="bg-gradient-to-r from-blue-500/20 to-cyan-500/20 text-cyan-200 text-xs border-cyan-400/30">
              <ShoppingBag className="w-3 h-3 mr-1" />
              {visibleProducts.length} item{visibleProducts.length > 1 ? 's' : ''} available
            </Badge>
          )}
        </div>

        {/* Ocean-themed Progress Bar */}
        <div className="w-full bg-gradient-to-r from-gray-600/50 to-blue-700/50 h-1.5 rounded-full overflow-hidden">
          <div 
            className="bg-gradient-to-r from-cyan-400 to-blue-500 h-1.5 rounded-full transition-all duration-1000 shadow-lg"
            style={{ width: `${(currentTime / 40) * 100}%` }}
          />
        </div>

        <div className="text-xs text-cyan-200/80 mt-2 text-center">
          Discover luxury fashion and experiences directly from lifestyle content
        </div>
      </div>
    </div>
  );
}