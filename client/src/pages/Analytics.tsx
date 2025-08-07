import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { 
  BarChart3, 
  TrendingUp, 
  Eye, 
  MousePointer, 
  DollarSign,
  Users,
  Calendar,
  Filter,
  Trophy,
  Star,
  ShoppingBag,
  Clock,
  Package
} from "lucide-react";
import AnalyticsChart from "@/components/AnalyticsChart";

export default function Analytics() {
  const [selectedVideoId, setSelectedVideoId] = useState<string>("");
  const [timeRange, setTimeRange] = useState<"hour" | "day" | "week" | "month">("day");
  const [topVideosTimeRange, setTopVideosTimeRange] = useState<"today" | "week" | "month" | "history">("week");

  const { data: videos } = useQuery({
    queryKey: ['/api/videos'],
  });

  const { data: analytics, isLoading } = useQuery({
    queryKey: ['/api/analytics/dashboard'],
  });

  // Get top performing videos by selected time range
  const { data: topVideos } = useQuery({
    queryKey: ['/api/analytics/performance', topVideosTimeRange === 'today' ? 'hour' : topVideosTimeRange === 'history' ? 'month' : topVideosTimeRange],
  });

  // Get popular products for selected video
  const { data: popularProductsClicks } = useQuery({
    queryKey: ['/api/analytics', selectedVideoId, 'popular-products/clicks'],
    enabled: !!selectedVideoId,
  });

  const { data: popularProductsSales } = useQuery({
    queryKey: ['/api/analytics', selectedVideoId, 'popular-products/sales'],
    enabled: !!selectedVideoId,
  });

  // Get video performance over time
  const { data: videoPerformance } = useQuery({
    queryKey: ['/api/analytics/performance', timeRange],
    enabled: !!selectedVideoId,
  });

  if (isLoading) {
    return (
      <div className="h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-section text-black p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-heading font-bold text-black">Enhanced Video Analytics</h1>
          <div className="flex gap-4">
            <Select value={timeRange} onValueChange={(value) => setTimeRange(value as any)}>
              <SelectTrigger className="w-32 bg-[#dcd5cf] text-black">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="hour">Hourly</SelectItem>
                <SelectItem value="day">Daily</SelectItem>
                <SelectItem value="week">Weekly</SelectItem>
                <SelectItem value="month">Monthly</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" className="flex items-center gap-2 border-[#885646] text-[#885646]">
              <Filter className="w-4 h-4" />
              Export Data
            </Button>
          </div>
        </div>

        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="bg-[#dcd5cf] text-black">
            <TabsTrigger value="overview" data-testid="tab-overview">Overview</TabsTrigger>
            <TabsTrigger value="video-performance" data-testid="tab-video-performance">Video Performance</TabsTrigger>
            <TabsTrigger value="product-insights" data-testid="tab-product-insights">Product Insights</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            {/* Summary Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <Card className="bg-[#eeeae3] text-black">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Videos</CardTitle>
                  <Eye className="h-4 w-4 text-[#885646]" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{(analytics as any)?.totalVideos || 0}</div>
                  <p className="text-xs text-gray-600">Active videos</p>
                </CardContent>
              </Card>

              <Card className="bg-[#eeeae3] text-black">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Views</CardTitle>
                  <BarChart3 className="h-4 w-4 text-[#885646]" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{(analytics as any)?.totalViews?.toLocaleString() || 0}</div>
                  <p className="text-xs text-gray-600">All time views</p>
                </CardContent>
              </Card>

              <Card className="bg-[#eeeae3] text-black">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
                  <DollarSign className="h-4 w-4 text-[#885646]" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">${(analytics as any)?.totalRevenue?.toFixed(2) || '0.00'}</div>
                  <p className="text-xs text-gray-600">Total earnings</p>
                </CardContent>
              </Card>

              <Card className="bg-[#eeeae3] text-black">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Active Products</CardTitle>
                  <Package className="h-4 w-4 text-[#885646]" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{(analytics as any)?.totalProducts || 0}</div>
                  <p className="text-xs text-gray-600">In catalog</p>
                </CardContent>
              </Card>
            </div>

            {/* Top Performing Videos */}
            <Card className="bg-[#eeeae3] text-black">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <Trophy className="h-5 w-5 text-[#885646]" />
                    Top Performing Videos
                  </CardTitle>
                  <div className="flex gap-2">
                    <Button
                      variant={topVideosTimeRange === "today" ? "default" : "outline"}
                      size="sm"
                      onClick={() => setTopVideosTimeRange("today")}
                      className={topVideosTimeRange === "today" ? "bg-[#885646] text-white" : "border-[#885646] text-[#885646]"}
                      data-testid="filter-today"
                    >
                      Today
                    </Button>
                    <Button
                      variant={topVideosTimeRange === "week" ? "default" : "outline"}
                      size="sm"
                      onClick={() => setTopVideosTimeRange("week")}
                      className={topVideosTimeRange === "week" ? "bg-[#885646] text-white" : "border-[#885646] text-[#885646]"}
                      data-testid="filter-week"
                    >
                      This Week
                    </Button>
                    <Button
                      variant={topVideosTimeRange === "month" ? "default" : "outline"}
                      size="sm"
                      onClick={() => setTopVideosTimeRange("month")}
                      className={topVideosTimeRange === "month" ? "bg-[#885646] text-white" : "border-[#885646] text-[#885646]"}
                      data-testid="filter-month"
                    >
                      This Month
                    </Button>
                    <Button
                      variant={topVideosTimeRange === "history" ? "default" : "outline"}
                      size="sm"
                      onClick={() => setTopVideosTimeRange("history")}
                      className={topVideosTimeRange === "history" ? "bg-[#885646] text-white" : "border-[#885646] text-[#885646]"}
                      data-testid="filter-history"
                    >
                      Search History
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {topVideos && (topVideos as any).length > 0 ? (
                  <div className="space-y-4">
                    {(topVideos as any).slice(0, 5).map((video: any, index: number) => (
                      <div key={video.videoId} className="flex items-center justify-between p-4 bg-white rounded-lg border">
                        <div className="flex items-center gap-4">
                          <Badge variant="secondary" className="bg-[#885646] text-white">
                            #{index + 1}
                          </Badge>
                          <div>
                            <h3 className="font-medium">{video.video?.title || `Video ${video.videoId}`}</h3>
                            <p className="text-sm text-gray-600">
                              {video.views} views • {video.clicks} clicks • {video.conversions} conversions
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-bold text-[#885646]">${video.revenue.toFixed(2)}</div>
                          <div className="text-sm text-gray-600">
                            {(video.conversionRate * 100).toFixed(1)}% conversion
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-600 text-center py-8">No performance data available yet.</p>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="video-performance" className="space-y-6">
            {/* Video Selector */}
            <Card className="bg-[#eeeae3] text-black">
              <CardHeader>
                <CardTitle>Select Video for Detailed Analysis</CardTitle>
              </CardHeader>
              <CardContent>
                <Select value={selectedVideoId} onValueChange={setSelectedVideoId}>
                  <SelectTrigger data-testid="select-video">
                    <SelectValue placeholder="Choose a video to analyze" />
                  </SelectTrigger>
                  <SelectContent>
                    {videos?.map((video: any) => (
                      <SelectItem key={video.id} value={video.id}>
                        {video.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </CardContent>
            </Card>

            {selectedVideoId && (
              <>
                {/* Video Performance Chart */}
                <Card className="bg-[#eeeae3] text-black">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Clock className="h-5 w-5 text-[#885646]" />
                      Performance Over Time ({timeRange})
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {videoPerformance && (videoPerformance as any).length > 0 ? (
                      <AnalyticsChart 
                        title="Video Performance Over Time"
                        data={{
                          labels: (videoPerformance as any).map((p: any) => p.period),
                          datasets: [
                            {
                              label: 'Views',
                              data: (videoPerformance as any).map((p: any) => p.views),
                              borderColor: '#885646',
                              backgroundColor: 'rgba(136, 86, 70, 0.1)',
                            },
                            {
                              label: 'Clicks',
                              data: (videoPerformance as any).map((p: any) => p.clicks),
                              borderColor: '#dcd5cf',
                              backgroundColor: 'rgba(220, 213, 207, 0.1)',
                            }
                          ]
                        }}
                        type="line"
                      />
                    ) : (
                      <p className="text-center py-8 text-gray-600">No performance data available for this time range.</p>
                    )}
                  </CardContent>
                </Card>
              </>
            )}
          </TabsContent>

          <TabsContent value="product-insights" className="space-y-6">
            {!selectedVideoId ? (
              <Card className="bg-[#eeeae3] text-black">
                <CardContent className="pt-6">
                  <p className="text-center text-gray-600">Please select a video from the Video Performance tab to see product insights.</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Most Popular Products by Clicks */}
                <Card className="bg-[#eeeae3] text-black">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <MousePointer className="h-5 w-5 text-[#885646]" />
                      Most Clicked Products
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {popularProductsClicks && (popularProductsClicks as any).length > 0 ? (
                      <div className="space-y-3">
                        {(popularProductsClicks as any).slice(0, 5).map((item: any, index: number) => (
                          <div key={item.productId} className="flex items-center justify-between p-3 bg-white rounded-lg border">
                            <div className="flex items-center gap-3">
                              <Badge variant="secondary" className="bg-[#885646] text-white">
                                #{index + 1}
                              </Badge>
                              <div>
                                <h4 className="font-medium">{item.product?.name || 'Product'}</h4>
                                <p className="text-sm text-gray-600">{item.clicks} clicks</p>
                              </div>
                            </div>
                            <Star className="h-4 w-4 text-[#885646]" />
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-center py-8 text-gray-600">No product click data available.</p>
                    )}
                  </CardContent>
                </Card>

                {/* Most Popular Products by Sales */}
                <Card className="bg-[#eeeae3] text-black">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <ShoppingBag className="h-5 w-5 text-[#885646]" />
                      Best Selling Products
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {popularProductsSales && (popularProductsSales as any).length > 0 ? (
                      <div className="space-y-3">
                        {(popularProductsSales as any).slice(0, 5).map((item: any, index: number) => (
                          <div key={item.productId} className="flex items-center justify-between p-3 bg-white rounded-lg border">
                            <div className="flex items-center gap-3">
                              <Badge variant="secondary" className="bg-[#885646] text-white">
                                #{index + 1}
                              </Badge>
                              <div>
                                <h4 className="font-medium">{item.product?.name || 'Product'}</h4>
                                <p className="text-sm text-gray-600">{item.sales} sales • ${item.revenue.toFixed(2)}</p>
                              </div>
                            </div>
                            <DollarSign className="h-4 w-4 text-[#885646]" />
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-center py-8 text-gray-600">No sales data available.</p>
                    )}
                  </CardContent>
                </Card>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}