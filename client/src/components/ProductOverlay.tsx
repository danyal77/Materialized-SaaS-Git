import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { ExternalLink } from "lucide-react";
import type { VideoProduct, Product, ExternalProduct } from "@shared/schema";

interface ProductOverlayProps {
  videoProduct: VideoProduct;
  onClick?: (productId: string) => void;
}

export default function ProductOverlay({ videoProduct, onClick }: ProductOverlayProps) {
  // Conditional queries based on product kind
  const { data: inventoryProduct, isLoading: isLoadingInventory } = useQuery<Product>({
    queryKey: [`/api/products/${videoProduct.productId}`],
    enabled: videoProduct.kind === "inventory" && !!videoProduct.productId,
  });

  const { data: externalProduct, isLoading: isLoadingExternal } = useQuery<ExternalProduct>({
    queryKey: [`/api/external-products/${videoProduct.externalProductId}`],
    enabled: videoProduct.kind === "external" && !!videoProduct.externalProductId,
  });

  // Determine which product to use and loading state
  const product = videoProduct.kind === "inventory" ? inventoryProduct : externalProduct;
  const isLoading = videoProduct.kind === "inventory" ? isLoadingInventory : isLoadingExternal;

  if (isLoading || !product) return null;

  const handleClick = () => {
    if (videoProduct.kind === "inventory") {
      onClick?.(videoProduct.productId!);
      // Track inventory product click analytics
      fetch('/api/analytics', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          videoId: videoProduct.videoId,
          eventType: 'click',
          metadata: { productId: videoProduct.productId }
        })
      });
    } else {
      // For external products, pass externalProductId to onClick handler
      if (videoProduct.externalProductId) {
        onClick?.(videoProduct.externalProductId);
      }
      
      // Open URL in new tab with enhanced security - proper tabnabbing prevention
      const externalProduct = product as ExternalProduct;
      if (externalProduct.endpointUrl) {
        // Create anchor element with proper security attributes
        const link = document.createElement('a');
        link.href = externalProduct.endpointUrl;
        link.target = '_blank';
        link.rel = 'noopener noreferrer nofollow';
        
        // Add to DOM temporarily, click, and remove
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }
      
      // Track external product click analytics
      fetch('/api/analytics', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          videoId: videoProduct.videoId,
          eventType: 'external_click',
          metadata: { 
            externalProductId: videoProduct.externalProductId,
            endpointUrl: externalProduct.endpointUrl
          }
        })
      });
    }
  };

  const getProductPrice = () => {
    if (videoProduct.kind === "inventory") {
      const invProduct = product as Product;
      return `$${invProduct.price}`;
    } else {
      const extProduct = product as ExternalProduct;
      return extProduct.price || "View Price";
    }
  };

  const getButtonText = () => {
    if (videoProduct.kind === "inventory") {
      return "Add to Cart";
    } else {
      const extProduct = product as ExternalProduct;
      return extProduct.buttonText;
    }
  };

  const getTestId = () => {
    return videoProduct.kind === "inventory" 
      ? `product-overlay-${videoProduct.productId}`
      : `external-product-overlay-${videoProduct.externalProductId}`;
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
      data-testid={getTestId()}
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
            {getProductPrice()}
          </p>
        </div>
      </div>
      <Button 
        className="w-full mt-2 bg-black text-white text-xs px-3 py-1 hover:bg-gray-800 transition-colors flex items-center justify-center"
        data-testid={videoProduct.kind === "inventory" ? "add-to-cart-button" : "external-link-button"}
      >
        {videoProduct.kind === "external" && <ExternalLink className="w-3 h-3 mr-1" />}
        {getButtonText()}
      </Button>
    </div>
  );
}
