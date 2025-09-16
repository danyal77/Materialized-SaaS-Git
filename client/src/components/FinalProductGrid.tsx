import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ShoppingCart, Heart, Share2, ArrowRight, ExternalLink, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import type { Video, Product } from "@shared/schema";

interface AIDetectedProduct {
  productId: string;
  firstSeenAt: number;
  lastSeenAt: number;
  confidence: number;
  sceneId: string;
  boundingBox?: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
}

interface FinalProductGridProps {
  video: Video;
  onProductClick?: (productId: string) => void;
  onClose?: () => void;
  className?: string;
}

export default function FinalProductGrid({
  video,
  onProductClick,
  onClose,
  className = ""
}: FinalProductGridProps) {
  const [selectedProduct, setSelectedProduct] = useState<string | null>(null);

  // Parse AI analysis data to get all detected products
  const aiAnalysis = video.aiAnalysis as any;
  const detectedProducts: AIDetectedProduct[] = aiAnalysis?.detectedProducts || [];
  const sceneChanges = aiAnalysis?.sceneChanges || [];
  const analysisMetadata = aiAnalysis?.analysisMetadata || {};

  // Get unique products from all scenes
  const uniqueProductIds = Array.from(new Set(detectedProducts.map(p => p.productId)));

  // Fetch product details for all detected products
  const { data: products = [], isLoading } = useQuery<Product[]>({
    queryKey: ['/api/products', uniqueProductIds],
    enabled: uniqueProductIds.length > 0,
  });

  const handleProductClick = (productId: string, action: 'view' | 'cart' | 'buy') => {
    setSelectedProduct(productId);
    onProductClick?.(productId);
    
    // Track analytics with action type
    fetch('/api/analytics', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        videoId: video.id,
        eventType: 'final_grid_product_click',
        productId,
        metadata: { 
          action,
          totalProductsShown: products.length,
          gridPosition: uniqueProductIds.indexOf(productId) + 1
        }
      })
    });
  };

  const handleShare = () => {
    // Track share event
    fetch('/api/analytics', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        videoId: video.id,
        eventType: 'final_grid_share',
        metadata: { 
          totalProductsShown: products.length,
          scenesAnalyzed: sceneChanges.length
        }
      })
    });

    // Simple share functionality
    if (navigator.share) {
      navigator.share({
        title: `Check out these products from ${video.title}`,
        text: `Discovered ${products.length} amazing products in this video!`,
        url: window.location.href,
      });
    } else {
      // Fallback to clipboard
      navigator.clipboard.writeText(window.location.href);
      alert('Link copied to clipboard!');
    }
  };

  if (isLoading) {
    return (
      <div 
        className={`absolute inset-0 bg-black/95 backdrop-blur-md z-50 flex items-center justify-center ${className}`}
        data-testid="final-product-grid-loading"
      >
        <div className="text-center text-white">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4" />
          <p className="text-lg">Loading discovered products...</p>
        </div>
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div 
        className={`absolute inset-0 bg-black/95 backdrop-blur-md z-50 flex items-center justify-center ${className}`}
        data-testid="final-product-grid-empty"
      >
        <div className="text-center text-white max-w-md">
          <div className="w-16 h-16 bg-gray-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <ShoppingCart className="w-8 h-8" />
          </div>
          <h3 className="text-xl font-semibold mb-2">No Products Detected</h3>
          <p className="text-gray-300 mb-6">
            Our AI didn't detect any products in this video. Try uploading videos with visible products or items.
          </p>
          <Button 
            onClick={onClose}
            variant="outline" 
            className="bg-white/10 border-white/20 text-white hover:bg-white/20"
            data-testid="button-close-empty-grid"
          >
            Close
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div 
      className={`absolute inset-0 bg-black/95 backdrop-blur-md z-50 overflow-y-auto final-product-grid ${className}`}
      data-testid="final-product-grid"
    >
      <div className="min-h-full p-4 md:p-8">
        {/* Header */}
        <div className="max-w-6xl mx-auto mb-8">
          <div className="flex items-center justify-between text-white mb-4">
            <div>
              <h2 className="text-2xl md:text-3xl font-bold mb-2" data-testid="text-products-discovered">
                Products Discovered
              </h2>
              <p className="text-gray-300">
                AI found {products.length} product{products.length !== 1 ? 's' : ''} across {sceneChanges.length} scene{sceneChanges.length !== 1 ? 's' : ''}
              </p>
            </div>
            <div className="flex gap-2">
              <Button
                onClick={handleShare}
                variant="outline"
                className="bg-white/10 border-white/20 text-white hover:bg-white/20"
                data-testid="button-share-products"
              >
                <Share2 className="w-4 h-4 mr-2" />
                Share
              </Button>
              <Button
                onClick={onClose}
                variant="outline"
                className="bg-white/10 border-white/20 text-white hover:bg-white/20"
                data-testid="button-close-grid"
              >
                Close
              </Button>
            </div>
          </div>
          
          {/* AI Analysis Stats */}
          <div className="flex flex-wrap gap-2 mb-6">
            <Badge className="bg-blue-500/20 text-blue-300 border-blue-400/30">
              {analysisMetadata.totalProductsDetected || products.length} total detections
            </Badge>
            <Badge className="bg-green-500/20 text-green-300 border-green-400/30">
              {analysisMetadata.inventoryItemsMatched || 0} inventory matches
            </Badge>
            <Badge className="bg-purple-500/20 text-purple-300 border-purple-400/30">
              {sceneChanges.length} scene{sceneChanges.length !== 1 ? 's' : ''} analyzed
            </Badge>
          </div>
        </div>

        {/* Product Grid */}
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-8">
            {products.map((product, index) => {
              const aiProduct = detectedProducts.find(p => p.productId === product.id);
              const isSelected = selectedProduct === product.id;
              
              return (
                <Card 
                  key={product.id} 
                  className={`group hover:scale-105 transition-all duration-300 cursor-pointer border-white/20 bg-white/5 backdrop-blur-sm overflow-hidden ${
                    isSelected ? 'ring-2 ring-blue-400 scale-105' : ''
                  }`}
                  data-testid={`product-card-${product.id}`}
                >
                  <div className="relative">
                    {/* Product Image */}
                    <div className="aspect-square bg-gray-200 rounded-t-lg overflow-hidden">
                      {product.imageUrl ? (
                        <img 
                          src={product.imageUrl} 
                          alt={product.title}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                          data-testid={`img-product-${product.id}`}
                        />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-gray-600 to-gray-800 flex items-center justify-center">
                          <ShoppingCart className="w-12 h-12 text-gray-400" />
                        </div>
                      )}
                    </div>
                    
                    {/* AI Confidence Badge */}
                    {aiProduct && (
                      <Badge 
                        className="absolute top-2 right-2 bg-black/70 text-white text-xs"
                        data-testid={`badge-confidence-${product.id}`}
                      >
                        {Math.round(aiProduct.confidence * 100)}% match
                      </Badge>
                    )}
                    
                    {/* Quick Action Heart */}
                    <Button
                      size="icon"
                      variant="ghost"
                      className="absolute top-2 left-2 bg-black/50 hover:bg-black/70 text-white"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleProductClick(product.id, 'view');
                      }}
                      data-testid={`button-heart-${product.id}`}
                    >
                      <Heart className="w-4 h-4" />
                    </Button>
                  </div>
                  
                  <CardContent className="p-4 text-white">
                    <div className="mb-3">
                      <h3 
                        className="font-semibold text-sm mb-1 line-clamp-2" 
                        data-testid={`text-product-title-${product.id}`}
                      >
                        {product.title}
                      </h3>
                      
                      {product.category && (
                        <Badge 
                          variant="secondary" 
                          className="text-xs bg-white/10 text-gray-300 mb-2"
                          data-testid={`badge-category-${product.id}`}
                        >
                          {product.category}
                        </Badge>
                      )}
                      
                      <p 
                        className="text-2xl font-bold text-green-400 mb-3" 
                        data-testid={`text-price-${product.id}`}
                      >
                        ${parseFloat(product.price.toString()).toFixed(2)}
                      </p>
                      
                      {/* Scene Information */}
                      {aiProduct && (
                        <p className="text-xs text-gray-400 mb-3">
                          Seen {Math.round(aiProduct.firstSeenAt)}s - {Math.round(aiProduct.lastSeenAt)}s
                        </p>
                      )}
                    </div>
                    
                    {/* Action Buttons */}
                    <div className="space-y-2">
                      <Button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleProductClick(product.id, 'buy');
                        }}
                        className="w-full bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-semibold"
                        data-testid={`button-buy-now-${product.id}`}
                      >
                        <ShoppingCart className="w-4 h-4 mr-2" />
                        BUY NOW
                      </Button>
                      
                      <div className="flex gap-2">
                        <Button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleProductClick(product.id, 'cart');
                          }}
                          variant="outline"
                          className="flex-1 border-white/20 text-white hover:bg-white/10"
                          data-testid={`button-add-cart-${product.id}`}
                        >
                          <ShoppingCart className="w-3 h-3 mr-1" />
                          ADD TO CART
                        </Button>
                        
                        {product.affiliateUrl && (
                          <Button
                            onClick={(e) => {
                              e.stopPropagation();
                              if (product.affiliateUrl) {
                                window.open(product.affiliateUrl, '_blank');
                              }
                              handleProductClick(product.id, 'view');
                            }}
                            variant="outline"
                            size="icon"
                            className="border-white/20 text-white hover:bg-white/10"
                            data-testid={`button-external-link-${product.id}`}
                          >
                            <ExternalLink className="w-3 h-3" />
                          </Button>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
          
          {/* Bottom Actions */}
          <div className="text-center pb-8">
            <Button
              onClick={onClose}
              variant="outline"
              className="bg-white/10 border-white/20 text-white hover:bg-white/20 px-8 py-3"
              data-testid="button-continue-watching"
            >
              <ArrowRight className="w-4 h-4 mr-2" />
              Continue Watching
            </Button>
          </div>
        </div>
        
        {/* Powered by Materialized */}
        <div className="text-center text-gray-400 text-sm mt-8">
          <p>AI Product Detection powered by <span className="font-semibold">MATERIALIZED</span></p>
        </div>
      </div>
    </div>
  );
}