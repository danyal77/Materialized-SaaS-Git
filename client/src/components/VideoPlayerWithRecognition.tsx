// VideoPlayerWithRecognition.tsx
import React, { useRef, useState, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Zap, Upload } from 'lucide-react';

interface RecognizedProduct {
  id: string;
  name: string;
  category: string;
  confidence: number;
  timestamp: number;
  boundingBox: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
  suggestedProducts: any[];
}

interface VideoPlayerWithRecognitionProps {
  videoUrl: string;
  onProductsRecognized?: (products: RecognizedProduct[]) => void;
}

const VideoPlayerWithRecognition: React.FC<VideoPlayerWithRecognitionProps> = ({ videoUrl, onProductsRecognized }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [recognizing, setRecognizing] = useState(false);

  const captureFrame = useCallback(() => {
    if (!videoRef.current || !canvasRef.current) return null;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');

    if (!ctx) return null;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    ctx.drawImage(video, 0, 0);

    return canvas.toDataURL('image/jpeg', 0.8);
  }, []);

  const recognizeProducts = async () => {
    if (!videoRef.current) return;

    setRecognizing(true);
    try {
      const frameData = captureFrame();
      if (!frameData) return;
      
      const currentTime = videoRef.current.currentTime;

      // Convert base64 to blob for API upload
      const response = await fetch(frameData);
      const blob = await response.blob();

      // Mock recognition results - replace with your actual AI service
      const recognizedProducts = await performObjectRecognition(blob, currentTime);
      
      onProductsRecognized?.(recognizedProducts);
    } catch (error) {
      console.error('Recognition error:', error);
    } finally {
      setRecognizing(false);
    }
  };

  return (
    <div className="relative">
      <video
        ref={videoRef}
        src={videoUrl}
        controls
        className="w-full h-auto"
        crossOrigin="anonymous"
      />
      <canvas ref={canvasRef} className="hidden" />
      
      <Button
        onClick={recognizeProducts}
        disabled={recognizing}
        className="absolute top-4 right-4 bg-violet-600 hover:bg-violet-700 text-white cta-button"
        data-testid="button-ai-recognize"
      >
        <Zap className="w-4 h-4 mr-2" />
        {recognizing ? 'Recognizing...' : 'AI Recognize'}
      </Button>
    </div>
  );
};

// Mock function - replace with your actual AI service call
async function performObjectRecognition(imageBlob: Blob, timestamp: number): Promise<RecognizedProduct[]> {
  // Example using OpenAI Vision API or Google Vision API
  const formData = new FormData();
  formData.append('image', imageBlob);

  try {
    // Replace with your actual AI endpoint
    const response = await fetch('/api/recognize-objects', {
      method: 'POST',
      body: formData,
    });

    const result = await response.json();
    
    return result.detectedObjects?.map((obj: any) => ({
      id: Math.random().toString(36),
      name: obj.name,
      category: obj.category,
      confidence: obj.confidence,
      timestamp: timestamp,
      boundingBox: obj.boundingBox,
      suggestedProducts: obj.suggestedProducts || []
    })) || [];
  } catch (error) {
    console.error('API recognition failed:', error);
    return [];
  }
}

export default VideoPlayerWithRecognition;