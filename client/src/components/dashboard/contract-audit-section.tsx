import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Search, 
  AlertTriangle, 
  CheckCircle, 
  XCircle, 
  FileText, 
  User,
  Calendar,
  Play,
  Download
} from "lucide-react";
import { format } from "date-fns";

export default function ContractAuditSection() {
  const { data: contracts } = useQuery({
    queryKey: ["/api/contracts"],
  });

  const { data: activities } = useQuery({
    queryKey: ["/api/activities"],
  });

  // Get contract with audit results for display
  const auditedContract = contracts?.find((c: any) => c.auditResults);
  const recentActivities = activities?.slice(0, 5) || [];

  const totalIssues = contracts?.reduce((sum: number, c: any) => 
    sum + (c.criticalIssues || 0) + (c.warnings || 0) + (c.suggestions || 0), 0
  ) || 0;

  const criticalIssues = contracts?.reduce((sum: number, c: any) => 
    sum + (c.criticalIssues || 0), 0
  ) || 0;

  const warnings = contracts?.reduce((sum: number, c: any) => 
    sum + (c.warnings || 0), 0
  ) || 0;

  const suggestions = contracts?.reduce((sum: number, c: any) => 
    sum + (c.suggestions || 0), 0
  ) || 0;

  const getActivityIcon = (action: string) => {
    if (action.includes('approved') || action.includes('completed')) {
      return <CheckCircle className="h-4 w-4 text-success" />;
    }
    if (action.includes('audit') || action.includes('issues')) {
      return <AlertTriangle className="h-4 w-4 text-warning" />;
    }
    if (action.includes('quotation') || action.includes('received')) {
      return <FileText className="h-4 w-4 text-primary" />;
    }
    if (action.includes('vendor') || action.includes('updated')) {
      return <User className="h-4 w-4 text-secondary" />;
    }
    return <FileText className="h-4 w-4 text-muted-foreground" />;
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Contract Audit Results */}
      <Card>
        <CardHeader>
          <h3 className="text-lg font-semibold text-foreground flex items-center">
            <Search className="h-5 w-5 text-primary mr-2" />
            Smart Contract Audit
            <Badge className="ai-badge ml-2">AI Powered</Badge>
          </h3>
        </CardHeader>
        <CardContent>
          {auditedContract ? (
            <div className="space-y-4">
              {/* Audit Summary */}
              <div className="bg-muted rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-semibold text-foreground">
                    Recent Audit: {auditedContract.title}
                  </h4>
                  <Badge variant={criticalIssues > 0 ? "destructive" : warnings > 0 ? "warning" : "success"}>
                    {criticalIssues > 0 ? "Issues Found" : warnings > 0 ? "Warnings" : "Clean"}
                  </Badge>
                </div>
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div>
                    <p className="text-2xl font-bold text-destructive" data-testid="text-critical-issues">
                      {criticalIssues}
                    </p>
                    <p className="text-xs text-muted-foreground">Critical Issues</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-warning" data-testid="text-warnings">
                      {warnings}
                    </p>
                    <p className="text-xs text-muted-foreground">Warnings</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-accent" data-testid="text-suggestions">
                      {suggestions}
                    </p>
                    <p className="text-xs text-muted-foreground">Suggestions</p>
                  </div>
                </div>
              </div>

              {/* Sample Issues */}
              <div className="space-y-3">
                {criticalIssues > 0 && (
                  <div className="border-l-4 border-destructive bg-destructive/5 p-3 rounded-r-lg">
                    <div className="flex items-start justify-between">
                      <div>
                        <h5 className="font-medium text-destructive">Payment Terms Inconsistency</h5>
                        <p className="text-sm text-muted-foreground mt-1">
                          Payment schedule conflicts detected between contract sections.
                        </p>
                      </div>
                      <Badge variant="destructive" className="text-xs">Critical</Badge>
                    </div>
                  </div>
                )}

                {warnings > 0 && (
                  <div className="border-l-4 border-warning bg-warning/5 p-3 rounded-r-lg">
                    <div className="flex items-start justify-between">
                      <div>
                        <h5 className="font-medium text-warning">Delivery Clause Ambiguity</h5>
                        <p className="text-sm text-muted-foreground mt-1">
                          Delivery timeline requirements need clarification.
                        </p>
                      </div>
                      <Badge variant="secondary" className="text-xs bg-warning/10 text-warning">Warning</Badge>
                    </div>
                  </div>
                )}

                {suggestions > 0 && (
                  <div className="border-l-4 border-accent bg-accent/5 p-3 rounded-r-lg">
                    <div className="flex items-start justify-between">
                      <div>
                        <h5 className="font-medium text-accent">Performance Metrics Enhancement</h5>
                        <p className="text-sm text-muted-foreground mt-1">
                          Consider adding SLA metrics for improved performance tracking.
                        </p>
                      </div>
                      <Badge variant="secondary" className="text-xs bg-accent/10 text-accent">Suggestion</Badge>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex space-x-3 pt-4">
                <Button className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90" data-testid="button-generate-full-report">
                  <Download className="h-4 w-4 mr-2" />
                  Generate Full Report
                </Button>
                <Button variant="outline" data-testid="button-schedule-review">
                  Schedule Review
                </Button>
              </div>
            </div>
          ) : (
            <div className="text-center py-8">
              <Search className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h4 className="font-semibold text-foreground mb-2">No Audit Results</h4>
              <p className="text-sm text-muted-foreground mb-4">
                Run contract audits to identify potential issues and improvements.
              </p>
              <Button data-testid="button-run-first-audit">
                <Play className="h-4 w-4 mr-2" />
                Run First Audit
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Recent Activity & Notifications */}
      <Card>
        <CardHeader>
          <h3 className="text-lg font-semibold text-foreground">Recent Activity</h3>
        </CardHeader>
        <CardContent>
          {recentActivities.length > 0 ? (
            <div className="space-y-4">
              {recentActivities.map((activity: any, index: number) => (
                <div key={activity.id || index} className="flex items-start space-x-3">
                  <div className="w-8 h-8 bg-accent/10 rounded-full flex items-center justify-center flex-shrink-0">
                    {getActivityIcon(activity.action || activity.details || '')}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground" data-testid={`text-activity-${index}`}>
                      {activity.details || activity.action || 'Activity recorded'}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {activity.createdAt ? format(new Date(activity.createdAt), 'MMM dd, yyyy HH:mm') : 'Recently'}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h4 className="font-semibold text-foreground mb-2">No Recent Activity</h4>
              <p className="text-sm text-muted-foreground">
                Activity will appear here as you use the procurement system.
              </p>
            </div>
          )}

          <div className="mt-6 pt-4 border-t border-border">
            <h4 className="font-semibold text-foreground mb-3">Quick Actions</h4>
            <div className="grid grid-cols-2 gap-3">
              <Button 
                variant="outline" 
                className="flex items-center justify-center space-x-2 p-3"
                data-testid="button-quick-create-rfp"
              >
                <FileText className="h-4 w-4 text-primary" />
                <span className="text-sm font-medium">New RFP</span>
              </Button>
              <Button 
                variant="outline" 
                className="flex items-center justify-center space-x-2 p-3"
                data-testid="button-quick-run-audit"
              >
                <Search className="h-4 w-4 text-accent" />
                <span className="text-sm font-medium">Run Audit</span>
              </Button>
              <Button 
                variant="outline" 
                className="flex items-center justify-center space-x-2 p-3"
                data-testid="button-quick-manage-vendors"
              >
                <User className="h-4 w-4 text-secondary" />
                <span className="text-sm font-medium">Vendors</span>
              </Button>
              <Button 
                variant="outline" 
                className="flex items-center justify-center space-x-2 p-3"
                data-testid="button-quick-export"
              >
                <Download className="h-4 w-4 text-warning" />
                <span className="text-sm font-medium">Export</span>
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
