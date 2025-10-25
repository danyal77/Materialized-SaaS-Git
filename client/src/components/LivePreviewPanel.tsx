import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Monitor, Smartphone, Tablet } from "lucide-react";
import type { Video, CarouselConfig } from "@shared/schema";

interface LivePreviewPanelProps {
  video: Video | null;
  carouselConfig?: CarouselConfig;
  products?: any[];
}

type DeviceView = "desktop" | "tablet" | "mobile";

const deviceDimensions = {
  desktop: {
    width: "100%",
    height: "600px",
    label: "Desktop",
    icon: Monitor,
    maxWidth: "1200px"
  },
  tablet: {
    width: "768px",
    height: "1024px",
    label: "iPad",
    icon: Tablet,
    maxWidth: "768px"
  },
  mobile: {
    width: "375px",
    height: "667px",
    label: "iPhone",
    icon: Smartphone,
    maxWidth: "375px"
  }
};

export default function LivePreviewPanel({ video, carouselConfig, products = [] }: LivePreviewPanelProps) {
  const [deviceView, setDeviceView] = useState<DeviceView>("desktop");

  const currentDevice = deviceDimensions[deviceView];

  // Generate border styles from player border config
  const getPlayerBorderStyle = () => {
    if (!carouselConfig?.playerBorder?.enabled) return {};
    
    const border = carouselConfig.playerBorder;
    return {
      border: `${border.width}px ${border.style} ${border.color}`,
      borderRadius: `${border.radius}px`,
    };
  };

  // Generate logo position styles
  const getLogoPositionStyle = () => {
    if (!carouselConfig?.branding?.logoUrl) return {};
    
    const logo = carouselConfig.branding;
    const baseStyle: any = {
      position: "absolute",
      width: `${logo.logoSize}px`,
      opacity: logo.logoOpacity,
      zIndex: 10,
    };

    switch (logo.logoPosition) {
      case "top-left":
        return { ...baseStyle, top: "20px", left: "20px" };
      case "top-right":
        return { ...baseStyle, top: "20px", right: "20px" };
      case "bottom-left":
        return { ...baseStyle, bottom: "80px", left: "20px" };
      case "bottom-right":
        return { ...baseStyle, bottom: "80px", right: "20px" };
      case "center":
        return { ...baseStyle, top: "50%", left: "50%", transform: "translate(-50%, -50%)" };
      default:
        return { ...baseStyle, top: "20px", right: "20px" };
    }
  };

  // Generate text effect styles
  const getTextEffectStyle = () => {
    if (!carouselConfig?.typography?.textEffect || carouselConfig.typography.textEffect === "none") {
      return {};
    }

    const effect = carouselConfig.typography.textEffect;
    const color = carouselConfig.typography.textEffectColor || "#ffffff";
    const intensity = (carouselConfig.typography.textEffectIntensity || 50) / 100;

    switch (effect) {
      case "glow":
        return {
          textShadow: `0 0 ${10 * intensity}px ${color}, 0 0 ${20 * intensity}px ${color}`,
        };
      case "backlit":
        return {
          textShadow: `0 0 ${5 * intensity}px rgba(255,255,255,${intensity}), 0 ${2 * intensity}px ${4 * intensity}px rgba(0,0,0,0.3)`,
          filter: `brightness(${1 + intensity * 0.5})`,
        };
      case "neon":
        return {
          textShadow: `0 0 ${5 * intensity}px ${color}, 0 0 ${10 * intensity}px ${color}, 0 0 ${15 * intensity}px ${color}, 0 0 ${20 * intensity}px ${color}`,
          color: color,
          fontWeight: "bold",
        };
      case "shimmer":
        return {
          background: `linear-gradient(90deg, ${color} 0%, #ffffff ${50 * intensity}%, ${color} 100%)`,
          backgroundSize: "200% auto",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
          animation: "shimmer 3s linear infinite",
        };
      default:
        return {};
    }
  };

  // Generate carousel container styles
  const getCarouselContainerStyle = () => {
    if (!carouselConfig) return {};

    const style: any = {
      backgroundColor: carouselConfig.style?.backgroundColor || "#404040",
      opacity: carouselConfig.style?.backgroundOpacity || 0.9,
      borderRadius: `${carouselConfig.style?.borderRadius || 8}px`,
    };

    if (carouselConfig.style?.borderWidth) {
      style.border = `${carouselConfig.style.borderWidth}px solid ${carouselConfig.style.borderColor || "#ffffff"}`;
    }

    if (carouselConfig.style?.blurAmount) {
      style.backdropFilter = `blur(${carouselConfig.style.blurAmount}px)`;
    }

    return style;
  };

  return (
    <Card className="border-gray-200" data-testid="live-preview-panel">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              Live Preview
              <Badge variant="secondary" className="bg-green-100 text-green-800 border-green-300">
                Real-time
              </Badge>
            </CardTitle>
            <p className="text-sm text-gray-600 mt-1">
              Preview how your video will look on different devices
            </p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {/* Device Toggle Buttons */}
        <div className="flex gap-2 mb-6" data-testid="device-toggle-buttons">
          {Object.entries(deviceDimensions).map(([key, device]) => {
            const Icon = device.icon;
            const isActive = deviceView === key;
            return (
              <Button
                key={key}
                variant={isActive ? "default" : "outline"}
                size="sm"
                onClick={() => setDeviceView(key as DeviceView)}
                className={isActive ? "bg-[#404040] hover:bg-[#303030]" : ""}
                data-testid={`device-toggle-${key}`}
              >
                <Icon className="w-4 h-4 mr-2" />
                {device.label}
              </Button>
            );
          })}
        </div>

        {/* Device Frame */}
        <div className="flex justify-center items-center bg-gray-100 rounded-lg p-8 min-h-[400px]" data-testid="device-frame">
          <div
            style={{
              width: currentDevice.maxWidth,
              maxWidth: "100%",
              transition: "all 0.3s ease",
            }}
          >
            {/* Video Player Container */}
            <div
              className="relative bg-black rounded-lg overflow-hidden shadow-2xl"
              style={{
                ...getPlayerBorderStyle(),
                aspectRatio: deviceView === "mobile" ? "9/16" : "16/9",
              }}
              data-testid="video-player-container"
            >
              {/* Brand Logo Overlay */}
              {carouselConfig?.branding?.logoUrl && (
                <img
                  src={carouselConfig.branding.logoUrl}
                  alt="Brand Logo"
                  style={getLogoPositionStyle()}
                  data-testid="brand-logo-overlay"
                />
              )}

              {/* Video Element */}
              {video?.objectPath ? (
                <video
                  src={video.objectPath}
                  controls
                  className="w-full h-full object-cover"
                  data-testid="preview-video-element"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-white bg-gray-800">
                  <div className="text-center">
                    <Monitor className="w-16 h-16 mx-auto mb-4 opacity-50" />
                    <p className="text-lg">No video selected</p>
                    <p className="text-sm text-gray-400 mt-2">Upload a video to see the preview</p>
                  </div>
                </div>
              )}

              {/* Product Carousel Preview */}
              {products.length > 0 && (
                <div
                  className="absolute bottom-0 left-0 right-0 p-4"
                  style={{ zIndex: 20 }}
                  data-testid="carousel-preview"
                >
                  <div
                    className="p-4 rounded-lg"
                    style={getCarouselContainerStyle()}
                  >
                    <div className="flex gap-3 overflow-x-auto">
                      {products.slice(0, carouselConfig?.productDisplay?.maxProducts || 5).map((product, index) => (
                        <div
                          key={product.id || index}
                          className="flex-shrink-0 bg-white rounded-lg p-3 shadow-md min-w-[120px]"
                          style={{
                            opacity: carouselConfig?.style?.overlayOpacity || 1,
                          }}
                          data-testid={`product-preview-${index}`}
                        >
                          {product.imageUrl && (
                            <img
                              src={product.imageUrl}
                              alt={product.title}
                              className="w-full h-20 object-cover rounded mb-2"
                            />
                          )}
                          <h4
                            className="text-xs font-bold mb-1 truncate"
                            style={getTextEffectStyle()}
                          >
                            {product.title}
                          </h4>
                          <p className="text-xs text-gray-600 mb-2">
                            ${product.price}
                          </p>
                          <Button
                            size="sm"
                            className="w-full text-xs"
                            style={{
                              backgroundColor: carouselConfig?.style?.backgroundColor || "#404040",
                            }}
                          >
                            {carouselConfig?.buttonText || "Shop Now"}
                          </Button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Device Info */}
            <div className="mt-4 text-center text-sm text-gray-600">
              <p data-testid="device-info">
                {currentDevice.label} • {currentDevice.maxWidth} viewport
              </p>
            </div>
          </div>
        </div>

        {/* Style to support shimmer animation */}
        <style>{`
          @keyframes shimmer {
            0% { background-position: -200% center; }
            100% { background-position: 200% center; }
          }
        `}</style>
      </CardContent>
    </Card>
  );
}
