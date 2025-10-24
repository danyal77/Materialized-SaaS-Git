import { useState, useEffect } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { carouselConfigSchema, type CarouselConfig } from "@shared/schema";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Save, Palette } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";

interface PerProductCarouselEditorProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  videoProductId: string;
  videoId: string;
  productName: string;
  existingConfig?: Partial<CarouselConfig>;
}

export default function PerProductCarouselEditor({
  isOpen,
  onOpenChange,
  videoProductId,
  videoId,
  productName,
  existingConfig,
}: PerProductCarouselEditorProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<CarouselConfig>({
    resolver: zodResolver(carouselConfigSchema),
    defaultValues: carouselConfigSchema.parse({}),
    mode: "onChange",
  });

  // Load existing config when dialog opens
  useEffect(() => {
    if (isOpen && existingConfig) {
      form.reset(carouselConfigSchema.parse(existingConfig));
    } else if (isOpen && !existingConfig) {
      form.reset(carouselConfigSchema.parse({}));
    }
  }, [isOpen, existingConfig, form]);

  // Save mutation
  const saveMutation = useMutation({
    mutationFn: async (data: CarouselConfig) => {
      return await apiRequest('PUT', `/api/video-products/${videoProductId}/carousel-override`, data);
    },
    onSuccess: () => {
      // Invalidate the overlays query to refresh data
      queryClient.invalidateQueries({ queryKey: [`/api/videos/${videoId}/overlays`] });
      queryClient.invalidateQueries({ queryKey: ['/api/videos'] });
      toast({
        title: "Saved",
        description: "Product carousel styling updated successfully.",
      });
      onOpenChange(false);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to save carousel styling.",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (data: CarouselConfig) => {
    saveMutation.mutate(data);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Palette className="w-5 h-5" />
            Customize Product Carousel - {productName}
          </DialogTitle>
          <DialogDescription>
            Override carousel appearance for this specific product in your video.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
          {/* Button Text */}
          <div className="space-y-3">
            <h3 className="font-medium text-sm">Button Text</h3>
            <div className="space-y-2">
              <Label htmlFor="buttonText">Call-to-Action Button</Label>
              <Controller
                name="buttonText"
                control={form.control}
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger id="buttonText" data-testid="select-button-text">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Shop Now">Shop Now</SelectItem>
                      <SelectItem value="BUY NOW">BUY NOW</SelectItem>
                      <SelectItem value="PRE-ORDER">PRE-ORDER</SelectItem>
                      <SelectItem value="BOOK">BOOK</SelectItem>
                      <SelectItem value="LEARN MORE">LEARN MORE</SelectItem>
                      <SelectItem value="Get Started">Get Started</SelectItem>
                      <SelectItem value="View Details">View Details</SelectItem>
                      <SelectItem value="Add to Cart">Add to Cart</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="customButtonText">Or enter custom text</Label>
              <Controller
                name="buttonText"
                control={form.control}
                render={({ field }) => (
                  <Input
                    id="customButtonText"
                    placeholder="Custom button text"
                    {...field}
                    data-testid="input-custom-button-text"
                  />
                )}
              />
            </div>
          </div>

          {/* Typography */}
          <div className="space-y-3">
            <h3 className="font-medium text-sm">Typography</h3>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label htmlFor="fontFamily">Font</Label>
                <Controller
                  name="fontFamily"
                  control={form.control}
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger id="fontFamily" data-testid="select-font">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Lacquer">Lacquer</SelectItem>
                        <SelectItem value="Aileron">Aileron</SelectItem>
                        <SelectItem value="Raleway">Raleway</SelectItem>
                        <SelectItem value="League Spartan">League Spartan</SelectItem>
                        <SelectItem value="Anton">Anton</SelectItem>
                        <SelectItem value="Space Grotesk">Space Grotesk</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="fontSize">Font Size (px)</Label>
                <Controller
                  name="fontSize"
                  control={form.control}
                  render={({ field }) => (
                    <Input
                      id="fontSize"
                      type="number"
                      min={8}
                      max={72}
                      {...field}
                      onChange={(e) => field.onChange(parseInt(e.target.value))}
                      data-testid="input-font-size"
                    />
                  )}
                />
              </div>
            </div>
          </div>

          {/* Colors */}
          <div className="space-y-3">
            <h3 className="font-medium text-sm">Colors</h3>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label htmlFor="primaryColor">Primary Color</Label>
                <Controller
                  name="primaryColor"
                  control={form.control}
                  render={({ field }) => (
                    <div className="flex gap-2">
                      <input
                        type="color"
                        {...field}
                        className="w-12 h-10 rounded cursor-pointer"
                        data-testid="input-primary-color"
                      />
                      <Input
                        value={field.value}
                        onChange={field.onChange}
                        placeholder="#000000"
                      />
                    </div>
                  )}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="backgroundColor">Background Color</Label>
                <Controller
                  name="backgroundColor"
                  control={form.control}
                  render={({ field }) => (
                    <div className="flex gap-2">
                      <input
                        type="color"
                        {...field}
                        className="w-12 h-10 rounded cursor-pointer"
                        data-testid="input-background-color"
                      />
                      <Input
                        value={field.value}
                        onChange={field.onChange}
                        placeholder="#FFFFFF"
                      />
                    </div>
                  )}
                />
              </div>
            </div>
          </div>

          {/* Animations */}
          <div className="space-y-3">
            <h3 className="font-medium text-sm">Animations</h3>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label htmlFor="animationType">Animation Type</Label>
                <Controller
                  name="animationType"
                  control={form.control}
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger id="animationType" data-testid="select-animation">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">None</SelectItem>
                        <SelectItem value="fade">Fade In</SelectItem>
                        <SelectItem value="slide">Slide In</SelectItem>
                        <SelectItem value="zoom">Zoom In</SelectItem>
                        <SelectItem value="bounce">Bounce</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="animationDuration">Duration (ms)</Label>
                <Controller
                  name="animationDuration"
                  control={form.control}
                  render={({ field }) => (
                    <Input
                      id="animationDuration"
                      type="number"
                      min={0}
                      max={3000}
                      step={100}
                      {...field}
                      onChange={(e) => field.onChange(parseInt(e.target.value))}
                      data-testid="input-animation-duration"
                    />
                  )}
                />
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              data-testid="button-cancel"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={saveMutation.isPending}
              data-testid="button-save-carousel"
            >
              <Save className="w-4 h-4 mr-2" />
              {saveMutation.isPending ? "Saving..." : "Save Styling"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
