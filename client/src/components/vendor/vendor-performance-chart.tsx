import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar
} from "recharts";
import type { Vendor } from "@shared/schema";

interface VendorPerformanceChartProps {
  vendors: Vendor[];
}

export default function VendorPerformanceChart({ vendors }: VendorPerformanceChartProps) {
  const chartData = vendors.map(vendor => ({
    name: vendor.name.length > 12 ? vendor.name.substring(0, 12) + '...' : vendor.name,
    fullName: vendor.name,
    performance: parseFloat(vendor.performanceScore || "0"),
    compliance: parseFloat(vendor.complianceScore || "0"),
    rating: parseFloat(vendor.rating || "0") * 20, // Convert 5-star rating to 100-point scale
    contracts: vendor.totalContracts || 0,
  }));

  const radarData = vendors.slice(0, 3).map(vendor => ({
    vendor: vendor.name.length > 10 ? vendor.name.substring(0, 10) + '...' : vendor.name,
    performance: parseFloat(vendor.performanceScore || "0"),
    compliance: parseFloat(vendor.complianceScore || "0"),
    rating: parseFloat(vendor.rating || "0") * 20,
    reliability: Math.min(100, (vendor.totalContracts || 0) * 10), // Reliability based on contract history
    responsiveness: Math.floor(Math.random() * 30) + 70, // Mock responsiveness score
  }));

  const getPerformanceColor = (score: number) => {
    if (score >= 90) return 'hsl(var(--chart-2))'; // Success color
    if (score >= 70) return 'hsl(var(--chart-3))'; // Warning color
    return 'hsl(var(--chart-5))'; // Destructive color
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Performance Bar Chart */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold">Vendor Performance Metrics</h3>
            <Badge className="ai-badge">Performance Tracking</Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis 
                  dataKey="name" 
                  stroke="hsl(var(--muted-foreground))"
                  tick={{ fontSize: 12 }}
                />
                <YAxis 
                  stroke="hsl(var(--muted-foreground))"
                  domain={[0, 100]}
                />
                <Tooltip 
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                  }}
                  formatter={(value: number, name: string) => [
                    `${value.toFixed(1)}%`,
                    name === 'performance' ? 'Performance' : 
                    name === 'compliance' ? 'Compliance' : 
                    name === 'rating' ? 'Rating' : name
                  ]}
                  labelFormatter={(label: string) => {
                    const vendor = chartData.find(v => v.name === label);
                    return vendor ? vendor.fullName : label;
                  }}
                />
                <Legend />
                <Bar 
                  dataKey="performance" 
                  name="Performance Score"
                  fill="hsl(var(--chart-1))"
                  radius={[4, 4, 0, 0]}
                />
                <Bar 
                  dataKey="compliance" 
                  name="Compliance Score"
                  fill="hsl(var(--chart-2))"
                  radius={[4, 4, 0, 0]}
                />
                <Bar 
                  dataKey="rating" 
                  name="Rating (scaled)"
                  fill="hsl(var(--chart-3))"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Radar Chart for Top Vendors */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold">Top Vendor Analysis</h3>
            <Badge variant="outline">Multi-dimensional</Badge>
          </div>
        </CardHeader>
        <CardContent>
          {radarData.length > 0 ? (
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={radarData[0] ? [radarData[0]] : []}>
                  <PolarGrid stroke="hsl(var(--border))" />
                  <PolarAngleAxis 
                    dataKey="subject" 
                    tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }}
                  />
                  <PolarRadiusAxis 
                    angle={90} 
                    domain={[0, 100]}
                    tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }}
                  />
                  <Radar
                    name="Performance"
                    dataKey="performance"
                    stroke="hsl(var(--chart-1))"
                    fill="hsl(var(--chart-1))"
                    fillOpacity={0.1}
                    strokeWidth={2}
                  />
                  <Radar
                    name="Compliance"
                    dataKey="compliance"
                    stroke="hsl(var(--chart-2))"
                    fill="hsl(var(--chart-2))"
                    fillOpacity={0.1}
                    strokeWidth={2}
                  />
                  <Radar
                    name="Rating"
                    dataKey="rating"
                    stroke="hsl(var(--chart-3))"
                    fill="hsl(var(--chart-3))"
                    fillOpacity={0.1}
                    strokeWidth={2}
                  />
                  <Radar
                    name="Reliability"
                    dataKey="reliability"
                    stroke="hsl(var(--chart-4))"
                    fill="hsl(var(--chart-4))"
                    fillOpacity={0.1}
                    strokeWidth={2}
                  />
                  <Radar
                    name="Responsiveness"
                    dataKey="responsiveness"
                    stroke="hsl(var(--chart-5))"
                    fill="hsl(var(--chart-5))"
                    fillOpacity={0.1}
                    strokeWidth={2}
                  />
                  <Tooltip 
                    contentStyle={{
                      backgroundColor: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px'
                    }}
                  />
                  <Legend />
                </RadarChart>
              </ResponsiveContainer>
              {radarData[0] && (
                <div className="mt-4 text-center">
                  <h4 className="font-semibold text-foreground">{radarData[0].vendor}</h4>
                  <p className="text-sm text-muted-foreground">
                    Comprehensive performance analysis across all metrics
                  </p>
                </div>
              )}
            </div>
          ) : (
            <div className="h-80 flex items-center justify-center">
              <div className="text-center">
                <p className="text-muted-foreground">No vendor data available for radar analysis</p>
                <p className="text-sm text-muted-foreground mt-2">
                  Add vendors with performance data to see detailed analysis
                </p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
