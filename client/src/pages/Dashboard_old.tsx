import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { useState } from "react";
import { 
  Upload, 
  Video, 
  Package, 
  BarChart3, 
  Users, 
  Code,
  Settings,
  Eye,
  MousePointer,
  DollarSign,
  Play,
  TrendingUp,
  Globe
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import VideoPlayer from "@/components/VideoPlayer";
import AnalyticsChart from "@/components/AnalyticsChart";
import { ObjectUploader } from "@/components/ObjectUploader";
import type { UploadResult } from "@uppy/core";
import type { Video as VideoType } from "@shared/schema";

// Dashboard analytics interfaces
interface DashboardAnalytics {
  totalVideos?: number;
  totalRevenue?: number;
  totalProducts?: number;
  totalAffiliates?: number;
}

interface VideoPerformance {
  videoId: string;
  views: number;
  clicks: number;
  revenue: number;
  conversionRate: number;
  video?: VideoType;
}

export default function Dashboard() {
  const [dashboardTimeRange, setDashboardTimeRange] = useState<"today" | "week" | "month" | "history">("week");

  const { data: analytics, isLoading } = useQuery<DashboardAnalytics>({
    queryKey: ['/api/analytics/dashboard'],
  });

  const { data: videos } = useQuery<VideoType[]>({
    queryKey: ['/api/videos'],
  });

  // Get top performing videos based on selected time range
  const { data: topVideosSelected } = useQuery<VideoPerformance[]>({
    queryKey: ['/api/analytics/performance', dashboardTimeRange === 'today' ? 'hour' : dashboardTimeRange === 'history' ? 'month' : dashboardTimeRange],
  });

  // Get top performing videos for different time ranges (for individual cards)
  const { data: topVideosHourly } = useQuery<VideoPerformance[]>({
    queryKey: ['/api/analytics/performance/hour'],
  });

  const { data: topVideosDaily } = useQuery<VideoPerformance[]>({
    queryKey: ['/api/analytics/performance/day'],
  });

  const { data: topVideosWeekly } = useQuery<VideoPerformance[]>({
    queryKey: ['/api/analytics/performance/week'],
  });

  const { data: topVideosMonthly } = useQuery<VideoPerformance[]>({
    queryKey: ['/api/analytics/performance/month'],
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
      
      // Create video record
      fetch('/api/videos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: uploadedFile.name || 'Untitled Video',
          filename: uploadedFile.name || 'unknown',
          objectPath: uploadedFile.uploadURL || '',
        })
      });

      // Complete upload
      fetch('/api/videos/upload-complete', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          videoURL: uploadedFile.uploadURL
        })
      });
    }
  };

  const performanceData = {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
    datasets: [{
      label: 'Video Views',
      data: [12000, 19000, 15000, 25000, 22000, 30000],
      borderColor: 'hsl(23 24% 41%)',
      backgroundColor: 'hsla(23, 24%, 41%, 0.1)',
      tension: 0.4
    }]
  };

  const revenueData = {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
    datasets: [{
      label: 'Revenue',
      data: [8500, 12000, 9500, 18000, 15000, 24500],
      backgroundColor: 'hsl(23 24% 41%)'
    }]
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
            <div className="flex items-center space-x-3">
              <img 
                src="data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHZpZXdCb3g9IjAgMCA0MCA0MCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3Qgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiBmaWxsPSIjMDAwMDAwIi8+Cjx0ZXh0IHg9IjIwIiB5PSIyNCIgZm9udC1mYW1pbHk9IkFpbGVyb24iIGZvbnQtc2l6ZT0iOCIgZmlsbD0iI2ZmZmZmZiIgdGV4dC1hbmNob3I9Im1pZGRsZSI+TTwvdGV4dD4KPHN2Zz4K" 
                alt="Materialized Logo" 
                className="w-10 h-10"
                data-testid="logo"
              />
              <span className="text-xl font-semibold text-gray-900">MATERIALIZED</span>
            </div>
            
            <div className="hidden md:flex space-x-6">
              <Link href="/" className="text-gray-900 hover:text-brand-brown transition-colors font-medium" data-testid="nav-dashboard">Dashboard</Link>
              <Link href="/videos" className="text-gray-600 hover:text-brand-brown transition-colors" data-testid="nav-videos">Videos</Link>
              <Link href="/products" className="text-gray-600 hover:text-brand-brown transition-colors" data-testid="nav-products">Products</Link>
              <Link href="/analytics" className="text-gray-600 hover:text-brand-brown transition-colors" data-testid="nav-analytics">Analytics</Link>
              <Link href="/affiliates" className="text-gray-600 hover:text-brand-brown transition-colors" data-testid="nav-affiliates">Affiliates</Link>
              <Link href="/media-library" className="text-gray-600 hover:text-brand-brown transition-colors" data-testid="nav-media-library">Media Library</Link>
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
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
            <div className="w-8 h-8 bg-gray-300 rounded-full" data-testid="user-avatar"></div>
          </div>
        </div>
      </nav>

      <div className="flex">
        {/* Sidebar */}
        <aside className="w-64 bg-white border-r border-gray-200 min-h-screen">
          <div className="p-6">
            <div className="space-y-1">
              <Link href="/" className="bg-brand-lighter text-gray-900 group flex items-center px-3 py-2 text-sm font-medium rounded-md" data-testid="sidebar-dashboard">
                <BarChart3 className="text-brand-brown mr-3 h-5 w-5" />
                Dashboard
              </Link>
              <Link href="/videos" className="text-gray-600 hover:bg-gray-50 group flex items-center px-3 py-2 text-sm font-medium rounded-md" data-testid="sidebar-videos">
                <Video className="text-brand-brown mr-3 h-5 w-5" />
                Video Library
              </Link>
              <Link href="/products" className="text-gray-600 hover:bg-gray-50 group flex items-center px-3 py-2 text-sm font-medium rounded-md" data-testid="sidebar-products">
                <Package className="text-brand-brown mr-3 h-5 w-5" />
                Product Inventory
              </Link>
              <Link href="/analytics" className="text-gray-600 hover:bg-gray-50 group flex items-center px-3 py-2 text-sm font-medium rounded-md" data-testid="sidebar-analytics">
                <TrendingUp className="text-brand-brown mr-3 h-5 w-5" />
                Analytics
              </Link>
              <Link href="/affiliates" className="text-gray-600 hover:bg-gray-50 group flex items-center px-3 py-2 text-sm font-medium rounded-md" data-testid="sidebar-affiliates">
                <Users className="text-brand-brown mr-3 h-5 w-5" />
                Affiliates
              </Link>
              <Link href="/embed" className="text-gray-600 hover:bg-gray-50 group flex items-center px-3 py-2 text-sm font-medium rounded-md" data-testid="sidebar-embed">
                <Code className="text-brand-brown mr-3 h-5 w-5" />
                Embed Codes
              </Link>
              <Link href="/media-library" className="text-gray-600 hover:bg-gray-50 group flex items-center px-3 py-2 text-sm font-medium rounded-md" data-testid="sidebar-media-library">
                <Globe className="text-brand-brown mr-3 h-5 w-5" />
                Media Library
              </Link>
              <Link href="/subscription/brand" className="text-gray-600 hover:bg-gray-50 group flex items-center px-3 py-2 text-sm font-medium rounded-md" data-testid="sidebar-subscription-brand">
                <Settings className="text-brand-brown mr-3 h-5 w-5" />
                Brand Plans
              </Link>
              <Link href="/subscription/creator" className="text-gray-600 hover:bg-gray-50 group flex items-center px-3 py-2 text-sm font-medium rounded-md" data-testid="sidebar-subscription-creator">
                <Settings className="text-brand-brown mr-3 h-5 w-5" />
                Creator Plans
              </Link>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-8">
          {/* Dashboard Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900" data-testid="page-title">Dashboard</h1>
            <p className="text-gray-600">Manage your video commerce campaigns and track performance</p>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <Card data-testid="stat-videos">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Total Videos</p>
                    <p className="text-2xl font-bold text-gray-900">{analytics?.totalVideos || 0}</p>
                  </div>
                  <Video className="text-brand-brown h-8 w-8" />
                </div>
                <p className="text-sm text-green-600 mt-2">↗ 12% from last month</p>
              </CardContent>
            </Card>

            <Card data-testid="stat-revenue">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Revenue</p>
                    <p className="text-2xl font-bold text-gray-900">${analytics?.totalRevenue?.toLocaleString() || '0'}</p>
                  </div>
                  <DollarSign className="text-brand-brown h-8 w-8" />
                </div>
                <p className="text-sm text-green-600 mt-2">↗ 8% from last month</p>
              </CardContent>
            </Card>

            <Card data-testid="stat-products">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Active Products</p>
                    <p className="text-2xl font-bold text-gray-900">{analytics?.totalProducts || 0}</p>
                  </div>
                  <Package className="text-brand-brown h-8 w-8" />
                </div>
                <p className="text-sm text-gray-500 mt-2">Updated 2 hours ago</p>
              </CardContent>
            </Card>

            <Card data-testid="stat-affiliates">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Affiliate Partners</p>
                    <p className="text-2xl font-bold text-gray-900">{analytics?.totalAffiliates || 0}</p>
                  </div>
                  <Users className="text-brand-brown h-8 w-8" />
                </div>
                <p className="text-sm text-green-600 mt-2">↗ 5 new this week</p>
              </CardContent>
            </Card>
          </div>

          {/* Time-Based Performance Analytics */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-gray-900">Video Performance by Time Period</h2>
              <div className="flex gap-2">
                <Button
                  variant={dashboardTimeRange === "today" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setDashboardTimeRange("today")}
                  className={dashboardTimeRange === "today" ? "bg-brand-brown text-white" : "border-brand-brown text-brand-brown"}
                  data-testid="dashboard-filter-today"
                >
                  Today
                </Button>
                <Button
                  variant={dashboardTimeRange === "week" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setDashboardTimeRange("week")}
                  className={dashboardTimeRange === "week" ? "bg-brand-brown text-white" : "border-brand-brown text-brand-brown"}
                  data-testid="dashboard-filter-week"
                >
                  This Week
                </Button>
                <Button
                  variant={dashboardTimeRange === "month" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setDashboardTimeRange("month")}
                  className={dashboardTimeRange === "month" ? "bg-brand-brown text-white" : "border-brand-brown text-brand-brown"}
                  data-testid="dashboard-filter-month"
                >
                  This Month
                </Button>
                <Button
                  variant={dashboardTimeRange === "history" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setDashboardTimeRange("history")}
                  className={dashboardTimeRange === "history" ? "bg-brand-brown text-white" : "border-brand-brown text-brand-brown"}
                  data-testid="dashboard-filter-history"
                >
                  Search History
                </Button>
              </div>
            </div>
            {/* Main Performance Display */}
            <Card data-testid="performance-main" className="mb-6">
              <CardHeader>
                <CardTitle className="flex items-center text-lg">
                  <TrendingUp className="text-brand-brown mr-2 h-5 w-5" />
                  Top Performing Videos ({dashboardTimeRange === 'today' ? 'Today' : dashboardTimeRange === 'week' ? 'This Week' : dashboardTimeRange === 'month' ? 'This Month' : 'Search History'})
                </CardTitle>
              </CardHeader>
              <CardContent>
                {topVideosSelected && topVideosSelected.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {topVideosSelected.slice(0, 6).map((video: any, index: number) => (
                      <div key={video.videoId} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border">
                        <div className="flex items-center gap-3">
                          <span className="text-lg font-bold text-brand-brown">#{index + 1}</span>
                          <div>
                            <p className="font-medium text-gray-900 truncate max-w-[150px]">
                              {video.video?.title || `Video ${video.videoId}`}
                            </p>
                            <p className="text-sm text-gray-500">{video.views} views • {video.clicks} clicks</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-gray-900">${video.revenue.toFixed(0)}</p>
                          <p className="text-sm text-gray-500">{(video.conversionRate * 100).toFixed(1)}%</p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-center py-8 text-gray-500">No performance data available for this time period.</p>
                )}
              </CardContent>
            </Card>

            {/* Individual Time Period Cards */}
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-4 gap-6">
              {/* Hourly Performance */}
              <Card data-testid="performance-hourly">
                <CardHeader>
                  <CardTitle className="flex items-center text-base">
                    <TrendingUp className="text-brand-brown mr-2 h-4 w-4" />
                    Top Videos (Last 24 Hours)
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {topVideosHourly && topVideosHourly.length > 0 ? (
                    <div className="space-y-3">
                      {topVideosHourly.slice(0, 3).map((video: any, index: number) => (
                        <div key={video.videoId} className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-medium text-brand-brown">#{index + 1}</span>
                            <div>
                              <p className="text-sm font-medium text-gray-900 truncate max-w-[100px]">
                                {video.video?.title || `Video ${video.videoId}`}
                              </p>
                              <p className="text-xs text-gray-500">{video.views} views</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-sm font-medium text-gray-900">${video.revenue.toFixed(0)}</p>
                            <p className="text-xs text-gray-500">{(video.conversionRate * 100).toFixed(1)}%</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-gray-500">No data available</p>
                  )}
                </CardContent>
              </Card>

              {/* Daily Performance */}
              <Card data-testid="performance-daily">
                <CardHeader>
                  <CardTitle className="flex items-center text-base">
                    <Eye className="text-brand-brown mr-2 h-4 w-4" />
                    Top Videos (Daily)
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {topVideosDaily && topVideosDaily.length > 0 ? (
                    <div className="space-y-3">
                      {topVideosDaily.slice(0, 3).map((video: any, index: number) => (
                        <div key={video.videoId} className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-medium text-brand-brown">#{index + 1}</span>
                            <div>
                              <p className="text-sm font-medium text-gray-900 truncate max-w-[100px]">
                                {video.video?.title || `Video ${video.videoId}`}
                              </p>
                              <p className="text-xs text-gray-500">{video.views} views</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-sm font-medium text-gray-900">${video.revenue.toFixed(0)}</p>
                            <p className="text-xs text-gray-500">{(video.conversionRate * 100).toFixed(1)}%</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-gray-500">No data available</p>
                  )}
                </CardContent>
              </Card>

              {/* Weekly Performance */}
              <Card data-testid="performance-weekly">
                <CardHeader>
                  <CardTitle className="flex items-center text-base">
                    <MousePointer className="text-brand-brown mr-2 h-4 w-4" />
                    Top Videos (Weekly)
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {topVideosWeekly && topVideosWeekly.length > 0 ? (
                    <div className="space-y-3">
                      {topVideosWeekly.slice(0, 3).map((video: any, index: number) => (
                        <div key={video.videoId} className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-medium text-brand-brown">#{index + 1}</span>
                            <div>
                              <p className="text-sm font-medium text-gray-900 truncate max-w-[100px]">
                                {video.video?.title || `Video ${video.videoId}`}
                              </p>
                              <p className="text-xs text-gray-500">{video.views} views</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-sm font-medium text-gray-900">${video.revenue.toFixed(0)}</p>
                            <p className="text-xs text-gray-500">{(video.conversionRate * 100).toFixed(1)}%</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-gray-500">No data available</p>
                  )}
                </CardContent>
              </Card>

              {/* Monthly Performance */}
              <Card data-testid="performance-monthly">
                <CardHeader>
                  <CardTitle className="flex items-center text-base">
                    <DollarSign className="text-brand-brown mr-2 h-4 w-4" />
                    Top Videos (Monthly)
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {topVideosMonthly && topVideosMonthly.length > 0 ? (
                    <div className="space-y-3">
                      {topVideosMonthly.slice(0, 3).map((video: any, index: number) => (
                        <div key={video.videoId} className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-medium text-brand-brown">#{index + 1}</span>
                            <div>
                              <p className="text-sm font-medium text-gray-900 truncate max-w-[100px]">
                                {video.video?.title || `Video ${video.videoId}`}
                              </p>
                              <p className="text-xs text-gray-500">{video.views} views</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-sm font-medium text-gray-900">${video.revenue.toFixed(0)}</p>
                            <p className="text-xs text-gray-500">{(video.conversionRate * 100).toFixed(1)}%</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-gray-500">No data available</p>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Video Upload and Preview */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
            <Card data-testid="upload-section">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Upload className="text-brand-brown mr-2 h-5 w-5" />
                  Upload New Video
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-brand-brown transition-colors">
                  <Video className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600 mb-2">Drop video files here or click to browse</p>
                  <p className="text-sm text-gray-500">Supports MP4, MOV, AVI up to 500MB</p>
                  <ObjectUploader
                    maxNumberOfFiles={1}
                    maxFileSize={500 * 1024 * 1024}
                    onGetUploadParameters={handleFileUpload}
                    onComplete={handleUploadComplete}
                    buttonClassName="mt-4 btn-materialized"
                  >
                    Choose Files
                  </ObjectUploader>
                </div>
                
                <div className="mt-4 bg-brand-lighter p-4 rounded-lg">
                  <h3 className="font-medium text-gray-900 mb-2">AI Product Recognition</h3>
                  <p className="text-sm text-gray-600">Our AI will automatically identify products in your video and suggest overlay placements</p>
                  <div className="flex items-center mt-2">
                    <Eye className="text-brand-brown mr-2 h-4 w-4" />
                    <span className="text-sm text-brand-brown font-medium">Powered by OpenAI Vision</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Video Preview */}
            <Card data-testid="video-preview">
              <CardHeader>
                <CardTitle>Interactive Video Preview</CardTitle>
              </CardHeader>
              <CardContent>
                {videos && videos.length > 0 ? (
                  <VideoPlayer
                    video={videos[0]}
                    showBranding={true}
                    data-testid="demo-video-player"
                  />
                ) : (
                  <div className="bg-gray-900 rounded-lg aspect-video flex items-center justify-center">
                    <div className="text-center text-white">
                      <Play className="h-12 w-12 mx-auto mb-4 opacity-50" />
                      <p className="text-lg opacity-75">Upload a video to see preview</p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Analytics Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
            <Card data-testid="performance-chart">
              <CardContent className="p-6">
                <AnalyticsChart
                  type="line"
                  data={performanceData}
                  title="Video Performance"
                />
              </CardContent>
            </Card>
            
            <Card data-testid="revenue-chart">
              <CardContent className="p-6">
                <AnalyticsChart
                  type="bar"
                  data={revenueData}
                  title="Revenue Analytics"
                />
              </CardContent>
            </Card>
          </div>

          {/* Quick Links */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card data-testid="quick-link-products">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-gray-900">Product Integration</h3>
                  <Package className="text-brand-brown h-5 w-5" />
                </div>
                <p className="text-sm text-gray-600 mb-4">Connect your inventory and manage products for video overlays</p>
                <Link href="/products">
                  <Button className="w-full btn-materialized" data-testid="button-manage-products">
                    Manage Products
                  </Button>
                </Link>
              </CardContent>
            </Card>

            <Card data-testid="quick-link-affiliates">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-gray-900">Affiliate Program</h3>
                  <Users className="text-brand-brown h-5 w-5" />
                </div>
                <p className="text-sm text-gray-600 mb-4">Manage commission tiers and track affiliate performance</p>
                <Link href="/affiliates">
                  <Button className="w-full btn-materialized" data-testid="button-manage-affiliates">
                    Manage Affiliates
                  </Button>
                </Link>
              </CardContent>
            </Card>

            <Card data-testid="quick-link-embed">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-gray-900">Embed Generator</h3>
                  <Code className="text-brand-brown h-5 w-5" />
                </div>
                <p className="text-sm text-gray-600 mb-4">Generate branded embed codes for your video commerce content</p>
                <Link href="/embed">
                  <Button className="w-full btn-materialized" data-testid="button-generate-embed">
                    Generate Codes
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
}
