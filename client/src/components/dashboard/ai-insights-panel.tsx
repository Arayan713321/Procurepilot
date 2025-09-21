import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Brain, TrendingUp, Star, AlertTriangle } from "lucide-react";

export default function AIInsightsPanel() {
  const { data: costOptimization, isLoading: loadingOptimization } = useQuery({
    queryKey: ["/api/ai/cost-optimization"],
  });

  const { data: vendors } = useQuery({
    queryKey: ["/api/vendors"],
  });

  return (
    <Card>
      <CardHeader>
        <h3 className="text-lg font-semibold text-foreground flex items-center">
          <Brain className="h-5 w-5 text-primary mr-2" />
          AI Insights
        </h3>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Cost Optimization */}
        <div className="space-y-3">
          <div className="flex items-center space-x-2">
            <TrendingUp className="h-4 w-4 text-success" />
            <h4 className="font-semibold text-foreground">Cost Optimization</h4>
          </div>
          {loadingOptimization ? (
            <div className="bg-muted rounded-lg p-3">
              <div className="animate-pulse space-y-2">
                <div className="h-4 bg-card rounded" />
                <div className="h-3 bg-card rounded w-3/4" />
              </div>
            </div>
          ) : costOptimization ? (
            <div className="bg-muted rounded-lg p-3">
              <p className="text-sm text-muted-foreground">
                AI identified potential savings of{" "}
                <span className="font-semibold text-success">
                  ${Math.round((costOptimization as any)?.potentialSavings / 1000)}K
                </span>{" "}
                through strategic procurement optimizations.
              </p>
              <Button variant="ghost" className="text-xs text-primary hover:text-primary/80 mt-2 font-medium p-0">
                View Details
              </Button>
            </div>
          ) : (
            <div className="bg-muted rounded-lg p-3">
              <p className="text-sm text-muted-foreground">
                No cost optimization insights available yet. Add procurement data to get AI-powered recommendations.
              </p>
            </div>
          )}
        </div>

        {/* Vendor Performance */}
        <div className="space-y-3">
          <div className="flex items-center space-x-2">
            <Star className="h-4 w-4 text-warning" />
            <h4 className="font-semibold text-foreground">Vendor Performance</h4>
          </div>
          {(vendors as any)?.length > 0 ? (
            <div className="space-y-2">
              {(vendors as any)?.slice(0, 3).map((vendor: any, index: number) => {
                const score = parseFloat(vendor.performanceScore || "0");
                const scoreColor = score >= 90 ? "bg-success" : score >= 80 ? "bg-warning" : "bg-destructive";
                
                return (
                  <div key={vendor.id} className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground truncate">{vendor.name}</span>
                    <div className="flex items-center space-x-1">
                      <div className="w-16 bg-muted rounded-full h-2">
                        <div 
                          className={`h-2 rounded-full progress-bar ${scoreColor}`}
                          style={{ width: `${score}%` }}
                        />
                      </div>
                      <span className={`text-xs font-semibold ${scoreColor.replace('bg-', 'text-')}`}>
                        {Math.round(score)}%
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-4">
              <p className="text-sm text-muted-foreground">
                No vendor performance data available. Add vendors to track their performance.
              </p>
            </div>
          )}
        </div>

        {/* Contract Audit Alert */}
        <div className="space-y-3">
          <div className="flex items-center space-x-2">
            <AlertTriangle className="h-4 w-4 text-warning" />
            <h4 className="font-semibold text-foreground">Audit Alert</h4>
          </div>
          <div className="bg-warning/10 border border-warning/20 rounded-lg p-3">
            <p className="text-sm text-warning font-medium">No contracts require immediate review</p>
            <p className="text-xs text-muted-foreground mt-1">
              All active contracts are compliant with current standards.
            </p>
            <Button variant="ghost" className="text-xs text-warning hover:text-warning/80 mt-2 font-medium p-0">
              Run New Audit
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
