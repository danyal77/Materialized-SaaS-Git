import { useState, useEffect } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { 
  Trash2, 
  Edit, 
  Plus, 
  Eye, 
  Clock, 
  Target, 
  Package, 
  ExternalLink,
  AlertCircle,
  CheckCircle2,
  Search,
  Filter
} from "lucide-react";
import type { Product } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";

// Import ProductIdentification type from server
export interface ProductIdentification {
  confidence: number;
  boundingBox: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
  description: string;
  suggestedTags: string[];
  estimatedPrice?: string;
  productId?: string;
  firstSeenAt?: number;
  lastSeenAt?: number;
  maxDisplayDuration?: number;
  sceneContext?: string;
  inventoryMatch?: {
    productId: string;
    confidence: number;
    title: string;
    price: string;
  };
}

interface ObjectRecognitionPanelProps {
  videoId: string;
  recognizedProducts: ProductIdentification[];
  availableProducts: Product[];
  onUpdateRecognition: (productId: string, updates: Partial<ProductIdentification>) => void;
  onDeleteRecognition: (productId: string) => void;
  onMapProduct: (recognizedProductId: string, inventoryProductId: string) => void;
  className?: string;
}

interface EditingProduct {
  productId: string;
  description: string;
  tags: string;
}

export default function ObjectRecognitionPanel({
  videoId,
  recognizedProducts = [],
  availableProducts = [],
  onUpdateRecognition,
  onDeleteRecognition,
  onMapProduct,
  className = ""
}: ObjectRecognitionPanelProps) {
  const [editingProduct, setEditingProduct] = useState<EditingProduct | null>(null);
  const [filterMinConfidence, setFilterMinConfidence] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Filter recognized products based on confidence and search
  const filteredProducts = recognizedProducts.filter(product => {
    const matchesConfidence = product.confidence >= filterMinConfidence;
    const matchesSearch = searchQuery === "" || 
      product.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.suggestedTags?.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesConfidence && matchesSearch;
  });

  // Format timestamp for display
  const formatTimestamp = (seconds: number | undefined): string => {
    if (!seconds) return "N/A";
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  // Save recognition updates mutation
  const saveRecognitionMutation = useMutation({
    mutationFn: async (data: { productId: string; updates: Partial<ProductIdentification> }) => {
      return apiRequest(`/api/videos/${videoId}/recognition`, 'PATCH', {
        productId: data.productId,
        updates: data.updates
      });
    },
    onSuccess: () => {
      toast({
        title: "Recognition Updated",
        description: "Product recognition has been successfully updated.",
      });
      queryClient.invalidateQueries({ queryKey: [`/api/videos/${videoId}/recognition`] });
    },
    onError: () => {
      toast({
        title: "Update Failed",
        description: "Failed to update product recognition. Please try again.",
        variant: "destructive"
      });
    }
  });

  // Delete recognition mutation
  const deleteRecognitionMutation = useMutation({
    mutationFn: async (productId: string) => {
      return apiRequest(`/api/videos/${videoId}/recognition/${productId}`, 'DELETE');
    },
    onSuccess: () => {
      toast({
        title: "Recognition Deleted",
        description: "Product recognition has been removed.",
      });
      queryClient.invalidateQueries({ queryKey: [`/api/videos/${videoId}/recognition`] });
    },
    onError: () => {
      toast({
        title: "Delete Failed",
        description: "Failed to delete product recognition. Please try again.",
        variant: "destructive"
      });
    }
  });

  // Map product mutation
  const mapProductMutation = useMutation({
    mutationFn: async (data: { recognizedProductId: string; inventoryProductId: string }) => {
      return apiRequest(`/api/videos/${videoId}/map-product`, 'POST', data);
    },
    onSuccess: () => {
      toast({
        title: "Product Mapped",
        description: "Recognition has been mapped to inventory product.",
      });
      queryClient.invalidateQueries({ queryKey: [`/api/videos/${videoId}/recognition`] });
    },
    onError: () => {
      toast({
        title: "Mapping Failed",
        description: "Failed to map product to inventory. Please try again.",
        variant: "destructive"
      });
    }
  });

  const handleSaveEdit = () => {
    if (!editingProduct) return;
    
    const updates = {
      description: editingProduct.description,
      suggestedTags: editingProduct.tags.split(',').map(tag => tag.trim()).filter(tag => tag.length > 0)
    };

    saveRecognitionMutation.mutate({ productId: editingProduct.productId, updates });
    onUpdateRecognition(editingProduct.productId, updates);
    setEditingProduct(null);
  };

  const handleDelete = (productId: string) => {
    deleteRecognitionMutation.mutate(productId);
    onDeleteRecognition(productId);
  };

  const handleMapProduct = (recognizedProductId: string, inventoryProductId: string) => {
    mapProductMutation.mutate({ recognizedProductId, inventoryProductId });
    onMapProduct(recognizedProductId, inventoryProductId);
  };

  const getConfidenceBadgeVariant = (confidence: number) => {
    if (confidence >= 0.8) return "default";
    if (confidence >= 0.6) return "secondary";
    return "outline";
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.8) return "text-green-600";
    if (confidence >= 0.6) return "text-yellow-600";
    return "text-red-600";
  };

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header Section */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-violet-800 dark:text-violet-200">
            Object Recognition Management
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Manage AI-recognized products and map them to your inventory
          </p>
        </div>
        <div className="flex items-center gap-4">
          <Badge variant="outline" className="border-violet-200 text-violet-700">
            {filteredProducts.length} Objects
          </Badge>
          <Badge variant="outline" className="border-green-200 text-green-700">
            {filteredProducts.filter(p => p.inventoryMatch).length} Mapped
          </Badge>
        </div>
      </div>

      {/* Filters and Search */}
      <Card className="border-violet-100">
        <CardHeader className="pb-4">
          <CardTitle className="text-lg flex items-center gap-2">
            <Filter className="w-5 h-5 text-violet-600" />
            Filter & Search
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Search Objects
              </label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search by description or tags..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-violet-500 focus:border-transparent"
                  data-testid="search-objects"
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Minimum Confidence
              </label>
              <Select 
                value={filterMinConfidence.toString()} 
                onValueChange={(value) => setFilterMinConfidence(parseFloat(value))}
              >
                <SelectTrigger data-testid="filter-confidence">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="0">All Confidence Levels</SelectItem>
                  <SelectItem value="0.5">50% and above</SelectItem>
                  <SelectItem value="0.7">70% and above</SelectItem>
                  <SelectItem value="0.8">80% and above</SelectItem>
                  <SelectItem value="0.9">90% and above</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Recognition Results */}
      <div className="space-y-4">
        {filteredProducts.length === 0 ? (
          <Card className="border-gray-200">
            <CardContent className="text-center py-12">
              <AlertCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-600 mb-2">No Objects Found</h3>
              <p className="text-gray-500">
                {recognizedProducts.length === 0 
                  ? "Run AI analysis to detect objects in your video"
                  : "Try adjusting your filters or search criteria"}
              </p>
            </CardContent>
          </Card>
        ) : (
          filteredProducts.map((product, index) => (
            <Card key={product.productId || index} className="border-violet-100 hover:border-violet-200 transition-colors">
              <CardHeader className="pb-4">
                <div className="flex items-start justify-between">
                  <div className="space-y-2">
                    <div className="flex items-center gap-3">
                      <Badge 
                        variant={getConfidenceBadgeVariant(product.confidence)}
                        className={`${getConfidenceColor(product.confidence)} font-semibold`}
                      >
                        {Math.round(product.confidence * 100)}% Confidence
                      </Badge>
                      {product.inventoryMatch && (
                        <Badge variant="default" className="bg-green-100 text-green-800 border-green-200">
                          <CheckCircle2 className="w-3 h-3 mr-1" />
                          Mapped
                        </Badge>
                      )}
                    </div>
                    <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200">
                      {product.description}
                    </h3>
                  </div>
                  <div className="flex items-center gap-2">
                    {/* 3D styled action buttons */}
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setEditingProduct({
                        productId: product.productId || '',
                        description: product.description,
                        tags: product.suggestedTags?.join(', ') || ''
                      })}
                      className="cta-button-3d cta-button-3d-secondary"
                      data-testid={`edit-product-${index}`}
                    >
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDelete(product.productId || '')}
                      className="cta-button-3d cta-button-3d-accent hover:bg-red-50 hover:border-red-200 hover:text-red-700"
                      data-testid={`delete-product-${index}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              
              <CardContent className="space-y-4">
                {/* Product Details */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-violet-500" />
                    <span className="font-medium">First Seen:</span>
                    <span className="text-gray-600">{formatTimestamp(product.firstSeenAt)}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-violet-500" />
                    <span className="font-medium">Last Seen:</span>
                    <span className="text-gray-600">{formatTimestamp(product.lastSeenAt)}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Target className="w-4 h-4 text-violet-500" />
                    <span className="font-medium">Scene:</span>
                    <span className="text-gray-600">{product.sceneContext || "N/A"}</span>
                  </div>
                  {product.estimatedPrice && (
                    <div className="flex items-center gap-2">
                      <span className="font-medium">Est. Price:</span>
                      <span className="text-gray-600">{product.estimatedPrice}</span>
                    </div>
                  )}
                </div>

                {/* Tags */}
                {product.suggestedTags && product.suggestedTags.length > 0 && (
                  <div className="space-y-2">
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Tags:</span>
                    <div className="flex flex-wrap gap-2">
                      {product.suggestedTags.map((tag, tagIndex) => (
                        <Badge 
                          key={tagIndex} 
                          variant="outline" 
                          className="text-xs border-violet-200 text-violet-700"
                        >
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                <Separator className="border-violet-100" />

                {/* Inventory Mapping Section */}
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Package className="w-4 h-4 text-violet-500" />
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      Inventory Mapping
                    </span>
                  </div>

                  {product.inventoryMatch ? (
                    <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg border border-green-200">
                      <div className="flex items-start justify-between">
                        <div>
                          <h4 className="font-medium text-green-800 dark:text-green-200">
                            {product.inventoryMatch.title}
                          </h4>
                          <p className="text-sm text-green-600 dark:text-green-400 mt-1">
                            Price: {product.inventoryMatch.price} • Confidence: {Math.round(product.inventoryMatch.confidence * 100)}%
                          </p>
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleMapProduct(product.productId || '', '')}
                          className="text-green-700 border-green-200 hover:bg-green-100"
                          data-testid={`remap-product-${index}`}
                        >
                          Remap
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center gap-3">
                      <Select onValueChange={(value) => handleMapProduct(product.productId || '', value)}>
                        <SelectTrigger className="flex-1" data-testid={`map-product-${index}`}>
                          <SelectValue placeholder="Select inventory product to map..." />
                        </SelectTrigger>
                        <SelectContent>
                          {availableProducts.map((inventoryProduct) => (
                            <SelectItem key={inventoryProduct.id} value={inventoryProduct.id}>
                              {inventoryProduct.title} - {inventoryProduct.price}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <Button
                        variant="outline"
                        size="sm"
                        className="cta-button-3d cta-button-3d-primary"
                        data-testid={`add-external-product-${index}`}
                      >
                        <Plus className="w-4 h-4 mr-2" />
                        Add New
                      </Button>
                    </div>
                  )}
                </div>

                {/* Bounding Box Info */}
                <div className="text-xs text-gray-500 bg-gray-50 dark:bg-gray-800 p-3 rounded">
                  <strong>Bounding Box:</strong> x: {Math.round(product.boundingBox.x)}%, y: {Math.round(product.boundingBox.y)}%, 
                  w: {Math.round(product.boundingBox.width)}%, h: {Math.round(product.boundingBox.height)}%
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Edit Modal */}
      {editingProduct && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" data-testid="edit-modal">
          <Card className="w-full max-w-md mx-4">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Edit className="w-5 h-5 text-violet-600" />
                Edit Recognition
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Description
                </label>
                <Textarea
                  value={editingProduct.description}
                  onChange={(e) => setEditingProduct(prev => 
                    prev ? { ...prev, description: e.target.value } : null
                  )}
                  className="resize-none"
                  rows={3}
                  data-testid="edit-description"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Tags (comma-separated)
                </label>
                <Textarea
                  value={editingProduct.tags}
                  onChange={(e) => setEditingProduct(prev => 
                    prev ? { ...prev, tags: e.target.value } : null
                  )}
                  placeholder="fashion, clothing, summer, casual..."
                  className="resize-none"
                  rows={2}
                  data-testid="edit-tags"
                />
              </div>
              <div className="flex gap-3 pt-4">
                <Button
                  onClick={handleSaveEdit}
                  disabled={saveRecognitionMutation.isPending}
                  className="cta-button-3d cta-button-3d-primary flex-1"
                  data-testid="save-edit"
                >
                  {saveRecognitionMutation.isPending ? "Saving..." : "Save Changes"}
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setEditingProduct(null)}
                  className="flex-1"
                  data-testid="cancel-edit"
                >
                  Cancel
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}