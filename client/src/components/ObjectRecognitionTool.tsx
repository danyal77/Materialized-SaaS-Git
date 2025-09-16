import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import VideoPlayerWithRecognition from "@/components/VideoPlayerWithRecognition";
import ProductCarouselOverlay from "@/components/ProductCarouselOverlay";
import ObjectRecognitionPanel from "@/components/ObjectRecognitionPanel";
import type { Product } from "@shared/schema";

// Interfaces for recognized products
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
  mappedProduct?: Product;
}

interface ObjectRecognitionToolProps {
  videoUrl?: string;
  availableProducts?: Product[];
  className?: string;
}

export default function ObjectRecognitionTool({ 
  videoUrl = 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4', 
  availableProducts = [],
  className = "" 
}: ObjectRecognitionToolProps) {
  // State management
  const [recognizedProducts, setRecognizedProducts] = useState<RecognizedProduct[]>([]);
  const [carouselPosition, setCarouselPosition] = useState<'bottom' | 'top' | 'left' | 'right'>('bottom');
  const [showCarousel, setShowCarousel] = useState(true);

  // Fetch products from API if not provided via props
  const { data: fetchedProducts = [] } = useQuery<Product[]>({
    queryKey: ['/api/products'],
    enabled: availableProducts.length === 0,
  });

  // Use provided products or fallback to fetched products
  const products = availableProducts.length > 0 ? availableProducts : fetchedProducts;

  const handleProductsRecognized = (newProducts: RecognizedProduct[]) => {
    setRecognizedProducts(prev => [...prev, ...newProducts]);
  };

  const handleMapProduct = (recognitionIndex: number, product: Product) => {
    setRecognizedProducts(prev => 
      prev.map((item, index) => 
        index === recognitionIndex 
          ? { ...item, mappedProduct: product }
          : item
      )
    );
  };

  const handleDeleteRecognition = (recognitionIndex: number) => {
    setRecognizedProducts(prev => 
      prev.filter((_, index) => index !== recognitionIndex)
    );
  };

  const handleProductClick = (product: Product) => {
    if (product.affiliateUrl) {
      window.open(product.affiliateUrl, '_blank');
    }
    // Track analytics here
    console.log('Product clicked:', product);
  };

  const mappedProducts = recognizedProducts.filter(r => r.mappedProduct);

  return (
    <div className={`max-w-6xl mx-auto p-6 ${className}`}>
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Video Player */}
        <div className="lg:col-span-2">
          <div className="relative bg-black rounded-lg overflow-hidden shadow-xl">
            <VideoPlayerWithRecognition
              videoUrl={videoUrl}
              onProductsRecognized={handleProductsRecognized}
            />
            
            {showCarousel && (
              <div className="absolute inset-0 pointer-events-none">
                <div className="pointer-events-auto">
                  {mappedProducts.map((product, index) => (
                    <div
                      key={product.id}
                      className={`absolute ${
                        carouselPosition === 'bottom' ? 'bottom-4 left-4 right-4' :
                        carouselPosition === 'top' ? 'top-4 left-4 right-4' :
                        carouselPosition === 'left' ? 'left-4 top-1/2 -translate-y-1/2' :
                        'right-4 top-1/2 -translate-y-1/2'
                      }`}
                    >
                      <div className="bg-white/90 backdrop-blur-sm rounded-lg p-3 shadow-lg">
                        <div className="flex items-center gap-3">
                          {product.mappedProduct?.imageUrl && (
                            <img
                              src={product.mappedProduct.imageUrl}
                              alt={product.mappedProduct.title}
                              className="w-12 h-12 object-cover rounded"
                            />
                          )}
                          <div className="flex-1">
                            <h4 className="font-medium text-sm">{product.mappedProduct?.title}</h4>
                            <p className="text-violet-600 font-semibold">${product.mappedProduct?.price}</p>
                          </div>
                          <Button
                            size="sm"
                            className="bg-violet-600 hover:bg-violet-700 text-white cta-button-3d"
                            onClick={() => product.mappedProduct && handleProductClick(product.mappedProduct)}
                            data-testid={`button-buy-${product.id}`}
                          >
                            Buy Now
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Carousel Controls */}
          <div className="mt-4 p-4 bg-white dark:bg-gray-800 rounded-lg border shadow-md">
            <h3 className="font-medium mb-3 text-violet-800 dark:text-violet-200">Carousel Settings</h3>
            <div className="flex gap-4 items-center flex-wrap">
              <div className="flex items-center gap-2">
                <Checkbox
                  id="show-carousel"
                  checked={showCarousel}
                  onCheckedChange={setShowCarousel}
                  data-testid="checkbox-show-carousel"
                />
                <Label htmlFor="show-carousel" className="text-sm">
                  Show Carousel
                </Label>
              </div>
              <div className="flex items-center gap-2">
                <Label className="text-sm font-medium">Position:</Label>
                <Select 
                  value={carouselPosition} 
                  onValueChange={(value: any) => setCarouselPosition(value)}
                >
                  <SelectTrigger className="w-32" data-testid="select-position">
                    <value />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="bottom">Bottom</SelectItem>
                    <SelectItem value="top">Top</SelectItem>
                    <SelectItem value="left">Left</SelectItem>
                    <SelectItem value="right">Right</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        </div>

        {/* Recognition Panel */}
        <div className="lg:col-span-1">
          <div className="bg-white dark:bg-gray-800 rounded-lg border shadow-md p-4">
            <ObjectRecognitionPanel
              videoId="demo-video-1"
              recognizedProducts={recognizedProducts.map(product => ({
                confidence: product.confidence,
                boundingBox: product.boundingBox,
                description: product.name,
                suggestedTags: [product.category],
                estimatedPrice: "Unknown",
                productId: product.id,
                firstSeenAt: product.timestamp,
                lastSeenAt: product.timestamp + 10,
                sceneContext: `Scene at ${Math.floor(product.timestamp)}s`,
                inventoryMatch: product.mappedProduct ? {
                  productId: product.mappedProduct.id,
                  confidence: 0.95,
                  title: product.mappedProduct.title,
                  price: product.mappedProduct.price.toString()
                } : undefined
              }))}
              availableProducts={products}
              onMapProduct={(recognizedProductId: string, inventoryProductId: string) => {
                const productIndex = recognizedProducts.findIndex(p => p.id === recognizedProductId);
                const inventoryProduct = products.find(p => p.id === inventoryProductId);
                if (productIndex !== -1 && inventoryProduct) {
                  handleMapProduct(productIndex, inventoryProduct);
                }
              }}
              onDeleteRecognition={(productId: string) => {
                const productIndex = recognizedProducts.findIndex(p => p.id === productId);
                if (productIndex !== -1) {
                  handleDeleteRecognition(productIndex);
                }
              }}
              onUpdateRecognition={(productId: string, updates: any) => {
                setRecognizedProducts(prev => 
                  prev.map(product => 
                    product.id === productId 
                      ? { ...product, ...updates }
                      : product
                  )
                );
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}