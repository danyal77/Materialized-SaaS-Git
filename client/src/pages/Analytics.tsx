import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { 
  BarChart3, 
  Eye, 
  MousePointer, 
  DollarSign, 
  TrendingUp,
  TrendingDown,
  Calendar,
  Download,
  Filter
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import AnalyticsChart from "@/components/AnalyticsChart";
import { useState } from "react";

export default function Analytics() {
  const [timeRange, setTimeRange] = useState("7days");
  
  const { data: analytics, isLoading } = useQuery({
    queryKey: ['/api/analytics/dashboard'],
  });

  const { data: videos } = useQuery({
    queryKey: ['/api/videos'],
  });

  const performanceData = {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [{
      label: 'Video Views',
      data: [1200, 1900, 1500, 2500, 2200, 3000, 2800],
      borderColor: 'hsl(23 24% 41%)',
      backgroundColor: 'hsla(23, 24%, 41%, 0.1)',
      tension: 0.4
    }]
  };

  const clicksData = {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [{
      label: 'Product Clicks',
      data: [450, 680, 520, 890, 750, 1100, 980],
      backgroundColor: 'hsl(23 24% 41%)'
    }]
  };

  const revenueData = {
    labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
    datasets: [{
      label: 'Revenue',
      data: [8500, 12000, 9500, 18000],
      borderColor: 'hsl(159 78% 36%)',
      backgroundColor: 'hsla(159, 78%, 36%, 0.1)',
      tension: 0.4
    }]
  };

  const conversionData = {
    labels: ['Video A', 'Video B', 'Video C', 'Video D', 'Video E'],
    datasets: [{
      label: 'Conversion Rate %',
      data: [2.4, 3.8, 1.9, 4.2, 3.1],
      backgroundColor: [
        'hsl(23 24% 41%)',
        'hsl(159 78% 36%)',
        'hsl(42 93% 56%)',
        'hsl(356 91% 54%)',
        'hsl(203 88% 53%)'
      ]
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
              <Link href="/videos" className="text-gray-600 hover:text-brand-brown transition-colors" data-testid="nav-videos">Videos</Link>
              <Link href="/products" className="text-gray-600 hover:text-brand-brown transition-colors" data-testid="nav-products">Products</Link>
              <Link href="/analytics" className="text-gray-900 hover:text-brand-brown transition-colors font-medium" data-testid="nav-analytics">Analytics</Link>
              <Link href="/affiliates" className="text-gray-600 hover:text-brand-brown transition-colors" data-testid="nav-affiliates">Affiliates</Link>
            </div>
          </div>
          
          <div className="w-8 h-8 bg-gray-300 rounded-full" data-testid="user-avatar"></div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Page Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900" data-testid="page-title">Analytics</h1>
            <p className="text-gray-600">Track video performance, engagement, and revenue metrics</p>
          </div>
          
          <div className="flex items-center space-x-4">
            <Select value={timeRange} onValueChange={setTimeRange}>
              <SelectTrigger className="w-40" data-testid="time-range-selector">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7days">Last 7 days</SelectItem>
                <SelectItem value="30days">Last 30 days</SelectItem>
                <SelectItem value="90days">Last 90 days</SelectItem>
                <SelectItem value="12months">Last 12 months</SelectItem>
              </SelectContent>
            </Select>
            
            <Button variant="outline" data-testid="button-export">
              <Download className="w-4 h-4 mr-2" />
              Export
            </Button>
          </div>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card data-testid="metric-views">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Views</p>
                  <p className="text-2xl font-bold text-gray-900">1,234,567</p>
                </div>
                <Eye className="text-brand-brown h-8 w-8" />
              </div>
              <div className="flex items-center mt-2">
                <TrendingUp className="h-4 w-4 text-green-600 mr-1" />
                <span className="text-sm text-green-600">+12.3% from last period</span>
              </div>
            </CardContent>
          </Card>

          <Card data-testid="metric-clicks">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Product Clicks</p>
                  <p className="text-2xl font-bold text-gray-900">89,432</p>
                </div>
                <MousePointer className="text-brand-brown h-8 w-8" />
              </div>
              <div className="flex items-center mt-2">
                <TrendingUp className="h-4 w-4 text-green-600 mr-1" />
                <span className="text-sm text-green-600">+8.7% from last period</span>
              </div>
            </CardContent>
          </Card>

          <Card data-testid="metric-revenue">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Affiliate Sales</p>
                  <p className="text-2xl font-bold text-gray-900">$45,231</p>
                </div>
                <DollarSign className="text-brand-brown h-8 w-8" />
              </div>
              <div className="flex items-center mt-2">
                <TrendingUp className="h-4 w-4 text-green-600 mr-1" />
                <span className="text-sm text-green-600">+15.2% from last period</span>
              </div>
            </CardContent>
          </Card>

          <Card data-testid="metric-conversion">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Conversion Rate</p>
                  <p className="text-2xl font-bold text-gray-900">3.2%</p>
                </div>
                <BarChart3 className="text-brand-brown h-8 w-8" />
              </div>
              <div className="flex items-center mt-2">
                <TrendingDown className="h-4 w-4 text-red-600 mr-1" />
                <span className="text-sm text-red-600">-2.1% from last period</span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          <Card data-testid="chart-performance">
            <CardHeader>
              <CardTitle className="flex items-center">
                <Eye className="text-brand-brown mr-2 h-5 w-5" />
                Video Performance
              </CardTitle>
            </CardHeader>
            <CardContent>
              <AnalyticsChart
                type="line"
                data={performanceData}
                title=""
              />
            </CardContent>
          </Card>
          
          <Card data-testid="chart-clicks">
            <CardHeader>
              <CardTitle className="flex items-center">
                <MousePointer className="text-brand-brown mr-2 h-5 w-5" />
                Product Clicks
              </CardTitle>
            </CardHeader>
            <CardContent>
              <AnalyticsChart
                type="bar"
                data={clicksData}
                title=""
              />
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          <Card data-testid="chart-revenue">
            <CardHeader>
              <CardTitle className="flex items-center">
                <DollarSign className="text-brand-brown mr-2 h-5 w-5" />
                Revenue Trends
              </CardTitle>
            </CardHeader>
            <CardContent>
              <AnalyticsChart
                type="line"
                data={revenueData}
                title=""
              />
            </CardContent>
          </Card>
          
          <Card data-testid="chart-conversion">
            <CardHeader>
              <CardTitle className="flex items-center">
                <TrendingUp className="text-brand-brown mr-2 h-5 w-5" />
                Conversion by Video
              </CardTitle>
            </CardHeader>
            <CardContent>
              <AnalyticsChart
                type="bar"
                data={conversionData}
                title=""
              />
            </CardContent>
          </Card>
        </div>

        {/* Top Performing Content */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Top Videos */}
          <Card data-testid="top-videos">
            <CardHeader>
              <CardTitle>Top Performing Videos</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {videos?.slice(0, 5).map((video: any, index: number) => (
                  <div key={video.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg" data-testid={`top-video-${index}`}>
                    <div className="flex items-center space-x-3">
                      <div className="w-12 h-8 bg-gray-300 rounded"></div>
                      <div>
                        <p className="font-medium text-gray-900">{video.title}</p>
                        <p className="text-sm text-gray-600">{video.views || 0} views</p>
                      </div>
                    </div>
                    <Badge variant="outline" className="text-brand-brown border-brand-brown">
                      #{index + 1}
                    </Badge>
                  </div>
                )) || (
                  <p className="text-gray-500 text-center py-4">No video data available</p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Engagement Metrics */}
          <Card data-testid="engagement-metrics">
            <CardHeader>
              <CardTitle>Engagement Metrics</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div data-testid="metric-avg-watch-time">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-600">Average Watch Time</span>
                    <span className="text-sm font-bold">2:34</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="bg-brand-brown h-2 rounded-full" style={{ width: '65%' }}></div>
                  </div>
                </div>

                <div data-testid="metric-click-through-rate">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-600">Click-through Rate</span>
                    <span className="text-sm font-bold">7.2%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="bg-green-500 h-2 rounded-full" style={{ width: '72%' }}></div>
                  </div>
                </div>

                <div data-testid="metric-bounce-rate">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-600">Bounce Rate</span>
                    <span className="text-sm font-bold">23.8%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="bg-yellow-500 h-2 rounded-full" style={{ width: '24%' }}></div>
                  </div>
                </div>

                <div data-testid="metric-repeat-viewers">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-600">Repeat Viewers</span>
                    <span className="text-sm font-bold">34.5%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="bg-blue-500 h-2 rounded-full" style={{ width: '35%' }}></div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
