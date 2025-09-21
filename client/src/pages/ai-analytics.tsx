import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  Brain, 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Clock, 
  Users, 
  FileText,
  Download,
  RefreshCw
} from "lucide-react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  Area,
  AreaChart
} from "recharts";

const COLORS = ['hsl(var(--chart-1))', 'hsl(var(--chart-2))', 'hsl(var(--chart-3))', 'hsl(var(--chart-4))', 'hsl(var(--chart-5))'];

export default function AIAnalytics() {
  const { data: costOptimization, isLoading: loadingOptimization } = useQuery({
    queryKey: ["/api/ai/cost-optimization"],
  });

  const { data: vendors } = useQuery({
    queryKey: ["/api/vendors"],
  });

  const { data: rfps } = useQuery({
    queryKey: ["/api/rfps"],
  });

  const { data: quotations } = useQuery({
    queryKey: ["/api/quotations"],
  });

  const { data: contracts } = useQuery({
    queryKey: ["/api/contracts"],
  });

  // Generate analytics data
  const generateCostTrendData = () => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return months.map((month, index) => ({
      month,
      actual: Math.floor(Math.random() * 100000) + 300000,
      predicted: Math.floor(Math.random() * 80000) + 320000,
      savings: Math.floor(Math.random() * 20000) + 10000,
    }));
  };

  const generateVendorPerformanceData = () => {
    if (!vendors || vendors.length === 0) return [];
    
    return vendors.slice(0, 5).map((vendor: any) => ({
      name: vendor.name,
      performance: parseFloat(vendor.performanceScore || "0"),
      compliance: parseFloat(vendor.complianceScore || "0"),
      contracts: vendor.totalContracts || 0,
    }));
  };

  const generateCategorySpendData = () => {
    const categories = [
      { name: 'IT Hardware', value: 450000, change: 12 },
      { name: 'Software', value: 320000, change: -8 },
      { name: 'Office Supplies', value: 180000, change: 5 },
      { name: 'Professional Services', value: 680000, change: 15 },
      { name: 'Manufacturing', value: 290000, change: -3 },
    ];
    
    return categories;
  };

  const generateRiskAssessmentData = () => {
    return [
      { category: 'Contract Compliance', risk: 'Low', score: 95, contracts: 12 },
      { category: 'Vendor Performance', risk: 'Medium', score: 78, contracts: 8 },
      { category: 'Cost Overruns', risk: 'Low', score: 88, contracts: 15 },
      { category: 'Delivery Delays', risk: 'High', score: 65, contracts: 5 },
      { category: 'Quality Issues', risk: 'Low', score: 92, contracts: 3 },
    ];
  };

  const costTrendData = generateCostTrendData();
  const vendorPerformanceData = generateVendorPerformanceData();
  const categorySpendData = generateCategorySpendData();
  const riskAssessmentData = generateRiskAssessmentData();

  const totalSavings = costOptimization?.potentialSavings || 0;
  const avgVendorPerformance = vendorPerformanceData.length > 0 
    ? vendorPerformanceData.reduce((sum, v) => sum + v.performance, 0) / vendorPerformanceData.length 
    : 0;

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'Low': return 'text-success';
      case 'Medium': return 'text-warning';
      case 'High': return 'text-destructive';
      default: return 'text-muted-foreground';
    }
  };

  const getRiskBadgeVariant = (risk: string) => {
    switch (risk) {
      case 'Low': return 'success';
      case 'Medium': return 'warning';
      case 'High': return 'destructive';
      default: return 'default';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-foreground flex items-center">
            <Brain className="h-6 w-6 text-primary mr-3" />
            AI Analytics Dashboard
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            AI-powered insights and predictions for procurement optimization
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Button variant="outline" data-testid="button-refresh-analytics">
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
          <Button className="bg-primary text-primary-foreground" data-testid="button-export-analytics">
            <Download className="h-4 w-4 mr-2" />
            Export Report
          </Button>
        </div>
      </div>

      {/* AI Insights Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="card-hover">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">AI Cost Savings</p>
                <p className="text-3xl font-bold text-foreground mt-2" data-testid="text-ai-savings">
                  ${Math.round(totalSavings / 1000)}K
                </p>
                <p className="text-sm text-success font-medium mt-1 flex items-center">
                  <TrendingDown className="h-3 w-3 mr-1" />
                  22% reduction
                </p>
              </div>
              <div className="w-12 h-12 bg-success/10 rounded-lg flex items-center justify-center">
                <DollarSign className="h-6 w-6 text-success" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="card-hover">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Avg Vendor Performance</p>
                <p className="text-3xl font-bold text-foreground mt-2" data-testid="text-vendor-performance">
                  {Math.round(avgVendorPerformance)}%
                </p>
                <p className="text-sm text-success font-medium mt-1 flex items-center">
                  <TrendingUp className="h-3 w-3 mr-1" />
                  Above target
                </p>
              </div>
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                <Users className="h-6 w-6 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="card-hover">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Process Efficiency</p>
                <p className="text-3xl font-bold text-foreground mt-2" data-testid="text-process-efficiency">
                  94%
                </p>
                <p className="text-sm text-success font-medium mt-1 flex items-center">
                  <Clock className="h-3 w-3 mr-1" />
                  32% faster
                </p>
              </div>
              <div className="w-12 h-12 bg-warning/10 rounded-lg flex items-center justify-center">
                <Clock className="h-6 w-6 text-warning" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="card-hover">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Contract Compliance</p>
                <p className="text-3xl font-bold text-foreground mt-2" data-testid="text-contract-compliance">
                  98%
                </p>
                <p className="text-sm text-success font-medium mt-1 flex items-center">
                  <FileText className="h-3 w-3 mr-1" />
                  Excellent
                </p>
              </div>
              <div className="w-12 h-12 bg-accent/10 rounded-lg flex items-center justify-center">
                <FileText className="h-6 w-6 text-accent" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Cost Trend Analysis */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold flex items-center">
              <TrendingUp className="h-5 w-5 text-primary mr-2" />
              Cost Trend Analysis
            </h3>
            <Badge className="ai-badge">AI Predicted</Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={costTrendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" />
                <YAxis stroke="hsl(var(--muted-foreground))" />
                <Tooltip 
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px'
                  }}
                />
                <Area 
                  type="monotone" 
                  dataKey="actual" 
                  stackId="1"
                  stroke="hsl(var(--chart-1))" 
                  fill="hsl(var(--chart-1))"
                  fillOpacity={0.6}
                />
                <Area 
                  type="monotone" 
                  dataKey="predicted" 
                  stackId="2"
                  stroke="hsl(var(--chart-2))" 
                  fill="hsl(var(--chart-2))"
                  fillOpacity={0.6}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Vendor Performance & Category Spending */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <h3 className="text-lg font-semibold">Vendor Performance Analysis</h3>
          </CardHeader>
          <CardContent>
            {vendorPerformanceData.length === 0 ? (
              <div className="text-center py-8">
                <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No vendor data available for analysis</p>
              </div>
            ) : (
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={vendorPerformanceData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis 
                      dataKey="name" 
                      stroke="hsl(var(--muted-foreground))"
                      tick={{ fontSize: 12 }}
                    />
                    <YAxis stroke="hsl(var(--muted-foreground))" />
                    <Tooltip 
                      contentStyle={{
                        backgroundColor: 'hsl(var(--card))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px'
                      }}
                    />
                    <Bar dataKey="performance" fill="hsl(var(--chart-1))" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="compliance" fill="hsl(var(--chart-2))" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <h3 className="text-lg font-semibold">Spending by Category</h3>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categorySpendData}
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    dataKey="value"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  >
                    {categorySpendData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    formatter={(value: number) => [`$${value.toLocaleString()}`, 'Amount']}
                    contentStyle={{
                      backgroundColor: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px'
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Risk Assessment & Recommendations */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <h3 className="text-lg font-semibold">Risk Assessment</h3>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {riskAssessmentData.map((item, index) => (
                <div key={index} className="flex items-center justify-between p-3 border border-border rounded-lg">
                  <div className="flex-1">
                    <h4 className="font-medium text-foreground">{item.category}</h4>
                    <p className="text-sm text-muted-foreground">{item.contracts} contracts affected</p>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="text-right">
                      <div className="text-sm font-semibold">{item.score}%</div>
                      <div className="w-16 bg-muted rounded-full h-2 mt-1">
                        <div 
                          className={`h-2 rounded-full ${
                            item.score >= 90 ? 'bg-success' : 
                            item.score >= 70 ? 'bg-warning' : 'bg-destructive'
                          }`}
                          style={{ width: `${item.score}%` }}
                        />
                      </div>
                    </div>
                    <Badge variant={getRiskBadgeVariant(item.risk) as any}>
                      {item.risk}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <h3 className="text-lg font-semibold">AI Recommendations</h3>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {loadingOptimization ? (
                <div className="space-y-3">
                  {[...Array(4)].map((_, i) => (
                    <div key={i} className="animate-pulse space-y-2">
                      <div className="h-4 bg-muted rounded w-3/4" />
                      <div className="h-3 bg-muted rounded w-full" />
                    </div>
                  ))}
                </div>
              ) : costOptimization?.recommendations ? (
                costOptimization.recommendations.map((recommendation: string, index: number) => (
                  <div key={index} className="p-3 bg-muted rounded-lg">
                    <div className="flex items-start space-x-3">
                      <div className="w-6 h-6 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                        <Brain className="h-3 w-3 text-primary" />
                      </div>
                      <p className="text-sm text-foreground">{recommendation}</p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8">
                  <Brain className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">
                    AI recommendations will appear here once sufficient data is available.
                  </p>
                </div>
              )}
            </div>
            
            {costOptimization && (
              <div className="mt-6 p-4 bg-accent/5 border border-accent/20 rounded-lg">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-semibold text-foreground">Implementation Status</h4>
                    <p className="text-sm text-muted-foreground">
                      Risk Level: {costOptimization.riskLevel} | 
                      Effort: {costOptimization.implementationEffort}
                    </p>
                  </div>
                  <Button size="sm" data-testid="button-implement-recommendations">
                    Implement
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
