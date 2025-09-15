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
  ArrowDownRight,
  LinkIcon,
  Copy,
  ExternalLink,
  Clock,
  CheckCircle,
  AlertCircle,
  TrendingDown,
  MousePointer,
  Target,
  Banknote,
  CreditCard,
  Activity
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
import { useToast } from "@/hooks/use-toast";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function Dashboard() {
  const [selectedTimeFrame, setSelectedTimeFrame] = useState('week');
  const [uploadingVideoId, setUploadingVideoId] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [showUploadProgress, setShowUploadProgress] = useState(false);
  const [isReferralModalOpen, setIsReferralModalOpen] = useState(false);
  const [utmTimeframe, setUtmTimeframe] = useState('30d');
  const [performanceTimeframe, setPerformanceTimeframe] = useState('30d');
  const { toast } = useToast();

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

  // New comprehensive dashboard API queries
  const { data: affiliateLinksData, isLoading: isAffiliateLinksLoading } = useQuery({
    queryKey: ["/api/dashboard/affiliate-links"],
  }) as { data: any, isLoading: boolean };

  const { data: utmTrackingData, isLoading: isUtmTrackingLoading } = useQuery({
    queryKey: ["/api/dashboard/utm-tracking", utmTimeframe],
    queryFn: async () => {
      const response = await fetch(`/api/dashboard/utm-tracking?timeframe=${utmTimeframe}`);
      return response.json();
    }
  }) as { data: any, isLoading: boolean };

  const { data: rewardsSummaryData, isLoading: isRewardsSummaryLoading } = useQuery({
    queryKey: ["/api/dashboard/rewards-summary"],
  }) as { data: any, isLoading: boolean };

  const { data: payoutsData, isLoading: isPayoutsLoading } = useQuery({
    queryKey: ["/api/dashboard/payouts"],
  }) as { data: any, isLoading: boolean };

  const { data: performanceData, isLoading: isPerformanceLoading } = useQuery({
    queryKey: ["/api/dashboard/performance", performanceTimeframe],
    queryFn: async () => {
      const response = await fetch(`/api/dashboard/performance?timeframe=${performanceTimeframe}`);
      return response.json();
    }
  }) as { data: any, isLoading: boolean };

  // Helper functions
  const copyToClipboard = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast({
        title: "Copied!",
        description: `${label} copied to clipboard`,
      });
    } catch (err) {
      toast({
        title: "Error",
        description: "Failed to copy to clipboard",
        variant: "destructive",
      });
    }
  };

  const formatCurrency = (amount: string | number) => {
    const numAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
    }).format(numAmount);
  };

  const formatPercentage = (value: string | number) => {
    const numValue = typeof value === 'string' ? parseFloat(value) : value;
    return `${numValue.toFixed(2)}%`;
  };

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
      <div className="max-w-7xl mx-auto main-content">
        {/* Header with Upload */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="font-black text-gray-900">Dashboard</h1>
          </div>
          <div className="flex gap-4">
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

        {/* Dashboard Navigation Menu */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 mb-8 p-4">
          <nav className="flex flex-wrap gap-2">
            <button 
              onClick={() => document.getElementById('stats-overview')?.scrollIntoView({ behavior: 'smooth' })}
              className="px-4 py-2 text-sm font-bold text-gray-700 hover:text-[#404040] hover:bg-gray-50 hover:underline rounded-md transition-colors"
              data-testid="nav-stats"
            >
              Stats Overview
            </button>
            <button 
              onClick={() => document.getElementById('affiliate-links')?.scrollIntoView({ behavior: 'smooth' })}
              className="px-4 py-2 text-sm font-bold text-gray-700 hover:text-[#404040] hover:bg-gray-50 hover:underline rounded-md transition-colors"
              data-testid="nav-affiliate"
            >
              Affiliate Links
            </button>
            <button 
              onClick={() => document.getElementById('charity-support')?.scrollIntoView({ behavior: 'smooth' })}
              className="px-4 py-2 text-sm font-bold text-gray-700 hover:text-[#404040] hover:bg-gray-50 hover:underline rounded-md transition-colors"
              data-testid="nav-charity"
            >
              Charity Support
            </button>
            <button 
              onClick={() => document.getElementById('video-demo')?.scrollIntoView({ behavior: 'smooth' })}
              className="px-4 py-2 text-sm font-bold text-gray-700 hover:text-[#404040] hover:bg-gray-50 hover:underline rounded-md transition-colors"
              data-testid="nav-demo"
            >
              Video Demo
            </button>
            <button 
              onClick={() => document.getElementById('quick-actions')?.scrollIntoView({ behavior: 'smooth' })}
              className="px-4 py-2 text-sm font-bold text-gray-700 hover:text-[#404040] hover:bg-gray-50 hover:underline rounded-md transition-colors"
              data-testid="nav-actions"
            >
              Quick Actions
            </button>
            <button 
              onClick={() => document.getElementById('performance')?.scrollIntoView({ behavior: 'smooth' })}
              className="px-4 py-2 text-sm font-bold text-gray-700 hover:text-[#404040] hover:bg-gray-50 hover:underline rounded-md transition-colors"
              data-testid="nav-performance"
            >
              Performance
            </button>
          </nav>
        </div>

        {/* Stats this month - TOP PRIORITY SECTION */}
        <div id="stats-overview" className="mb-8">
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

        {/* Affiliate Links Management Section */}
        <div id="affiliate-links" className="mb-8">
          <Card className="border border-[#404040] bg-gradient-to-r from-[#b8b5cc] to-[#a8a1c4]">
            <CardHeader>
              <CardTitle className="text-[#404040]">
                Affiliate Links Management
              </CardTitle>
              <p className="text-gray-700 text-sm mt-2">
                Manage your affiliate tracking links and monitor performance across all your videos
              </p>
            </CardHeader>
            <CardContent>
              {isAffiliateLinksLoading ? (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {[...Array(3)].map((_, i) => (
                    <div key={i} className="bg-white rounded-lg p-4 animate-pulse" data-testid="affiliate-loading-card">
                      <div className="h-4 bg-gray-200 rounded mb-2"></div>
                      <div className="h-8 bg-gray-200 rounded mb-1"></div>
                      <div className="h-3 bg-gray-200 rounded w-3/4"></div>
                    </div>
                  ))}
                </div>
              ) : affiliateLinksData?.success ? (
                <>
                  {/* User Tracking Overview */}
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
                    <div className="bg-white rounded-lg p-4 border border-gray-200" data-testid="affiliate-tracking-id-card">
                      <div className="flex items-center justify-between mb-2">
                        <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
                          <LinkIcon className="w-4 h-4 text-gray-600" />
                        </div>
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          onClick={() => copyToClipboard(affiliateLinksData.data.userTracking.affiliateTrackingId, "Affiliate Tracking ID")}
                          data-testid="copy-affiliate-id"
                        >
                          <Copy className="w-3 h-3" />
                        </Button>
                      </div>
                      <div className="text-2xl font-bold text-[#404040]" data-testid="affiliate-tracking-id">
                        {affiliateLinksData.data.userTracking.affiliateTrackingId?.slice(0, 8)}...
                      </div>
                      <p className="text-xs text-gray-600">Affiliate Tracking ID</p>
                    </div>

                    <div className="bg-white rounded-lg p-4 border border-gray-200" data-testid="referral-code-card">
                      <div className="flex items-center justify-between mb-2">
                        <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
                          <UserCheck className="w-4 h-4 text-gray-600" />
                        </div>
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          onClick={() => copyToClipboard(affiliateLinksData.data.userTracking.referralCode, "Referral Code")}
                          data-testid="copy-referral-code"
                        >
                          <Copy className="w-3 h-3" />
                        </Button>
                      </div>
                      <div className="text-2xl font-bold text-gray-700" data-testid="referral-code">
                        {affiliateLinksData.data.userTracking.referralCode}
                      </div>
                      <p className="text-xs text-gray-600">Referral Code</p>
                    </div>

                    <div className="bg-white rounded-lg p-4 border border-gray-200" data-testid="commission-rate-card">
                      <div className="flex items-center justify-between mb-2">
                        <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
                          <Percent className="w-4 h-4 text-gray-600" />
                        </div>
                        <Badge className="bg-gray-200 text-gray-800 text-xs">Rate</Badge>
                      </div>
                      <div className="text-2xl font-bold text-gray-700" data-testid="commission-rate">
                        {formatPercentage(parseFloat(affiliateLinksData.data.userTracking.commissionRate || '0') * 100)}
                      </div>
                      <p className="text-xs text-gray-600">Commission Rate</p>
                    </div>
                  </div>

                  {/* Performance Summary */}
                  <div className="bg-white rounded-lg p-4 border border-gray-200 mb-6">
                    <h4 className="font-semibold text-[#404040] mb-3 flex items-center gap-2">
                      <BarChart3 className="w-4 h-4" />
                      Affiliate Performance Summary
                    </h4>
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-gray-900" data-testid="total-videos-count">
                          {affiliateLinksData.data.summary.totalVideos}
                        </div>
                        <div className="text-sm text-gray-600">Total Videos</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-gray-700" data-testid="total-clicks-count">
                          {affiliateLinksData.data.summary.totalClicks?.toLocaleString()}
                        </div>
                        <div className="text-sm text-gray-600">Total Clicks</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-gray-700" data-testid="total-conversions-count">
                          {affiliateLinksData.data.summary.totalConversions?.toLocaleString()}
                        </div>
                        <div className="text-sm text-gray-600">Total Conversions</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-[#404040]" data-testid="average-ctr">
                          {affiliateLinksData.data.summary.averageCTR}%
                        </div>
                        <div className="text-sm text-gray-600">Average CTR</div>
                      </div>
                    </div>
                  </div>

                  {/* Video Links List */}
                  <div className="bg-white rounded-lg border border-gray-200">
                    <div className="p-4 border-b border-gray-200">
                      <h4 className="font-semibold text-[#404040] flex items-center gap-2">
                        <Video className="w-4 h-4" />
                        Video Affiliate Links ({affiliateLinksData.data.videoLinks?.length || 0})
                      </h4>
                    </div>
                    <div className="p-4">
                      {affiliateLinksData.data.videoLinks?.length > 0 ? (
                        <div className="space-y-4 max-h-96 overflow-y-auto">
                          {affiliateLinksData.data.videoLinks.slice(0, 10).map((videoLink: any) => (
                            <div key={videoLink.videoId} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg" data-testid={`video-link-${videoLink.videoId}`}>
                              <div className="flex-1 min-w-0">
                                <h5 className="font-medium text-gray-900 truncate">{videoLink.title}</h5>
                                <div className="flex items-center gap-4 mt-1">
                                  <div className="text-sm text-gray-600">
                                    <span className="font-medium">{videoLink.performance.clicks}</span> clicks
                                  </div>
                                  <div className="text-sm text-gray-600">
                                    <span className="font-medium">{videoLink.performance.conversions}</span> conversions
                                  </div>
                                  <div className="text-sm text-gray-600">
                                    <span className="font-medium">{formatCurrency(videoLink.performance.revenue)}</span> revenue
                                  </div>
                                  <div className="text-sm text-gray-600">
                                    CTR: <span className="font-medium">{videoLink.performance.ctr}%</span>
                                  </div>
                                </div>
                              </div>
                              <div className="flex items-center gap-2 ml-4">
                                <Button 
                                  variant="outline" 
                                  size="sm" 
                                  onClick={() => copyToClipboard(videoLink.affiliateUrl, "Affiliate Link")}
                                  data-testid={`copy-link-${videoLink.videoId}`}
                                >
                                  <Copy className="w-3 h-3 mr-1" />
                                  Copy Link
                                </Button>
                                <Button 
                                  variant="outline" 
                                  size="sm" 
                                  onClick={() => window.open(videoLink.affiliateUrl, '_blank')}
                                  data-testid={`open-link-${videoLink.videoId}`}
                                >
                                  <ExternalLink className="w-3 h-3" />
                                </Button>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="text-center py-8" data-testid="no-affiliate-links">
                          <LinkIcon className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                          <h3 className="text-lg font-medium text-gray-900 mb-2">No Affiliate Links Yet</h3>
                          <p className="text-gray-500 mb-4">
                            Upload videos to automatically generate affiliate tracking links.
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </>
              ) : (
                <div className="text-center py-8" data-testid="affiliate-error">
                  <AlertCircle className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Unable to Load Affiliate Data</h3>
                  <p className="text-gray-500">
                    There was an issue loading your affiliate links. Please try again later.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* UTM Tracking Dashboard Section */}
        <div className="mb-8">
          <Card className="border border-[#404040] bg-gradient-to-r from-[#b8b5cc] to-[#a8a1c4]">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-[#404040]">
                    UTM Tracking Analytics
                  </CardTitle>
                  <p className="text-gray-700 text-sm mt-2">
                    Monitor UTM parameter performance across your video campaigns
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Select value={utmTimeframe} onValueChange={setUtmTimeframe}>
                    <SelectTrigger className="w-[120px]" data-testid="utm-timeframe-selector">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="7d">Last 7 days</SelectItem>
                      <SelectItem value="30d">Last 30 days</SelectItem>
                      <SelectItem value="90d">Last 90 days</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {isUtmTrackingLoading ? (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                    {[...Array(3)].map((_, i) => (
                      <div key={i} className="bg-white rounded-lg p-4 animate-pulse" data-testid="utm-loading-card">
                        <div className="h-4 bg-gray-200 rounded mb-2"></div>
                        <div className="h-8 bg-gray-200 rounded mb-1"></div>
                        <div className="h-3 bg-gray-200 rounded w-3/4"></div>
                      </div>
                    ))}
                  </div>
                  <div className="bg-white rounded-lg p-4 animate-pulse">
                    <div className="h-64 bg-gray-200 rounded"></div>
                  </div>
                </div>
              ) : utmTrackingData?.success ? (
                <>
                  {/* UTM Summary Cards */}
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
                    <div className="bg-white rounded-lg p-4 border border-gray-200" data-testid="utm-summary-videos">
                      <div className="flex items-center justify-between mb-2">
                        <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
                          <Video className="w-4 h-4 text-gray-600" />
                        </div>
                        <Badge className="bg-gray-200 text-gray-800 text-xs">Videos</Badge>
                      </div>
                      <div className="text-2xl font-bold text-[#404040]" data-testid="utm-total-videos">
                        {utmTrackingData.data.summary.totalVideos}
                      </div>
                      <p className="text-xs text-gray-600">Tracked Videos</p>
                    </div>

                    <div className="bg-white rounded-lg p-4 border border-gray-200" data-testid="utm-summary-clicks">
                      <div className="flex items-center justify-between mb-2">
                        <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
                          <MousePointer className="w-4 h-4 text-gray-600" />
                        </div>
                        <Badge className="bg-gray-200 text-gray-800 text-xs">Clicks</Badge>
                      </div>
                      <div className="text-2xl font-bold text-gray-700" data-testid="utm-total-clicks">
                        {utmTrackingData.data.summary.totalClicks?.toLocaleString()}
                      </div>
                      <p className="text-xs text-gray-600">Total Clicks</p>
                    </div>

                    <div className="bg-white rounded-lg p-4 border border-gray-200" data-testid="utm-summary-conversions">
                      <div className="flex items-center justify-between mb-2">
                        <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
                          <Target className="w-4 h-4 text-gray-600" />
                        </div>
                        <Badge className="bg-gray-200 text-gray-800 text-xs">Conversions</Badge>
                      </div>
                      <div className="text-2xl font-bold text-gray-700" data-testid="utm-total-conversions">
                        {utmTrackingData.data.summary.totalConversions?.toLocaleString()}
                      </div>
                      <p className="text-xs text-gray-600">Total Conversions</p>
                    </div>
                  </div>

                  {/* UTM Source Performance */}
                  <div className="bg-white rounded-lg border border-gray-200 mb-6">
                    <div className="p-4 border-b border-gray-200">
                      <h4 className="font-semibold text-[#404040] flex items-center gap-2">
                        <BarChart3 className="w-4 h-4" />
                        Performance by UTM Source
                      </h4>
                    </div>
                    <div className="p-4">
                      {Object.keys(utmTrackingData.data.aggregations.bySource).length > 0 ? (
                        <div className="space-y-4">
                          {Object.entries(utmTrackingData.data.aggregations.bySource).slice(0, 5).map(([source, data]: [string, any]) => (
                            <div key={source} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg" data-testid={`utm-source-${source}`}>
                              <div className="flex-1">
                                <h5 className="font-medium text-gray-900 capitalize">{source}</h5>
                                <div className="flex items-center gap-4 mt-1">
                                  <div className="text-sm text-gray-600">
                                    <span className="font-medium">{data.videos}</span> videos
                                  </div>
                                  <div className="text-sm text-gray-600">
                                    <span className="font-medium">{data.clicks?.toLocaleString()}</span> clicks
                                  </div>
                                  <div className="text-sm text-gray-600">
                                    <span className="font-medium">{data.conversions}</span> conversions
                                  </div>
                                  <div className="text-sm text-gray-600">
                                    <span className="font-medium">{formatCurrency(data.revenue || 0)}</span> revenue
                                  </div>
                                </div>
                              </div>
                              <div className="text-right">
                                <div className="text-lg font-bold text-[#404040]">
                                  {data.clicks > 0 ? ((data.conversions / data.clicks) * 100).toFixed(2) : '0.00'}%
                                </div>
                                <div className="text-xs text-gray-600">Conversion Rate</div>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="text-center py-8" data-testid="no-utm-sources">
                          <BarChart3 className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                          <h3 className="text-lg font-medium text-gray-900 mb-2">No UTM Source Data</h3>
                          <p className="text-gray-500">
                            UTM tracking data will appear here as your videos gain traction.
                          </p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* UTM Campaign Performance */}
                  <div className="bg-white rounded-lg border border-gray-200 mb-6">
                    <div className="p-4 border-b border-gray-200">
                      <h4 className="font-semibold text-[#404040] flex items-center gap-2">
                        <TrendingUp className="w-4 h-4" />
                        Performance by UTM Campaign
                      </h4>
                    </div>
                    <div className="p-4">
                      {Object.keys(utmTrackingData.data.aggregations.byCampaign).length > 0 ? (
                        <div className="space-y-4">
                          {Object.entries(utmTrackingData.data.aggregations.byCampaign).slice(0, 5).map(([campaign, data]: [string, any]) => (
                            <div key={campaign} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg" data-testid={`utm-campaign-${campaign}`}>
                              <div className="flex-1">
                                <h5 className="font-medium text-gray-900 capitalize">{campaign}</h5>
                                <div className="flex items-center gap-4 mt-1">
                                  <div className="text-sm text-gray-600">
                                    <span className="font-medium">{data.videos}</span> videos
                                  </div>
                                  <div className="text-sm text-gray-600">
                                    <span className="font-medium">{data.clicks?.toLocaleString()}</span> clicks
                                  </div>
                                  <div className="text-sm text-gray-600">
                                    <span className="font-medium">{data.conversions}</span> conversions
                                  </div>
                                  <div className="text-sm text-gray-600">
                                    <span className="font-medium">{formatCurrency(data.revenue || 0)}</span> revenue
                                  </div>
                                </div>
                              </div>
                              <div className="text-right">
                                <div className="text-lg font-bold text-[#404040]">
                                  {data.clicks > 0 ? ((data.conversions / data.clicks) * 100).toFixed(2) : '0.00'}%
                                </div>
                                <div className="text-xs text-gray-600">Conversion Rate</div>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="text-center py-8" data-testid="no-utm-campaigns">
                          <TrendingUp className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                          <h3 className="text-lg font-medium text-gray-900 mb-2">No UTM Campaign Data</h3>
                          <p className="text-gray-500">
                            UTM campaign performance data will appear here as your campaigns drive traffic.
                          </p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Individual Video UTM Performance */}
                  <div className="bg-white rounded-lg border border-gray-200">
                    <div className="p-4 border-b border-gray-200">
                      <h4 className="font-semibold text-[#404040] flex items-center gap-2">
                        <Video className="w-4 h-4" />
                        Individual Video UTM Performance ({utmTrackingData.data.utmPerformance?.length || 0})
                      </h4>
                    </div>
                    <div className="p-4">
                      {utmTrackingData.data.utmPerformance?.length > 0 ? (
                        <div className="space-y-4 max-h-96 overflow-y-auto">
                          {utmTrackingData.data.utmPerformance.slice(0, 10).map((video: any) => (
                            <div key={video.videoId} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg" data-testid={`utm-video-${video.videoId}`}>
                              <div className="flex-1 min-w-0">
                                <h5 className="font-medium text-gray-900 truncate">{video.title}</h5>
                                <div className="flex items-center gap-4 mt-1 text-sm text-gray-600">
                                  <div>Source: <span className="font-medium">{video.utmSource || 'N/A'}</span></div>
                                  <div>Medium: <span className="font-medium">{video.utmMedium || 'N/A'}</span></div>
                                  <div>Campaign: <span className="font-medium">{video.utmCampaign || 'N/A'}</span></div>
                                </div>
                              </div>
                              <div className="flex items-center gap-4 ml-4">
                                <div className="text-center">
                                  <div className="text-lg font-bold text-gray-900">{video.clicks}</div>
                                  <div className="text-xs text-gray-600">Clicks</div>
                                </div>
                                <div className="text-center">
                                  <div className="text-lg font-bold text-gray-700">{video.conversions}</div>
                                  <div className="text-xs text-gray-600">Conversions</div>
                                </div>
                                <div className="text-center">
                                  <div className="text-lg font-bold text-[#404040]">{formatCurrency(video.revenue)}</div>
                                  <div className="text-xs text-gray-600">Revenue</div>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="text-center py-8" data-testid="no-utm-videos">
                          <Video className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                          <h3 className="text-lg font-medium text-gray-900 mb-2">No Video UTM Data</h3>
                          <p className="text-gray-500">
                            Upload videos with UTM parameters to track their performance here.
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </>
              ) : (
                <div className="text-center py-8" data-testid="utm-error">
                  <AlertCircle className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Unable to Load UTM Data</h3>
                  <p className="text-gray-500">
                    There was an issue loading your UTM tracking data. Please try again later.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Enhanced Referral Rewards Summary Section */}
        <div className="mb-8">
          <Card className="border border-[#404040] bg-gradient-to-r from-[#b8b5cc] to-[#a8a1c4]">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-[#404040]">
                    Referral Rewards Dashboard
                  </CardTitle>
                  <p className="text-gray-700 text-sm mt-2">
                    Track your referral earnings, balance, and program performance
                  </p>
                </div>
                <Button 
                  className="bg-[#404040] hover:bg-[#303030] text-white"
                  onClick={() => setIsReferralModalOpen(true)}
                  data-testid="button-refer-friends-rewards"
                >
                  <Gift className="w-4 h-4 mr-2" />
                  Refer for Rewards
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {isRewardsSummaryLoading || isReferralLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {[...Array(4)].map((_, i) => (
                    <div key={i} className="bg-white rounded-lg p-4 animate-pulse" data-testid="referral-loading-card">
                      <div className="h-4 bg-gray-200 rounded mb-2"></div>
                      <div className="h-8 bg-gray-200 rounded mb-1"></div>
                      <div className="h-3 bg-gray-200 rounded w-3/4"></div>
                    </div>
                  ))}
                </div>
              ) : rewardsSummaryData?.success ? (
                <>
                  {/* Enhanced Referral Rewards Metrics Grid */}
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                    <div className="bg-white rounded-lg p-4 border border-gray-200" data-testid="rewards-balance-card">
                      <div className="flex items-center justify-between mb-2">
                        <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
                          <Banknote className="w-4 h-4 text-gray-600" />
                        </div>
                        <Badge className="bg-gray-200 text-gray-800 text-xs">Balance</Badge>
                      </div>
                      <div className="text-2xl font-bold text-[#404040]" data-testid="current-balance">
                        {formatCurrency(rewardsSummaryData.data.summary.currentBalance)}
                      </div>
                      <p className="text-xs text-gray-600">Available Balance</p>
                    </div>

                    <div className="bg-white rounded-lg p-4 border border-gray-200" data-testid="lifetime-earnings-card">
                      <div className="flex items-center justify-between mb-2">
                        <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
                          <DollarSign className="w-4 h-4 text-gray-600" />
                        </div>
                        <Badge className="bg-gray-200 text-gray-800 text-xs">Lifetime</Badge>
                      </div>
                      <div className="text-2xl font-bold text-gray-700" data-testid="lifetime-earnings">
                        {formatCurrency(rewardsSummaryData.data.summary.lifetimeEarnings)}
                      </div>
                      <p className="text-xs text-gray-600">Total Earned</p>
                    </div>

                    <div className="bg-white rounded-lg p-4 border border-gray-200" data-testid="total-referrals-card">
                      <div className="flex items-center justify-between mb-2">
                        <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
                          <UserCheck className="w-4 h-4 text-gray-600" />
                        </div>
                        <Badge className="bg-gray-200 text-gray-800 text-xs">Referrals</Badge>
                      </div>
                      <div className="text-2xl font-bold text-gray-700" data-testid="total-referrals-summary">
                        {rewardsSummaryData.data.summary.totalReferrals}
                      </div>
                      <p className="text-xs text-gray-600">People Referred</p>
                    </div>

                    <div className="bg-white rounded-lg p-4 border border-gray-200" data-testid="conversion-rate-card">
                      <div className="flex items-center justify-between mb-2">
                        <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
                          <Percent className="w-4 h-4 text-gray-600" />
                        </div>
                        <Badge 
                          className={`text-xs ${
                            parseFloat(rewardsSummaryData.data.summary.conversionRate) >= 20 
                              ? 'bg-gray-300 text-gray-800' 
                              : parseFloat(rewardsSummaryData.data.summary.conversionRate) >= 10
                              ? 'bg-gray-200 text-gray-700'
                              : 'bg-gray-100 text-gray-600'
                          }`}
                        >
                          {parseFloat(rewardsSummaryData.data.summary.conversionRate) >= 20 ? 'Excellent' : 
                           parseFloat(rewardsSummaryData.data.summary.conversionRate) >= 10 ? 'Good' : 'Growing'}
                        </Badge>
                      </div>
                      <div className="text-2xl font-bold text-gray-700" data-testid="conversion-rate-summary">
                        {rewardsSummaryData.data.summary.conversionRate}%
                      </div>
                      <p className="text-xs text-gray-600">Conversion Rate</p>
                    </div>
                  </div>

                  {/* Referral Status Breakdown */}
                  <div className="bg-white rounded-lg p-4 border border-gray-200 mb-6">
                    <h4 className="font-semibold text-[#404040] mb-3 flex items-center gap-2">
                      <Users className="w-4 h-4" />
                      Referral Status Breakdown
                    </h4>
                    <div className="grid grid-cols-3 gap-4">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-gray-900" data-testid="subscribed-referrals">
                          {rewardsSummaryData.data.summary.subscribedReferrals}
                        </div>
                        <div className="text-sm text-gray-600">Subscribed</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-gray-700" data-testid="pending-referrals">
                          {rewardsSummaryData.data.summary.pendingReferrals}
                        </div>
                        <div className="text-sm text-gray-600">Pending</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-gray-500" data-testid="expired-referrals">
                          {rewardsSummaryData.data.summary.expiredReferrals}
                        </div>
                        <div className="text-sm text-gray-600">Expired</div>
                      </div>
                    </div>
                  </div>

                  {/* Recent Rewards & Performance Insights */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                    <div className="bg-white rounded-lg border border-gray-200">
                      <div className="p-4 border-b border-gray-200">
                        <h4 className="font-semibold text-[#404040] flex items-center gap-2">
                          <Gift className="w-4 h-4" />
                          Recent Rewards ({rewardsSummaryData.data.recentRewards?.length || 0})
                        </h4>
                      </div>
                      <div className="p-4">
                        {rewardsSummaryData.data.recentRewards?.length > 0 ? (
                          <div className="space-y-3 max-h-48 overflow-y-auto">
                            {rewardsSummaryData.data.recentRewards.map((reward: any) => (
                              <div key={reward.id} className="flex items-center justify-between p-2 bg-gray-50 rounded" data-testid={`recent-reward-${reward.id}`}>
                                <div>
                                  <div className="font-medium text-sm text-gray-900">{reward.referredName}</div>
                                  <div className="text-xs text-gray-600">{reward.profileType} • {new Date(reward.appliedAt).toLocaleDateString()}</div>
                                </div>
                                <div className="text-sm font-semibold text-[#404040]">
                                  {formatCurrency(reward.amount)}
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="text-center py-8">
                            <Gift className="h-8 w-8 text-gray-300 mx-auto mb-2" />
                            <p className="text-gray-500 text-sm">No recent rewards yet</p>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="bg-white rounded-lg border border-gray-200">
                      <div className="p-4 border-b border-gray-200">
                        <h4 className="font-semibold text-[#404040] flex items-center gap-2">
                          <TrendingUp className="w-4 h-4" />
                          Performance Metrics
                        </h4>
                      </div>
                      <div className="p-4 space-y-4">
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-gray-600">Avg. Reward per Referral</span>
                          <span className="font-semibold text-gray-700" data-testid="avg-reward-per-referral">
                            {formatCurrency(rewardsSummaryData.data.performanceMetrics.averageRewardPerReferral)}
                          </span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-gray-600">Best Performing Month</span>
                          <span className="font-semibold text-[#404040]" data-testid="best-month">
                            {rewardsSummaryData.data.performanceMetrics.bestMonth || 'N/A'}
                          </span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-gray-600">Months Active</span>
                          <span className="font-semibold text-gray-700" data-testid="months-active">
                            {rewardsSummaryData.data.performanceMetrics.totalMonthsActive}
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

        {/* Payout Tracking Section */}
        <div className="mb-8">
          <Card className="border border-[#404040] bg-gradient-to-r from-[#b8b5cc] to-[#a8a1c4]">
            <CardHeader>
              <CardTitle className="text-[#404040]">
                Payout Tracking
              </CardTitle>
              <p className="text-gray-700 text-sm mt-2">
                Monitor your payout status, history, and eligibility for rewards
              </p>
            </CardHeader>
            <CardContent>
              {isPayoutsLoading ? (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                    {[...Array(3)].map((_, i) => (
                      <div key={i} className="bg-white rounded-lg p-4 animate-pulse" data-testid="payout-loading-card">
                        <div className="h-4 bg-gray-200 rounded mb-2"></div>
                        <div className="h-8 bg-gray-200 rounded mb-1"></div>
                        <div className="h-3 bg-gray-200 rounded w-3/4"></div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : payoutsData?.success ? (
                <>
                  {/* Payout Status Cards */}
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
                    <div className="bg-white rounded-lg p-4 border border-gray-200" data-testid="available-balance-card">
                      <div className="flex items-center justify-between mb-2">
                        <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
                          <Banknote className="w-4 h-4 text-gray-600" />
                        </div>
                        <Badge 
                          className={`text-xs ${
                            payoutsData.data.currentStatus.isEligibleForPayout 
                              ? 'bg-gray-300 text-gray-800' 
                              : 'bg-gray-100 text-gray-600'
                          }`}
                        >
                          {payoutsData.data.currentStatus.isEligibleForPayout ? 'Ready' : 'Pending'}
                        </Badge>
                      </div>
                      <div className="text-2xl font-bold text-[#404040]" data-testid="available-balance">
                        {formatCurrency(payoutsData.data.currentStatus.availableBalance)}
                      </div>
                      <p className="text-xs text-gray-600">Available Balance</p>
                    </div>

                    <div className="bg-white rounded-lg p-4 border border-gray-200" data-testid="next-payout-card">
                      <div className="flex items-center justify-between mb-2">
                        <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
                          <Clock className="w-4 h-4 text-gray-600" />
                        </div>
                        <Badge className="bg-gray-200 text-gray-800 text-xs">Next</Badge>
                      </div>
                      <div className="text-2xl font-bold text-gray-700" data-testid="next-payout-date">
                        {payoutsData.data.currentStatus.nextPayoutDate 
                          ? new Date(payoutsData.data.currentStatus.nextPayoutDate).toLocaleDateString()
                          : 'N/A'
                        }
                      </div>
                      <p className="text-xs text-gray-600">Next Payout Date</p>
                    </div>

                    <div className="bg-white rounded-lg p-4 border border-gray-200" data-testid="lifetime-payouts-card">
                      <div className="flex items-center justify-between mb-2">
                        <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
                          <CreditCard className="w-4 h-4 text-gray-600" />
                        </div>
                        <Badge className="bg-gray-200 text-gray-800 text-xs">Total</Badge>
                      </div>
                      <div className="text-2xl font-bold text-gray-700" data-testid="total-paid-out">
                        {formatCurrency(payoutsData.data.metrics.totalPaidOut)}
                      </div>
                      <p className="text-xs text-gray-600">Total Paid Out</p>
                    </div>
                  </div>

                  {/* Payout Eligibility Status */}
                  <div className="bg-white rounded-lg p-4 border border-gray-200 mb-6">
                    <h4 className="font-semibold text-[#404040] mb-3 flex items-center gap-2">
                      <Activity className="w-4 h-4" />
                      Payout Eligibility Status
                    </h4>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-gray-600">
                          Minimum payout threshold: {formatCurrency(payoutsData.data.currentStatus.minPayoutThreshold)}
                        </p>
                        <p className="text-lg font-semibold text-gray-900 mt-1">
                          {payoutsData.data.currentStatus.isEligibleForPayout 
                            ? `Ready for payout: ${formatCurrency(payoutsData.data.currentStatus.estimatedPayoutAmount)}`
                            : `Need ${formatCurrency(parseFloat(payoutsData.data.currentStatus.minPayoutThreshold) - parseFloat(payoutsData.data.currentStatus.availableBalance))} more to qualify`
                          }
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        {payoutsData.data.currentStatus.isEligibleForPayout ? (
                          <CheckCircle className="w-8 h-8 text-gray-600" />
                        ) : (
                          <Clock className="w-8 h-8 text-gray-400" />
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Payout History */}
                  <div className="bg-white rounded-lg border border-gray-200">
                    <div className="p-4 border-b border-gray-200">
                      <h4 className="font-semibold text-[#404040] flex items-center gap-2">
                        <CreditCard className="w-4 h-4" />
                        Payout History ({payoutsData.data.payoutHistory?.length || 0})
                      </h4>
                    </div>
                    <div className="p-4">
                      {payoutsData.data.payoutHistory?.length > 0 ? (
                        <div className="space-y-4 max-h-96 overflow-y-auto">
                          {payoutsData.data.payoutHistory.slice(0, 10).map((payout: any) => (
                            <div key={payout.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg" data-testid={`payout-${payout.id}`}>
                              <div className="flex-1">
                                <div className="flex items-center gap-2">
                                  <h5 className="font-medium text-gray-900">{formatCurrency(payout.amount)}</h5>
                                  <Badge 
                                    className={`text-xs ${
                                      payout.status === 'completed' 
                                        ? 'bg-gray-200 text-gray-800' 
                                        : 'bg-gray-100 text-gray-600'
                                    }`}
                                  >
                                    {payout.status === 'completed' ? 'Completed' : 'Processing'}
                                  </Badge>
                                </div>
                                <div className="flex items-center gap-4 mt-1">
                                  <div className="text-sm text-gray-600">
                                    Initiated: {new Date(payout.initiatedAt).toLocaleDateString()}
                                  </div>
                                  {payout.completedAt && (
                                    <div className="text-sm text-gray-600">
                                      Completed: {new Date(payout.completedAt).toLocaleDateString()}
                                    </div>
                                  )}
                                  <div className="text-sm text-gray-600">
                                    Method: {payout.method === 'stripe_transfer' ? 'Bank Transfer' : payout.method}
                                  </div>
                                </div>
                              </div>
                              <div className="text-right">
                                {payout.status === 'completed' ? (
                                  <CheckCircle className="w-5 h-5 text-gray-600" />
                                ) : (
                                  <Clock className="w-5 h-5 text-gray-400" />
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="text-center py-8" data-testid="no-payout-history">
                          <CreditCard className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                          <h3 className="text-lg font-medium text-gray-900 mb-2">No Payout History</h3>
                          <p className="text-gray-500">
                            Your first payout will appear here once you reach the minimum threshold.
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </>
              ) : (
                <div className="text-center py-8" data-testid="payout-error">
                  <AlertCircle className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Unable to Load Payout Data</h3>
                  <p className="text-gray-500">
                    There was an issue loading your payout information. Please try again later.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Performance Analytics Section */}
        <div id="performance" className="mb-8">
          <Card className="border border-[#404040] bg-gradient-to-r from-[#b8b5cc] to-[#a8a1c4]">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-[#404040]">
                    Performance Analytics
                  </CardTitle>
                  <p className="text-gray-700 text-sm mt-2">
                    Comprehensive performance insights and audience analytics
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Select value={performanceTimeframe} onValueChange={setPerformanceTimeframe}>
                    <SelectTrigger className="w-[120px]" data-testid="performance-timeframe-selector">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="7d">Last 7 days</SelectItem>
                      <SelectItem value="30d">Last 30 days</SelectItem>
                      <SelectItem value="90d">Last 90 days</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {isPerformanceLoading ? (
                <div className="space-y-6">
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    {[...Array(4)].map((_, i) => (
                      <div key={i} className="bg-white rounded-lg p-4 animate-pulse" data-testid="performance-loading-card">
                        <div className="h-4 bg-gray-200 rounded mb-2"></div>
                        <div className="h-8 bg-gray-200 rounded mb-1"></div>
                        <div className="h-3 bg-gray-200 rounded w-3/4"></div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : performanceData?.success ? (
                <>
                  {/* Performance Summary Cards */}
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                    <div className="bg-white rounded-lg p-4 border border-gray-200" data-testid="performance-views-card">
                      <div className="flex items-center justify-between mb-2">
                        <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
                          <Eye className="w-4 h-4 text-gray-600" />
                        </div>
                        <Badge className="bg-gray-200 text-gray-800 text-xs">Views</Badge>
                      </div>
                      <div className="text-2xl font-bold text-[#404040]" data-testid="performance-total-views">
                        {performanceData.data.summary.totalViews?.toLocaleString()}
                      </div>
                      <p className="text-xs text-gray-600">Total Views</p>
                    </div>

                    <div className="bg-white rounded-lg p-4 border border-gray-200" data-testid="performance-ctr-card">
                      <div className="flex items-center justify-between mb-2">
                        <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
                          <MousePointer className="w-4 h-4 text-gray-600" />
                        </div>
                        <Badge className="bg-gray-200 text-gray-800 text-xs">CTR</Badge>
                      </div>
                      <div className="text-2xl font-bold text-gray-700" data-testid="performance-ctr">
                        {performanceData.data.summary.ctr}%
                      </div>
                      <p className="text-xs text-gray-600">Click-Through Rate</p>
                    </div>

                    <div className="bg-white rounded-lg p-4 border border-gray-200" data-testid="performance-conversion-rate-card">
                      <div className="flex items-center justify-between mb-2">
                        <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
                          <Target className="w-4 h-4 text-gray-600" />
                        </div>
                        <Badge className="bg-gray-200 text-gray-800 text-xs">Conv Rate</Badge>
                      </div>
                      <div className="text-2xl font-bold text-gray-700" data-testid="performance-conversion-rate">
                        {performanceData.data.summary.conversionRate}%
                      </div>
                      <p className="text-xs text-gray-600">Conversion Rate</p>
                    </div>

                    <div className="bg-white rounded-lg p-4 border border-gray-200" data-testid="performance-aov-card">
                      <div className="flex items-center justify-between mb-2">
                        <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
                          <DollarSign className="w-4 h-4 text-gray-600" />
                        </div>
                        <Badge className="bg-gray-200 text-gray-800 text-xs">AOV</Badge>
                      </div>
                      <div className="text-2xl font-bold text-gray-700" data-testid="performance-aov">
                        {formatCurrency(performanceData.data.summary.averageOrderValue)}
                      </div>
                      <p className="text-xs text-gray-600">Avg Order Value</p>
                    </div>
                  </div>

                  {/* Industry Benchmarks Comparison */}
                  <div className="bg-white rounded-lg p-4 border border-gray-200 mb-6">
                    <h4 className="font-semibold text-[#404040] mb-3 flex items-center gap-2">
                      <BarChart3 className="w-4 h-4" />
                      Performance vs Industry Benchmarks
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-600">CTR</span>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold text-gray-700">{performanceData.data.summary.ctr}%</span>
                          <span className="text-xs text-gray-500">vs {performanceData.data.benchmarks.avgCTRIndustry}%</span>
                          {parseFloat(performanceData.data.summary.ctr) > parseFloat(performanceData.data.benchmarks.avgCTRIndustry) ? (
                            <ArrowUpRight className="w-3 h-3 text-gray-600" />
                          ) : (
                            <ArrowDownRight className="w-3 h-3 text-gray-500" />
                          )}
                        </div>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-600">Conv Rate</span>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold text-gray-700">{performanceData.data.summary.conversionRate}%</span>
                          <span className="text-xs text-gray-500">vs {performanceData.data.benchmarks.avgConversionRateIndustry}%</span>
                          {parseFloat(performanceData.data.summary.conversionRate) > parseFloat(performanceData.data.benchmarks.avgConversionRateIndustry) ? (
                            <ArrowUpRight className="w-3 h-3 text-gray-600" />
                          ) : (
                            <ArrowDownRight className="w-3 h-3 text-gray-500" />
                          )}
                        </div>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-600">AOV</span>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold text-gray-700">{formatCurrency(performanceData.data.summary.averageOrderValue)}</span>
                          <span className="text-xs text-gray-500">vs {formatCurrency(performanceData.data.benchmarks.avgAOVIndustry)}</span>
                          {parseFloat(performanceData.data.summary.averageOrderValue) > parseFloat(performanceData.data.benchmarks.avgAOVIndustry) ? (
                            <ArrowUpRight className="w-3 h-3 text-gray-600" />
                          ) : (
                            <ArrowDownRight className="w-3 h-3 text-gray-500" />
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Top Performing Videos */}
                  <div className="bg-white rounded-lg border border-gray-200 mb-6">
                    <div className="p-4 border-b border-gray-200">
                      <h4 className="font-semibold text-[#404040] flex items-center gap-2">
                        <TrendingUp className="w-4 h-4" />
                        Top Performing Videos ({performanceData.data.topPerformingVideos?.length || 0})
                      </h4>
                    </div>
                    <div className="p-4">
                      {performanceData.data.topPerformingVideos?.length > 0 ? (
                        <div className="space-y-4">
                          {performanceData.data.topPerformingVideos.map((video: any, index: number) => (
                            <div key={video.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg" data-testid={`top-video-${video.id}`}>
                              <div className="flex items-center gap-4">
                                <Badge className="bg-gray-200 text-gray-800">{index + 1}</Badge>
                                <div>
                                  <h5 className="font-medium text-gray-900">{video.title}</h5>
                                  <div className="flex items-center gap-4 mt-1">
                                    <div className="text-sm text-gray-600">
                                      <span className="font-medium">{video.views?.toLocaleString()}</span> views
                                    </div>
                                    <div className="text-sm text-gray-600">
                                      <span className="font-medium">{video.clicks?.toLocaleString()}</span> clicks
                                    </div>
                                    <div className="text-sm text-gray-600">
                                      CTR: <span className="font-medium">{video.ctr}%</span>
                                    </div>
                                  </div>
                                </div>
                              </div>
                              <div className="text-right">
                                <div className="text-lg font-bold text-[#404040]">{formatCurrency(video.revenue)}</div>
                                <div className="text-xs text-gray-600">Revenue</div>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="text-center py-8" data-testid="no-top-videos">
                          <Video className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                          <h3 className="text-lg font-medium text-gray-900 mb-2">No Performance Data</h3>
                          <p className="text-gray-500">
                            Top performing videos will appear here as your content gains traction.
                          </p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Traffic Sources Analysis */}
                  <div className="bg-white rounded-lg border border-gray-200">
                    <div className="p-4 border-b border-gray-200">
                      <h4 className="font-semibold text-[#404040] flex items-center gap-2">
                        <Users className="w-4 h-4" />
                        Top Traffic Sources
                      </h4>
                    </div>
                    <div className="p-4">
                      {performanceData.data.audienceAnalytics?.topSources?.length > 0 ? (
                        <div className="space-y-3">
                          {performanceData.data.audienceAnalytics.topSources.slice(0, 5).map((source: string, index: number) => (
                            <div key={source} className="flex items-center justify-between" data-testid={`traffic-source-${source}`}>
                              <div className="flex items-center gap-3">
                                <Badge className="bg-gray-200 text-gray-800">{index + 1}</Badge>
                                <span className="font-medium text-gray-900 capitalize">{source}</span>
                              </div>
                              <div className="text-right">
                                <div className="text-sm font-semibold text-gray-700">
                                  {performanceData.data.audienceAnalytics.trafficSources[source]?.visits?.toLocaleString()} visits
                                </div>
                                <div className="text-xs text-gray-600">
                                  {performanceData.data.audienceAnalytics.trafficSources[source]?.conversions} conversions
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="text-center py-8" data-testid="no-traffic-sources">
                          <Users className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                          <h3 className="text-lg font-medium text-gray-900 mb-2">No Traffic Data</h3>
                          <p className="text-gray-500">
                            Traffic source analysis will appear here as your content gets more visitors.
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </>
              ) : (
                <div className="text-center py-8" data-testid="performance-error">
                  <AlertCircle className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Unable to Load Performance Data</h3>
                  <p className="text-gray-500">
                    There was an issue loading your performance analytics. Please try again later.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Charity Commitment */}
        {charityCommitment ? (
          <div id="charity-support" className="mb-8">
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
        <div id="video-demo" className="mb-8">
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
        <div id="quick-actions" className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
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