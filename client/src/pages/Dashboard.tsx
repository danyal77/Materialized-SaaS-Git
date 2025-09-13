import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Video, 
  Package, 
  BarChart3, 
  TrendingUp, 
  Eye, 
  DollarSign,
  Plus,
  Upload,
  Calendar,
  Filter,
  Heart,
  Users,
  Gift
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import ReferralForm from "@/components/ReferralForm";
import { Link } from "wouter";
import { ObjectUploader } from "@/components/ObjectUploader";
import YouTubeVideoPlayer from "@/components/YouTubeVideoPlayer";
import EnhancedUploadProgress from "@/components/EnhancedUploadProgress";
import type { UploadResult } from "@uppy/core";
import { useState } from "react";

export default function Dashboard() {
  const [selectedTimeFrame, setSelectedTimeFrame] = useState('week');
  const [uploadingVideoId, setUploadingVideoId] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [showUploadProgress, setShowUploadProgress] = useState(false);
  const [isReferralModalOpen, setIsReferralModalOpen] = useState(false);

  const { data: dashboardData, isLoading } = useQuery({
    queryKey: ['/api/analytics/dashboard'],
  }) as { data: any, isLoading: boolean };

  const { data: videos } = useQuery({
    queryKey: ['/api/videos'],
  }) as { data: any };

  const { data: topVideosHourly } = useQuery({
    queryKey: ['/api/analytics/performance/hour'],
  });

  const { data: topVideosDaily } = useQuery({
    queryKey: ['/api/analytics/performance/day'],
  });

  const { data: topVideosWeekly } = useQuery({
    queryKey: ['/api/analytics/performance/week'],
  });

  const { data: topVideosMonthly } = useQuery({
    queryKey: ['/api/analytics/performance/month'],
  });

  // Charity commitment data
  const { data: charityCommitment } = useQuery({
    queryKey: ["/api/user/charity-commitment"],
  }) as { data: any };

  const { data: charityData } = useQuery({
    queryKey: ["/api/charities", (charityCommitment as any)?.charityId],
    enabled: !!(charityCommitment as any)?.charityId,
    queryFn: async () => {
      const response = await fetch(`/api/charities/${(charityCommitment as any).charityId}`);
      return response.json();
    }
  }) as { data: any };

  const { data: contributionsTotal } = useQuery({
    queryKey: ["/api/user/charity-contributions-total"],
  }) as { data: any };

  const handleFileUpload = async () => {
    setIsUploading(true);
    setUploadProgress(0);
    setShowUploadProgress(true);
    
    const response = await fetch('/api/objects/upload', {
      method: 'POST',
    });
    const { uploadURL } = await response.json();
    return {
      method: 'PUT' as const,
      url: uploadURL,
      onProgress: (progress: number) => {
        setUploadProgress(progress);
      }
    };
  };

  const handleUploadComplete = async (result: UploadResult<Record<string, unknown>, Record<string, unknown>>) => {
    setIsUploading(false);
    setUploadProgress(100);
    
    if (result.successful && result.successful.length > 0) {
      const uploadedFile = result.successful[0];
      
      try {
        // Create video record
        const videoResponse = await fetch('/api/videos', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title: uploadedFile.name || 'Untitled Video',
            filename: uploadedFile.name || 'unknown',
            objectPath: uploadedFile.uploadURL || '',
            autoAnalyze: true // Enable auto-analysis
          })
        });
        
        const video = await videoResponse.json();
        setUploadingVideoId(video.id);
        
        // Complete upload
        await fetch('/api/videos/upload-complete', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            videoURL: uploadedFile.uploadURL
          })
        });
        
        // Trigger enhanced AI analysis automatically
        await triggerEnhancedAnalysis(video.id);
        
      } catch (error) {
        console.error('Error processing upload:', error);
        setShowUploadProgress(false);
      }
    }
  };
  
  const triggerEnhancedAnalysis = async (videoId: string) => {
    try {
      // For demo purposes, we'll simulate frame extraction
      // In a real implementation, this would extract frames from the uploaded video
      const simulatedFrames = generateSimulatedFrames();
      
      const formData = new FormData();
      simulatedFrames.forEach((frameData, index) => {
        const blob = new Blob([frameData], { type: 'image/jpeg' });
        formData.append('frames', blob, `frame_${index * 2}s.jpg`);
      });
      
      // Set analysis parameters
      formData.append('confidenceThreshold', '0.7');
      formData.append('maxProductDuration', '10');
      formData.append('sceneChangeThreshold', '0.8');
      
      // Start enhanced analysis
      const response = await fetch(`/api/videos/${videoId}/analyze-enhanced`, {
        method: 'POST',
        body: formData
      });
      
      if (!response.ok) {
        throw new Error('Failed to start enhanced analysis');
      }
      
      const result = await response.json();
      console.log('Enhanced analysis started:', result);
      
    } catch (error) {
      console.error('Error starting enhanced analysis:', error);
    }
  };
  
  // Generate simulated frame data for demo (in production, extract from actual video)
  const generateSimulatedFrames = () => {
    const frames = [];
    // Create 10 simulated frame data blobs (representing 20 seconds of video at 2s intervals)
    for (let i = 0; i < 10; i++) {
      // This would be actual frame data in production
      const simulatedFrameData = new Uint8Array(1024); // Simulated image data
      frames.push(simulatedFrameData);
    }
    return frames;
  };
  
  const handleAnalysisComplete = (results: any) => {
    console.log('Analysis completed with results:', results);
    // Refresh videos list to show updated analysis
    window.location.reload();
  };
  
  const handleRetryAnalysis = () => {
    if (uploadingVideoId) {
      triggerEnhancedAnalysis(uploadingVideoId);
    }
  };

  const getSelectedData = (): any[] => {
    switch (selectedTimeFrame) {
      case 'today':
        return (topVideosHourly as any[]) || [];
      case 'this week':
        return (topVideosWeekly as any[]) || [];
      case 'this month':
        return (topVideosMonthly as any[]) || [];
      default:
        return (topVideosWeekly as any[]) || [];
    }
  };

  if (isLoading) {
    return <div className="flex items-center justify-center min-h-screen" data-testid="loading-spinner">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-section">
      <div className="p-8">
        {/* Header with Upload */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="lg:text-5xl font-black text-gray-900 text-[24px]">Dashboard</h1>
            <p className="text-gray-600 mt-2">Manage your video commerce platform</p>
          </div>
          <div className="flex gap-4">
            <Link href="/subscription">
              <Button 
                variant="outline" 
                className="border-[#404040] text-[#404040] hover:bg-[#404040] hover:text-white"
                data-testid="button-choose-plan"
              >
                <Users className="w-4 h-4 mr-2" />
                Choose Your Plan Type
              </Button>
            </Link>
            <ObjectUploader
              maxNumberOfFiles={1}
              maxFileSize={500 * 1024 * 1024} // 500MB
              onGetUploadParameters={handleFileUpload}
              onComplete={handleUploadComplete}
              buttonClassName="btn-materialized"
            >
              <Upload className="w-4 h-4 mr-2" />
              Upload Video
            </ObjectUploader>
          </div>
        </div>
        
        {/* Enhanced Upload Progress */}
        {showUploadProgress && (
          <div className="mb-8">
            <EnhancedUploadProgress
              videoId={uploadingVideoId}
              isUploading={isUploading}
              uploadProgress={uploadProgress}
              onComplete={handleAnalysisComplete}
              onRetry={handleRetryAnalysis}
              className="shadow-lg"
            />
          </div>
        )}

        {/* Subscription Onboarding Card */}
        <div className="mb-8">
          <Card className="border-2 border-[#404040] bg-gradient-to-r from-[#eeeae3] to-[#dcd5cf]">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-[#404040]">
                <Users className="w-6 h-6" />
                Choose Your Subscription Plan
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-700 mb-4">
                Get started by selecting the subscription plan that matches your business needs:
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <div className="text-center p-4 bg-[#ffffff] rounded-lg border">
                  <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
                    <Package className="w-6 h-6 text-green-600" />
                  </div>
                  <h4 className="font-semibold text-gray-900 mb-1">Brands</h4>
                  <p className="text-sm text-gray-600 mb-2">Product inventory & influencer marketing</p>
                  <p className="text-lg font-bold text-[#404040]">$79.99 - $1,250/mo</p>
                </div>
                <div className="text-center p-4 bg-[#ffffff] rounded-lg border">
                  <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
                    <Video className="w-6 h-6 text-blue-600" />
                  </div>
                  <h4 className="font-semibold text-gray-900 mb-1">Creators</h4>
                  <p className="text-sm text-gray-600 mb-2">Shopify your videos & earn commissions</p>
                  <p className="text-lg font-bold text-[#404040]">$29.99/mo</p>
                </div>
                <div className="text-center p-4 bg-[#ffffff] rounded-lg border">
                  <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-3">
                    <BarChart3 className="w-6 h-6 text-purple-600" />
                  </div>
                  <h4 className="font-semibold text-gray-900 mb-1">Publishers</h4>
                  <p className="text-sm text-gray-600 mb-2">Curate your video playlist & generate royalties</p>
                  <p className="text-lg font-bold text-[#404040]">$450 - $8,990/mo</p>
                </div>
              </div>
              <div className="flex justify-center">
                <Link href="/subscription">
                  <Button className="btn-materialized px-8">
                    <Users className="w-4 h-4 mr-2" />
                    Select Your Plan Type
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Referral Banner */}
        <div className="mb-8">
          <Card className="border-2 border-green-200 bg-gradient-to-r from-green-50 to-emerald-50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-green-800">
                <Gift className="w-6 h-6" />
                Refer Friends & Get Rewarded!
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-green-700 mb-2">
                    Share the power of video commerce with your network and earn a 10% discount on your next subscription.
                  </p>
                  <p className="text-sm text-green-600">
                    It's a win-win: they get an amazing platform, and you get rewarded for spreading the word!
                  </p>
                </div>
                <Button 
                  className="bg-green-600 hover:bg-green-700 text-white ml-4"
                  onClick={() => setIsReferralModalOpen(true)}
                  data-testid="button-refer-friends-dashboard"
                >
                  <Gift className="w-4 h-4 mr-2" />
                  Refer Friends Now
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Stats this month */}
        <div className="mb-8">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Stats this month</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card data-testid="stat-views">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Views</CardTitle>
              <Eye className="h-4 w-4 text-brand-brown" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{dashboardData?.totalViews?.toLocaleString() || 0}</div>
              <p className="text-xs text-muted-foreground">Video engagement</p>
            </CardContent>
          </Card>

          <Card data-testid="stat-revenue">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
              <DollarSign className="h-4 w-4 text-brand-brown" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">${dashboardData?.totalRevenue?.toLocaleString() || 0}</div>
              <p className="text-xs text-muted-foreground">Sales generated</p>
            </CardContent>
          </Card>

          <Card data-testid="stat-charity">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Charity Contributions</CardTitle>
              <Heart className="h-4 w-4 text-red-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">${contributionsTotal?.total?.toFixed(2) || "0.00"}</div>
              <p className="text-xs text-muted-foreground">Total donated</p>
            </CardContent>
          </Card>

          <Card data-testid="stat-ctr">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Average CTR</CardTitle>
              <TrendingUp className="h-4 w-4 text-brand-brown" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{dashboardData?.averageCtr ? `${dashboardData.averageCtr.toFixed(2)}%` : '0.00%'}</div>
              <p className="text-xs text-muted-foreground">Click-through rate</p>
            </CardContent>
          </Card>
          </div>
        </div>

        {/* Charity Commitment */}
        {charityCommitment ? (
          <div className="mb-8">
            <Card data-testid="charity-commitment-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Heart className="h-5 w-5 text-red-500" />
                  Charity Commitment
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Supporting</p>
                    <p className="font-semibold text-lg">{charityData?.name || "Loading..."}</p>
                    <p className="text-sm text-gray-500 mt-1">
                      {charityCommitment.donationPercentage}% of gross sales
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-600 mb-1">Total Contributed</p>
                    <p className="text-2xl font-bold text-green-600">
                      ${contributionsTotal?.total?.toFixed(2) || "0.00"}
                    </p>
                    <Badge 
                      variant={charityCommitment.isActive ? "default" : "secondary"}
                      className="mt-2"
                    >
                      {charityCommitment.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        ) : (
          <div className="mb-8">
            <Card data-testid="charity-setup-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Heart className="h-5 w-5 text-gray-400" />
                  Support a Charity
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-600 mb-2">
                      Commit a percentage of your sales to support a charitable cause
                    </p>
                    <p className="text-sm text-gray-500">
                      Choose from verified organizations and track your impact
                    </p>
                  </div>
                  <Button 
                    className="btn-materialized"
                    onClick={() => window.location.href = '/charity-donations'}
                    data-testid="setup-charity-btn"
                  >
                    <Heart className="w-4 h-4 mr-2" />
                    Set Up Donations
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Video of the Week */}
        <div className="mb-8">
          <Card data-testid="video-of-the-week-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Video className="h-5 w-5 text-brand-brown" />
                Video of the Week - AI Product Recognition Demo
              </CardTitle>
              <p className="text-gray-600 text-sm mt-1">
                See how our AI automatically identifies and highlights products in videos with interactive shopping overlays
              </p>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <YouTubeVideoPlayer 
                  videoId="BWnpMM0sHUc"
                  title="Featured Demo Video"
                  showProductOverlays={true}
                  className="max-w-4xl mx-auto"
                />
                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-semibold text-gray-900 mb-1">AI Product Detection</h4>
                      <p className="text-sm text-gray-600">
                        Watch how products are automatically detected and made interactive. 
                        Click on the highlighted products to see the shopping experience in action.
                      </p>
                    </div>
                    <Badge className="bg-green-100 text-green-800 text-xs px-2 py-1">
                      Live Demo
                    </Badge>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Plus className="h-5 w-5 text-brand-brown" />
                Quick Actions
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button variant="outline" className="w-full justify-start" data-testid="add-product">
                <Package className="mr-2 h-4 w-4" />
                Add New Product
              </Button>
              <Button variant="outline" className="w-full justify-start" data-testid="view-analytics">
                <BarChart3 className="mr-2 h-4 w-4" />
                View Analytics
              </Button>
              <Button variant="outline" className="w-full justify-start" data-testid="manage-affiliates">
                <TrendingUp className="mr-2 h-4 w-4" />
                Manage Affiliates
              </Button>
            </CardContent>
          </Card>

          {/* Recent Activity */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span className="text-sm">New video uploaded: "Product Demo 2024"</span>
                  <Badge variant="secondary">2 min ago</Badge>
                </div>
                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded">
                  <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                  <span className="text-sm">Product added to inventory</span>
                  <Badge variant="secondary">1 hour ago</Badge>
                </div>
                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded">
                  <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                  <span className="text-sm">New affiliate registration</span>
                  <Badge variant="secondary">3 hours ago</Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Top Videos Performance */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-brand-brown" />
                Top Videos Performance
              </CardTitle>
              <div className="flex items-center gap-2">
                <Filter className="h-4 w-4 text-gray-500" />
                <div className="flex bg-gray-100 rounded-lg p-1">
                  {['today', 'this week', 'this month', 'search history'].map((timeframe) => (
                    <Button
                      key={timeframe}
                      variant={selectedTimeFrame === timeframe ? 'default' : 'ghost'}
                      size="sm"
                      onClick={() => setSelectedTimeFrame(timeframe)}
                      className={`capitalize text-xs ${
                        selectedTimeFrame === timeframe 
                          ? 'bg-white shadow-sm text-button-hover' 
                          : 'text-gray-600 hover:text-button-hover'
                      }`}
                      data-testid={`filter-${timeframe.replace(' ', '-')}`}
                    >
                      {timeframe}
                    </Button>
                  ))}
                </div>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {getSelectedData().length > 0 ? (
                getSelectedData().slice(0, 5).map((video: any, index: number) => (
                  <div key={video.videoId} className="flex items-center justify-between p-4 bg-white rounded-lg border">
                    <div className="flex items-center gap-4">
                      <Badge className="bg-black text-white">{index + 1}</Badge>
                      <div>
                        <h4 className="font-medium text-gray-900">{video.title}</h4>
                        <p className="text-sm text-gray-500">Video ID: {video.videoId}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-6">
                      <div className="text-center">
                        <div className="text-lg font-bold text-gray-900">{video.views?.toLocaleString() || 0}</div>
                        <div className="text-xs text-gray-500">Views</div>
                      </div>
                      <div className="text-center">
                        <div className="text-lg font-bold text-green-600">${video.revenue?.toLocaleString() || 0}</div>
                        <div className="text-xs text-gray-500">Revenue</div>
                      </div>
                      <div className="text-center">
                        <div className="text-lg font-bold text-button-hover">{video.clicks || 0}</div>
                        <div className="text-xs text-gray-500">Clicks</div>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8">
                  <Video className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No performance data available</h3>
                  <p className="text-gray-500">Upload your first video to see performance metrics here.</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Referral Modal */}
        <Dialog open={isReferralModalOpen} onOpenChange={setIsReferralModalOpen}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Gift className="h-6 w-6 text-[#404040]" />
                Refer a Friend
              </DialogTitle>
              <DialogDescription>
                Share our platform with someone you know and receive a 10% discount on your next subscription when they sign up!
              </DialogDescription>
            </DialogHeader>
            <ReferralForm onSuccess={() => setIsReferralModalOpen(false)} />
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}