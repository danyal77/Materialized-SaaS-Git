import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { 
  Upload, 
  Brain, 
  Eye, 
  CheckCircle, 
  XCircle, 
  Clock, 
  Loader2,
  BarChart3,
  Video,
  Scan,
  Zap
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface AnalysisProgress {
  jobId?: string;
  status: "idle" | "processing" | "completed" | "failed";
  progress: number;
  processedFrames?: number;
  totalFrames?: number;
  startedAt?: string;
  error?: string;
  results?: any;
}

interface EnhancedUploadProgressProps {
  videoId: string | null;
  isUploading: boolean;
  uploadProgress: number;
  onComplete?: (analysisResults: any) => void;
  onRetry?: () => void;
  className?: string;
}

const analysisStages = [
  {
    stage: "upload",
    icon: Upload,
    title: "Uploading Video",
    description: "Transferring your video to our secure servers"
  },
  {
    stage: "processing",
    icon: Video,
    title: "Video Processing",
    description: "Preparing video for AI analysis"
  },
  {
    stage: "frame_extraction",
    icon: Scan,
    title: "Frame Extraction",
    description: "Extracting key frames for analysis"
  },
  {
    stage: "ai_analysis",
    icon: Brain,
    title: "AI Product Detection",
    description: "Analyzing frames for products and scenes"
  },
  {
    stage: "scene_detection",
    icon: Eye,
    title: "Scene Analysis",
    description: "Detecting scene changes and boundaries"
  },
  {
    stage: "optimization",
    icon: Zap,
    title: "Optimization",
    description: "Optimizing product displays and timing"
  },
  {
    stage: "completed",
    icon: CheckCircle,
    title: "Analysis Complete",
    description: "Ready for enhanced video commerce"
  }
];

export default function EnhancedUploadProgress({
  videoId,
  isUploading,
  uploadProgress,
  onComplete,
  onRetry,
  className = ""
}: EnhancedUploadProgressProps) {
  const [currentStage, setCurrentStage] = useState<string>("upload");
  const [analysisStarted, setAnalysisStarted] = useState(false);
  const [estimatedTimeRemaining, setEstimatedTimeRemaining] = useState<number | null>(null);

  // Poll for analysis progress when video is uploaded
  const { data: analysisProgress, isLoading } = useQuery<AnalysisProgress>({
    queryKey: ['/api/videos', videoId, 'analyze-progress'],
    enabled: !!videoId && !isUploading,
    refetchInterval: (data) => {
      // Stop polling when analysis is complete or failed
      if (data?.status === "completed" || data?.status === "failed") {
        return false;
      }
      return 2000; // Poll every 2 seconds
    },
    queryFn: async () => {
      const response = await fetch(`/api/videos/${videoId}/analyze-progress`);
      const data = await response.json();
      return data;
    }
  });

  // Calculate current stage based on progress and status
  useEffect(() => {
    if (isUploading) {
      setCurrentStage("upload");
    } else if (analysisProgress) {
      const { status, progress } = analysisProgress;
      
      if (status === "processing") {
        if (!analysisStarted) {
          setAnalysisStarted(true);
        }
        
        if (progress < 10) {
          setCurrentStage("processing");
        } else if (progress < 30) {
          setCurrentStage("frame_extraction");
        } else if (progress < 70) {
          setCurrentStage("ai_analysis");
        } else if (progress < 90) {
          setCurrentStage("scene_detection");
        } else {
          setCurrentStage("optimization");
        }
      } else if (status === "completed") {
        setCurrentStage("completed");
        onComplete?.(analysisProgress.results);
      } else if (status === "failed") {
        setCurrentStage("failed");
      }
    }
  }, [isUploading, analysisProgress, analysisStarted, onComplete]);

  // Calculate estimated time remaining
  useEffect(() => {
    if (analysisProgress?.startedAt && analysisProgress.progress > 0) {
      const startTime = new Date(analysisProgress.startedAt).getTime();
      const currentTime = Date.now();
      const elapsedTime = currentTime - startTime;
      const progressRate = analysisProgress.progress / elapsedTime;
      const remainingProgress = 100 - analysisProgress.progress;
      const estimatedRemaining = remainingProgress / progressRate;
      
      setEstimatedTimeRemaining(Math.round(estimatedRemaining / 1000)); // Convert to seconds
    }
  }, [analysisProgress]);

  const getCurrentProgress = () => {
    if (isUploading) {
      return uploadProgress;
    }
    return analysisProgress?.progress || 0;
  };

  const getProgressColor = () => {
    const progress = getCurrentProgress();
    if (progress < 30) return "bg-blue-500";
    if (progress < 70) return "bg-purple-500";
    if (progress < 100) return "bg-green-500";
    return "bg-emerald-500";
  };

  const formatTime = (seconds: number) => {
    if (seconds < 60) return `${seconds}s`;
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}m ${remainingSeconds}s`;
  };

  if (!videoId && !isUploading) {
    return null;
  }

  return (
    <Card className={`w-full max-w-2xl mx-auto ${className}`} data-testid="enhanced-upload-progress">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Brain className="w-5 h-5 text-purple-600" />
          AI-Powered Video Analysis
        </CardTitle>
      </CardHeader>
      
      <CardContent className="space-y-6">
        {/* Overall Progress Bar */}
        <div className="space-y-2">
          <div className="flex justify-between items-center text-sm">
            <span className="font-medium">
              {analysisProgress?.status === "failed" ? "Analysis Failed" : "Progress"}
            </span>
            <div className="flex items-center gap-2">
              <span className="font-bold">{getCurrentProgress()}%</span>
              {estimatedTimeRemaining && analysisProgress?.status === "processing" && (
                <Badge variant="outline" className="text-xs">
                  <Clock className="w-3 h-3 mr-1" />
                  ~{formatTime(estimatedTimeRemaining)} remaining
                </Badge>
              )}
            </div>
          </div>
          
          <Progress 
            value={getCurrentProgress()} 
            className="h-2"
            data-testid="progress-bar-overall"
          />
          
          {/* Frame Progress */}
          {analysisProgress?.totalFrames && analysisProgress?.processedFrames && (
            <div className="text-xs text-gray-600 flex justify-between">
              <span>Frames: {analysisProgress.processedFrames}/{analysisProgress.totalFrames}</span>
              <span>
                {Math.round((analysisProgress.processedFrames / analysisProgress.totalFrames) * 100)}% frames analyzed
              </span>
            </div>
          )}
        </div>

        {/* Analysis Stages */}
        <div className="space-y-3">
          {analysisStages.map((stage, index) => {
            const isActive = stage.stage === currentStage;
            const isCompleted = analysisStages.findIndex(s => s.stage === currentStage) > index;
            const isFailed = analysisProgress?.status === "failed" && isActive;
            const Icon = stage.icon;
            
            return (
              <div 
                key={stage.stage}
                className={`flex items-start gap-3 p-3 rounded-lg transition-all duration-300 ${
                  isActive 
                    ? isFailed 
                      ? "bg-red-50 border border-red-200" 
                      : "bg-blue-50 border border-blue-200"
                    : isCompleted 
                      ? "bg-green-50 border border-green-200"
                      : "bg-gray-50 border border-gray-200"
                }`}
                data-testid={`stage-${stage.stage}`}
              >
                <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
                  isActive
                    ? isFailed
                      ? "bg-red-500 text-white"
                      : "bg-blue-500 text-white"
                    : isCompleted
                      ? "bg-green-500 text-white"
                      : "bg-gray-300 text-gray-600"
                }`}>
                  {isActive && !isFailed ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : isFailed ? (
                    <XCircle className="w-4 h-4" />
                  ) : (
                    <Icon className="w-4 h-4" />
                  )}
                </div>
                
                <div className="flex-1">
                  <h4 className={`font-semibold text-sm ${
                    isActive 
                      ? isFailed 
                        ? "text-red-700" 
                        : "text-blue-700"
                      : isCompleted 
                        ? "text-green-700"
                        : "text-gray-700"
                  }`}>
                    {stage.title}
                  </h4>
                  <p className={`text-xs ${
                    isActive 
                      ? isFailed 
                        ? "text-red-600" 
                        : "text-blue-600"
                      : isCompleted 
                        ? "text-green-600"
                        : "text-gray-600"
                  }`}>
                    {isFailed && analysisProgress?.error ? analysisProgress.error : stage.description}
                  </p>
                </div>
                
                {isCompleted && (
                  <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
                )}
              </div>
            );
          })}
        </div>

        {/* Analysis Results Preview */}
        {analysisProgress?.status === "completed" && analysisProgress.results && (
          <div className="bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-lg p-4">
            <h4 className="font-semibold text-green-800 mb-2 flex items-center gap-2">
              <BarChart3 className="w-4 h-4" />
              Analysis Results
            </h4>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div className="text-center">
                <div className="font-bold text-lg text-green-700">
                  {analysisProgress.results.analysisMetadata?.totalProductsDetected || 0}
                </div>
                <div className="text-green-600">Products Detected</div>
              </div>
              <div className="text-center">
                <div className="font-bold text-lg text-blue-700">
                  {analysisProgress.results.sceneChanges?.length || 0}
                </div>
                <div className="text-blue-600">Scenes Identified</div>
              </div>
              <div className="text-center">
                <div className="font-bold text-lg text-purple-700">
                  {analysisProgress.results.analysisMetadata?.inventoryItemsMatched || 0}
                </div>
                <div className="text-purple-600">Inventory Matches</div>
              </div>
              <div className="text-center">
                <div className="font-bold text-lg text-orange-700">
                  {analysisProgress.results.totalFrames || 0}
                </div>
                <div className="text-orange-600">Frames Analyzed</div>
              </div>
            </div>
          </div>
        )}

        {/* Error State with Retry */}
        {analysisProgress?.status === "failed" && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <XCircle className="w-5 h-5 text-red-500" />
              <h4 className="font-semibold text-red-800">Analysis Failed</h4>
            </div>
            <p className="text-red-700 text-sm mb-3">
              {analysisProgress.error || "An unexpected error occurred during analysis."}
            </p>
            {onRetry && (
              <Button
                onClick={onRetry}
                variant="outline"
                className="border-red-300 text-red-700 hover:bg-red-50"
                data-testid="button-retry-analysis"
              >
                Retry Analysis
              </Button>
            )}
          </div>
        )}

        {/* Success State */}
        {analysisProgress?.status === "completed" && (
          <div className="bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <CheckCircle className="w-5 h-5 text-green-500" />
              <h4 className="font-semibold text-green-800">Analysis Complete!</h4>
            </div>
            <p className="text-green-700 text-sm">
              Your video is now enhanced with AI-powered product detection and scene analysis. 
              Viewers can discover and purchase products directly from your video.
            </p>
          </div>
        )}

        {/* Powered by Materialized */}
        <div className="text-center pt-4 border-t border-gray-200">
          <p className="text-xs text-gray-500">
            AI Analysis powered by <span className="font-semibold">MATERIALIZED</span>
          </p>
        </div>
      </CardContent>
    </Card>
  );
}