import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2, Plus, Save, Trash2, ExternalLink } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { ExternalProduct } from "@shared/schema";
import { insertExternalProductSchema } from "@shared/schema";
import { z } from "zod";

// Form validation schema extending the base schema
const externalProductFormSchema = insertExternalProductSchema.extend({
  price: z.coerce.number().min(0, "Price must be non-negative"),
});

type ExternalProductFormData = z.infer<typeof externalProductFormSchema>;

interface ExternalProductEditorProps {
  onProductSelect?: (product: ExternalProduct) => void;
  selectedProductId?: string;
  className?: string;
}

export default function ExternalProductEditor({
  onProductSelect,
  selectedProductId,
  className = ""
}: ExternalProductEditorProps) {
  const [isCreating, setIsCreating] = useState(false);
  const { toast } = useToast();

  // Fetch existing external products
  const { data: externalProducts = [], isLoading } = useQuery<ExternalProduct[]>({
    queryKey: ['/api/external-products'],
  });

  const form = useForm<ExternalProductFormData>({
    resolver: zodResolver(externalProductFormSchema),
    defaultValues: {
      endpointUrl: "",
      title: "",
      price: 0,
      imageUrl: "",
      buttonText: "Shop Now",
      currency: "USD",
    },
  });

  // Create external product mutation
  const createMutation = useMutation({
    mutationFn: async (data: ExternalProductFormData): Promise<ExternalProduct> => {
      const response = await apiRequest('POST', '/api/external-products', data);
      return await response.json();
    },
    onSuccess: (product: ExternalProduct) => {
      queryClient.invalidateQueries({ queryKey: ['/api/external-products'] });
      setIsCreating(false);
      form.reset();
      toast({
        title: "Success",
        description: "External product created successfully!",
      });
      onProductSelect?.(product);
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to create external product. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Delete external product mutation
  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await apiRequest('DELETE', `/api/external-products/${id}`);
      return response;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/external-products'] });
      toast({
        title: "Success",
        description: "External product deleted successfully!",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to delete external product. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: ExternalProductFormData) => {
    createMutation.mutate(data);
  };

  const handleDelete = (id: string) => {
    if (window.confirm("Are you sure you want to delete this external product?")) {
      deleteMutation.mutate(id);
    }
  };

  const handleProductSelect = (product: ExternalProduct) => {
    onProductSelect?.(product);
  };

  return (
    <div className={`space-y-6 ${className}`} data-testid="external-product-editor">
      {/* Existing External Products */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <ExternalLink className="w-5 h-5" />
            External Products
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-4">
              <Loader2 className="w-6 h-6 animate-spin" />
              <span className="ml-2">Loading products...</span>
            </div>
          ) : externalProducts.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <ExternalLink className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>No external products created yet.</p>
              <p className="text-sm">Create your first external product below.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {externalProducts.map((product) => (
                <div
                  key={product.id}
                  className={`border rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer ${
                    selectedProductId === product.id ? 'ring-2 ring-blue-500 bg-blue-50' : 'hover:bg-gray-50'
                  }`}
                  onClick={() => handleProductSelect(product)}
                  data-testid={`external-product-${product.id}`}
                >
                  <div className="flex items-start gap-3">
                    {product.imageUrl && (
                      <img
                        src={product.imageUrl}
                        alt={product.title}
                        className="w-16 h-16 object-cover rounded"
                        data-testid="external-product-image"
                      />
                    )}
                    <div className="flex-1 min-w-0">
                      <h4 className="font-medium text-gray-900 truncate" data-testid="external-product-title">
                        {product.title}
                      </h4>
                      <p className="text-sm text-gray-600 truncate" data-testid="external-product-url">
                        {product.endpointUrl}
                      </p>
                      <div className="flex items-center justify-between mt-2">
                        <Badge variant="secondary" data-testid="external-product-price">
                          {product.currency || 'USD'} {product.price}
                        </Badge>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDelete(product.id);
                          }}
                          disabled={deleteMutation.isPending}
                          data-testid={`delete-external-product-${product.id}`}
                        >
                          {deleteMutation.isPending ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <Trash2 className="w-4 h-4" />
                          )}
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Create New External Product */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center justify-between">
            <span className="flex items-center gap-2">
              <Plus className="w-5 h-5" />
              Create New External Product
            </span>
            {!isCreating && (
              <Button
                variant="outline"
                onClick={() => setIsCreating(true)}
                data-testid="button-create-new-product"
              >
                <Plus className="w-4 h-4 mr-2" />
                New Product
              </Button>
            )}
          </CardTitle>
        </CardHeader>

        {isCreating && (
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="endpointUrl"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Product URL *</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          placeholder="https://example.com/product"
                          data-testid="input-endpoint-url"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="title"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Product Title *</FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            placeholder="Amazing Product"
                            data-testid="input-title"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="buttonText"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Button Text</FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            placeholder="Shop Now"
                            data-testid="input-button-text"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="price"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Price *</FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            type="number"
                            step="0.01"
                            min="0"
                            placeholder="29.99"
                            data-testid="input-price"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="currency"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Currency</FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            placeholder="USD"
                            data-testid="input-currency"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="imageUrl"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Image URL</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          placeholder="https://example.com/image.jpg"
                          data-testid="input-image-url"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="flex gap-3 pt-4">
                  <Button
                    type="submit"
                    disabled={createMutation.isPending}
                    data-testid="button-save-product"
                  >
                    {createMutation.isPending ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Creating...
                      </>
                    ) : (
                      <>
                        <Save className="w-4 h-4 mr-2" />
                        Create Product
                      </>
                    )}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setIsCreating(false);
                      form.reset();
                    }}
                    data-testid="button-cancel-create"
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        )}
      </Card>
    </div>
  );
}