import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, UserCheck, Building, Globe, DollarSign, TrendingUp } from "lucide-react";
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

const COLORS = ['#404040', '#885646', '#6b5b73', '#8b7355', '#7a6b7a'];

export default function CRMAnalytics() {
  const { data: analyticsData, isLoading } = useQuery({
    queryKey: ["/api/crm/analytics"],
  });

  if (isLoading) {
    return <div className="flex items-center justify-center min-h-screen">Loading CRM analytics...</div>;
  }

  const data = analyticsData as any || {};
  const totalUsers = data.totalUsers || 0;
  const profileTypeSegmentation = data.profileTypeSegmentation || {};
  const genderSegmentation = data.genderSegmentation || {};
  const industrySegmentation = data.industrySegmentation || {};
  const audienceSizeRanges = data.audienceSizeRanges || {};
  const revenueRanges = data.revenueRanges || {};
  const averageAudienceSize = data.averageAudienceSize || 0;
  const averageRevenue = data.averageRevenue || 0;

  // Format data for charts
  const profileTypeData = Object.entries(profileTypeSegmentation).map(([key, value]) => ({
    name: key.replace("-", " ").replace(/\b\w/g, l => l.toUpperCase()),
    value,
    percentage: ((value as number / totalUsers) * 100).toFixed(1)
  }));

  const industryData = Object.entries(industrySegmentation).map(([key, value]) => ({
    name: key.replace("_", " ").replace(/\b\w/g, l => l.toUpperCase()),
    value,
    percentage: ((value as number / totalUsers) * 100).toFixed(1)
  }));

  const audienceData = Object.entries(audienceSizeRanges).map(([key, value]) => ({
    name: key,
    value,
    percentage: ((value as number / totalUsers) * 100).toFixed(1)
  }));

  const revenueData = Object.entries(revenueRanges).map(([key, value]) => ({
    name: key,
    value,
    percentage: ((value as number / totalUsers) * 100).toFixed(1)
  }));

  return (
    <div className="min-h-screen bg-section p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h2 className="text-3xl lg:text-4xl font-black text-gray-900" style={{fontFamily: 'SCR-N Five, Aileron, sans-serif'}}>CRM Analytics & User Insights</h2>
          <p className="text-gray-600 mt-2">Comprehensive analysis of user demographics and business metrics</p>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Users</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="metric-total-users">{totalUsers}</div>
              <p className="text-xs text-muted-foreground">Active platform users</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Avg. Audience Size</CardTitle>
              <UserCheck className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="metric-avg-audience">
                {averageAudienceSize.toLocaleString()}
              </div>
              <p className="text-xs text-muted-foreground">Average followers per user</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Avg. Monthly Revenue</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="metric-avg-revenue">
                ${averageRevenue.toLocaleString()}
              </div>
              <p className="text-xs text-muted-foreground">Monthly revenue median</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Profile Completion</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="metric-profile-completion">
                {totalUsers > 0 ? Math.round(((totalUsers - (profileTypeSegmentation.unspecified || 0)) / totalUsers) * 100) : 0}%
              </div>
              <p className="text-xs text-muted-foreground">Users with complete profiles</p>
            </CardContent>
          </Card>
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Profile Type Distribution */}
          <Card>
            <CardHeader>
              <CardTitle>User Profile Types</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={profileTypeData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percentage }) => `${name} (${percentage}%)`}
                    outerRadius={80}
                    fill="#404040"
                    dataKey="value"
                  >
                    {profileTypeData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Industry Distribution */}
          <Card>
            <CardHeader>
              <CardTitle>Industry Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={industryData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis 
                    dataKey="name" 
                    angle={-45}
                    textAnchor="end"
                    height={80}
                    fontSize={12}
                  />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="value" fill="#404040" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Audience Size Ranges */}
          <Card>
            <CardHeader>
              <CardTitle>Audience Size Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={audienceData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="value" fill="#885646" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Revenue Ranges */}
          <Card>
            <CardHeader>
              <CardTitle>Monthly Revenue Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={revenueData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="value" fill="#6b5b73" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Detailed Breakdowns */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
          {/* Gender Breakdown */}
          <Card>
            <CardHeader>
              <CardTitle>Gender Demographics</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {Object.entries(genderSegmentation).map(([gender, count]) => (
                  <div key={gender} className="flex justify-between items-center">
                    <span className="font-medium capitalize">
                      {gender === "prefer_not_to_say" ? "Prefer not to say" : gender}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-gray-600" data-testid={`gender-${gender}-count`}>
                        {String(count)} users
                      </span>
                      <span className="text-xs text-gray-500">
                        ({((count as number / totalUsers) * 100).toFixed(1)}%)
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Business Insights */}
          <Card>
            <CardHeader>
              <CardTitle>Business Insights</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="border-b pb-2">
                  <h4 className="font-medium mb-2">High-Value Segments</h4>
                  <p className="text-sm text-gray-600">
                    Users with 100K+ audience: {audienceSizeRanges["1M+"] || 0} users
                  </p>
                  <p className="text-sm text-gray-600">
                    Users with $10K+ revenue: {(revenueRanges["$10K-$99.9K"] || 0) + (revenueRanges["$100K+"] || 0)} users
                  </p>
                </div>
                <div className="border-b pb-2">
                  <h4 className="font-medium mb-2">Growth Opportunities</h4>
                  <p className="text-sm text-gray-600">
                    Users with incomplete profiles: {profileTypeSegmentation.unspecified || 0} users
                  </p>
                  <p className="text-sm text-gray-600">
                    Potential for revenue optimization: {revenueRanges["$0"] || 0} users at $0 revenue
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}