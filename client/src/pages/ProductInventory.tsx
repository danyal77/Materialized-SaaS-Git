import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Link } from "wouter";
import { 
  Package, 
  Plus, 
  Search, 
  Filter,
  Edit,
  ToggleLeft,
  ToggleRight,
  Trash2,
  RefreshCw,
  Grid3X3,
  List,
  Calendar,
  SortAsc,
  SortDesc,
  Link2,
  Copy,
  ExternalLink,
  BarChart3,
  Upload,
  X,
  ImageIcon
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import type { Product, InsertProduct, ProductUrl } from "@shared/schema";

export default function ProductInventory() {
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [productTypeFilter, setProductTypeFilter] = useState("all");
  const [colorFilter, setColorFilter] = useState("all");
  const [styleFilter, setStyleFilter] = useState("all");
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 1000]);
  const [showFilters, setShowFilters] = useState(false);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest'>('newest');
  const [urlManagementProduct, setUrlManagementProduct] = useState<Product | null>(null);
  const [isUrlManagementOpen, setIsUrlManagementOpen] = useState(false);
  const [isSyncDialogOpen, setIsSyncDialogOpen] = useState(false);
  const [syncCredentials, setSyncCredentials] = useState({ apiKey: '', password: '', endpoint: '' });
  const [isSyncing, setIsSyncing] = useState(false);
  const [selectedImageFile, setSelectedImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [isDraggingOver, setIsDraggingOver] = useState(false);
  const [newProduct, setNewProduct] = useState<Partial<InsertProduct>>({
    title: "",
    description: "",
    price: "",
    imageUrl: "",
    category: "",
    productType: "",
    color: "",
    style: "",
    affiliateUrl: "",
  });
  
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: products = [], isLoading } = useQuery<Product[]>({
    queryKey: ['/api/products'],
  });

  const createProductMutation = useMutation({
    mutationFn: async (productData: InsertProduct) => {
      const response = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(productData),
      });
      if (!response.ok) throw new Error('Failed to create product');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/products'] });
      setIsCreateDialogOpen(false);
      setNewProduct({
        title: "",
        description: "",
        price: "",
        imageUrl: "",
        category: "",
        productType: "",
        color: "",
        style: "",
        affiliateUrl: "",
      });
      // Reset image upload states
      setSelectedImageFile(null);
      setImagePreview(null);
      setIsUploadingImage(false);
      toast({
        title: "Product created",
        description: "The product has been successfully added.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create product.",
        variant: "destructive",
      });
    },
  });

  // Sync API mutation
  const syncProductsMutation = useMutation({
    mutationFn: async (credentials: { apiKey: string; password: string; endpoint: string }) => {
      const response = await fetch('/api/products/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(credentials),
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to sync products');
      }
      return response.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['/api/products'] });
      setIsSyncDialogOpen(false);
      setSyncCredentials({ apiKey: '', password: '', endpoint: '' });
      toast({
        title: "Sync Successful",
        description: `Successfully synced ${data.syncedCount || 0} products from external API.`,
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Sync Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleSyncProducts = () => {
    if (!syncCredentials.apiKey || !syncCredentials.password || !syncCredentials.endpoint) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      return;
    }
    syncProductsMutation.mutate(syncCredentials);
  };

  const updateProductMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: Partial<Product> }) => {
      const response = await fetch(`/api/products/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });
      if (!response.ok) throw new Error('Failed to update product');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/products'] });
      toast({
        title: "Product updated",
        description: "The product has been successfully updated.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update product.",
        variant: "destructive",
      });
    },
  });

  // Quick edit mutation for title and price
  const quickEditMutation = useMutation({
    mutationFn: async ({ id, field, value }: { id: string; field: 'title' | 'price'; value: string }) => {
      const updates = { [field]: field === 'price' ? value : value };
      const response = await fetch(`/api/products/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });
      if (!response.ok) throw new Error('Failed to update product');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/products'] });
      toast({
        title: "Product updated",
        description: "Product information has been saved.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update product.",
        variant: "destructive",
      });
    },
  });

  const filteredAndSortedProducts = products
    .filter((product: Product) => {
      const matchesSearch = product.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           (product.description || '').toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = categoryFilter === "all" || product.category === categoryFilter;
      const matchesStatus = statusFilter === "all" || 
                           (statusFilter === "active" && product.isActive) ||
                           (statusFilter === "inactive" && !product.isActive);
      
      // Additional ecommerce filters
      const matchesProductType = productTypeFilter === "all" || 
                                 (product.productType && product.productType === productTypeFilter);
      const matchesColor = colorFilter === "all" || 
                          (product.color && product.color === colorFilter);
      const matchesStyle = styleFilter === "all" || 
                          (product.style && product.style === styleFilter);
      
      const productPrice = parseFloat(product.price) || 0;
      const matchesPrice = productPrice >= priceRange[0] && productPrice <= priceRange[1];
      
      return matchesSearch && matchesCategory && matchesStatus && 
             matchesProductType && matchesColor && matchesStyle && matchesPrice;
    })
    .sort((a: Product, b: Product) => {
      const dateA = new Date(a.createdAt || '').getTime();
      const dateB = new Date(b.createdAt || '').getTime();
      return sortBy === 'newest' ? dateB - dateA : dateA - dateB;
    });

  const categories = Array.from(new Set(products.map((p: Product) => p.category).filter(Boolean)));
  const productTypes = Array.from(new Set(products.map((p: Product) => p.productType).filter(Boolean)));
  const colors = Array.from(new Set(products.map((p: Product) => p.color).filter(Boolean)));
  const styles = Array.from(new Set(products.map((p: Product) => p.style).filter(Boolean)));
  
  // Predefined options for dropdowns
  const defaultProductTypes = ['dress', 'shirt', 'skirt', 'shorts', 'sweater', 'jacket', 'pants', 'blouse', 'hoodie', 'cardigan'];
  const defaultColors = ['black', 'white', 'red', 'blue', 'green', 'yellow', 'pink', 'purple', 'gray', 'brown', 'navy', 'beige'];
  const defaultStyles = ['casual', 'formal', 'business', 'vintage', 'modern', 'bohemian', 'minimalist', 'classic', 'trendy', 'elegant'];
  
  const allProductTypes = Array.from(new Set([...productTypes, ...defaultProductTypes])).sort();
  const allColors = Array.from(new Set([...colors, ...defaultColors])).sort();
  const allStyles = Array.from(new Set([...styles, ...defaultStyles])).sort();

  // File upload handlers
  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      handleFile(file);
    }
  };

  const handleFile = (file: File) => {
    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'];
    if (!allowedTypes.includes(file.type)) {
      toast({
        title: "Invalid file type",
        description: "Please upload a JPEG, PNG, WebP, or GIF image.",
        variant: "destructive",
      });
      return;
    }

    // Validate file size (10MB max)
    const maxSize = 10 * 1024 * 1024;
    if (file.size > maxSize) {
      toast({
        title: "File too large",
        description: "Maximum file size is 10MB.",
        variant: "destructive",
      });
      return;
    }

    setSelectedImageFile(file);
    
    // Create preview
    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDraggingOver(true);
  };

  const handleDragLeave = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDraggingOver(false);
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDraggingOver(false);
    
    const file = event.dataTransfer.files[0];
    if (file) {
      handleFile(file);
    }
  };

  const handleRemoveImage = () => {
    setSelectedImageFile(null);
    setImagePreview(null);
    setNewProduct({ ...newProduct, imageUrl: "" });
  };

  const uploadProductImage = async (): Promise<string | null> => {
    if (!selectedImageFile) return null;

    setIsUploadingImage(true);
    try {
      const formData = new FormData();
      formData.append('image', selectedImageFile);

      const response = await fetch('/api/products/upload-image', {
        method: 'POST',
        body: formData,
        credentials: 'include',
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to upload image');
      }

      const data = await response.json();
      return data.imageUrl;
    } catch (error) {
      console.error('Error uploading image:', error);
      toast({
        title: "Upload failed",
        description: error instanceof Error ? error.message : "Failed to upload image",
        variant: "destructive",
      });
      return null;
    } finally {
      setIsUploadingImage(false);
    }
  };

  const handleCreateProduct = async () => {
    if (!newProduct.title || !newProduct.price) {
      toast({
        title: "Validation Error",
        description: "Please fill in the required fields (title and price).",
        variant: "destructive",
      });
      return;
    }

    // Upload image first if a file is selected
    let imageUrl = newProduct.imageUrl || "";
    if (selectedImageFile) {
      const uploadedImageUrl = await uploadProductImage();
      if (uploadedImageUrl) {
        imageUrl = uploadedImageUrl;
      } else {
        // Image upload failed, don't proceed
        return;
      }
    }

    createProductMutation.mutate({
      title: newProduct.title,
      description: newProduct.description || "",
      price: newProduct.price,
      imageUrl,
      category: newProduct.category,
      productType: newProduct.productType,
      color: newProduct.color,
      style: newProduct.style,
      affiliateUrl: newProduct.affiliateUrl,
    });
  };

  const toggleProductStatus = (product: Product) => {
    updateProductMutation.mutate({
      id: product.id,
      updates: { isActive: !product.isActive }
    });
  };

  if (isLoading) {
    return <div className="flex items-center justify-center min-h-screen" data-testid="loading-spinner">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-section">
      <div className="max-w-7xl mx-auto p-8">
        {/* Page Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl lg:text-5xl font-black text-gray-900" data-testid="page-title">Product Inventory</h1>
            <p className="text-gray-600">Manage products available for video overlays</p>
          </div>
          
          <div className="flex space-x-3">
            <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
              <DialogTrigger asChild>
                <Button className="btn-materialized" data-testid="button-add-product">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Product
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-md">
                <DialogHeader>
                  <DialogTitle>Add New Product</DialogTitle>
                  <DialogDescription>
                    Create a new product for your video overlays
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="title" className="text-right">Title *</Label>
                    <Input
                      id="title"
                      value={newProduct.title}
                      onChange={(e) => setNewProduct({ ...newProduct, title: e.target.value })}
                      className="col-span-3"
                      data-testid="input-product-title"
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="price" className="text-right">Price *</Label>
                    <Input
                      id="price"
                      type="number"
                      step="0.01"
                      value={newProduct.price}
                      onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })}
                      className="col-span-3"
                      data-testid="input-product-price"
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="category" className="text-right">Category</Label>
                    <Input
                      id="category"
                      value={newProduct.category || ""}
                      onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}
                      className="col-span-3"
                      data-testid="input-product-category"
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="productType" className="text-right">Product Type</Label>
                    <Select value={newProduct.productType || ""} onValueChange={(value) => setNewProduct({ ...newProduct, productType: value })}>
                      <SelectTrigger className="col-span-3" data-testid="select-product-type">
                        <SelectValue placeholder="Select type..." />
                      </SelectTrigger>
                      <SelectContent>
                        {allProductTypes.map((type) => (
                          <SelectItem key={type} value={type}>
                            {type.charAt(0).toUpperCase() + type.slice(1)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="color" className="text-right">Color</Label>
                    <Select value={newProduct.color || ""} onValueChange={(value) => setNewProduct({ ...newProduct, color: value })}>
                      <SelectTrigger className="col-span-3" data-testid="select-product-color">
                        <SelectValue placeholder="Select color..." />
                      </SelectTrigger>
                      <SelectContent>
                        {allColors.map((color) => (
                          <SelectItem key={color} value={color}>
                            <div className="flex items-center gap-2">
                              <div 
                                className="w-3 h-3 rounded-full border border-gray-300"
                                style={{ backgroundColor: color === 'navy' ? '#000080' : color }}
                              />
                              {color.charAt(0).toUpperCase() + color.slice(1)}
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="style" className="text-right">Style</Label>
                    <Select value={newProduct.style || ""} onValueChange={(value) => setNewProduct({ ...newProduct, style: value })}>
                      <SelectTrigger className="col-span-3" data-testid="select-product-style">
                        <SelectValue placeholder="Select style..." />
                      </SelectTrigger>
                      <SelectContent>
                        {allStyles.map((style) => (
                          <SelectItem key={style} value={style}>
                            {style.charAt(0).toUpperCase() + style.slice(1)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid grid-cols-4 items-start gap-4">
                    <Label className="text-right pt-2">Product Image</Label>
                    <div className="col-span-3">
                      {!imagePreview ? (
                        <div
                          className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors ${
                            isDraggingOver 
                              ? 'border-primary bg-primary/5' 
                              : 'border-gray-300 hover:border-primary hover:bg-gray-50'
                          }`}
                          onDragOver={handleDragOver}
                          onDragLeave={handleDragLeave}
                          onDrop={handleDrop}
                          onClick={() => document.getElementById('image-file-input')?.click()}
                          data-testid="image-upload-area"
                        >
                          <input
                            id="image-file-input"
                            type="file"
                            accept="image/jpeg,image/jpg,image/png,image/webp,image/gif"
                            onChange={handleFileSelect}
                            className="hidden"
                            data-testid="input-product-image"
                          />
                          <Upload className="w-10 h-10 mx-auto mb-2 text-gray-400" />
                          <p className="text-sm font-medium text-gray-700">
                            Click to upload or drag and drop
                          </p>
                          <p className="text-xs text-gray-500 mt-1">
                            JPEG, PNG, WebP, or GIF (max 10MB)
                          </p>
                        </div>
                      ) : (
                        <div className="relative">
                          <img
                            src={imagePreview}
                            alt="Product preview"
                            className="w-full h-48 object-cover rounded-lg"
                          />
                          <button
                            type="button"
                            onClick={handleRemoveImage}
                            className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors"
                            data-testid="button-remove-image"
                          >
                            <X className="w-4 h-4" />
                          </button>
                          <div className="mt-2 text-sm text-gray-600 flex items-center gap-2">
                            <ImageIcon className="w-4 h-4" />
                            <span className="truncate">{selectedImageFile?.name}</span>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="grid grid-cols-4 items-start gap-4">
                    <Label htmlFor="description" className="text-right pt-2">Description</Label>
                    <Textarea
                      id="description"
                      value={newProduct.description || ""}
                      onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
                      className="col-span-3"
                      data-testid="input-product-description"
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="affiliateUrl" className="text-right">Affiliate URL</Label>
                    <Input
                      id="affiliateUrl"
                      value={newProduct.affiliateUrl || ""}
                      onChange={(e) => setNewProduct({ ...newProduct, affiliateUrl: e.target.value })}
                      className="col-span-3"
                      data-testid="input-product-affiliate"
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button 
                    onClick={handleCreateProduct}
                    className="btn-materialized"
                    disabled={createProductMutation.isPending || isUploadingImage}
                    data-testid="button-create-product"
                  >
                    {isUploadingImage ? 'Uploading Image...' : createProductMutation.isPending ? 'Creating...' : 'Create Product'}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>

            <Button 
              variant="outline" 
              onClick={() => setIsSyncDialogOpen(true)}
              data-testid="button-sync-api"
            >
              <RefreshCw className="w-4 h-4 mr-2" />
              Sync API
            </Button>
          </div>
        </div>

        {/* Search and Basic Filters */}
        <Card className="mb-6">
          <CardContent className="p-6">
            <div className="flex items-center justify-between space-x-4">
              <div className="flex items-center space-x-4 flex-1">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                  <Input
                    placeholder="Search..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 search-typewriter"
                    style={{ color: "#000000", borderRadius: "30px" }}
                    data-testid="search-products"
                  />
                </div>
                
                <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                  <SelectTrigger className="w-48 auth-select-no-hover" data-testid="filter-category">
                    <SelectValue placeholder="All Categories" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    {categories.map((category) => (
                      <SelectItem key={category} value={category}>{category}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-32 auth-select-no-hover" data-testid="filter-status">
                    <SelectValue placeholder="All Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                  </SelectContent>
                </Select>

                <Button
                  variant="outline"
                  onClick={() => setShowFilters(!showFilters)}
                  className="flex items-center gap-2"
                  data-testid="toggle-filters"
                >
                  <Filter className="h-4 w-4" />
                  Advanced Filters
                </Button>

                <div className="flex items-center space-x-2">
                  <Calendar className="h-4 w-4 text-gray-500" />
                  <Button
                    variant={sortBy === 'newest' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setSortBy('newest')}
                    className="flex items-center gap-1"
                    data-testid="sort-newest"
                  >
                    <SortDesc className="h-3 w-3" />
                    Newest
                  </Button>
                  <Button
                    variant={sortBy === 'oldest' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setSortBy('oldest')}
                    className="flex items-center gap-1"
                    data-testid="sort-oldest"
                  >
                    <SortAsc className="h-3 w-3" />
                    Oldest
                  </Button>
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <Button
                  variant={viewMode === 'grid' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setViewMode('grid')}
                  className="flex items-center gap-1"
                  data-testid="view-grid"
                >
                  <Grid3X3 className="h-3 w-3" />
                  Grid
                </Button>
                <Button
                  variant={viewMode === 'list' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setViewMode('list')}
                  className="flex items-center gap-1"
                  data-testid="view-list"
                >
                  <List className="h-3 w-3" />
                  List
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Advanced E-commerce Filters */}
        <Collapsible open={showFilters} onOpenChange={setShowFilters}>
          <CollapsibleContent>
            <Card className="mb-6">
              <CardContent className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  {/* Product Type Filter */}
                  <div className="space-y-2">
                    <Label className="text-sm font-medium">Product Type</Label>
                    <Select value={productTypeFilter} onValueChange={setProductTypeFilter}>
                      <SelectTrigger data-testid="filter-product-type">
                        <SelectValue placeholder="All Types" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Types</SelectItem>
                        {allProductTypes.map((type) => (
                          <SelectItem key={type} value={type}>
                            {type.charAt(0).toUpperCase() + type.slice(1)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Color Filter */}
                  <div className="space-y-2">
                    <Label className="text-sm font-medium">Color</Label>
                    <Select value={colorFilter} onValueChange={setColorFilter}>
                      <SelectTrigger data-testid="filter-color">
                        <SelectValue placeholder="All Colors" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Colors</SelectItem>
                        {allColors.map((color) => (
                          <SelectItem key={color} value={color}>
                            <div className="flex items-center gap-2">
                              <div 
                                className="w-3 h-3 rounded-full border border-gray-300"
                                style={{ backgroundColor: color === 'navy' ? '#000080' : color }}
                              />
                              {color.charAt(0).toUpperCase() + color.slice(1)}
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Style Filter */}
                  <div className="space-y-2">
                    <Label className="text-sm font-medium">Style</Label>
                    <Select value={styleFilter} onValueChange={setStyleFilter}>
                      <SelectTrigger data-testid="filter-style">
                        <SelectValue placeholder="All Styles" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Styles</SelectItem>
                        {allStyles.map((style) => (
                          <SelectItem key={style} value={style}>
                            {style.charAt(0).toUpperCase() + style.slice(1)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Price Range Filter */}
                  <div className="space-y-2">
                    <Label className="text-sm font-medium">
                      Price Range: ${priceRange[0]} - ${priceRange[1]}
                    </Label>
                    <div className="px-2">
                      <Slider
                        value={priceRange}
                        onValueChange={(value) => setPriceRange([value[0], value[1]])}
                        max={1000}
                        min={0}
                        step={10}
                        className="w-full"
                        data-testid="price-range-slider"
                      />
                    </div>
                    <div className="flex justify-between text-xs text-gray-500">
                      <span>$0</span>
                      <span>$1000+</span>
                    </div>
                  </div>
                </div>

                {/* Clear Filters */}
                <div className="mt-4 pt-4 border-t border-gray-200">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setProductTypeFilter("all");
                      setColorFilter("all");
                      setStyleFilter("all");
                      setPriceRange([0, 1000]);
                    }}
                    data-testid="clear-filters"
                  >
                    Clear All Filters
                  </Button>
                </div>
              </CardContent>
            </Card>
          </CollapsibleContent>
        </Collapsible>

        {/* Products Grid */}
        {filteredAndSortedProducts.length === 0 ? (
          <Card data-testid="empty-state">
            <CardContent className="p-12 text-center">
              <Package className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No products found</h3>
              <p className="text-gray-600 mb-6">
                {searchTerm || categoryFilter !== "all" || statusFilter !== "all" 
                  ? 'Try adjusting your search or filters.' 
                  : 'Add your first product to get started.'}
              </p>
              {!searchTerm && categoryFilter === "all" && statusFilter === "all" && (
                <Button 
                  onClick={() => setIsCreateDialogOpen(true)}
                  className="btn-materialized"
                  data-testid="button-add-first-product"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add Product
                </Button>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className={`${
            viewMode === 'grid' 
              ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6' 
              : 'space-y-4'
          }`}>
            {filteredAndSortedProducts.map((product: Product) => (
              <Card key={product.id} className="overflow-hidden hover:shadow-md transition-shadow" data-testid={`product-card-${product.id}`}>
                <CardContent className="p-4">
                  <div className={`${
                    viewMode === 'list' 
                      ? 'flex items-start space-x-4' 
                      : 'space-y-3'
                  }`}>
                    {product.imageUrl && (
                      <img 
                        src={product.imageUrl} 
                        alt={product.title}
                        className={`${
                          viewMode === 'list' 
                            ? 'w-24 h-24 flex-shrink-0' 
                            : 'w-full h-32'
                        } object-cover rounded`}
                        data-testid="product-image"
                      />
                    )}
                    <div className={`${viewMode === 'list' ? 'flex-1' : ''}`}>
                      <h3 className="font-medium text-gray-900 mb-1" data-testid="product-title">
                        {product.title}
                      </h3>
                      {product.description && (
                        <p className="text-sm text-gray-600 mb-2 line-clamp-2" data-testid="product-description">
                          {product.description}
                        </p>
                      )}
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-lg font-semibold text-brand-brown" data-testid="product-price">
                          ${product.price}
                        </span>
                        {product.category && (
                          <Badge variant="secondary" className="text-xs" data-testid="product-category">
                            {product.category}
                          </Badge>
                        )}
                      </div>
                      
                      {/* E-commerce attributes */}
                      <div className="flex flex-wrap gap-1 mb-3">
                        {product.productType && (
                          <Badge variant="outline" className="text-xs" data-testid="product-type">
                            {product.productType}
                          </Badge>
                        )}
                        {product.color && (
                          <Badge variant="outline" className="text-xs flex items-center gap-1" data-testid="product-color">
                            <div 
                              className="w-2 h-2 rounded-full"
                              style={{ backgroundColor: product.color === 'navy' ? '#000080' : product.color }}
                            />
                            {product.color}
                          </Badge>
                        )}
                        {product.style && (
                          <Badge variant="outline" className="text-xs" data-testid="product-style">
                            {product.style}
                          </Badge>
                        )}
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => {
                              setUrlManagementProduct(product);
                              setIsUrlManagementOpen(true);
                            }}
                            title="Manage URLs"
                            data-testid={`button-urls-${product.id}`}
                          >
                            <Link2 className="h-4 w-4 text-gray-400 hover:text-brand-brown" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            data-testid={`button-edit-${product.id}`}
                          >
                            <Edit className="h-4 w-4 text-gray-400 hover:text-brand-brown" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            data-testid={`button-delete-${product.id}`}
                          >
                            <Trash2 className="h-4 w-4 text-gray-400 hover:text-red-600" />
                          </Button>
                        </div>
                        
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => toggleProductStatus(product)}
                          className="p-0 h-auto"
                          data-testid={`button-toggle-${product.id}`}
                        >
                          {product.isActive ? (
                            <ToggleRight className="h-6 w-6 text-green-500" />
                          ) : (
                            <ToggleLeft className="h-6 w-6 text-gray-400" />
                          )}
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* URL Management Modal */}
        {/* Sync API Dialog */}
        <Dialog open={isSyncDialogOpen} onOpenChange={setIsSyncDialogOpen}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Sync Products from External API</DialogTitle>
              <DialogDescription>
                Enter your API credentials to synchronize your external product inventory.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="apiKey">API Key *</Label>
                <Input
                  id="apiKey"
                  type="password"
                  value={syncCredentials.apiKey}
                  onChange={(e) => setSyncCredentials({ ...syncCredentials, apiKey: e.target.value })}
                  placeholder="Enter your API key"
                  data-testid="input-api-key"
                />
              </div>
              <div>
                <Label htmlFor="password">Password *</Label>
                <Input
                  id="password"
                  type="password"
                  value={syncCredentials.password}
                  onChange={(e) => setSyncCredentials({ ...syncCredentials, password: e.target.value })}
                  placeholder="Enter your password"
                  data-testid="input-password"
                />
              </div>
              <div>
                <Label htmlFor="endpoint">API Endpoint *</Label>
                <Input
                  id="endpoint"
                  value={syncCredentials.endpoint}
                  onChange={(e) => setSyncCredentials({ ...syncCredentials, endpoint: e.target.value })}
                  placeholder="https://api.yourstore.com/products"
                  data-testid="input-endpoint"
                />
              </div>
            </div>
            <DialogFooter className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => setIsSyncDialogOpen(false)}
                data-testid="cancel-sync"
              >
                Cancel
              </Button>
              <Button
                onClick={handleSyncProducts}
                disabled={syncProductsMutation.isPending}
                data-testid="confirm-sync"
              >
                {syncProductsMutation.isPending ? (
                  <>
                    <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                    Syncing...
                  </>
                ) : (
                  <>
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Sync Products
                  </>
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <URLManagementModal 
          product={urlManagementProduct}
          isOpen={isUrlManagementOpen}
          onOpenChange={setIsUrlManagementOpen}
        />
      </div>
    </div>
  );
}

// URL Management Modal Component
function URLManagementModal({ 
  product, 
  isOpen, 
  onOpenChange 
}: { 
  product: Product | null; 
  isOpen: boolean; 
  onOpenChange: (open: boolean) => void; 
}) {
  const [newUrl, setNewUrl] = useState({
    urlType: "",
    baseUrl: "",
    customCampaign: "",
    term: "",
    content: ""
  });
  const [editingUrl, setEditingUrl] = useState<ProductUrl | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch product URLs
  const { data: productUrls = [], isLoading: loadingUrls } = useQuery<ProductUrl[]>({
    queryKey: ['/api/products', product?.id, 'urls'],
    enabled: !!product?.id && isOpen,
  });

  // Create URL mutation
  const createUrlMutation = useMutation({
    mutationFn: async (urlData: any) => {
      const response = await fetch(`/api/products/${product!.id}/urls`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(urlData),
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to create URL');
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/products', product?.id, 'urls'] });
      setNewUrl({ urlType: "", baseUrl: "", customCampaign: "", term: "", content: "" });
      toast({ title: "URL created", description: "Product URL has been successfully created." });
    },
    onError: (error: any) => {
      toast({ 
        title: "Error", 
        description: error.message || "Failed to create URL", 
        variant: "destructive" 
      });
    },
  });

  // Update URL mutation
  const updateUrlMutation = useMutation({
    mutationFn: async ({ urlId, updates }: { urlId: string; updates: any }) => {
      const response = await fetch(`/api/products/${product!.id}/urls/${urlId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });
      if (!response.ok) throw new Error('Failed to update URL');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/products', product?.id, 'urls'] });
      setEditingUrl(null);
      toast({ title: "URL updated", description: "Product URL has been successfully updated." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to update URL", variant: "destructive" });
    },
  });

  // Delete URL mutation
  const deleteUrlMutation = useMutation({
    mutationFn: async (urlId: string) => {
      const response = await fetch(`/api/products/${product!.id}/urls/${urlId}`, {
        method: 'DELETE',
      });
      if (!response.ok) throw new Error('Failed to delete URL');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/products', product?.id, 'urls'] });
      toast({ title: "URL deleted", description: "Product URL has been successfully deleted." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to delete URL", variant: "destructive" });
    },
  });

  const urlTypes = [
    { value: "purchase", label: "Purchase", description: "Direct purchase link" },
    { value: "affiliate", label: "Affiliate", description: "Affiliate marketing link" },
    { value: "direct", label: "Direct", description: "Brand direct link" },
    { value: "compare", label: "Compare", description: "Price comparison link" },
    { value: "review", label: "Review", description: "Product review link" }
  ];

  const handleCreateUrl = () => {
    if (!newUrl.urlType || !newUrl.baseUrl) {
      toast({
        title: "Validation Error",
        description: "Please select a URL type and enter a base URL.",
        variant: "destructive",
      });
      return;
    }

    createUrlMutation.mutate({
      urlType: newUrl.urlType,
      baseUrl: newUrl.baseUrl,
      customCampaign: newUrl.customCampaign || undefined,
      term: newUrl.term || undefined,
      content: newUrl.content || undefined
    });
  };

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast({ title: "Copied!", description: "URL copied to clipboard" });
    } catch (err) {
      toast({ title: "Failed to copy", description: "Could not copy to clipboard", variant: "destructive" });
    }
  };

  if (!product) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Link2 className="h-5 w-5" />
            Manage URLs - {product.title}
          </DialogTitle>
          <DialogDescription>
            Manage product URLs with automatic UTM tracking for commission attribution
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Existing URLs List */}
          <div>
            <h3 className="text-lg font-medium mb-4">Current URLs</h3>
            {loadingUrls ? (
              <div className="flex items-center justify-center py-8" data-testid="loading-urls">
                Loading URLs...
              </div>
            ) : !productUrls || productUrls.length === 0 ? (
              <div className="text-center py-8 text-gray-500" data-testid="no-urls">
                No URLs configured for this product
              </div>
            ) : (
              <div className="space-y-3">
                {productUrls.map((url: ProductUrl) => (
                  <Card key={url.id} className="p-4">
                    <div className="space-y-3">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <Badge variant="outline" data-testid={`url-type-${url.id}`}>
                              {url.urlType.charAt(0).toUpperCase() + url.urlType.slice(1)}
                            </Badge>
                            {!url.isActive && (
                              <Badge variant="secondary">Inactive</Badge>
                            )}
                          </div>
                          <div className="text-sm space-y-1">
                            <div><strong>Base URL:</strong> {url.baseUrl}</div>
                            <div className="flex items-center gap-2">
                              <strong>Tracking URL:</strong> 
                              <code className="text-xs bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded">
                                {url.fullUrl.length > 60 ? url.fullUrl.substring(0, 60) + '...' : url.fullUrl}
                              </code>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => copyToClipboard(url.fullUrl)}
                                data-testid={`copy-url-${url.id}`}
                              >
                                <Copy className="h-3 w-3" />
                              </Button>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setEditingUrl(url)}
                            data-testid={`edit-url-${url.id}`}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => deleteUrlMutation.mutate(url.id)}
                            disabled={deleteUrlMutation.isPending}
                            data-testid={`delete-url-${url.id}`}
                          >
                            <Trash2 className="h-4 w-4 text-red-500" />
                          </Button>
                        </div>
                      </div>
                      
                      {/* UTM Parameters Display */}
                      <div className="text-xs text-gray-600 bg-gray-50 dark:bg-gray-900 p-3 rounded">
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                          <div><strong>Source:</strong> {url.utmSource}</div>
                          <div><strong>Medium:</strong> {url.utmMedium}</div>
                          <div><strong>Campaign:</strong> {url.utmCampaign}</div>
                          {url.utmTerm && <div><strong>Term:</strong> {url.utmTerm}</div>}
                          {url.utmContent && <div><strong>Content:</strong> {url.utmContent}</div>}
                        </div>
                      </div>

                      {/* Analytics Display */}
                      <div className="flex items-center gap-4 text-sm">
                        <div className="flex items-center gap-1">
                          <BarChart3 className="h-4 w-4 text-blue-500" />
                          <span>{url.clicks || 0} clicks</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <ExternalLink className="h-4 w-4 text-green-500" />
                          <span>{url.conversions || 0} conversions</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <span className="text-brand-brown">${url.revenue || '0.00'} revenue</span>
                        </div>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>

          {/* Add New URL Form */}
          <div>
            <h3 className="text-lg font-medium mb-4">Add New URL</h3>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="urlType">URL Type *</Label>
                  <Select value={newUrl.urlType} onValueChange={(value) => setNewUrl({ ...newUrl, urlType: value })}>
                    <SelectTrigger data-testid="select-url-type">
                      <SelectValue placeholder="Select URL type..." />
                    </SelectTrigger>
                    <SelectContent>
                      {urlTypes.map((type) => (
                        <SelectItem key={type.value} value={type.value}>
                          <div>
                            <div className="font-medium">{type.label}</div>
                            <div className="text-xs text-gray-500">{type.description}</div>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="baseUrl">Base URL *</Label>
                  <Input
                    id="baseUrl"
                    value={newUrl.baseUrl}
                    onChange={(e) => setNewUrl({ ...newUrl, baseUrl: e.target.value })}
                    placeholder="https://example.com/product"
                    data-testid="input-base-url"
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="customCampaign">Custom Campaign</Label>
                  <Input
                    id="customCampaign"
                    value={newUrl.customCampaign}
                    onChange={(e) => setNewUrl({ ...newUrl, customCampaign: e.target.value })}
                    placeholder="summer_sale"
                    data-testid="input-campaign"
                  />
                </div>
                <div>
                  <Label htmlFor="term">Term</Label>
                  <Input
                    id="term"
                    value={newUrl.term}
                    onChange={(e) => setNewUrl({ ...newUrl, term: e.target.value })}
                    placeholder="red_dress"
                    data-testid="input-term"
                  />
                </div>
                <div>
                  <Label htmlFor="content">Content</Label>
                  <Input
                    id="content"
                    value={newUrl.content}
                    onChange={(e) => setNewUrl({ ...newUrl, content: e.target.value })}
                    placeholder="video_overlay"
                    data-testid="input-content"
                  />
                </div>
              </div>

              <Button 
                onClick={handleCreateUrl}
                disabled={createUrlMutation.isPending}
                className="btn-materialized"
                data-testid="button-create-url"
              >
                {createUrlMutation.isPending ? 'Creating...' : 'Create URL'}
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
