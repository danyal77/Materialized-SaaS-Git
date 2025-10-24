import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { carouselConfigSchema, type CarouselConfig } from "@shared/schema";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { useToast } from "@/hooks/use-toast";
import { Save, RefreshCw } from "lucide-react";
import { apiRequest } from "@lib/queryClient";

interface ProductCarouselEditorProps {
  videoId?: string; // If provided, shows per-video settings
}

export default function ProductCarouselEditor({ videoId }: ProductCarouselEditorProps) {
  const [activeTab, setActiveTab] = useState<"global" | "video">("global");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch global carousel settings
  const { data: globalSettings, isLoading: loadingGlobal } = useQuery({
    queryKey: ['/api/carousel/global'],
    enabled: true,
  });

  // Fetch per-video settings if videoId is provided
  const { data: videoSettings, isLoading: loadingVideo } = useQuery({
    queryKey: ['/api/videos', videoId, 'carousel-config'],
    enabled: !!videoId,
  });

  // Initialize form with defaults
  const form = useForm<CarouselConfig>({
    resolver: zodResolver(carouselConfigSchema),
    defaultValues: carouselConfigSchema.parse({}),
    mode: "onChange",
  });

  // Load settings into form when data is fetched
  useEffect(() => {
    if (activeTab === "global" && globalSettings?.settings) {
      const parsed = carouselConfigSchema.parse(globalSettings.settings);
      form.reset(parsed);
    } else if (activeTab === "video" && videoSettings) {
      const parsed = carouselConfigSchema.parse(videoSettings);
      form.reset(parsed);
    } else if (activeTab === "global" && !loadingGlobal && !globalSettings) {
      // No global settings exist yet, use defaults
      form.reset(carouselConfigSchema.parse({}));
    }
  }, [globalSettings, videoSettings, activeTab, loadingGlobal, form]);

  // Handle tab changes - reload appropriate data
  const handleTabChange = (newTab: "global" | "video") => {
    setActiveTab(newTab);
    // Form will be reset in the useEffect above
  };

  // Save global settings mutation
  const saveGlobalMutation = useMutation({
    mutationFn: async (data: CarouselConfig) => {
      return apiRequest('/api/carousel/global', {
        method: 'POST',
        body: JSON.stringify(data),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/carousel/global'] });
      toast({
        title: "Settings saved",
        description: "Global carousel settings have been updated successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to save global carousel settings.",
        variant: "destructive",
      });
    },
  });

  // Save per-video settings mutation
  const saveVideoMutation = useMutation({
    mutationFn: async (data: CarouselConfig) => {
      if (!videoId) throw new Error("Video ID is required");
      return apiRequest(`/api/videos/${videoId}/carousel-config`, {
        method: 'PUT',
        body: JSON.stringify(data),
      });
    },
    onSuccess: () => {
      if (videoId) {
        queryClient.invalidateQueries({ queryKey: ['/api/videos', videoId, 'carousel-config'] });
      }
      toast({
        title: "Settings saved",
        description: "Video carousel settings have been updated successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to save video carousel settings.",
        variant: "destructive",
      });
    },
  });

  const handleSave = () => {
    const data = form.getValues();
    if (activeTab === "global") {
      saveGlobalMutation.mutate(data);
    } else {
      saveVideoMutation.mutate(data);
    }
  };

  const handleReset = () => {
    if (activeTab === "global" && globalSettings?.settings) {
      form.reset(carouselConfigSchema.parse(globalSettings.settings));
    } else if (activeTab === "video" && videoSettings) {
      form.reset(carouselConfigSchema.parse(videoSettings));
    } else {
      form.reset(carouselConfigSchema.parse({}));
    }
    toast({
      title: "Reset",
      description: "Form has been reset to saved values.",
    });
  };

  // Button text presets
  const buttonTextPresets = ["Shop Now", "BUY NOW", "PRE-ORDER", "BOOK", "LEARN MORE", "Get Started", "View Details"];

  const isSaving = saveGlobalMutation.isPending || saveVideoMutation.isPending;

  if (loadingGlobal || (videoId && loadingVideo)) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center p-12">
          <RefreshCw className="w-6 h-6 animate-spin" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Product Carousel Editor</CardTitle>
        <CardDescription>
          Customize the appearance and behavior of product carousels in your videos
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs value={activeTab} onValueChange={(val) => handleTabChange(val as "global" | "video")}>
          <TabsList className="grid w-full grid-cols-2" data-testid="carousel-editor-tabs">
            <TabsTrigger value="global" data-testid="tab-global-settings">Global Settings</TabsTrigger>
            <TabsTrigger value="video" disabled={!videoId} data-testid="tab-video-settings">
              Per-Video Settings
            </TabsTrigger>
          </TabsList>

          <TabsContent value="global" className="space-y-6 mt-6">
            <p className="text-sm text-muted-foreground">
              These settings will be applied to all new videos by default
            </p>
            <CarouselStyleControls form={form} buttonTextPresets={buttonTextPresets} />
          </TabsContent>

          <TabsContent value="video" className="space-y-6 mt-6">
            {videoId ? (
              <>
                <p className="text-sm text-muted-foreground">
                  Customize carousel settings for this specific video
                </p>
                <CarouselStyleControls form={form} buttonTextPresets={buttonTextPresets} />
              </>
            ) : (
              <p className="text-sm text-muted-foreground">
                Select a video to customize per-video carousel settings
              </p>
            )}
          </TabsContent>
        </Tabs>

        <div className="flex gap-2 mt-6 pt-6 border-t">
          <Button
            onClick={handleSave}
            disabled={isSaving}
            className="flex-1"
            data-testid="button-save-carousel-settings"
          >
            {isSaving ? (
              <>
                <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="w-4 h-4 mr-2" />
                Save Settings
              </>
            )}
          </Button>
          <Button
            onClick={handleReset}
            variant="outline"
            disabled={isSaving}
            data-testid="button-reset-carousel-settings"
          >
            Reset to Defaults
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

// Carousel Style Controls Component
function CarouselStyleControls({ form, buttonTextPresets }: { form: any; buttonTextPresets: string[] }) {
  return (
    <Accordion type="multiple" className="w-full" defaultValue={["typography", "colors", "layout"]}>
      {/* Typography Section */}
      <AccordionItem value="typography">
        <AccordionTrigger data-testid="accordion-typography">Typography</AccordionTrigger>
        <AccordionContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="fontFamily">Font Family</Label>
              <Controller
                name="typography.fontFamily"
                control={form.control}
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger id="fontFamily" data-testid="select-font-family">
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
              <Label htmlFor="fontSize">Font Size: {form.watch("typography.fontSize")}px</Label>
              <Controller
                name="typography.fontSize"
                control={form.control}
                render={({ field }) => (
                  <Slider
                    id="fontSize"
                    min={10}
                    max={32}
                    step={1}
                    value={[field.value]}
                    onValueChange={(val) => field.onChange(val[0])}
                    data-testid="slider-font-size"
                  />
                )}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Font Styles</Label>
            <div className="flex gap-4">
              <Controller
                name="typography.fontStyle.bold"
                control={form.control}
                render={({ field }) => (
                  <div className="flex items-center gap-2">
                    <Switch
                      id="bold"
                      checked={field.value}
                      onCheckedChange={field.onChange}
                      data-testid="switch-font-bold"
                    />
                    <Label htmlFor="bold">Bold</Label>
                  </div>
                )}
              />

              <Controller
                name="typography.fontStyle.italic"
                control={form.control}
                render={({ field }) => (
                  <div className="flex items-center gap-2">
                    <Switch
                      id="italic"
                      checked={field.value}
                      onCheckedChange={field.onChange}
                      data-testid="switch-font-italic"
                    />
                    <Label htmlFor="italic">Italic</Label>
                  </div>
                )}
              />

              <Controller
                name="typography.fontStyle.underline"
                control={form.control}
                render={({ field }) => (
                  <div className="flex items-center gap-2">
                    <Switch
                      id="underline"
                      checked={field.value}
                      onCheckedChange={field.onChange}
                      data-testid="switch-font-underline"
                    />
                    <Label htmlFor="underline">Underline</Label>
                  </div>
                )}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="textColor">Text Color</Label>
            <Controller
              name="typography.color"
              control={form.control}
              render={({ field }) => (
                <Input
                  id="textColor"
                  type="color"
                  value={field.value}
                  onChange={field.onChange}
                  className="h-10"
                  data-testid="input-text-color"
                />
              )}
            />
          </div>
        </AccordionContent>
      </AccordionItem>

      {/* Colors and Background Section */}
      <AccordionItem value="colors">
        <AccordionTrigger data-testid="accordion-colors">Colors & Background</AccordionTrigger>
        <AccordionContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="bgColor">Background Color</Label>
              <Controller
                name="style.backgroundColor"
                control={form.control}
                render={({ field }) => (
                  <Input
                    id="bgColor"
                    type="color"
                    value={field.value}
                    onChange={field.onChange}
                    className="h-10"
                    data-testid="input-bg-color"
                  />
                )}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="bgOpacity">
                Background Opacity: {(form.watch("style.backgroundOpacity") * 100).toFixed(0)}%
              </Label>
              <Controller
                name="style.backgroundOpacity"
                control={form.control}
                render={({ field }) => (
                  <Slider
                    id="bgOpacity"
                    min={0}
                    max={1}
                    step={0.1}
                    value={[field.value]}
                    onValueChange={(val) => field.onChange(val[0])}
                    data-testid="slider-bg-opacity"
                  />
                )}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="borderColor">Border Color</Label>
              <Controller
                name="style.borderColor"
                control={form.control}
                render={({ field }) => (
                  <Input
                    id="borderColor"
                    type="color"
                    value={field.value}
                    onChange={field.onChange}
                    className="h-10"
                    data-testid="input-border-color"
                  />
                )}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="borderWidth">Border Width: {form.watch("style.borderWidth")}px</Label>
              <Controller
                name="style.borderWidth"
                control={form.control}
                render={({ field }) => (
                  <Slider
                    id="borderWidth"
                    min={0}
                    max={10}
                    step={1}
                    value={[field.value]}
                    onValueChange={(val) => field.onChange(val[0])}
                    data-testid="slider-border-width"
                  />
                )}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="borderRadius">Corner Radius: {form.watch("style.borderRadius")}px</Label>
            <Controller
              name="style.borderRadius"
              control={form.control}
              render={({ field }) => (
                <Slider
                  id="borderRadius"
                  min={0}
                  max={50}
                  step={1}
                  value={[field.value]}
                  onValueChange={(val) => field.onChange(val[0])}
                  data-testid="slider-border-radius"
                />
              )}
            />
          </div>
        </AccordionContent>
      </AccordionItem>

      {/* Spacing Section */}
      <AccordionItem value="spacing">
        <AccordionTrigger data-testid="accordion-spacing">Spacing</AccordionTrigger>
        <AccordionContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="btnThumbnailPadding">
              Button-Thumbnail Padding: {form.watch("spacing.buttonThumbnailPadding")}px
            </Label>
            <Controller
              name="spacing.buttonThumbnailPadding"
              control={form.control}
              render={({ field }) => (
                <Slider
                  id="btnThumbnailPadding"
                  min={0}
                  max={50}
                  step={1}
                  value={[field.value]}
                  onValueChange={(val) => field.onChange(val[0])}
                  data-testid="slider-button-padding"
                />
              )}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="productGap">Product Gap: {form.watch("spacing.productGap")}px</Label>
            <Controller
              name="spacing.productGap"
              control={form.control}
              render={({ field }) => (
                <Slider
                  id="productGap"
                  min={0}
                  max={50}
                  step={1}
                  value={[field.value]}
                  onValueChange={(val) => field.onChange(val[0])}
                  data-testid="slider-product-gap"
                />
              )}
            />
          </div>
        </AccordionContent>
      </AccordionItem>

      {/* Animations Section */}
      <AccordionItem value="animations">
        <AccordionTrigger data-testid="accordion-animations">Animations & Effects</AccordionTrigger>
        <AccordionContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="btnTextAnim">Button Text Animation</Label>
              <Controller
                name="animations.buttonTextAnimation"
                control={form.control}
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger id="btnTextAnim" data-testid="select-button-text-animation">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">None</SelectItem>
                      <SelectItem value="typewriter">Typewriter</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="btnEffect">Button Effect</Label>
              <Controller
                name="animations.buttonEffect"
                control={form.control}
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger id="btnEffect" data-testid="select-button-effect">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">None</SelectItem>
                      <SelectItem value="glow">Glow</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
            </div>
          </div>

          {form.watch("animations.buttonEffect") === "glow" && (
            <div className="space-y-2">
              <Label htmlFor="glowColor">Glow Color</Label>
              <Controller
                name="animations.glowColor"
                control={form.control}
                render={({ field }) => (
                  <Input
                    id="glowColor"
                    type="color"
                    value={field.value}
                    onChange={field.onChange}
                    className="h-10"
                    data-testid="input-glow-color"
                  />
                )}
              />
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="carouselAnim">Carousel Animation</Label>
            <Controller
              name="animations.carouselAnimation"
              control={form.control}
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger id="carouselAnim" data-testid="select-carousel-animation">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">None</SelectItem>
                    <SelectItem value="hover">Hover</SelectItem>
                    <SelectItem value="flicker">Flicker</SelectItem>
                    <SelectItem value="bounce">Bounce</SelectItem>
                    <SelectItem value="float">Float</SelectItem>
                    <SelectItem value="pulse">Pulse</SelectItem>
                  </SelectContent>
                </Select>
              )}
            />
          </div>
        </AccordionContent>
      </AccordionItem>

      {/* Layout & Position Section */}
      <AccordionItem value="layout">
        <AccordionTrigger data-testid="accordion-layout">Layout & Position</AccordionTrigger>
        <AccordionContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="position">Position</Label>
              <Controller
                name="position"
                control={form.control}
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger id="position" data-testid="select-position">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="bottom-left">Bottom Left</SelectItem>
                      <SelectItem value="bottom-center">Bottom Center</SelectItem>
                      <SelectItem value="bottom-right">Bottom Right</SelectItem>
                      <SelectItem value="top-left">Top Left</SelectItem>
                      <SelectItem value="top-center">Top Center</SelectItem>
                      <SelectItem value="top-right">Top Right</SelectItem>
                      <SelectItem value="center">Center</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="layout">Layout Style</Label>
              <Controller
                name="layout"
                control={form.control}
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger id="layout" data-testid="select-layout">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="horizontal">Horizontal</SelectItem>
                      <SelectItem value="vertical">Vertical</SelectItem>
                      <SelectItem value="grid">Grid</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="buttonShape">Button Shape</Label>
            <Controller
              name="style.buttonShape"
              control={form.control}
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger id="buttonShape" data-testid="select-button-shape">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="rectangle">Rectangle</SelectItem>
                    <SelectItem value="rounded">Rounded</SelectItem>
                    <SelectItem value="pill">Pill</SelectItem>
                  </SelectContent>
                </Select>
              )}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="size">Size</Label>
            <Controller
              name="style.size"
              control={form.control}
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger id="size" data-testid="select-size">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="small">Small</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="large">Large</SelectItem>
                  </SelectContent>
                </Select>
              )}
            />
          </div>
        </AccordionContent>
      </AccordionItem>

      {/* Button Text Section */}
      <AccordionItem value="button-text">
        <AccordionTrigger data-testid="accordion-button-text">Button Text</AccordionTrigger>
        <AccordionContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="buttonText">Custom Button Text</Label>
            <Controller
              name="buttonText"
              control={form.control}
              render={({ field }) => (
                <Input
                  id="buttonText"
                  value={field.value}
                  onChange={field.onChange}
                  placeholder="Enter custom button text"
                  data-testid="input-button-text"
                />
              )}
            />
          </div>

          <div className="space-y-2">
            <Label>Presets</Label>
            <div className="flex flex-wrap gap-2">
              {buttonTextPresets.map((preset) => (
                <Button
                  key={preset}
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => form.setValue("buttonText", preset)}
                  data-testid={`preset-${preset.toLowerCase().replace(/\s+/g, '-')}`}
                >
                  {preset}
                </Button>
              ))}
            </div>
          </div>
        </AccordionContent>
      </AccordionItem>

      {/* Product Display Section */}
      <AccordionItem value="product-display">
        <AccordionTrigger data-testid="accordion-product-display">Product Display</AccordionTrigger>
        <AccordionContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Controller
              name="productDisplay.showFeaturedImage"
              control={form.control}
              render={({ field }) => (
                <div className="flex items-center gap-2">
                  <Switch
                    id="showFeaturedImage"
                    checked={field.value}
                    onCheckedChange={field.onChange}
                    data-testid="switch-show-image"
                  />
                  <Label htmlFor="showFeaturedImage">Show Featured Image</Label>
                </div>
              )}
            />

            <Controller
              name="productDisplay.showFeaturedVideo"
              control={form.control}
              render={({ field }) => (
                <div className="flex items-center gap-2">
                  <Switch
                    id="showFeaturedVideo"
                    checked={field.value}
                    onCheckedChange={field.onChange}
                    data-testid="switch-show-video"
                  />
                  <Label htmlFor="showFeaturedVideo">Show Featured Video</Label>
                </div>
              )}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="maxProducts">Max Products: {form.watch("productDisplay.maxProducts")}</Label>
            <Controller
              name="productDisplay.maxProducts"
              control={form.control}
              render={({ field }) => (
                <Slider
                  id="maxProducts"
                  min={1}
                  max={10}
                  step={1}
                  value={[field.value]}
                  onValueChange={(val) => field.onChange(val[0])}
                  data-testid="slider-max-products"
                />
              )}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="thumbnailSize">Thumbnail Size</Label>
            <Controller
              name="productDisplay.thumbnailSize"
              control={form.control}
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger id="thumbnailSize" data-testid="select-thumbnail-size">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="small">Small</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="large">Large</SelectItem>
                  </SelectContent>
                </Select>
              )}
            />
          </div>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
