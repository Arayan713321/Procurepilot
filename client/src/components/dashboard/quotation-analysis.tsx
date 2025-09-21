import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import StatusBadge from "@/components/common/status-badge";
import { Building, Eye, Check, X, Lightbulb } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

export default function QuotationAnalysis() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const { data: quotations, isLoading } = useQuery({
    queryKey: ["/api/quotations"],
  });

  const { data: vendors } = useQuery({
    queryKey: ["/api/vendors"],
  });

  const { data: rfps } = useQuery({
    queryKey: ["/api/rfps"],
  });

  const evaluateQuotationMutation = useMutation({
    mutationFn: async (quotationId: string) => {
      const response = await apiRequest("POST", `/api/quotations/${quotationId}/evaluate`);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Quotation evaluation completed",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/quotations"] });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to evaluate quotation: " + error.message,
        variant: "destructive",
      });
    },
  });

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <div className="h-6 bg-muted rounded animate-pulse" />
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="h-20 bg-muted rounded animate-pulse" />
            <div className="h-64 bg-muted rounded animate-pulse" />
          </div>
        </CardContent>
      </Card>
    );
  }

  const getVendorById = (vendorId: string) => {
    return (vendors as any)?.find((v: any) => v.id === vendorId);
  };

  const getRFPById = (rfpId: string) => {
    return (rfps as any)?.find((r: any) => r.id === rfpId);
  };

  // Get the first RFP with quotations for analysis
  const analysisRFP = (rfps as any)?.[0];
  const analysisQuotations = analysisRFP 
    ? (quotations as any)?.filter((q: any) => q.rfpId === analysisRFP.id) || []
    : [];

  if (!analysisRFP || analysisQuotations.length === 0) {
    return (
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-foreground">AI-Powered Quotation Analysis</h3>
            <div className="flex items-center space-x-2">
              <Badge className="ai-badge">Machine Learning</Badge>
              <Button variant="ghost" className="text-sm text-primary hover:text-primary/80 font-medium">
                Export Report
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <p className="text-muted-foreground">
              No quotations available for analysis. Create RFPs and receive vendor quotations to see AI-powered analysis.
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const getRecommendationVariant = (isRecommended: boolean, evaluation: any) => {
    if (isRecommended || evaluation?.recommendation === 'recommended') return 'success';
    if (evaluation?.recommendation === 'consider') return 'warning';
    return 'destructive';
  };

  const getRecommendationText = (isRecommended: boolean, evaluation: any) => {
    if (isRecommended || evaluation?.recommendation === 'recommended') return 'Recommended';
    if (evaluation?.recommendation === 'consider') return 'Consider';
    return 'Not Recommended';
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-foreground">AI-Powered Quotation Analysis</h3>
          <div className="flex items-center space-x-2">
            <Badge className="ai-badge">Machine Learning</Badge>
            <Button variant="ghost" className="text-sm text-primary hover:text-primary/80 font-medium">
              Export Report
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="mb-6 p-4 bg-muted rounded-lg">
          <div className="flex items-center justify-between mb-3">
            <h4 className="font-semibold text-foreground">{analysisRFP.title}</h4>
            <StatusBadge status="AI Analysis Available" variant="success" />
          </div>
          <p className="text-sm text-muted-foreground">
            Analyzing {analysisQuotations.length} vendor quotation{analysisQuotations.length !== 1 ? 's' : ''} across cost, delivery timeline, and compliance metrics
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-3 px-4 font-semibold text-foreground">Vendor</th>
                <th className="text-left py-3 px-4 font-semibold text-foreground">Total Cost</th>
                <th className="text-left py-3 px-4 font-semibold text-foreground">Delivery</th>
                <th className="text-left py-3 px-4 font-semibold text-foreground">Compliance Score</th>
                <th className="text-left py-3 px-4 font-semibold text-foreground">AI Recommendation</th>
                <th className="text-left py-3 px-4 font-semibold text-foreground">Actions</th>
              </tr>
            </thead>
            <tbody>
              {analysisQuotations.map((quotation: any) => {
                const vendor = getVendorById(quotation.vendorId);
                const evaluation = quotation.aiEvaluationResults;
                
                return (
                  <tr key={quotation.id} className="table-row border-b border-border">
                    <td className="py-4 px-4">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center">
                          <Building className="h-4 w-4 text-primary" />
                        </div>
                        <div>
                          <p className="font-medium text-foreground">{vendor?.name || 'Unknown Vendor'}</p>
                          <p className="text-xs text-muted-foreground">{vendor?.rating || '0'}/5 rating</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <div>
                        <p className="font-semibold text-foreground">${Number(quotation.totalCost || 0).toLocaleString()}</p>
                        {analysisRFP.budget && (
                          <p className="text-xs text-muted-foreground">
                            {((Number(quotation.totalCost || 0) - Number(analysisRFP.budget)) / Number(analysisRFP.budget) * 100).toFixed(1)}% vs budget
                          </p>
                        )}
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <div>
                        <p className="font-medium text-foreground">{quotation.deliveryTimeline || 'Not specified'}</p>
                        <p className="text-xs text-muted-foreground">Timeline provided</p>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex items-center space-x-2">
                        <div className="w-12 bg-muted rounded-full h-2">
                          <div 
                            className={`h-2 rounded-full progress-bar ${
                              Number(quotation.complianceScore || 0) >= 90 ? 'bg-success' : 
                              Number(quotation.complianceScore || 0) >= 70 ? 'bg-warning' : 'bg-destructive'
                            }`}
                            style={{ width: `${quotation.complianceScore || 0}%` }}
                          />
                        </div>
                        <span className={`text-sm font-semibold ${
                          Number(quotation.complianceScore || 0) >= 90 ? 'text-success' : 
                          Number(quotation.complianceScore || 0) >= 70 ? 'text-warning' : 'text-destructive'
                        }`}>
                          {Math.round(Number(quotation.complianceScore || 0))}%
                        </span>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <StatusBadge
                        status={getRecommendationText(quotation.isRecommended, evaluation)}
                        variant={getRecommendationVariant(quotation.isRecommended, evaluation)}
                      >
                        {quotation.isRecommended || evaluation?.recommendation === 'recommended' ? (
                          <Check className="h-3 w-3 mr-1" />
                        ) : evaluation?.recommendation === 'not_recommended' ? (
                          <X className="h-3 w-3 mr-1" />
                        ) : null}
                        {getRecommendationText(quotation.isRecommended, evaluation)}
                      </StatusBadge>
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex space-x-2">
                        <Button variant="ghost" size="sm" data-testid={`button-view-quotation-${quotation.id}`}>
                          <Eye className="h-4 w-4" />
                        </Button>
                        {!evaluation && (
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={() => evaluateQuotationMutation.mutate(quotation.id)}
                            disabled={evaluateQuotationMutation.isPending}
                            data-testid={`button-evaluate-quotation-${quotation.id}`}
                          >
                            <Check className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="mt-6 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <Lightbulb className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium text-foreground">AI Recommendation:</span>
            </div>
            <span className="text-sm text-muted-foreground">
              {analysisQuotations.length > 0 
                ? "Run AI analysis on quotations to get detailed recommendations."
                : "No quotations available for analysis."
              }
            </span>
          </div>
          <div className="flex space-x-3">
            <Button variant="outline" className="text-sm">
              Request More Info
            </Button>
            <Button className="text-sm">
              Proceed with Recommendations
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
