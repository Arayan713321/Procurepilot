import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus, Search, Calendar, DollarSign, FileText, Eye, Edit, Trash2 } from "lucide-react";
import { format } from "date-fns";
import CreateRFPModal from "@/components/rfp/create-rfp-modal";
import StatusBadge from "@/components/common/status-badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { RFP } from "@shared/schema";

const getStatusVariant = (status: string) => {
  switch (status) {
    case 'published':
      return 'default';
    case 'under_review':
      return 'warning';
    case 'approved':
      return 'success';
    case 'closed':
      return 'destructive';
    default:
      return 'default';
  }
};

const getPriorityVariant = (priority: string) => {
  switch (priority) {
    case 'urgent':
      return 'destructive';
    case 'high':
      return 'warning';
    case 'medium':
      return 'default';
    case 'low':
      return 'success';
    default:
      return 'default';
  }
};

export default function RFPManagement() {
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: rfps, isLoading } = useQuery<RFP[]>({
    queryKey: ["/api/rfps"],
  });

  const { data: quotations } = useQuery({
    queryKey: ["/api/quotations"],
  });

  const updateRFPMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: Partial<RFP> }) => {
      const response = await apiRequest("PUT", `/api/rfps/${id}`, updates);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "RFP updated successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/rfps"] });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to update RFP: " + error.message,
        variant: "destructive",
      });
    },
  });

  const getQuotationCount = (rfpId: string) => {
    if (!quotations) return 0;
    return quotations.filter((q: any) => q.rfpId === rfpId).length;
  };

  const filteredRFPs = rfps?.filter((rfp) => {
    const matchesSearch = rfp.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         rfp.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "all" || rfp.status === statusFilter;
    const matchesCategory = categoryFilter === "all" || rfp.category === categoryFilter;
    
    return matchesSearch && matchesStatus && matchesCategory;
  }) || [];

  const handleStatusChange = (rfpId: string, newStatus: string) => {
    updateRFPMutation.mutate({
      id: rfpId,
      updates: { status: newStatus }
    });
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-foreground">RFP Management</h1>
            <p className="text-sm text-muted-foreground mt-1">Create and manage Request for Proposals</p>
          </div>
          <div className="h-10 w-24 bg-muted rounded animate-pulse" />
        </div>
        <Card>
          <CardContent className="p-6">
            <div className="h-96 bg-muted rounded animate-pulse" />
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">RFP Management</h1>
          <p className="text-sm text-muted-foreground mt-1">Create and manage Request for Proposals</p>
        </div>
        <Button 
          onClick={() => setIsCreateModalOpen(true)}
          className="bg-primary text-primary-foreground hover:bg-primary/90"
          data-testid="button-create-rfp-page"
        >
          <Plus className="h-4 w-4 mr-2" />
          Create RFP
        </Button>
      </div>

      {/* Filters and Search */}
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search RFPs..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
                data-testid="input-search-rfps"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-48" data-testid="select-status-filter">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="draft">Draft</SelectItem>
                <SelectItem value="published">Published</SelectItem>
                <SelectItem value="under_review">Under Review</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="closed">Closed</SelectItem>
              </SelectContent>
            </Select>
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-full sm:w-48" data-testid="select-category-filter">
                <SelectValue placeholder="Filter by category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                <SelectItem value="it-hardware">IT Hardware</SelectItem>
                <SelectItem value="office-supplies">Office Supplies</SelectItem>
                <SelectItem value="professional-services">Professional Services</SelectItem>
                <SelectItem value="software">Software & Licensing</SelectItem>
                <SelectItem value="construction">Construction & Facilities</SelectItem>
                <SelectItem value="manufacturing">Manufacturing Equipment</SelectItem>
                <SelectItem value="other">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* RFPs Table */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold">RFPs ({filteredRFPs.length})</h3>
            <Badge className="ai-badge">AI Enhanced</Badge>
          </div>
        </CardHeader>
        <CardContent>
          {filteredRFPs.length === 0 ? (
            <div className="text-center py-12">
              <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-foreground mb-2">No RFPs Found</h3>
              <p className="text-muted-foreground mb-4">
                {rfps?.length === 0 
                  ? "Get started by creating your first RFP."
                  : "No RFPs match your current filters."
                }
              </p>
              {rfps?.length === 0 && (
                <Button onClick={() => setIsCreateModalOpen(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Create First RFP
                </Button>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Title & Description</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Budget</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Priority</TableHead>
                    <TableHead>Quotations</TableHead>
                    <TableHead>Created</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredRFPs.map((rfp) => {
                    const quotationCount = getQuotationCount(rfp.id);
                    
                    return (
                      <TableRow key={rfp.id} className="table-row" data-testid={`row-rfp-${rfp.id}`}>
                        <TableCell>
                          <div>
                            <h4 className="font-semibold text-foreground" data-testid={`text-rfp-title-${rfp.id}`}>
                              {rfp.title}
                            </h4>
                            <p className="text-sm text-muted-foreground mt-1 truncate max-w-xs">
                              {rfp.description}
                            </p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">
                            {rfp.category.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {rfp.budget ? (
                            <div className="flex items-center">
                              <DollarSign className="h-4 w-4 text-muted-foreground mr-1" />
                              <span>${Number(rfp.budget).toLocaleString()}</span>
                            </div>
                          ) : (
                            <span className="text-muted-foreground">Not set</span>
                          )}
                        </TableCell>
                        <TableCell>
                          <Select 
                            value={rfp.status || 'draft'} 
                            onValueChange={(value) => handleStatusChange(rfp.id, value)}
                            disabled={updateRFPMutation.isPending}
                          >
                            <SelectTrigger className="w-32">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="draft">Draft</SelectItem>
                              <SelectItem value="published">Published</SelectItem>
                              <SelectItem value="under_review">Under Review</SelectItem>
                              <SelectItem value="approved">Approved</SelectItem>
                              <SelectItem value="closed">Closed</SelectItem>
                            </SelectContent>
                          </Select>
                        </TableCell>
                        <TableCell>
                          <StatusBadge 
                            status={rfp.priority || 'medium'}
                            variant={getPriorityVariant(rfp.priority || 'medium')}
                          />
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center">
                            <span className="font-semibold">{quotationCount}</span>
                            <span className="text-muted-foreground ml-1">received</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center text-sm text-muted-foreground">
                            <Calendar className="h-4 w-4 mr-1" />
                            {rfp.createdAt ? format(new Date(rfp.createdAt), 'MMM dd, yyyy') : 'Unknown'}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            <Button variant="ghost" size="sm" data-testid={`button-view-rfp-${rfp.id}`}>
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="sm" data-testid={`button-edit-rfp-${rfp.id}`}>
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="sm" data-testid={`button-delete-rfp-${rfp.id}`}>
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <CreateRFPModal 
        open={isCreateModalOpen}
        onOpenChange={setIsCreateModalOpen}
      />
    </div>
  );
}
