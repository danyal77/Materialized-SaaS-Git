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
  Gift,
  UserCheck,
  Percent,
  ArrowUpRight,
  ArrowDownRight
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

  // Referral analytics data
  const { data: referralAnalytics, isLoading: isReferralLoading } = useQuery({
    queryKey: ["/api/referrals/analytics"],
  }) as { data: any, isLoading: boolean };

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
      <div className="max-w-7xl mx-auto p-8">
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
                className="border-gray-300 text-[#404040] hover:bg-[#404040] hover:text-white"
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
          <Card className="border border-[#404040] bg-gradient-to-r from-[#b8b5cc] to-[#a8a1c4]">
            <CardHeader>
              <CardTitle className="text-[#404040]">
                Choose Your Profile Type
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-700 mb-4">
                Get started by selecting your User Profile that matches your business or personal needs:
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <div className="text-center p-4 bg-[#ffffff] rounded-lg border">
                  <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-3">
                    <Package className="w-6 h-6 text-gray-600" />
                  </div>
                  <h4 className="font-semibold text-gray-900 mb-1">Brands</h4>
                  <p className="text-sm text-gray-600 mb-2">Product inventory & influencer marketing</p>
                  <p className="text-lg font-bold text-[#404040]">$250/mo</p>
                </div>
                <div className="text-center p-4 bg-[#ffffff] rounded-lg border">
                  <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-3">
                    <Video className="w-6 h-6 text-gray-600" />
                  </div>
                  <h4 className="font-semibold text-gray-900 mb-1">Creators</h4>
                  <p className="text-sm text-gray-600 mb-2">Shopify your videos & earn commissions</p>
                  <p className="text-lg font-bold text-[#404040]">$129/mo</p>
                </div>
                <div className="text-center p-4 bg-[#ffffff] rounded-lg border">
                  <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-3">
                    <BarChart3 className="w-6 h-6 text-gray-600" />
                  </div>
                  <h4 className="font-semibold text-gray-900 mb-1">Publishers</h4>
                  <p className="text-sm text-gray-600 mb-2">Curate your video playlist & generate royalties</p>
                  <p className="text-lg font-bold text-[#404040]">$499/mo</p>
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

        {/* Referral Analytics Section */}
        <div className="mb-8">
          <Card className="border border-[#404040] bg-gradient-to-r from-[#b8b5cc] to-[#a8a1c4]">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-[#404040]">
                  Referral Program Analytics
                </CardTitle>
                <Button 
                  className="bg-[#404040] hover:bg-[#303030] text-white"
                  onClick={() => setIsReferralModalOpen(true)}
                  data-testid="button-refer-friends-analytics"
                >
                  <Gift className="w-4 h-4 mr-2" />
                  Refer for Rewards
                </Button>
              </div>
              <p className="text-gray-700 text-sm mt-2">
                Track your referral success and earnings from sharing our platform
              </p>
            </CardHeader>
            <CardContent>
              {isReferralLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {[...Array(4)].map((_, i) => (
                    <div key={i} className="bg-white rounded-lg p-4 animate-pulse" data-testid="referral-loading-card">
                      <div className="h-4 bg-gray-200 rounded mb-2"></div>
                      <div className="h-8 bg-gray-200 rounded mb-1"></div>
                      <div className="h-3 bg-gray-200 rounded w-3/4"></div>
                    </div>
                  ))}
                </div>
              ) : referralAnalytics ? (
                <>
                  {/* Referral Metrics Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                    <div className="bg-white rounded-lg p-4 border border-gray-200" data-testid="referral-total-card">
                      <div className="flex items-center justify-between mb-2">
                        <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
                          <UserCheck className="w-4 h-4 text-gray-600" />
                        </div>
                        <Badge className="bg-gray-200 text-gray-800 text-xs">Total</Badge>
                      </div>
                      <div className="text-2xl font-bold text-[#404040]" data-testid="total-referrals-count">
                        {referralAnalytics.totalReferrals || 0}
                      </div>
                      <p className="text-xs text-gray-600">People Referred</p>
                    </div>

                    <div className="bg-white rounded-lg p-4 border border-gray-200" data-testid="referral-conversions-card">
                      <div className="flex items-center justify-between mb-2">
                        <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
                          <Users className="w-4 h-4 text-gray-600" />
                        </div>
                        <div className="flex items-center gap-1">
                          {referralAnalytics.conversionRate >= 0 ? (
                            <ArrowUpRight className="w-3 h-3 text-gray-500" />
                          ) : (
                            <ArrowDownRight className="w-3 h-3 text-gray-500" />
                          )}
                        </div>
                      </div>
                      <div className="text-2xl font-bold text-gray-700" data-testid="converted-referrals-count">
                        {referralAnalytics.subscribedReferrals || 0}
                      </div>
                      <p className="text-xs text-gray-600">Converted to Subscribers</p>
                    </div>

                    <div className="bg-white rounded-lg p-4 border border-gray-200" data-testid="referral-earnings-card">
                      <div className="flex items-center justify-between mb-2">
                        <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
                          <DollarSign className="w-4 h-4 text-gray-600" />
                        </div>
                        <Badge className="bg-gray-200 text-gray-800 text-xs">Earned</Badge>
                      </div>
                      <div className="text-2xl font-bold text-gray-700" data-testid="total-discount-earned">
                        ${(referralAnalytics.totalDiscountEarned || 0).toFixed(2)}
                      </div>
                      <p className="text-xs text-gray-600">Total Discount Value</p>
                    </div>

                    <div className="bg-white rounded-lg p-4 border border-gray-200" data-testid="referral-conversion-rate-card">
                      <div className="flex items-center justify-between mb-2">
                        <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
                          <Percent className="w-4 h-4 text-gray-600" />
                        </div>
                        <Badge 
                          className={`text-xs ${
                            (referralAnalytics.conversionRate || 0) >= 20 
                              ? 'bg-gray-300 text-gray-800' 
                              : (referralAnalytics.conversionRate || 0) >= 10
                              ? 'bg-gray-200 text-gray-700'
                              : 'bg-gray-100 text-gray-600'
                          }`}
                        >
                          {(referralAnalytics.conversionRate || 0) >= 20 ? 'Excellent' : 
                           (referralAnalytics.conversionRate || 0) >= 10 ? 'Good' : 'Growing'}
                        </Badge>
                      </div>
                      <div className="text-2xl font-bold text-gray-700" data-testid="conversion-rate-percentage">
                        {(referralAnalytics.conversionRate || 0).toFixed(1)}%
                      </div>
                      <p className="text-xs text-gray-600">Conversion Rate</p>
                    </div>
                  </div>

                  {/* Additional Referral Insights */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="bg-white rounded-lg p-4 border border-gray-200">
                      <h4 className="font-semibold text-[#404040] mb-3 flex items-center gap-2">
                        <TrendingUp className="w-4 h-4" />
                        Monthly Savings Potential
                      </h4>
                      <div className="space-y-2">
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-gray-600">Current Month Discount</span>
                          <span className="font-semibold text-gray-700" data-testid="monthly-discount-amount">
                            ${((referralAnalytics.totalDiscountEarned || 0) * 0.1).toFixed(2)}
                          </span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-gray-600">Potential Annual Savings</span>
                          <span className="font-semibold text-[#404040]">
                            ${((referralAnalytics.totalDiscountEarned || 0) * 1.2).toFixed(2)}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="bg-white rounded-lg p-4 border border-gray-200">
                      <h4 className="font-semibold text-[#404040] mb-3 flex items-center gap-2">
                        <Gift className="w-4 h-4" />
                        Referral Performance
                      </h4>
                      <div className="space-y-2">
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-gray-600">Success Rate</span>
                          <div className="flex items-center gap-2">
                            <div className="w-20 h-2 bg-gray-200 rounded-full overflow-hidden">
                              <div 
                                className="h-full bg-gray-400 transition-all duration-300"
                                style={{ width: `${Math.min((referralAnalytics.conversionRate || 0), 100)}%` }}
                              ></div>
                            </div>
                            <span className="text-xs font-medium">{(referralAnalytics.conversionRate || 0).toFixed(1)}%</span>
                          </div>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-gray-600">Next Reward At</span>
                          <span className="text-xs text-[#404040] font-medium">
                            {Math.max(0, 5 - (referralAnalytics.subscribedReferrals || 0))} more conversions
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                <div className="text-center py-8" data-testid="referral-no-data">
                  <Gift className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Start Your Referral Journey</h3>
                  <p className="text-gray-500 mb-4">
                    Share our platform with friends and earn a 10% discount on your next subscription for each successful referral.
                  </p>
                  <Button 
                    className="bg-[#404040] hover:bg-[#303030] text-white"
                    onClick={() => setIsReferralModalOpen(true)}
                    data-testid="button-start-referring"
                  >
                    <Gift className="w-4 h-4 mr-2" />
                    Send Your First Referral
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Stats this month - Priority Section */}
        <div className="mb-8">
          <Card className="border border-[#404040] bg-gradient-to-r from-[#b8b5cc] to-[#a8a1c4]">
            <CardHeader>
              <CardTitle className="text-[#404040]">
                Stats This Month
              </CardTitle>
              <p className="text-gray-700 text-sm mt-2">
                Your key performance metrics and analytics overview
              </p>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <Card data-testid="stat-views" className="border-gray-200">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Total Views</CardTitle>
                    <Eye className="h-4 w-4 text-brand-brown" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{dashboardData?.totalViews?.toLocaleString() || 0}</div>
                    <p className="text-xs text-muted-foreground">Video engagement</p>
                  </CardContent>
                </Card>

                <Card data-testid="stat-revenue" className="border-gray-200">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
                    <DollarSign className="h-4 w-4 text-brand-brown" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">${dashboardData?.totalRevenue?.toLocaleString() || 0}</div>
                    <p className="text-xs text-muted-foreground">Sales generated</p>
                  </CardContent>
                </Card>

                <Card data-testid="stat-charity" className="border-gray-200">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Charity Contributions</CardTitle>
                    <Heart className="h-4 w-4 text-gray-500" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">${contributionsTotal?.total?.toFixed(2) || "0.00"}</div>
                    <p className="text-xs text-muted-foreground">Total donated</p>
                  </CardContent>
                </Card>

                <Card data-testid="stat-ctr" className="border-gray-200">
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
            </CardContent>
          </Card>
        </div>

        {/* Charity Commitment */}
        {charityCommitment ? (
          <div className="mb-8">
            <Card data-testid="charity-commitment-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Heart className="h-5 w-5 text-gray-500" />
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
                    <p className="text-2xl font-bold text-gray-700">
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
                <CardTitle>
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
              <CardTitle>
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
                    <Badge className="bg-gray-200 text-gray-800 text-xs px-2 py-1">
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
                  <div className="w-2 h-2 bg-gray-400 rounded-full"></div>
                  <span className="text-sm">New video uploaded: "Product Demo 2024"</span>
                  <Badge variant="secondary">2 min ago</Badge>
                </div>
                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded">
                  <div className="w-2 h-2 bg-gray-400 rounded-full"></div>
                  <span className="text-sm">Product added to inventory</span>
                  <Badge variant="secondary">1 hour ago</Badge>
                </div>
                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded">
                  <div className="w-2 h-2 bg-gray-500 rounded-full"></div>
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
                        <div className="text-lg font-bold text-gray-700">${video.revenue?.toLocaleString() || 0}</div>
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
                Refer for Rewards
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