import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import StatusBadge from "@/components/common/status-badge";
import { Laptop, Box, Wrench, Calendar, DollarSign, ChevronRight } from "lucide-react";
import { format } from "date-fns";
import type { RFP } from "@shared/schema";

const getCategoryIcon = (category: string) => {
  switch (category) {
    case 'it-hardware':
      return Laptop;
    case 'office-supplies':
      return Box;
    case 'manufacturing':
      return Wrench;
    default:
      return Box;
  }
};

const getStatusVariant = (status: string) => {
  switch (status) {
    case 'approved':
      return 'success';
    case 'under_review':
      return 'warning';
    case 'published':
      return 'default';
    default:
      return 'default';
  }
};

export default function RecentRFPs() {
  const { data: rfps, isLoading } = useQuery<RFP[]>({
    queryKey: ["/api/rfps"],
  });

  const { data: quotations } = useQuery({
    queryKey: ["/api/quotations"],
  });

  const getQuotationCount = (rfpId: string) => {
    if (!quotations) return 0;
    return (quotations as any)?.filter((q: any) => q.rfpId === rfpId).length || 0;
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold">Recent RFPs</h3>
            <div className="h-6 w-20 bg-muted animate-pulse rounded" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="border border-border rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-muted rounded-lg animate-pulse" />
                    <div className="space-y-2">
                      <div className="h-5 w-48 bg-muted rounded animate-pulse" />
                      <div className="h-4 w-64 bg-muted rounded animate-pulse" />
                      <div className="h-3 w-32 bg-muted rounded animate-pulse" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="h-6 w-20 bg-muted rounded animate-pulse" />
                    <div className="h-6 w-24 bg-muted rounded animate-pulse" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  const recentRFPs = rfps?.slice(0, 3) || [];

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-foreground">Recent RFPs</h3>
          <div className="flex items-center space-x-2">
            <span className="ai-badge px-2 py-1 text-xs">AI Analyzed</span>
            <Button variant="ghost" className="text-sm text-primary hover:text-primary/80 font-medium">
              View All
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {recentRFPs.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-muted-foreground">No RFPs available. Create your first RFP to get started.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {recentRFPs.map((rfp) => {
              const CategoryIcon = getCategoryIcon(rfp.category);
              const quotationCount = getQuotationCount(rfp.id);
              
              return (
                <div key={rfp.id} className="table-row border border-border rounded-lg p-4" data-testid={`card-rfp-${rfp.id}`}>
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                          <CategoryIcon className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                          <h4 className="font-semibold text-foreground" data-testid={`text-rfp-title-${rfp.id}`}>
                            {rfp.title}
                          </h4>
                          <p className="text-sm text-muted-foreground" data-testid={`text-rfp-description-${rfp.id}`}>
                            {rfp.description}
                          </p>
                          <div className="flex items-center space-x-4 mt-2">
                            <span className="text-xs text-muted-foreground flex items-center">
                              <Calendar className="h-3 w-3 mr-1" />
                              {rfp.createdAt ? format(new Date(rfp.createdAt), 'MMM dd, yyyy') : 'Unknown date'}
                            </span>
                            {rfp.budget && (
                              <span className="text-xs text-muted-foreground flex items-center">
                                <DollarSign className="h-3 w-3 mr-1" />
                                Budget: ${Number(rfp.budget).toLocaleString()}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3">
                      <StatusBadge 
                        status={`${quotationCount} Quotations`}
                        variant="success"
                      />
                      <StatusBadge 
                        status={rfp.status || 'draft'}
                        variant={getStatusVariant(rfp.status || 'draft')}
                      />
                      <Button variant="ghost" size="sm" data-testid={`button-view-rfp-${rfp.id}`}>
                        <ChevronRight className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
