import { useQuery } from "@tanstack/react-query";
import { useState, useEffect } from "react";
import { Link } from "wouter";
import { 
  Code, 
  Copy, 
  ExternalLink, 
  Eye, 
  Settings,
  Monitor,
  Smartphone,
  Tablet
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import VideoPlayer from "@/components/VideoPlayer";
import { useToast } from "@/hooks/use-toast";
import type { Video } from "@shared/schema";

interface UserTrackingData {
  referralCode?: string;
  affiliateTrackingId?: string;
  defaultUtmSource?: string;
  defaultUtmMedium?: string;
  defaultUtmCampaign?: string;
  commissionRate?: string;
}

export default function EmbedGenerator() {
  const [selectedVideoId, setSelectedVideoId] = useState<string>("");
  const [embedConfig, setEmbedConfig] = useState({
    width: "800",
    height: "450",
    affiliateId: "",
    showBranding: true,
    autoplay: false,
    showControls: true,
    utmSource: "embed",
    utmMedium: "iframe",
    utmCampaign: "",
  });
  const [previewDevice, setPreviewDevice] = useState<"desktop" | "tablet" | "mobile">("desktop");
  const [embedCode, setEmbedCode] = useState("");
  const [embedUrl, setEmbedUrl] = useState("");

  const { toast } = useToast();

  const { data: videos } = useQuery<Video[]>({
    queryKey: ['/api/videos'],
  });

  const { data: affiliates } = useQuery<any[]>({
    queryKey: ['/api/affiliates'],
  });

  // Fetch user tracking data for auto-populating embed defaults
  const { data: userTrackingData } = useQuery<UserTrackingData>({
    queryKey: ['/api/user/tracking-data'],
  });

  const selectedVideo = videos?.find((v: Video) => v.id === selectedVideoId);

  // Auto-populate embed config with user tracking data when available
  useEffect(() => {
    if (userTrackingData) {
      setEmbedConfig(prevConfig => ({
        ...prevConfig,
        affiliateId: userTrackingData.affiliateTrackingId || userTrackingData.referralCode || prevConfig.affiliateId,
        utmSource: userTrackingData.defaultUtmSource || prevConfig.utmSource,
        utmMedium: userTrackingData.defaultUtmMedium || prevConfig.utmMedium,
        utmCampaign: userTrackingData.defaultUtmCampaign || `embed_${new Date().toISOString().slice(0, 10)}`,
      }));
    }
  }, [userTrackingData]);

  const generateEmbedCode = async () => {
    if (!selectedVideoId) {
      toast({
        title: "Error",
        description: "Please select a video first.",
        variant: "destructive",
      });
      return;
    }

    try {
      const response = await fetch('/api/embed/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          videoId: selectedVideoId,
          width: parseInt(embedConfig.width),
          height: parseInt(embedConfig.height),
          affiliateId: embedConfig.affiliateId || undefined,
          showBranding: embedConfig.showBranding,
          autoplay: embedConfig.autoplay,
          showControls: embedConfig.showControls,
          utmSource: embedConfig.utmSource,
          utmMedium: embedConfig.utmMedium,
          utmCampaign: embedConfig.utmCampaign || undefined,
        }),
      });

      if (!response.ok) throw new Error('Failed to generate embed code');
      
      const data = await response.json();
      setEmbedCode(data.embedCode);
      setEmbedUrl(data.embedUrl);

      toast({
        title: "Success",
        description: "Embed code generated successfully!",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to generate embed code.",
        variant: "destructive",
      });
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text).then(() => {
      toast({
        title: "Copied",
        description: "Embed code copied to clipboard!",
      });
    });
  };

  const getDevicePreviewSize = () => {
    switch (previewDevice) {
      case "mobile":
        return { width: "320px", height: "180px" };
      case "tablet":
        return { width: "480px", height: "270px" };
      default:
        return { width: embedConfig.width + "px", height: embedConfig.height + "px" };
    }
  };

  return (
    <div className="min-h-screen bg-section">
      {/* Navigation Header */}
      <nav className="bg-section-contrast border-b border-gray-200 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-8">
            <Link href="/" className="flex items-center space-x-3">
              <img 
                src="data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHZpZXdCb3g9IjAgMCA0MCA0MCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3Qgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiBmaWxsPSIjMDAwMDAwIi8+Cjx0ZXh0IHg9IjIwIiB5PSIyNCIgZm9udC1mYW1pbHk9IkFpbGVyb24iIGZvbnQtc2l6ZT0iOCIgZmlsbD0iI2ZmZmZmZiIgdGV4dC1hbmNob3I9Im1pZGRsZSI+TTwvdGV4dD4KPHN2Zz4K" 
                alt="Materialized Logo" 
                className="w-10 h-10"
                data-testid="logo"
              />
              <span className="text-xl font-heading font-semibold text-gray-900">MATERIALIZED</span>
            </Link>
            
            <div className="hidden md:flex space-x-6">
              <Link href="/" className="text-gray-600 hover:text-brand-brown transition-colors" data-testid="nav-dashboard">Dashboard</Link>
              <Link href="/videos" className="text-gray-600 hover:text-brand-brown transition-colors" data-testid="nav-videos">Videos</Link>
              <Link href="/products" className="text-gray-600 hover:text-brand-brown transition-colors" data-testid="nav-products">Products</Link>
              <Link href="/analytics" className="text-gray-600 hover:text-brand-brown transition-colors" data-testid="nav-analytics">Analytics</Link>
              <Link href="/affiliates" className="text-gray-600 hover:text-brand-brown transition-colors" data-testid="nav-affiliates">Affiliates</Link>
            </div>
          </div>
          
          <div className="w-8 h-8 bg-gray-300 rounded-full" data-testid="user-avatar"></div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-4xl lg:text-5xl font-black text-gray-900" data-testid="page-title">Embed Code Generator</h1>
          <p className="text-gray-600">Generate branded embed codes for your video commerce content</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Configuration Panel */}
          <div className="space-y-6">
            <Card data-testid="embed-configuration">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Settings className="text-brand-brown mr-2 h-5 w-5" />
                  Embed Configuration
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Video Selection */}
                <div>
                  <Label className="text-sm font-medium text-gray-700 mb-2 block">Video Selection</Label>
                  <Select value={selectedVideoId} onValueChange={setSelectedVideoId}>
                    <SelectTrigger data-testid="select-video">
                      <SelectValue placeholder="Select a video..." />
                    </SelectTrigger>
                    <SelectContent>
                      {videos?.map((video: Video) => (
                        <SelectItem key={video.id} value={video.id}>
                          {video.title}
                        </SelectItem>
                      )) || (
                        <SelectItem value="" disabled>No videos available</SelectItem>
                      )}
                    </SelectContent>
                  </Select>
                </div>

                {/* Dimensions */}
                <div>
                  <Label className="text-sm font-medium text-gray-700 mb-2 block">Player Size</Label>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label className="text-xs text-gray-600">Width (px)</Label>
                      <Input
                        type="number"
                        value={embedConfig.width}
                        onChange={(e) => setEmbedConfig({ ...embedConfig, width: e.target.value })}
                        data-testid="input-width"
                      />
                    </div>
                    <div>
                      <Label className="text-xs text-gray-600">Height (px)</Label>
                      <Input
                        type="number"
                        value={embedConfig.height}
                        onChange={(e) => setEmbedConfig({ ...embedConfig, height: e.target.value })}
                        data-testid="input-height"
                      />
                    </div>
                  </div>
                </div>

                {/* Affiliate Tracking */}
                <div>
                  <Label className="text-sm font-medium text-gray-700 mb-2 block">Affiliate Tracking</Label>
                  <Select 
                    value={embedConfig.affiliateId} 
                    onValueChange={(value) => setEmbedConfig({ ...embedConfig, affiliateId: value })}
                  >
                    <SelectTrigger data-testid="select-affiliate">
                      <SelectValue placeholder="Select affiliate partner (optional)" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">No affiliate tracking</SelectItem>
                      {affiliates?.map((affiliate: any) => (
                        <SelectItem key={affiliate.id} value={affiliate.id}>
                          {affiliate.name} - {affiliate.type === "talent" ? "10%" : "2%"}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* UTM Parameters */}
                <div className="space-y-3">
                  <Label className="text-sm font-medium text-gray-700">UTM Tracking</Label>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label className="text-xs text-gray-600">Source</Label>
                      <Input
                        value={embedConfig.utmSource}
                        onChange={(e) => setEmbedConfig({ ...embedConfig, utmSource: e.target.value })}
                        data-testid="input-utm-source"
                      />
                    </div>
                    <div>
                      <Label className="text-xs text-gray-600">Medium</Label>
                      <Input
                        value={embedConfig.utmMedium}
                        onChange={(e) => setEmbedConfig({ ...embedConfig, utmMedium: e.target.value })}
                        data-testid="input-utm-medium"
                      />
                    </div>
                  </div>
                  <div>
                    <Label className="text-xs text-gray-600">Campaign</Label>
                    <Input
                      value={embedConfig.utmCampaign}
                      onChange={(e) => setEmbedConfig({ ...embedConfig, utmCampaign: e.target.value })}
                      placeholder="Optional campaign name"
                      data-testid="input-utm-campaign"
                    />
                  </div>
                </div>

                {/* Player Options */}
                <div className="space-y-4">
                  <Label className="text-sm font-medium text-gray-700">Player Options</Label>
                  
                  <div className="flex items-center space-x-3">
                    <Checkbox
                      id="showBranding"
                      checked={embedConfig.showBranding}
                      onCheckedChange={(checked) => setEmbedConfig({ ...embedConfig, showBranding: !!checked })}
                      data-testid="checkbox-branding"
                    />
                    <Label htmlFor="showBranding" className="text-sm text-gray-700">
                      Show Materialized branding
                    </Label>
                  </div>

                  <div className="flex items-center space-x-3">
                    <Checkbox
                      id="showControls"
                      checked={embedConfig.showControls}
                      onCheckedChange={(checked) => setEmbedConfig({ ...embedConfig, showControls: !!checked })}
                      data-testid="checkbox-controls"
                    />
                    <Label htmlFor="showControls" className="text-sm text-gray-700">
                      Show player controls
                    </Label>
                  </div>

                  <div className="flex items-center space-x-3">
                    <Checkbox
                      id="autoplay"
                      checked={embedConfig.autoplay}
                      onCheckedChange={(checked) => setEmbedConfig({ ...embedConfig, autoplay: !!checked })}
                      data-testid="checkbox-autoplay"
                    />
                    <Label htmlFor="autoplay" className="text-sm text-gray-700">
                      Enable autoplay
                    </Label>
                  </div>
                </div>

                <Button 
                  onClick={generateEmbedCode}
                  className="w-full btn-materialized"
                  data-testid="button-generate"
                >
                  Generate Embed Code
                </Button>
              </CardContent>
            </Card>

            {/* Generated Code */}
            {embedCode && (
              <Card data-testid="generated-code">
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <div className="flex items-center">
                      <Code className="text-brand-brown mr-2 h-5 w-5" />
                      Generated Embed Code
                    </div>
                    <div className="flex space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => copyToClipboard(embedCode)}
                        data-testid="button-copy"
                      >
                        <Copy className="w-4 h-4 mr-1" />
                        Copy
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => window.open(embedUrl, '_blank')}
                        data-testid="button-preview"
                      >
                        <ExternalLink className="w-4 h-4 mr-1" />
                        Preview
                      </Button>
                    </div>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <Textarea
                    value={embedCode}
                    readOnly
                    rows={8}
                    className="font-mono text-sm bg-gray-900 text-green-400 border-0"
                    data-testid="embed-code-textarea"
                  />
                  
                  <div className="mt-4 bg-brand-lighter p-4 rounded-lg">
                    <h4 className="font-medium text-gray-900 mb-2">Tracking Features</h4>
                    <ul className="text-sm text-gray-600 space-y-1">
                      <li>• Automatic UTM parameter tracking</li>
                      <li>• Click-through analytics</li>
                      <li>• Commission attribution</li>
                      <li>• View duration metrics</li>
                    </ul>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Preview Panel */}
          <div className="space-y-6">
            <Card data-testid="embed-preview">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <div className="flex items-center">
                    <Eye className="text-brand-brown mr-2 h-5 w-5" />
                    Embed Preview
                  </div>
                  <div className="flex items-center space-x-2">
                    <Button
                      variant={previewDevice === "desktop" ? "default" : "outline"}
                      size="sm"
                      onClick={() => setPreviewDevice("desktop")}
                      data-testid="preview-desktop"
                    >
                      <Monitor className="w-4 h-4" />
                    </Button>
                    <Button
                      variant={previewDevice === "tablet" ? "default" : "outline"}
                      size="sm"
                      onClick={() => setPreviewDevice("tablet")}
                      data-testid="preview-tablet"
                    >
                      <Tablet className="w-4 h-4" />
                    </Button>
                    <Button
                      variant={previewDevice === "mobile" ? "default" : "outline"}
                      size="sm"
                      onClick={() => setPreviewDevice("mobile")}
                      data-testid="preview-mobile"
                    >
                      <Smartphone className="w-4 h-4" />
                    </Button>
                  </div>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="bg-gray-100 p-4 rounded-lg flex items-center justify-center min-h-[400px]">
                  {selectedVideo ? (
                    <div 
                      className="border border-gray-300 bg-white rounded overflow-hidden shadow-lg"
                      style={getDevicePreviewSize()}
                    >
                      <VideoPlayer
                        video={selectedVideo}
                        showBranding={embedConfig.showBranding}
                        className="w-full h-full"
                        data-testid="preview-player"
                      />
                    </div>
                  ) : (
                    <div className="text-center text-gray-500">
                      <Monitor className="h-16 w-16 mx-auto mb-4 opacity-50" />
                      <p className="text-lg mb-2">Select a video to see preview</p>
                      <p className="text-sm">Choose a video from the configuration panel</p>
                    </div>
                  )}
                </div>

                {selectedVideo && (
                  <div className="mt-4 flex items-center justify-between text-sm text-gray-600">
                    <div>
                      <Badge variant="outline" className="mr-2">
                        {previewDevice.charAt(0).toUpperCase() + previewDevice.slice(1)}
                      </Badge>
                      Preview: {embedConfig.width} × {embedConfig.height}
                    </div>
                    <div>
                      {embedConfig.showBranding ? "Branded" : "Unbranded"}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Embed Instructions */}
            <Card data-testid="embed-instructions">
              <CardHeader>
                <CardTitle>How to Use</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 text-sm text-gray-600">
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">1. Configure Your Video</h4>
                  <p>Select a video and customize the player settings, dimensions, and tracking parameters.</p>
                </div>
                
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">2. Generate Embed Code</h4>
                  <p>Click "Generate Embed Code" to create the HTML code for your video player.</p>
                </div>
                
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">3. Add to Your Website</h4>
                  <p>Copy the generated code and paste it into your website where you want the video to appear.</p>
                </div>
                
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">4. Track Performance</h4>
                  <p>Monitor views, clicks, and conversions through your analytics dashboard.</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
