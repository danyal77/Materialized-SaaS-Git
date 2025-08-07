import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Link } from "wouter";
import { Video, Edit, Copy, Trash2, BarChart3, Upload, Search, Palette } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import VideoPlayer from "@/components/VideoPlayer";
import { ObjectUploader } from "@/components/ObjectUploader";
import { CarouselEditor } from "@/components/CarouselEditor";
import { useToast } from "@/hooks/use-toast";
import type { UploadResult } from "@uppy/core";
import type { Video as VideoType } from "@shared/schema";

export default function VideoLibrary() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedVideo, setSelectedVideo] = useState<VideoType | null>(null);
  const [editingCarousel, setEditingCarousel] = useState<string | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: videos, isLoading } = useQuery({
    queryKey: ['/api/videos'],
  });

  const deleteVideoMutation = useMutation({
    mutationFn: async (videoId: string) => {
      const response = await fetch(`/api/videos/${videoId}`, {
        method: 'DELETE',
      });
      if (!response.ok) throw new Error('Failed to delete video');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/videos'] });
      toast({
        title: "Video deleted",
        description: "The video has been successfully deleted.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete video.",
        variant: "destructive",
      });
    },
  });

  const handleFileUpload = async () => {
    const response = await fetch('/api/objects/upload', {
      method: 'POST',
    });
    const { uploadURL } = await response.json();
    return {
      method: 'PUT' as const,
      url: uploadURL,
    };
  };

  const handleUploadComplete = (result: UploadResult<Record<string, unknown>, Record<string, unknown>>) => {
    if (result.successful && result.successful.length > 0) {
      const uploadedFile = result.successful[0];
      
      fetch('/api/videos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: uploadedFile.name || 'Untitled Video',
          filename: uploadedFile.name || 'unknown',
          objectPath: uploadedFile.uploadURL || '',
        })
      }).then(() => {
        queryClient.invalidateQueries({ queryKey: ['/api/videos'] });
        toast({
          title: "Video uploaded",
          description: "Your video has been uploaded and is being processed.",
        });
      });
    }
  };

  const filteredVideos = videos?.filter((video: VideoType) =>
    video.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    video.description?.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ready': return 'bg-green-100 text-green-800';
      case 'processing': return 'bg-yellow-100 text-yellow-800';
      case 'error': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (isLoading) {
    return <div className="flex items-center justify-center min-h-screen" data-testid="loading-spinner">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation Header */}
      <nav className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-8">
            <Link href="/" className="flex items-center space-x-3">
              <img 
                src="data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHZpZXdCb3g9IjAgMCA0MCA0MCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3Qgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiBmaWxsPSIjMDAwMDAwIi8+Cjx0ZXh0IHg9IjIwIiB5PSIyNCIgZm9udC1mYW1pbHk9IkFpbGVyb24iIGZvbnQtc2l6ZT0iOCIgZmlsbD0iI2ZmZmZmZiIgdGV4dC1hbmNob3I9Im1pZGRsZSI+TTwvdGV4dD4KPHN2Zz4K" 
                alt="Materialized Logo" 
                className="w-10 h-10"
                data-testid="logo"
              />
              <span className="text-xl font-semibold text-gray-900">MATERIALIZED</span>
            </Link>
            
            <div className="hidden md:flex space-x-6">
              <Link href="/" className="text-gray-600 hover:text-brand-brown transition-colors" data-testid="nav-dashboard">Dashboard</Link>
              <Link href="/videos" className="text-gray-900 hover:text-brand-brown transition-colors font-medium" data-testid="nav-videos">Videos</Link>
              <Link href="/products" className="text-gray-600 hover:text-brand-brown transition-colors" data-testid="nav-products">Products</Link>
              <Link href="/analytics" className="text-gray-600 hover:text-brand-brown transition-colors" data-testid="nav-analytics">Analytics</Link>
              <Link href="/affiliates" className="text-gray-600 hover:text-brand-brown transition-colors" data-testid="nav-affiliates">Affiliates</Link>
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            <ObjectUploader
              maxNumberOfFiles={1}
              maxFileSize={500 * 1024 * 1024}
              onGetUploadParameters={handleFileUpload}
              onComplete={handleUploadComplete}
              buttonClassName="btn-materialized"
            >
              <Upload className="w-4 h-4 mr-2" />
              Upload Video
            </ObjectUploader>
            <div className="w-8 h-8 bg-gray-300 rounded-full" data-testid="user-avatar"></div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Page Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900" data-testid="page-title">Video Library</h1>
            <p className="text-gray-600">Manage your video content and product overlays</p>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                placeholder="Search videos..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 w-64"
                data-testid="search-videos"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Video List */}
          <div className="lg:col-span-2">
            {filteredVideos.length === 0 ? (
              <Card data-testid="empty-state">
                <CardContent className="p-12 text-center">
                  <Video className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No videos found</h3>
                  <p className="text-gray-600 mb-6">
                    {searchTerm ? 'Try adjusting your search terms.' : 'Upload your first video to get started.'}
                  </p>
                  {!searchTerm && (
                    <ObjectUploader
                      maxNumberOfFiles={1}
                      maxFileSize={500 * 1024 * 1024}
                      onGetUploadParameters={handleFileUpload}
                      onComplete={handleUploadComplete}
                      buttonClassName="btn-materialized"
                    >
                      <Upload className="w-4 h-4 mr-2" />
                      Upload Video
                    </ObjectUploader>
                  )}
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-6">
                {filteredVideos.map((video: VideoType) => (
                  <Card key={video.id} className="overflow-hidden" data-testid={`video-card-${video.id}`}>
                    <CardContent className="p-6">
                      <div className="flex items-start space-x-4">
                        {/* Video Thumbnail */}
                        <div 
                          className="relative w-40 h-24 bg-gray-900 rounded flex-shrink-0 group cursor-pointer"
                          onClick={() => setSelectedVideo(video)}
                        >
                          <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center group-hover:bg-opacity-30 transition-all">
                            <Video className="text-white h-6 w-6" />
                          </div>
                          {video.duration && (
                            <div className="absolute top-2 right-2">
                              <span className="bg-black text-white px-2 py-1 text-xs font-medium rounded">
                                {Math.floor(video.duration / 60)}:{(video.duration % 60).toString().padStart(2, '0')}
                              </span>
                            </div>
                          )}
                        </div>
                        
                        <div className="flex-1">
                          <div className="flex items-start justify-between">
                            <div>
                              <h3 className="font-semibold text-gray-900 mb-1" data-testid="video-title">{video.title}</h3>
                              {video.description && (
                                <p className="text-sm text-gray-600 mb-2" data-testid="video-description">{video.description}</p>
                              )}
                              <div className="flex items-center space-x-4 text-sm text-gray-500">
                                <span data-testid="video-views">{video.views || 0} views</span>
                                <span data-testid="video-date">
                                  {new Date(video.createdAt).toLocaleDateString()}
                                </span>
                                <Badge className={getStatusColor(video.status)} data-testid="video-status">
                                  {video.status}
                                </Badge>
                              </div>
                            </div>
                            
                            <div className="flex items-center space-x-2">
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => setSelectedVideo(video)}
                                data-testid={`button-edit-${video.id}`}
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => setEditingCarousel(video.id)}
                                data-testid={`button-carousel-${video.id}`}
                              >
                                <Palette className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                data-testid={`button-analytics-${video.id}`}
                              >
                                <BarChart3 className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                data-testid={`button-copy-${video.id}`}
                              >
                                <Copy className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => deleteVideoMutation.mutate(video.id)}
                                className="text-red-600 hover:text-red-700"
                                data-testid={`button-delete-${video.id}`}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                          
                          {video.aiAnalysis && (
                            <div className="mt-3 text-sm text-gray-600">
                              <span className="font-medium">AI Analysis: </span>
                              {video.aiAnalysis.totalProducts} products identified
                            </div>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
            
            {/* Carousel Editor Modal */}
            {editingCarousel && (
              <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                <div className="bg-white rounded-lg max-w-6xl w-full max-h-[90vh] overflow-auto">
                  <div className="p-6">
                    <div className="flex items-center justify-between mb-6">
                      <h2 className="text-2xl font-bold text-black">Carousel Editor</h2>
                      <Button
                        onClick={() => setEditingCarousel(null)}
                        variant="outline"
                        data-testid="button-close-carousel-editor"
                      >
                        Close
                      </Button>
                    </div>
                    <CarouselEditor
                      videoId={editingCarousel}
                      onSave={() => {
                        setEditingCarousel(null);
                        toast({
                          title: "Carousel Updated",
                          description: "Your carousel settings have been saved successfully.",
                        });
                      }}
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Video Preview/Editor */}
          <div className="lg:col-span-1">
            <Card data-testid="video-preview-panel">
              <CardHeader>
                <CardTitle>
                  {selectedVideo ? 'Video Preview' : 'Select a Video'}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {selectedVideo ? (
                  <div className="space-y-4">
                    <VideoPlayer
                      video={selectedVideo}
                      showBranding={true}
                      data-testid="selected-video-player"
                    />
                    
                    <div className="space-y-3">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Video Title
                        </label>
                        <Input
                          value={selectedVideo.title}
                          className="w-full"
                          data-testid="input-video-title"
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Description
                        </label>
                        <Input
                          value={selectedVideo.description || ''}
                          placeholder="Enter video description..."
                          className="w-full"
                          data-testid="input-video-description"
                        />
                      </div>
                      
                      <div className="flex space-x-2">
                        <Button className="flex-1 btn-materialized" data-testid="button-save-changes">
                          Save Changes
                        </Button>
                        <Link href="/embed">
                          <Button variant="outline" className="flex-1" data-testid="button-get-embed">
                            Get Embed Code
                          </Button>
                        </Link>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <Video className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600">Select a video to preview and edit</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
