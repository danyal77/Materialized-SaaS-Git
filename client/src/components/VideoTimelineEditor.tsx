import { useState, useRef, useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { 
  Play, 
  Pause, 
  Plus, 
  Trash2, 
  GripVertical,
  Clock,
  MapPin,
  Package,
  ExternalLink,
  Loader2,
  Palette
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import ExternalProductEditor from "./ExternalProductEditor";
import PerProductCarouselEditor from "./PerProductCarouselEditor";
import type { 
  Video, 
  VideoProduct, 
  Product, 
  ExternalProduct
} from "@shared/schema";
import { insertVideoProductSchema } from "@shared/schema";
import { z } from "zod";

// Form validation schema for video overlays
const videoOverlaySchema = z.object({
  videoId: z.string(),
  kind: z.enum(['inventory', 'external']),
  productId: z.string().optional(),
  externalProductId: z.string().optional(),
  startTime: z.number().min(0, "Start time must be non-negative"),
  endTime: z.number().min(0, "End time must be non-negative"),
  xPosition: z.number().min(0).max(100, "X position must be between 0-100%"),
  yPosition: z.number().min(0).max(100, "Y position must be between 0-100%"),
}).refine(data => data.endTime > data.startTime, {
  message: "End time must be after start time",
  path: ["endTime"]
});

type VideoOverlayData = z.infer<typeof videoOverlaySchema>;

interface VideoTimelineEditorProps {
  video: Video;
  className?: string;
}

interface OverlayWithPosition extends VideoProduct {
  isDragging?: boolean;
  dragOffset?: { x: number; y: number };
}

export default function VideoTimelineEditor({
  video,
  className = ""
}: VideoTimelineEditorProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(100); // Default duration
  const [selectedOverlay, setSelectedOverlay] = useState<string | null>(null);
  const [showProductEditor, setShowProductEditor] = useState(false);
  const [overlays, setOverlays] = useState<OverlayWithPosition[]>([]);
  const [draggedOverlay, setDraggedOverlay] = useState<string | null>(null);
  const [carouselEditorOpen, setCarouselEditorOpen] = useState(false);
  const [editingCarousel, setEditingCarousel] = useState<VideoProduct | null>(null);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const timelineRef = useRef<HTMLDivElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  // Fetch existing video overlays
  const { data: videoOverlays = [], isLoading } = useQuery<VideoProduct[]>({
    queryKey: [`/api/videos/${video.id}/overlays`],
  });

  // Fetch inventory products
  const { data: inventoryProducts = [] } = useQuery<Product[]>({
    queryKey: ['/api/products'],
  });

  // Fetch external products
  const { data: externalProducts = [] } = useQuery<ExternalProduct[]>({
    queryKey: ['/api/external-products'],
  });

  // Create overlay mutation
  const createOverlayMutation = useMutation({
    mutationFn: async (data: Partial<VideoOverlayData>) => {
      const response = await apiRequest('POST', `/api/videos/${video.id}/overlays`, data);
      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/videos/${video.id}/overlays`] });
      toast({
        title: "Success",
        description: "Overlay added successfully!",
      });
    },
    onError: () => {
      toast({
        title: "Error", 
        description: "Failed to create overlay. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Update overlay mutation
  const updateOverlayMutation = useMutation({
    mutationFn: async ({ id, ...data }: { id: string } & Partial<VideoOverlayData>) => {
      const response = await apiRequest('PUT', `/api/videos/${video.id}/overlays/${id}`, data);
      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/videos/${video.id}/overlays`] });
      toast({
        title: "Success",
        description: "Overlay updated successfully!",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update overlay. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Delete overlay mutation
  const deleteOverlayMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await apiRequest('DELETE', `/api/videos/${video.id}/overlays/${id}`);
      return response;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/videos/${video.id}/overlays`] });
      toast({
        title: "Success",
        description: "Overlay deleted successfully!",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete overlay. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Video controls
  const togglePlayPause = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      setCurrentTime(videoRef.current.currentTime);
    }
  };

  const handleLoadedMetadata = () => {
    if (videoRef.current) {
      setDuration(videoRef.current.duration);
    }
  };

  const handleTimelineClick = (event: React.MouseEvent<HTMLDivElement>) => {
    if (timelineRef.current && videoRef.current) {
      const rect = timelineRef.current.getBoundingClientRect();
      const clickX = event.clientX - rect.left;
      const percentage = clickX / rect.width;
      const newTime = percentage * duration;
      
      videoRef.current.currentTime = newTime;
      setCurrentTime(newTime);
    }
  };

  const formatTime = (time: number): string => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  // Add overlay at current time
  const addOverlayAtCurrentTime = (product: Product | ExternalProduct, kind: 'inventory' | 'external') => {
    const overlayData: Partial<VideoOverlayData> = {
      videoId: video.id,
      kind,
      startTime: Math.floor(currentTime),
      endTime: Math.floor(currentTime) + 5, // Default 5-second duration
      xPosition: 80, // Default position
      yPosition: 20,
      ...(kind === 'inventory' 
        ? { productId: product.id }
        : { externalProductId: product.id }
      )
    };

    createOverlayMutation.mutate(overlayData);
  };

  // Handle overlay position changes
  const updateOverlayPosition = (overlayId: string, x: number, y: number) => {
    const overlay = overlays.find(o => o.id === overlayId);
    if (overlay) {
      updateOverlayMutation.mutate({
        id: overlayId,
        xPosition: Math.max(0, Math.min(100, x)),
        yPosition: Math.max(0, Math.min(100, y))
      });
    }
  };

  // Handle overlay timing changes  
  const updateOverlayTiming = (overlayId: string, field: 'startTime' | 'endTime', value: number) => {
    const overlay = overlays.find(o => o.id === overlayId);
    if (overlay) {
      const updateData = { ...overlay, [field]: value };
      if ((updateData.startTime ?? 0) >= (updateData.endTime ?? Number.MAX_SAFE_INTEGER)) {
        toast({
          title: "Invalid timing",
          description: "End time must be after start time",
          variant: "destructive",
        });
        return;
      }
      updateOverlayMutation.mutate({ id: overlayId, [field]: value });
    }
  };

  // Get active overlays at current time
  const getActiveOverlays = () => {
    return overlays.filter(overlay => 
      currentTime >= (overlay.startTime ?? 0) && currentTime <= (overlay.endTime ?? Number.MAX_SAFE_INTEGER)
    );
  };

  const getProductDisplayName = (overlay: VideoProduct): string => {
    if (overlay.kind === 'inventory') {
      const product = inventoryProducts.find(p => p.id === overlay.productId);
      return product?.title || `Product ${overlay.productId}`;
    } else {
      const product = externalProducts.find(p => p.id === overlay.externalProductId);
      return product?.title || `External Product ${overlay.externalProductId}`;
    }
  };

  useEffect(() => {
    setOverlays(videoOverlays as OverlayWithPosition[]);
  }, [videoOverlays]);

  return (
    <div className={`space-y-6 ${className}`} data-testid="video-timeline-editor">
      {/* Video Player */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Play className="w-5 h-5" />
            Video Timeline Editor
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {/* Video Preview with Overlays */}
            <div 
              ref={previewRef}
              className="relative bg-black rounded-lg overflow-hidden aspect-video"
              data-testid="video-preview"
            >
              <video
                ref={videoRef}
                className="w-full h-full"
                onTimeUpdate={handleTimeUpdate}
                onLoadedMetadata={handleLoadedMetadata}
                onPlay={() => setIsPlaying(true)}
                onPause={() => setIsPlaying(false)}
                data-testid="video-player"
              >
                <source src={video.objectPath} type="video/mp4" />
                Your browser does not support the video tag.
              </video>

              {/* Overlay Preview */}
              {getActiveOverlays().map(overlay => (
                <div
                  key={overlay.id}
                  className={`absolute bg-blue-500/20 border-2 border-blue-500 rounded p-2 cursor-move ${
                    selectedOverlay === overlay.id ? 'ring-2 ring-yellow-400' : ''
                  }`}
                  style={{
                    left: `${overlay.xPosition ?? 80}%`,
                    top: `${overlay.yPosition ?? 20}%`,
                    transform: 'translate(-50%, -50%)'
                  }}
                  onClick={() => setSelectedOverlay(overlay.id)}
                  data-testid={`overlay-preview-${overlay.id}`}
                >
                  <div className="text-white text-xs font-medium">
                    {overlay.kind === 'inventory' ? <Package className="w-3 h-3" /> : <ExternalLink className="w-3 h-3" />}
                    {getProductDisplayName(overlay)}
                  </div>
                </div>
              ))}
            </div>

            {/* Video Controls */}
            <div className="flex items-center gap-4">
              <Button
                variant="outline"
                size="sm"
                onClick={togglePlayPause}
                data-testid="button-play-pause"
              >
                {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              </Button>
              <span className="text-sm font-mono" data-testid="current-time">
                {formatTime(currentTime)} / {formatTime(duration)}
              </span>
            </div>

            {/* Timeline */}
            <div className="space-y-2">
              <div
                ref={timelineRef}
                className="relative h-8 bg-gray-200 rounded cursor-pointer"
                onClick={handleTimelineClick}
                data-testid="video-timeline"
              >
                {/* Progress bar */}
                <div
                  className="absolute top-0 left-0 h-full bg-blue-500 rounded"
                  style={{ width: `${(currentTime / duration) * 100}%` }}
                />

                {/* Overlay markers */}
                {overlays.map(overlay => {
                  const startPercent = ((overlay.startTime ?? 0) / duration) * 100;
                  const endPercent = ((overlay.endTime ?? duration) / duration) * 100;
                  const widthPercent = endPercent - startPercent;

                  return (
                    <div
                      key={overlay.id}
                      className={`absolute top-1 h-6 rounded text-xs flex items-center px-1 text-white cursor-pointer ${
                        overlay.kind === 'inventory' ? 'bg-green-500' : 'bg-purple-500'
                      } ${selectedOverlay === overlay.id ? 'ring-2 ring-yellow-400' : ''}`}
                      style={{
                        left: `${startPercent}%`,
                        width: `${Math.max(widthPercent, 2)}%`
                      }}
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedOverlay(overlay.id);
                      }}
                      data-testid={`timeline-overlay-${overlay.id}`}
                    >
                      <GripVertical className="w-3 h-3" />
                    </div>
                  );
                })}

                {/* Current time indicator */}
                <div
                  className="absolute top-0 w-0.5 h-full bg-red-500 pointer-events-none"
                  style={{ left: `${(currentTime / duration) * 100}%` }}
                />
              </div>
              
              <div className="text-xs text-gray-500 flex justify-between">
                <span>0:00</span>
                <span>{formatTime(duration)}</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Overlay Management */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Existing Overlays */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <MapPin className="w-5 h-5" />
              Video Overlays ({overlays.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex items-center justify-center py-4">
                <Loader2 className="w-6 h-6 animate-spin" />
                <span className="ml-2">Loading overlays...</span>
              </div>
            ) : overlays.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <MapPin className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>No overlays added yet.</p>
                <p className="text-sm">Add products to the timeline below.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {overlays.map(overlay => (
                  <div
                    key={overlay.id}
                    className={`border rounded-lg p-3 ${
                      selectedOverlay === overlay.id ? 'ring-2 ring-blue-500 bg-blue-50' : ''
                    }`}
                    data-testid={`overlay-item-${overlay.id}`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        {overlay.kind === 'inventory' ? (
                          <Package className="w-4 h-4 text-green-600" />
                        ) : (
                          <ExternalLink className="w-4 h-4 text-purple-600" />
                        )}
                        <span className="font-medium text-sm">
                          {getProductDisplayName(overlay)}
                        </span>
                        <Badge variant={overlay.kind === 'inventory' ? 'default' : 'secondary'}>
                          {overlay.kind}
                        </Badge>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => deleteOverlayMutation.mutate(overlay.id)}
                        disabled={deleteOverlayMutation.isPending}
                        data-testid={`delete-overlay-${overlay.id}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                    
                    <div className="mt-2 space-y-2 text-sm text-gray-600">
                      <div className="flex items-center gap-4">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {formatTime(overlay.startTime ?? 0)} - {formatTime(overlay.endTime ?? duration)}
                        </span>
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3 h-3" />
                          X: {overlay.xPosition ?? 80}%, Y: {overlay.yPosition ?? 20}%
                        </span>
                      </div>
                      
                      {selectedOverlay === overlay.id && (
                        <div className="mt-3 space-y-3 pt-2 border-t">
                          {/* Carousel Styling Button */}
                          <Button
                            variant="outline"
                            size="sm"
                            className="w-full"
                            onClick={() => {
                              setEditingCarousel(overlay);
                              setCarouselEditorOpen(true);
                            }}
                            data-testid={`button-carousel-style-${overlay.id}`}
                          >
                            <Palette className="w-4 h-4 mr-2" />
                            Customize Carousel Styling
                          </Button>

                          {/* Timing Controls */}
                          <div className="space-y-2">
                            <label className="text-xs font-medium">Start Time (seconds)</label>
                            <Slider
                              value={[overlay.startTime ?? 0]}
                              max={duration}
                              step={1}
                              onValueChange={([value]) => 
                                updateOverlayTiming(overlay.id, 'startTime', value)
                              }
                              data-testid={`slider-start-time-${overlay.id}`}
                            />
                          </div>
                          
                          <div className="space-y-2">
                            <label className="text-xs font-medium">End Time (seconds)</label>
                            <Slider
                              value={[overlay.endTime ?? duration]}
                              max={duration}
                              step={1}
                              onValueChange={([value]) => 
                                updateOverlayTiming(overlay.id, 'endTime', value)
                              }
                              data-testid={`slider-end-time-${overlay.id}`}
                            />
                          </div>

                          {/* Position Controls */}
                          <div className="grid grid-cols-2 gap-2">
                            <div className="space-y-1">
                              <label className="text-xs font-medium">X Position (%)</label>
                              <Slider
                                value={[overlay.xPosition ?? 80]}
                                max={100}
                                step={1}
                                onValueChange={([value]) => 
                                  updateOverlayPosition(overlay.id, value, overlay.yPosition ?? 20)
                                }
                                data-testid={`slider-x-position-${overlay.id}`}
                              />
                            </div>
                            <div className="space-y-1">
                              <label className="text-xs font-medium">Y Position (%)</label>
                              <Slider
                                value={[overlay.yPosition ?? 20]}
                                max={100}
                                step={1}
                                onValueChange={([value]) => 
                                  updateOverlayPosition(overlay.id, overlay.xPosition ?? 80, value)
                                }
                                data-testid={`slider-y-position-${overlay.id}`}
                              />
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Product Selection */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center justify-between">
              <span className="flex items-center gap-2">
                <Plus className="w-5 h-5" />
                Add Products to Timeline
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {/* Current Time Display */}
              <div className="text-center p-3 bg-blue-50 rounded-lg">
                <p className="text-sm text-gray-600">Add overlay at current time:</p>
                <p className="font-mono font-bold text-blue-600" data-testid="add-overlay-time">
                  {formatTime(currentTime)}
                </p>
              </div>

              <Separator />

              {/* Inventory Products */}
              <div className="space-y-2">
                <h4 className="font-medium text-sm flex items-center gap-2">
                  <Package className="w-4 h-4 text-green-600" />
                  Inventory Products
                </h4>
                {inventoryProducts.length === 0 ? (
                  <p className="text-sm text-gray-500">No inventory products available.</p>
                ) : (
                  <div className="grid grid-cols-1 gap-2">
                    {inventoryProducts.slice(0, 3).map(product => (
                      <div
                        key={product.id}
                        className="border rounded p-2 hover:bg-gray-50 cursor-pointer"
                        onClick={() => addOverlayAtCurrentTime(product, 'inventory')}
                        data-testid={`add-inventory-${product.id}`}
                      >
                        <div className="flex items-center gap-2">
                          {product.imageUrl && (
                            <img 
                              src={product.imageUrl} 
                              alt={product.title}
                              className="w-8 h-8 object-cover rounded"
                            />
                          )}
                          <div>
                            <p className="text-sm font-medium">{product.title}</p>
                            <p className="text-xs text-gray-500">${product.price}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <Separator />

              {/* External Products */}
              <div className="space-y-2">
                <h4 className="font-medium text-sm flex items-center gap-2">
                  <ExternalLink className="w-4 h-4 text-purple-600" />
                  External Products
                </h4>
                {externalProducts.length === 0 ? (
                  <div className="text-center py-4">
                    <p className="text-sm text-gray-500 mb-2">No external products available.</p>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setShowProductEditor(!showProductEditor)}
                      data-testid="button-show-product-editor"
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Create External Product
                    </Button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-2">
                    {externalProducts.slice(0, 3).map(product => (
                      <div
                        key={product.id}
                        className="border rounded p-2 hover:bg-gray-50 cursor-pointer"
                        onClick={() => addOverlayAtCurrentTime(product, 'external')}
                        data-testid={`add-external-${product.id}`}
                      >
                        <div className="flex items-center gap-2">
                          {product.imageUrl && (
                            <img 
                              src={product.imageUrl} 
                              alt={product.title}
                              className="w-8 h-8 object-cover rounded"
                            />
                          )}
                          <div>
                            <p className="text-sm font-medium">{product.title}</p>
                            <p className="text-xs text-gray-500">
                              {product.currency} {product.price}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setShowProductEditor(!showProductEditor)}
                      className="mt-2"
                      data-testid="button-manage-external-products"
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Manage External Products
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* External Product Editor */}
      {showProductEditor && (
        <ExternalProductEditor
          onProductSelect={(product) => {
            addOverlayAtCurrentTime(product, 'external');
            setShowProductEditor(false);
          }}
        />
      )}

      {/* Per-Product Carousel Editor */}
      {editingCarousel && (
        <PerProductCarouselEditor
          isOpen={carouselEditorOpen}
          onOpenChange={(open) => {
            setCarouselEditorOpen(open);
            if (!open) {
              setEditingCarousel(null);
            }
          }}
          videoProductId={editingCarousel.id}
          videoId={video.id}
          productName={getProductDisplayName(editingCarousel)}
          existingConfig={editingCarousel.carouselOverride || undefined}
        />
      )}
    </div>
  );
}