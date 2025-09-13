import { useState, useRef, useEffect } from "react";
import { Play, Pause, Volume2, Maximize } from "lucide-react";
import { Button } from "@/components/ui/button";
import ProductOverlay from "./ProductOverlay";
import DynamicProductCarousel from "./DynamicProductCarousel";
import type { Video, VideoProduct } from "@shared/schema";

interface VideoPlayerProps {
  video: Video;
  videoProducts?: VideoProduct[];
  onProductClick?: (productId: string) => void;
  showBranding?: boolean;
  showDynamicCarousel?: boolean;
  className?: string;
}

export default function VideoPlayer({ 
  video, 
  videoProducts = [], 
  onProductClick, 
  showBranding = true,
  showDynamicCarousel = true,
  className = ""
}: VideoPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [showControls, setShowControls] = useState(true);
  const videoRef = useRef<HTMLVideoElement>(null);
  const timeoutRef = useRef<NodeJS.Timeout>();

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const updateTime = () => setCurrentTime(video.currentTime);
    const updateDuration = () => setDuration(video.duration);

    video.addEventListener('timeupdate', updateTime);
    video.addEventListener('loadedmetadata', updateDuration);

    return () => {
      video.removeEventListener('timeupdate', updateTime);
      video.removeEventListener('loadedmetadata', updateDuration);
    };
  }, []);

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;

    if (isPlaying) {
      video.pause();
    } else {
      video.play();
    }
    setIsPlaying(!isPlaying);
  };

  const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const video = videoRef.current;
    if (!video) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const width = rect.width;
    const newTime = (clickX / width) * duration;
    
    video.currentTime = newTime;
    setCurrentTime(newTime);
  };

  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const handleMouseMove = () => {
    setShowControls(true);
    clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => {
      if (isPlaying) setShowControls(false);
    }, 3000);
  };

  const visibleProducts = videoProducts.filter(vp => {
    if (!vp.startTime || !vp.endTime) return true;
    return currentTime >= vp.startTime && currentTime <= vp.endTime;
  });

  return (
    <div 
      className={`relative bg-black rounded-lg overflow-hidden aspect-video group ${className}`}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setShowControls(false)}
      data-testid="video-player"
    >
      <video
        ref={videoRef}
        src={video.objectPath}
        className="w-full h-full object-cover"
        onClick={togglePlay}
        data-testid="video-element"
      />

      {/* Product Overlays */}
      {visibleProducts.map((videoProduct) => (
        <ProductOverlay
          key={videoProduct.id}
          videoProduct={videoProduct}
          onClick={onProductClick}
          data-testid={`product-overlay-${videoProduct.id}`}
        />
      ))}

      {/* Dynamic Product Carousel */}
      {showDynamicCarousel && (
        <DynamicProductCarousel
          video={video}
          currentTime={currentTime}
          isVisible={showControls}
          onProductClick={onProductClick}
          className="animate-fade-in-carousel"
        />
      )}

      {/* Materialized Branding */}
      {showBranding && (
        <div className="absolute top-4 right-4 bg-black/80 backdrop-blur-sm rounded px-3 py-1">
          <span className="text-white text-xs font-medium">
            Powered by MATERIALIZED
          </span>
        </div>
      )}

      {/* Video Controls */}
      <div 
        className={`absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4 transition-opacity duration-300 ${
          showControls ? 'opacity-100' : 'opacity-0'
        }`}
      >
        {/* Progress Bar */}
        <div 
          className="w-full bg-gray-600 h-1 rounded-full mb-3 cursor-pointer"
          onClick={handleProgressClick}
          data-testid="progress-bar"
        >
          <div 
            className="bg-brand-brown h-1 rounded-full transition-all duration-100"
            style={{ width: `${duration ? (currentTime / duration) * 100 : 0}%` }}
          />
        </div>

        <div className="flex items-center justify-between text-white">
          <div className="flex items-center space-x-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={togglePlay}
              className="text-white hover:text-brand-brown"
              data-testid="play-pause-button"
            >
              {isPlaying ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
            </Button>
            
            <span className="text-sm" data-testid="time-display">
              {formatTime(currentTime)} / {formatTime(duration)}
            </span>
          </div>

          <div className="flex items-center space-x-3">
            <Button
              variant="ghost"
              size="icon"
              className="text-white hover:text-brand-brown"
              data-testid="volume-button"
            >
              <Volume2 className="h-4 w-4" />
            </Button>
            
            <Button
              variant="ghost"
              size="icon"
              className="text-white hover:text-brand-brown"
              data-testid="fullscreen-button"
            >
              <Maximize className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
