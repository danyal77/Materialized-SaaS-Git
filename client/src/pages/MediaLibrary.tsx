import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { DollarSign, Eye, Clock, Star, Video, Users, TrendingUp, Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { Video as VideoType, MediaLibraryEntry } from "@shared/schema";

export default function MediaLibrary() {
  const [selectedVideo, setSelectedVideo] = useState<VideoType | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [highlightDuration, setHighlightDuration] = useState(0);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: videos } = useQuery({
    queryKey: ['/api/videos'],
  });

  const { data: mediaLibraryEntries } = useQuery({
    queryKey: ['/api/media-library/entries'],
  });

  const { data: highlightedEntries } = useQuery({
    queryKey: ['/api/media-library/highlighted'],
  });

  const createEntryMutation = useMutation({
    mutationFn: async (data: { videoId: string; highlightDuration: number }) => {
      const baseFee = "75.00";
      const highlightFee = data.highlightDuration === 6 ? "150.00" : data.highlightDuration === 24 ? "350.00" : "0.00";
      const totalFee = (parseFloat(baseFee) + parseFloat(highlightFee)).toFixed(2);

      return apiRequest("POST", "/api/media-library/entries", {
        videoId: data.videoId,
        baseFee,
        highlightDuration: data.highlightDuration,
        highlightFee,
        totalFee,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/media-library/entries'] });
      setShowAddModal(false);
      setSelectedVideo(null);
      toast({
        title: "Video Added to Media Library",
        description: "Your video has been successfully added to the Media Library.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to add video to Media Library.",
        variant: "destructive",
      });
    },
  });

  const processPaymentMutation = useMutation({
    mutationFn: async (entryId: string) => {
      // In a real implementation, this would integrate with Stripe Elements
      return apiRequest("POST", "/api/media-library/process-payment", {
        entryId,
        paymentMethodId: "pm_card_visa", // Mock payment method
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/media-library/entries'] });
      queryClient.invalidateQueries({ queryKey: ['/api/media-library/highlighted'] });
      toast({
        title: "Payment Processed",
        description: "Your video is now live in the Media Library!",
      });
    },
    onError: () => {
      toast({
        title: "Payment Failed",
        description: "Failed to process payment. Please try again.",
        variant: "destructive",
      });
    },
  });

  const calculateTotalFee = (duration: number) => {
    const baseFee = 75.00;
    const highlightFee = duration === 6 ? 150.00 : duration === 24 ? 350.00 : 0.00;
    return baseFee + highlightFee;
  };

  const getStatusBadge = (entry: MediaLibraryEntry) => {
    if (!entry.isPaid) {
      return <Badge variant="outline" className="text-orange-600">Pending Payment</Badge>;
    }
    if ((entry.highlightDuration || 0) > 0 && entry.highlightEndsAt && new Date() > new Date(entry.highlightEndsAt)) {
      return <Badge variant="secondary">Highlight Expired</Badge>;
    }
    if ((entry.highlightDuration || 0) > 0 && entry.highlightStartsAt && entry.highlightEndsAt) {
      return <Badge className="bg-yellow-500 text-black">
        <Heart className="w-3 h-3 mr-1" />
        Favorites
      </Badge>;
    }
    return <Badge variant="default" className="bg-green-600">Active</Badge>;
  };

  const availableVideos = Array.isArray(videos) ? videos.filter((video: VideoType) => 
    !Array.isArray(mediaLibraryEntries) || !mediaLibraryEntries.some((entry: MediaLibraryEntry) => entry.videoId === video.id)
  ) : [];

  return (
    <div className="min-h-screen bg-[#dcd5cf] text-black p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl lg:text-5xl font-black text-black mb-2" style={{fontFamily: 'SCR-N Five, Aileron, sans-serif'}}>Media Library</h1>
          <p className="text-gray-300">
            Expand your reach by adding videos to our Media Library for external publishers. 
            Gain access to a wider audience and increase your affiliate commissions.
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="bg-gray-900 border-gray-700">
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <Video className="h-5 w-5 text-brand-brown" />
                <div>
                  <div className="text-2xl font-bold text-white">{Array.isArray(mediaLibraryEntries) ? mediaLibraryEntries.length : 0}</div>
                  <div className="text-sm text-gray-400">Total Entries</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gray-900 border-gray-700">
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <Heart className="h-5 w-5 text-yellow-500" />
                <div>
                  <div className="text-2xl font-bold text-white">{Array.isArray(highlightedEntries) ? highlightedEntries.length : 0}</div>
                  <div className="text-sm text-gray-400">Favorites</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gray-900 border-gray-700">
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <Eye className="h-5 w-5 text-blue-400" />
                <div>
                  <div className="text-2xl font-bold text-white">
                    {Array.isArray(mediaLibraryEntries) ? mediaLibraryEntries.reduce((sum: number, entry: MediaLibraryEntry) => sum + (entry.views || 0), 0) : 0}
                  </div>
                  <div className="text-sm text-gray-400">Total Views</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gray-900 border-gray-700">
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <DollarSign className="h-5 w-5 text-green-400" />
                <div>
                  <div className="text-2xl font-bold text-white">
                    ${Array.isArray(mediaLibraryEntries) ? mediaLibraryEntries.reduce((sum: number, entry: MediaLibraryEntry) => sum + parseFloat(entry.revenue || "0"), 0).toFixed(2) : "0.00"}
                  </div>
                  <div className="text-sm text-gray-400">Total Revenue</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Add Video Section */}
        {availableVideos.length > 0 && (
          <Card className="bg-gray-900 border-gray-700 mb-8">
            <CardHeader>
              <CardTitle className="text-white">Add Video to Media Library</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-300 mb-4">
                Select a video to add to the Media Library and choose your highlighting preference.
              </p>
              <Button
                onClick={() => setShowAddModal(true)}
                className="btn-materialized"
                data-testid="button-add-to-media-library"
              >
                Add Video to Media Library
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Current Entries */}
        <Card className="bg-gray-900 border-gray-700">
          <CardHeader>
            <CardTitle className="text-white">Your Media Library Entries</CardTitle>
          </CardHeader>
          <CardContent>
            {Array.isArray(mediaLibraryEntries) && mediaLibraryEntries.length > 0 ? (
              <div className="space-y-4">
                {mediaLibraryEntries.map((entry: MediaLibraryEntry) => {
                  const video = Array.isArray(videos) ? videos.find((v: VideoType) => v.id === entry.videoId) : undefined;
                  return (
                    <div
                      key={entry.id}
                      className="border border-gray-700 rounded-lg p-4 bg-gray-800"
                      data-testid={`media-library-entry-${entry.id}`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h3 className="font-semibold text-white mb-2" data-testid="entry-video-title">
                            {video?.title || "Unknown Video"}
                          </h3>
                          <div className="flex items-center space-x-4 text-sm text-gray-400 mb-3">
                            <span data-testid="entry-views">{entry.views || 0} views</span>
                            <span data-testid="entry-clicks">{entry.clicks || 0} clicks</span>
                            <span data-testid="entry-revenue">${entry.revenue || "0.00"} revenue</span>
                          </div>
                          <div className="flex items-center space-x-2">
                            {getStatusBadge(entry)}
                            {(entry.highlightDuration || 0) > 0 && (
                              <Badge variant="outline" className="text-blue-400">
                                <Clock className="w-3 h-3 mr-1" />
                                {entry.highlightDuration}h highlight
                              </Badge>
                            )}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-lg font-bold text-white mb-1" data-testid="entry-total-fee">
                            ${entry.totalFee}
                          </div>
                          {!entry.isPaid && (
                            <Button
                              onClick={() => processPaymentMutation.mutate(entry.id)}
                              disabled={processPaymentMutation.isPending}
                              className="btn-materialized"
                              data-testid={`button-pay-${entry.id}`}
                            >
                              {processPaymentMutation.isPending ? "Processing..." : "Pay Now"}
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-8">
                <Video className="h-16 w-16 text-gray-500 mx-auto mb-4" />
                <p className="text-gray-400">No videos in Media Library yet.</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Add Video Modal */}
        {showAddModal && (
          <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center p-4 z-50">
            <div className="bg-gray-900 rounded-lg max-w-2xl w-full max-h-[90vh] overflow-auto">
              <div className="p-6">
                <h2 className="text-2xl font-bold text-white mb-6">Add Video to Media Library</h2>
                
                {/* Video Selection */}
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-300 mb-3">Select Video</label>
                  <div className="grid gap-3 max-h-48 overflow-y-auto">
                    {availableVideos.map((video: VideoType) => (
                      <div
                        key={video.id}
                        className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                          selectedVideo?.id === video.id
                            ? "border-brand-brown bg-brand-brown bg-opacity-20"
                            : "border-gray-700 hover:border-gray-600"
                        }`}
                        onClick={() => setSelectedVideo(video)}
                        data-testid={`select-video-${video.id}`}
                      >
                        <h3 className="font-medium text-white">{video.title}</h3>
                        <p className="text-sm text-gray-400">{video.views || 0} views</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Highlighting Options */}
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-300 mb-3">Highlighting Options</label>
                  <div className="space-y-3">
                    <div
                      className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                        highlightDuration === 0
                          ? "border-brand-brown bg-brand-brown bg-opacity-20"
                          : "border-gray-700 hover:border-gray-600"
                      }`}
                      onClick={() => setHighlightDuration(0)}
                      data-testid="highlight-option-none"
                    >
                      <div className="flex justify-between items-center">
                        <div>
                          <h3 className="font-medium text-white">Standard Listing</h3>
                          <p className="text-sm text-gray-400">Your video will be listed in the Media Library</p>
                        </div>
                        <div className="text-lg font-bold text-white">$75</div>
                      </div>
                    </div>

                    <div
                      className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                        highlightDuration === 6
                          ? "border-brand-brown bg-brand-brown bg-opacity-20"
                          : "border-gray-700 hover:border-gray-600"
                      }`}
                      onClick={() => setHighlightDuration(6)}
                      data-testid="highlight-option-6h"
                    >
                      <div className="flex justify-between items-center">
                        <div>
                          <h3 className="font-medium text-white">6-Hour Highlight</h3>
                          <p className="text-sm text-gray-400">Featured prominently for 6 hours</p>
                        </div>
                        <div className="text-lg font-bold text-white">$225</div>
                      </div>
                    </div>

                    <div
                      className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                        highlightDuration === 24
                          ? "border-brand-brown bg-brand-brown bg-opacity-20"
                          : "border-gray-700 hover:border-gray-600"
                      }`}
                      onClick={() => setHighlightDuration(24)}
                      data-testid="highlight-option-24h"
                    >
                      <div className="flex justify-between items-center">
                        <div>
                          <h3 className="font-medium text-white">24-Hour Highlight</h3>
                          <p className="text-sm text-gray-400">Featured prominently for 24 hours</p>
                        </div>
                        <div className="text-lg font-bold text-white">$425</div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Total and Actions */}
                <div className="border-t border-gray-700 pt-4">
                  <div className="flex justify-between items-center mb-4">
                    <span className="text-lg font-medium text-white">Total:</span>
                    <span className="text-2xl font-bold text-white">
                      ${calculateTotalFee(highlightDuration).toFixed(2)}
                    </span>
                  </div>
                  <div className="flex space-x-4">
                    <Button
                      onClick={() => {
                        setShowAddModal(false);
                        setSelectedVideo(null);
                        setHighlightDuration(0);
                      }}
                      variant="outline"
                      className="flex-1"
                      data-testid="button-cancel-add"
                    >
                      Cancel
                    </Button>
                    <Button
                      onClick={() => {
                        if (selectedVideo) {
                          createEntryMutation.mutate({
                            videoId: selectedVideo.id,
                            highlightDuration,
                          });
                        }
                      }}
                      disabled={!selectedVideo || createEntryMutation.isPending}
                      className="btn-materialized flex-1"
                      data-testid="button-confirm-add"
                    >
                      {createEntryMutation.isPending ? "Adding..." : "Add to Media Library"}
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}