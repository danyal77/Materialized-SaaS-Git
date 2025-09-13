import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import type { VideoProduct, Product } from "@shared/schema";

interface ProductOverlayProps {
  videoProduct: VideoProduct;
  onClick?: (productId: string) => void;
}

export default function ProductOverlay({ videoProduct, onClick }: ProductOverlayProps) {
  const { data: product } = useQuery<Product>({
    queryKey: [`/api/products/${videoProduct.productId}`],
  });

  if (!product) return null;

  const handleClick = () => {
    onClick?.(videoProduct.productId);
    // Track click analytics
    fetch('/api/analytics', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        videoId: videoProduct.videoId,
        eventType: 'click',
        metadata: { productId: videoProduct.productId }
      })
    });
  };

  return (
    <div 
      className="absolute bg-white/90 backdrop-blur-sm rounded-lg p-3 shadow-lg cursor-pointer hover:scale-105 transition-transform product-carousel"
      style={{
        left: `${videoProduct.xPosition}%`,
        top: `${videoProduct.yPosition}%`,
        transform: 'translate(-50%, -50%)'
      }}
      onClick={handleClick}
      data-testid={`product-overlay-${videoProduct.productId}`}
    >
      <div className="flex items-center space-x-3">
        {product.imageUrl && (
          <img 
            src={product.imageUrl} 
            alt={product.title}
            className="w-12 h-12 object-cover rounded"
            data-testid="product-image"
          />
        )}
        <div>
          <p className="text-sm font-medium text-gray-900" data-testid="product-title">
            {product.title}
          </p>
          <p className="text-sm text-brand-brown font-semibold" data-testid="product-price">
            ${product.price}
          </p>
        </div>
      </div>
      <Button 
        className="w-full mt-2 bg-black text-white text-xs px-3 py-1 hover:bg-gray-800 transition-colors"
        data-testid="add-to-cart-button"
      >
        Add to Cart
      </Button>
    </div>
  );
}
