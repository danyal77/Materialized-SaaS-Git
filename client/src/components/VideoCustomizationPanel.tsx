import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Upload, Palette, Type, Square, Sparkles, Image as ImageIcon } from "lucide-react";
import type { CarouselConfig } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

interface VideoCustomizationPanelProps {
  carouselConfig: CarouselConfig;
  onConfigChange: (config: CarouselConfig) => void;
}

export default function VideoCustomizationPanel({ carouselConfig, onConfigChange }: VideoCustomizationPanelProps) {
  const [uploading, setUploading] = useState(false);
  const { toast } = useToast();

  const handleLogoUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file size (5MB max)
    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: "File too large",
        description: "Logo must be less than 5MB",
        variant: "destructive",
      });
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("logo", file);

      const response = await fetch("/api/videos/upload-logo", {
        method: "POST",
        body: formData,
        credentials: "include",
      });

      if (!response.ok) {
        throw new Error("Upload failed");
      }

      const data = await response.json();
      
      // Update carousel config with logo URL
      onConfigChange({
        ...carouselConfig,
        branding: {
          logoUrl: data.logoUrl,
          logoPosition: carouselConfig.branding?.logoPosition || "top-right",
          logoSize: carouselConfig.branding?.logoSize || 60,
          logoOpacity: carouselConfig.branding?.logoOpacity || 1,
        },
      });

      toast({
        title: "Success",
        description: "Brand logo uploaded successfully",
      });
    } catch (error) {
      console.error("Logo upload error:", error);
      toast({
        title: "Upload failed",
        description: "Failed to upload logo. Please try again.",
        variant: "destructive",
      });
    } finally {
      setUploading(false);
    }
  };

  const updateBranding = (key: string, value: any) => {
    onConfigChange({
      ...carouselConfig,
      branding: {
        logoUrl: carouselConfig.branding?.logoUrl,
        logoPosition: carouselConfig.branding?.logoPosition || "top-right",
        logoSize: carouselConfig.branding?.logoSize || 60,
        logoOpacity: carouselConfig.branding?.logoOpacity || 1,
        [key]: value,
      },
    });
  };

  const updatePlayerBorder = (key: string, value: any) => {
    onConfigChange({
      ...carouselConfig,
      playerBorder: {
        enabled: carouselConfig.playerBorder?.enabled || false,
        width: carouselConfig.playerBorder?.width || 0,
        color: carouselConfig.playerBorder?.color || "#000000",
        radius: carouselConfig.playerBorder?.radius || 0,
        style: carouselConfig.playerBorder?.style || "solid",
        [key]: value,
      },
    });
  };

  const updateTypography = (key: string, value: any) => {
    onConfigChange({
      ...carouselConfig,
      typography: {
        ...carouselConfig.typography,
        [key]: value,
      },
    });
  };

  const updateStyle = (key: string, value: any) => {
    onConfigChange({
      ...carouselConfig,
      style: {
        ...carouselConfig.style,
        [key]: value,
      },
    });
  };

  return (
    <Card className="border-gray-200" data-testid="video-customization-panel">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Palette className="w-5 h-5" />
          Video Customization
        </CardTitle>
        <p className="text-sm text-gray-600">
          Customize video player appearance and branding
        </p>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="branding" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="branding" data-testid="tab-branding">
              <ImageIcon className="w-4 h-4 mr-2" />
              Branding
            </TabsTrigger>
            <TabsTrigger value="borders" data-testid="tab-borders">
              <Square className="w-4 h-4 mr-2" />
              Borders
            </TabsTrigger>
            <TabsTrigger value="text" data-testid="tab-text">
              <Type className="w-4 h-4 mr-2" />
              Text Effects
            </TabsTrigger>
            <TabsTrigger value="transparency" data-testid="tab-transparency">
              <Sparkles className="w-4 h-4 mr-2" />
              Effects
            </TabsTrigger>
          </TabsList>

          {/* Branding Tab */}
          <TabsContent value="branding" className="space-y-6">
            <div>
              <Label htmlFor="logo-upload" className="text-sm font-medium">
                Brand Logo
              </Label>
              <div className="mt-2 space-y-4">
                <div className="flex items-center gap-4">
                  <Button
                    variant="outline"
                    onClick={() => document.getElementById("logo-upload")?.click()}
                    disabled={uploading}
                    data-testid="upload-logo-button"
                  >
                    <Upload className="w-4 h-4 mr-2" />
                    {uploading ? "Uploading..." : "Upload Logo"}
                  </Button>
                  <input
                    id="logo-upload"
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleLogoUpload}
                    data-testid="logo-file-input"
                  />
                  {carouselConfig.branding?.logoUrl && (
                    <img
                      src={carouselConfig.branding.logoUrl}
                      alt="Current logo"
                      className="h-12 w-auto"
                      data-testid="current-logo-preview"
                    />
                  )}
                </div>

                {carouselConfig.branding?.logoUrl && (
                  <>
                    <div>
                      <Label className="text-sm">Logo Position</Label>
                      <Select
                        value={carouselConfig.branding.logoPosition}
                        onValueChange={(value) => updateBranding("logoPosition", value)}
                      >
                        <SelectTrigger data-testid="logo-position-select">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="top-left">Top Left</SelectItem>
                          <SelectItem value="top-right">Top Right</SelectItem>
                          <SelectItem value="bottom-left">Bottom Left</SelectItem>
                          <SelectItem value="bottom-right">Bottom Right</SelectItem>
                          <SelectItem value="center">Center</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label className="text-sm">
                        Logo Size: {carouselConfig.branding.logoSize}px
                      </Label>
                      <Slider
                        value={[carouselConfig.branding.logoSize]}
                        onValueChange={([value]) => updateBranding("logoSize", value)}
                        min={20}
                        max={200}
                        step={5}
                        data-testid="logo-size-slider"
                      />
                    </div>

                    <div>
                      <Label className="text-sm">
                        Logo Opacity: {Math.round(carouselConfig.branding.logoOpacity * 100)}%
                      </Label>
                      <Slider
                        value={[carouselConfig.branding.logoOpacity * 100]}
                        onValueChange={([value]) => updateBranding("logoOpacity", value / 100)}
                        min={0}
                        max={100}
                        step={5}
                        data-testid="logo-opacity-slider"
                      />
                    </div>
                  </>
                )}
              </div>
            </div>
          </TabsContent>

          {/* Borders Tab */}
          <TabsContent value="borders" className="space-y-6">
            <div>
              <Label className="text-sm">Enable Player Border</Label>
              <div className="flex items-center gap-2 mt-2">
                <input
                  type="checkbox"
                  checked={carouselConfig.playerBorder?.enabled || false}
                  onChange={(e) => updatePlayerBorder("enabled", e.target.checked)}
                  className="w-4 h-4"
                  data-testid="border-enabled-checkbox"
                />
                <span className="text-sm text-gray-600">Add border around video player</span>
              </div>
            </div>

            {carouselConfig.playerBorder?.enabled && (
              <>
                <div>
                  <Label className="text-sm">
                    Border Width: {carouselConfig.playerBorder.width}px
                  </Label>
                  <Slider
                    value={[carouselConfig.playerBorder.width]}
                    onValueChange={([value]) => updatePlayerBorder("width", value)}
                    min={0}
                    max={20}
                    step={1}
                    data-testid="border-width-slider"
                  />
                </div>

                <div>
                  <Label htmlFor="border-color" className="text-sm">Border Color</Label>
                  <Input
                    id="border-color"
                    type="color"
                    value={carouselConfig.playerBorder.color}
                    onChange={(e) => updatePlayerBorder("color", e.target.value)}
                    className="w-full h-10"
                    data-testid="border-color-input"
                  />
                </div>

                <div>
                  <Label className="text-sm">
                    Border Radius: {carouselConfig.playerBorder.radius}px
                  </Label>
                  <Slider
                    value={[carouselConfig.playerBorder.radius]}
                    onValueChange={([value]) => updatePlayerBorder("radius", value)}
                    min={0}
                    max={50}
                    step={1}
                    data-testid="border-radius-slider"
                  />
                </div>

                <div>
                  <Label className="text-sm">Border Style</Label>
                  <Select
                    value={carouselConfig.playerBorder.style}
                    onValueChange={(value) => updatePlayerBorder("style", value)}
                  >
                    <SelectTrigger data-testid="border-style-select">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="solid">Solid</SelectItem>
                      <SelectItem value="dashed">Dashed</SelectItem>
                      <SelectItem value="dotted">Dotted</SelectItem>
                      <SelectItem value="double">Double</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </>
            )}
          </TabsContent>

          {/* Text Effects Tab */}
          <TabsContent value="text" className="space-y-6">
            <div>
              <Label className="text-sm">Text Effect</Label>
              <Select
                value={carouselConfig.typography.textEffect || "none"}
                onValueChange={(value) => updateTypography("textEffect", value)}
              >
                <SelectTrigger data-testid="text-effect-select">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">None</SelectItem>
                  <SelectItem value="glow">Glow</SelectItem>
                  <SelectItem value="backlit">Backlit</SelectItem>
                  <SelectItem value="neon">Neon</SelectItem>
                  <SelectItem value="shimmer">Shimmer</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {carouselConfig.typography.textEffect && carouselConfig.typography.textEffect !== "none" && (
              <>
                <div>
                  <Label htmlFor="effect-color" className="text-sm">Effect Color</Label>
                  <Input
                    id="effect-color"
                    type="color"
                    value={carouselConfig.typography.textEffectColor || "#ffffff"}
                    onChange={(e) => updateTypography("textEffectColor", e.target.value)}
                    className="w-full h-10"
                    data-testid="effect-color-input"
                  />
                </div>

                <div>
                  <Label className="text-sm">
                    Effect Intensity: {carouselConfig.typography.textEffectIntensity || 50}%
                  </Label>
                  <Slider
                    value={[carouselConfig.typography.textEffectIntensity || 50]}
                    onValueChange={([value]) => updateTypography("textEffectIntensity", value)}
                    min={0}
                    max={100}
                    step={5}
                    data-testid="effect-intensity-slider"
                  />
                </div>
              </>
            )}
          </TabsContent>

          {/* Transparency & Effects Tab */}
          <TabsContent value="transparency" className="space-y-6">
            <div>
              <Label className="text-sm">
                Background Opacity: {Math.round((carouselConfig.style?.backgroundOpacity || 0.9) * 100)}%
              </Label>
              <Slider
                value={[(carouselConfig.style?.backgroundOpacity || 0.9) * 100]}
                onValueChange={([value]) => updateStyle("backgroundOpacity", value / 100)}
                min={0}
                max={100}
                step={5}
                data-testid="background-opacity-slider"
              />
            </div>

            <div>
              <Label className="text-sm">
                Overlay Opacity: {Math.round((carouselConfig.style?.overlayOpacity || 1) * 100)}%
              </Label>
              <Slider
                value={[(carouselConfig.style?.overlayOpacity || 1) * 100]}
                onValueChange={([value]) => updateStyle("overlayOpacity", value / 100)}
                min={0}
                max={100}
                step={5}
                data-testid="overlay-opacity-slider"
              />
            </div>

            <div>
              <Label className="text-sm">
                Background Blur: {carouselConfig.style?.blurAmount || 0}px
              </Label>
              <Slider
                value={[carouselConfig.style?.blurAmount || 0]}
                onValueChange={([value]) => updateStyle("blurAmount", value)}
                min={0}
                max={20}
                step={1}
                data-testid="blur-amount-slider"
              />
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
