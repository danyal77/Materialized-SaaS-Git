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
  SortDesc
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
import type { Product, InsertProduct } from "@shared/schema";

export default function ProductInventory() {
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest'>('newest');
  const [newProduct, setNewProduct] = useState<Partial<InsertProduct>>({
    title: "",
    description: "",
    price: "",
    imageUrl: "",
    category: "",
    affiliateUrl: "",
  });
  
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: products, isLoading } = useQuery({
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
        affiliateUrl: "",
      });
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

  const filteredAndSortedProducts = (products || [])
    .filter((product: Product) => {
      const matchesSearch = product.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           (product.description || '').toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = categoryFilter === "all" || product.category === categoryFilter;
      const matchesStatus = statusFilter === "all" || 
                           (statusFilter === "active" && product.isActive) ||
                           (statusFilter === "inactive" && !product.isActive);
      
      return matchesSearch && matchesCategory && matchesStatus;
    })
    .sort((a: Product, b: Product) => {
      const dateA = new Date(a.createdAt || '').getTime();
      const dateB = new Date(b.createdAt || '').getTime();
      return sortBy === 'newest' ? dateB - dateA : dateA - dateB;
    });

  const categories = [...new Set(products?.map((p: Product) => p.category).filter(Boolean))] || [];

  const handleCreateProduct = () => {
    if (!newProduct.title || !newProduct.price) {
      toast({
        title: "Validation Error",
        description: "Please fill in the required fields (title and price).",
        variant: "destructive",
      });
      return;
    }

    createProductMutation.mutate({
      title: newProduct.title,
      description: newProduct.description || "",
      price: newProduct.price,
      imageUrl: newProduct.imageUrl,
      category: newProduct.category,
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
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Page Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900" data-testid="page-title">Product Inventory</h1>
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
                      value={newProduct.category}
                      onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}
                      className="col-span-3"
                      data-testid="input-product-category"
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="imageUrl" className="text-right">Image URL</Label>
                    <Input
                      id="imageUrl"
                      value={newProduct.imageUrl}
                      onChange={(e) => setNewProduct({ ...newProduct, imageUrl: e.target.value })}
                      className="col-span-3"
                      data-testid="input-product-image"
                    />
                  </div>
                  <div className="grid grid-cols-4 items-start gap-4">
                    <Label htmlFor="description" className="text-right pt-2">Description</Label>
                    <Textarea
                      id="description"
                      value={newProduct.description}
                      onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
                      className="col-span-3"
                      data-testid="input-product-description"
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="affiliateUrl" className="text-right">Affiliate URL</Label>
                    <Input
                      id="affiliateUrl"
                      value={newProduct.affiliateUrl}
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
                    disabled={createProductMutation.isPending}
                    data-testid="button-create-product"
                  >
                    {createProductMutation.isPending ? 'Creating...' : 'Create Product'}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>

            <Button variant="outline" data-testid="button-sync-api">
              <RefreshCw className="w-4 h-4 mr-2" />
              Sync API
            </Button>
          </div>
        </div>

        {/* Search and Filters */}
        <Card className="mb-8">
          <CardContent className="p-6">
            <div className="flex items-center justify-between space-x-4">
              <div className="flex items-center space-x-4 flex-1">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                  <Input
                    placeholder="Search products..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                    data-testid="search-products"
                  />
                </div>
                
                <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                  <SelectTrigger className="w-48" data-testid="filter-category">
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
                  <SelectTrigger className="w-32" data-testid="filter-status">
                    <SelectValue placeholder="All Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                  </SelectContent>
                </Select>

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
                      
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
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
      </div>
    </div>
  );
}
