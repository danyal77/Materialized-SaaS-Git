import { useState, useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { CarouselConfig } from "@shared/schema";
import { Settings, Palette, Type, Layout, PlayCircle } from "lucide-react";

interface CarouselEditorProps {
  videoId: string;
  onSave?: (config: CarouselConfig) => void;
}

export function CarouselEditor({ videoId, onSave }: CarouselEditorProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: config, isLoading } = useQuery({
    queryKey: ["/api/videos", videoId, "carousel-config"],
    enabled: !!videoId,
  });

  const [localConfig, setLocalConfig] = useState<CarouselConfig>({
    position: "bottom-center",
    buttonText: "Shop Now",
    typography: {
      fontFamily: "Aileron",
      fontSize: 14,
      fontWeight: "normal",
      color: "#ffffff",
    },
    style: {
      backgroundColor: "#885646",
      borderRadius: 8,
      buttonShape: "rounded",
      size: "medium",
    },
    behavior: {
      showDuringPlayback: true,
      showOnlyAtEnd: false,
      autoHide: false,
      hideAfterSeconds: 5,
    },
    productDisplay: {
      showFeaturedImage: true,
      showFeaturedVideo: false,
      maxProducts: 5,
      layoutStyle: "horizontal",
    },
  });

  useEffect(() => {
    if (config) {
      setLocalConfig(config);
    }
  }, [config]);

  const saveMutation = useMutation({
    mutationFn: async (carouselConfig: CarouselConfig) => {
      return apiRequest("PUT", `/api/videos/${videoId}/carousel-config`, carouselConfig);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/videos", videoId, "carousel-config"] });
      toast({
        title: "Configuration Saved",
        description: "Your carousel settings have been updated successfully.",
      });
      onSave?.(localConfig);
    },
    onError: (error) => {
      toast({
        title: "Save Failed",
        description: "Failed to save carousel configuration. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSave = () => {
    saveMutation.mutate(localConfig);
  };

  const updateConfig = (section: keyof CarouselConfig, field: string, value: any) => {
    setLocalConfig(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value,
      },
    }));
  };

  if (isLoading) {
    return (
      <div className="space-y-4" data-testid="carousel-editor-loading">
        <div className="h-6 bg-[#dcd5cf] dark:bg-[#eeeae3] animate-pulse rounded" />
        <div className="h-32 bg-[#dcd5cf] dark:bg-[#eeeae3] animate-pulse rounded" />
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="carousel-editor">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-white flex items-center gap-2">
          <Settings className="h-5 w-5 text-[#885646]" />
          Product Carousel Configuration
        </h3>
        <Button 
          onClick={handleSave} 
          disabled={saveMutation.isPending}
          className="bg-[#885646] hover:bg-[#7a4d3c] text-white"
          data-testid="button-save-config"
        >
          {saveMutation.isPending ? "Saving..." : "Save Configuration"}
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Position & Layout */}
        <Card className="bg-[#dcd5cf] dark:bg-[#eeeae3] border-[#885646]">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-black">
              <Layout className="h-4 w-4 text-[#885646]" />
              Position & Layout
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="position" className="text-black">Carousel Position</Label>
              <Select 
                value={localConfig.position} 
                onValueChange={(value) => setLocalConfig(prev => ({ ...prev, position: value as any }))}
              >
                <SelectTrigger data-testid="select-position">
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
            </div>

            <div>
              <Label htmlFor="layoutStyle" className="text-black">Product Layout</Label>
              <Select 
                value={localConfig.productDisplay.layoutStyle} 
                onValueChange={(value) => updateConfig('productDisplay', 'layoutStyle', value)}
              >
                <SelectTrigger data-testid="select-layout">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="horizontal">Horizontal Scroll</SelectItem>
                  <SelectItem value="vertical">Vertical Stack</SelectItem>
                  <SelectItem value="grid">Grid Layout</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="maxProducts" className="text-black">Max Products Displayed</Label>
              <Slider
                value={[localConfig.productDisplay.maxProducts]}
                onValueChange={([value]) => updateConfig('productDisplay', 'maxProducts', value)}
                min={1}
                max={10}
                step={1}
                className="mt-2"
                data-testid="slider-max-products"
              />
              <div className="text-sm text-gray-600 mt-1">
                {localConfig.productDisplay.maxProducts} products
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Typography & Style */}
        <Card className="bg-[#dcd5cf] dark:bg-[#eeeae3] border-[#885646]">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-black">
              <Type className="h-4 w-4 text-[#885646]" />
              Typography & Style
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="buttonText" className="text-black">Button Text</Label>
              <Input
                id="buttonText"
                value={localConfig.buttonText}
                onChange={(e) => setLocalConfig(prev => ({ ...prev, buttonText: e.target.value }))}
                placeholder="Shop Now"
                className="bg-white text-black"
                data-testid="input-button-text"
              />
            </div>

            <div>
              <Label htmlFor="fontSize" className="text-black">Font Size</Label>
              <Slider
                value={[localConfig.typography.fontSize]}
                onValueChange={([value]) => updateConfig('typography', 'fontSize', value)}
                min={10}
                max={24}
                step={1}
                className="mt-2"
                data-testid="slider-font-size"
              />
              <div className="text-sm text-gray-600 mt-1">
                {localConfig.typography.fontSize}px
              </div>
            </div>

            <div>
              <Label htmlFor="fontWeight" className="text-black">Font Weight</Label>
              <Select 
                value={localConfig.typography.fontWeight} 
                onValueChange={(value) => updateConfig('typography', 'fontWeight', value)}
              >
                <SelectTrigger data-testid="select-font-weight">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="normal">Normal</SelectItem>
                  <SelectItem value="bold">Bold</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="textColor" className="text-black">Text Color</Label>
              <Input
                id="textColor"
                type="color"
                value={localConfig.typography.color}
                onChange={(e) => updateConfig('typography', 'color', e.target.value)}
                className="h-10 bg-white"
                data-testid="input-text-color"
              />
            </div>
          </CardContent>
        </Card>

        {/* Button Appearance */}
        <Card className="bg-[#dcd5cf] dark:bg-[#eeeae3] border-[#885646]">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-black">
              <Palette className="h-4 w-4 text-[#885646]" />
              Button Appearance
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="backgroundColor" className="text-black">Background Color</Label>
              <Input
                id="backgroundColor"
                type="color"
                value={localConfig.style.backgroundColor}
                onChange={(e) => updateConfig('style', 'backgroundColor', e.target.value)}
                className="h-10 bg-white"
                data-testid="input-bg-color"
              />
            </div>

            <div>
              <Label htmlFor="buttonShape" className="text-black">Button Shape</Label>
              <Select 
                value={localConfig.style.buttonShape} 
                onValueChange={(value) => updateConfig('style', 'buttonShape', value)}
              >
                <SelectTrigger data-testid="select-button-shape">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="rectangle">Rectangle</SelectItem>
                  <SelectItem value="rounded">Rounded</SelectItem>
                  <SelectItem value="pill">Pill</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="size" className="text-black">Button Size</Label>
              <Select 
                value={localConfig.style.size} 
                onValueChange={(value) => updateConfig('style', 'size', value)}
              >
                <SelectTrigger data-testid="select-button-size">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="small">Small</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="large">Large</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="borderRadius" className="text-black">Border Radius</Label>
              <Slider
                value={[localConfig.style.borderRadius]}
                onValueChange={([value]) => updateConfig('style', 'borderRadius', value)}
                min={0}
                max={20}
                step={1}
                className="mt-2"
                data-testid="slider-border-radius"
              />
              <div className="text-sm text-gray-600 mt-1">
                {localConfig.style.borderRadius}px
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Behavior Settings */}
        <Card className="bg-[#dcd5cf] dark:bg-[#eeeae3] border-[#885646]">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-black">
              <PlayCircle className="h-4 w-4 text-[#885646]" />
              Behavior Settings
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <Label htmlFor="showDuringPlayback" className="text-black">Show During Playback</Label>
              <Switch
                id="showDuringPlayback"
                checked={localConfig.behavior.showDuringPlayback}
                onCheckedChange={(checked) => updateConfig('behavior', 'showDuringPlayback', checked)}
                data-testid="switch-show-during-playback"
              />
            </div>

            <div className="flex items-center justify-between">
              <Label htmlFor="showOnlyAtEnd" className="text-black">Show Only at End</Label>
              <Switch
                id="showOnlyAtEnd"
                checked={localConfig.behavior.showOnlyAtEnd}
                onCheckedChange={(checked) => updateConfig('behavior', 'showOnlyAtEnd', checked)}
                data-testid="switch-show-only-at-end"
              />
            </div>

            <div className="flex items-center justify-between">
              <Label htmlFor="autoHide" className="text-black">Auto Hide</Label>
              <Switch
                id="autoHide"
                checked={localConfig.behavior.autoHide}
                onCheckedChange={(checked) => updateConfig('behavior', 'autoHide', checked)}
                data-testid="switch-auto-hide"
              />
            </div>

            {localConfig.behavior.autoHide && (
              <div>
                <Label htmlFor="hideAfterSeconds" className="text-black">Hide After (seconds)</Label>
                <Slider
                  value={[localConfig.behavior.hideAfterSeconds]}
                  onValueChange={([value]) => updateConfig('behavior', 'hideAfterSeconds', value)}
                  min={1}
                  max={30}
                  step={1}
                  className="mt-2"
                  data-testid="slider-hide-after"
                />
                <div className="text-sm text-gray-600 mt-1">
                  {localConfig.behavior.hideAfterSeconds} seconds
                </div>
              </div>
            )}

            <Separator />

            <div className="flex items-center justify-between">
              <Label htmlFor="showFeaturedImage" className="text-black">Show Product Images</Label>
              <Switch
                id="showFeaturedImage"
                checked={localConfig.productDisplay.showFeaturedImage}
                onCheckedChange={(checked) => updateConfig('productDisplay', 'showFeaturedImage', checked)}
                data-testid="switch-show-images"
              />
            </div>

            <div className="flex items-center justify-between">
              <Label htmlFor="showFeaturedVideo" className="text-black">Show Product Videos</Label>
              <Switch
                id="showFeaturedVideo"
                checked={localConfig.productDisplay.showFeaturedVideo}
                onCheckedChange={(checked) => updateConfig('productDisplay', 'showFeaturedVideo', checked)}
                data-testid="switch-show-videos"
              />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Preview Section */}
      <Card className="bg-[#dcd5cf] dark:bg-[#eeeae3] border-[#885646]">
        <CardHeader>
          <CardTitle className="text-black">Preview</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="bg-gray-900 rounded-lg p-4 h-64 relative overflow-hidden" data-testid="carousel-preview">
            <div className="text-white text-sm mb-2">Video Player Preview</div>
            <div 
              className={`absolute ${getPositionClass(localConfig.position)} flex items-center gap-2 p-2 rounded-lg transition-all duration-300`}
              style={{
                backgroundColor: localConfig.style.backgroundColor,
                borderRadius: `${localConfig.style.borderRadius}px`,
              }}
            >
              {localConfig.productDisplay.showFeaturedImage && (
                <div className="w-8 h-8 bg-gray-300 rounded flex-shrink-0" />
              )}
              <button
                className={`px-3 py-1 text-sm font-${localConfig.typography.fontWeight} transition-all duration-200 hover:opacity-90 ${getSizeClass(localConfig.style.size)} ${getShapeClass(localConfig.style.buttonShape)}`}
                style={{
                  color: localConfig.typography.color,
                  fontSize: `${localConfig.typography.fontSize}px`,
                  fontFamily: localConfig.typography.fontFamily,
                }}
                data-testid="preview-button"
              >
                {localConfig.buttonText}
              </button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function getPositionClass(position: string): string {
  const positions: Record<string, string> = {
    'bottom-left': 'bottom-4 left-4',
    'bottom-center': 'bottom-4 left-1/2 transform -translate-x-1/2',
    'bottom-right': 'bottom-4 right-4',
    'top-left': 'top-4 left-4',
    'top-center': 'top-4 left-1/2 transform -translate-x-1/2',
    'top-right': 'top-4 right-4',
    'center': 'top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2',
  };
  return positions[position] || positions['bottom-center'];
}

function getSizeClass(size: string): string {
  const sizes: Record<string, string> = {
    'small': 'px-2 py-1 text-xs',
    'medium': 'px-3 py-1 text-sm',
    'large': 'px-4 py-2 text-base',
  };
  return sizes[size] || sizes['medium'];
}

function getShapeClass(shape: string): string {
  const shapes: Record<string, string> = {
    'rectangle': 'rounded-none',
    'rounded': 'rounded',
    'pill': 'rounded-full',
  };
  return shapes[shape] || shapes['rounded'];
}