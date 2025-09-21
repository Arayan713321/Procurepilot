import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert";
import { 
  Search, 
  AlertTriangle, 
  CheckCircle, 
  XCircle, 
  FileText, 
  Play, 
  Download,
  Eye,
  Filter,
  Brain
} from "lucide-react";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { Contract } from "@shared/schema";

interface AuditIssue {
  type: string;
  description: string;
  severity: 'critical' | 'warning' | 'suggestion';
  section?: string;
}

export default function ContractAudit() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedContract, setSelectedContract] = useState<Contract | null>(null);
  const [auditText, setAuditText] = useState("");
  const [isAuditModalOpen, setIsAuditModalOpen] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: contracts, isLoading } = useQuery<Contract[]>({
    queryKey: ["/api/contracts"],
  });

  const auditContractMutation = useMutation({
    mutationFn: async ({ contractId, contractText }: { contractId: string; contractText: string }) => {
      const response = await apiRequest("POST", `/api/contracts/${contractId}/audit`, {
        contractText
      });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Contract audit completed successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/contracts"] });
      setIsAuditModalOpen(false);
      setAuditText("");
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to audit contract: " + error.message,
        variant: "destructive",
      });
    },
  });

  const filteredContracts = contracts?.filter((contract) =>
    contract.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    contract.contractNumber?.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  const getStatusVariant = (status: string) => {
    switch (status) {
      case 'active':
        return 'success';
      case 'pending_approval':
        return 'warning';
      case 'terminated':
        return 'destructive';
      default:
        return 'default';
    }
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'critical':
        return <XCircle className="h-4 w-4 text-destructive" />;
      case 'warning':
        return <AlertTriangle className="h-4 w-4 text-warning" />;
      case 'suggestion':
        return <CheckCircle className="h-4 w-4 text-accent" />;
      default:
        return <AlertTriangle className="h-4 w-4 text-muted-foreground" />;
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical':
        return 'border-destructive bg-destructive/5';
      case 'warning':
        return 'border-warning bg-warning/5';
      case 'suggestion':
        return 'border-accent bg-accent/5';
      default:
        return 'border-border bg-muted/5';
    }
  };

  const handleRunAudit = (contract: Contract) => {
    setSelectedContract(contract);
    setIsAuditModalOpen(true);
  };

  const handleSubmitAudit = () => {
    if (!selectedContract || !auditText.trim()) {
      toast({
        title: "Error",
        description: "Please provide contract text for audit",
        variant: "destructive",
      });
      return;
    }

    auditContractMutation.mutate({
      contractId: selectedContract.id,
      contractText: auditText
    });
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-foreground">Contract Audit</h1>
            <p className="text-sm text-muted-foreground mt-1">AI-powered contract analysis and risk assessment</p>
          </div>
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
          <h1 className="text-2xl font-semibold text-foreground flex items-center">
            <Search className="h-6 w-6 text-primary mr-3" />
            Contract Audit
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            AI-powered contract analysis and risk assessment
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Button variant="outline" data-testid="button-bulk-audit">
            <Filter className="h-4 w-4 mr-2" />
            Bulk Audit
          </Button>
          <Button className="bg-primary text-primary-foreground" data-testid="button-export-audit-report">
            <Download className="h-4 w-4 mr-2" />
            Export Report
          </Button>
        </div>
      </div>

      {/* Search */}
      <Card>
        <CardContent className="p-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search contracts by title or contract number..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
              data-testid="input-search-contracts"
            />
          </div>
        </CardContent>
      </Card>

      {/* Audit Summary */}
      {contracts && contracts.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card className="card-hover">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Total Contracts</p>
                  <p className="text-3xl font-bold text-foreground mt-2" data-testid="text-total-contracts">
                    {contracts.length}
                  </p>
                </div>
                <FileText className="h-8 w-8 text-primary" />
              </div>
            </CardContent>
          </Card>

          <Card className="card-hover">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Critical Issues</p>
                  <p className="text-3xl font-bold text-destructive mt-2" data-testid="text-critical-issues">
                    {contracts.reduce((sum, c) => sum + (c.criticalIssues || 0), 0)}
                  </p>
                </div>
                <XCircle className="h-8 w-8 text-destructive" />
              </div>
            </CardContent>
          </Card>

          <Card className="card-hover">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Warnings</p>
                  <p className="text-3xl font-bold text-warning mt-2" data-testid="text-warnings">
                    {contracts.reduce((sum, c) => sum + (c.warnings || 0), 0)}
                  </p>
                </div>
                <AlertTriangle className="h-8 w-8 text-warning" />
              </div>
            </CardContent>
          </Card>

          <Card className="card-hover">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Suggestions</p>
                  <p className="text-3xl font-bold text-accent mt-2" data-testid="text-suggestions">
                    {contracts.reduce((sum, c) => sum + (c.suggestions || 0), 0)}
                  </p>
                </div>
                <CheckCircle className="h-8 w-8 text-accent" />
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Contracts Table */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold">Contracts ({filteredContracts.length})</h3>
            <Badge className="ai-badge">AI Audit Engine</Badge>
          </div>
        </CardHeader>
        <CardContent>
          {filteredContracts.length === 0 ? (
            <div className="text-center py-12">
              <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-foreground mb-2">No Contracts Found</h3>
              <p className="text-muted-foreground">
                {contracts?.length === 0 
                  ? "No contracts available for audit. Upload contracts to get started."
                  : "No contracts match your search criteria."
                }
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Contract Details</TableHead>
                    <TableHead>Value</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Duration</TableHead>
                    <TableHead>Audit Status</TableHead>
                    <TableHead>Issues</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredContracts.map((contract) => {
                    const hasAuditResults = contract.auditResults;
                    const totalIssues = (contract.criticalIssues || 0) + (contract.warnings || 0) + (contract.suggestions || 0);
                    
                    return (
                      <TableRow key={contract.id} className="table-row" data-testid={`row-contract-${contract.id}`}>
                        <TableCell>
                          <div>
                            <h4 className="font-semibold text-foreground" data-testid={`text-contract-title-${contract.id}`}>
                              {contract.title}
                            </h4>
                            {contract.contractNumber && (
                              <p className="text-sm text-muted-foreground">
                                #{contract.contractNumber}
                              </p>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="font-semibold">
                            ${Number(contract.totalValue).toLocaleString()}
                          </div>
                          <div className="text-sm text-muted-foreground">
                            {contract.currency || 'USD'}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant={getStatusVariant(contract.status || 'draft') as any}>
                            {(contract.status || 'draft').replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="text-sm">
                            <div>{format(new Date(contract.startDate), 'MMM dd, yyyy')}</div>
                            <div className="text-muted-foreground">
                              to {format(new Date(contract.endDate), 'MMM dd, yyyy')}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          {hasAuditResults ? (
                            <Badge variant="success">
                              <CheckCircle className="h-3 w-3 mr-1" />
                              Audited
                            </Badge>
                          ) : (
                            <Badge variant="secondary">
                              Pending
                            </Badge>
                          )}
                        </TableCell>
                        <TableCell>
                          {hasAuditResults ? (
                            <div className="space-y-1">
                              {contract.criticalIssues! > 0 && (
                                <div className="flex items-center text-destructive text-sm">
                                  <XCircle className="h-3 w-3 mr-1" />
                                  {contract.criticalIssues} critical
                                </div>
                              )}
                              {contract.warnings! > 0 && (
                                <div className="flex items-center text-warning text-sm">
                                  <AlertTriangle className="h-3 w-3 mr-1" />
                                  {contract.warnings} warnings
                                </div>
                              )}
                              {contract.suggestions! > 0 && (
                                <div className="flex items-center text-accent text-sm">
                                  <CheckCircle className="h-3 w-3 mr-1" />
                                  {contract.suggestions} suggestions
                                </div>
                              )}
                              {totalIssues === 0 && (
                                <div className="text-success text-sm">No issues found</div>
                              )}
                            </div>
                          ) : (
                            <span className="text-muted-foreground text-sm">Not audited</span>
                          )}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            <Button 
                              variant="ghost" 
                              size="sm"
                              onClick={() => handleRunAudit(contract)}
                              disabled={auditContractMutation.isPending}
                              data-testid={`button-audit-contract-${contract.id}`}
                            >
                              <Play className="h-4 w-4" />
                            </Button>
                            {hasAuditResults && (
                              <Button variant="ghost" size="sm" data-testid={`button-view-audit-${contract.id}`}>
                                <Eye className="h-4 w-4" />
                              </Button>
                            )}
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

      {/* Recent Audit Results */}
      {contracts && contracts.some(c => c.auditResults) && (
        <Card>
          <CardHeader>
            <h3 className="text-lg font-semibold">Recent Audit Results</h3>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {contracts
                .filter(c => c.auditResults)
                .slice(0, 3)
                .map((contract) => {
                  const auditResults = contract.auditResults as any;
                  const issues = auditResults?.criticalIssues || [];
                  
                  return (
                    <div key={contract.id} className="border border-border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-3">
                        <h4 className="font-semibold text-foreground">{contract.title}</h4>
                        <Badge variant="success">
                          Audit Complete
                        </Badge>
                      </div>
                      
                      {issues.length > 0 ? (
                        <div className="space-y-2">
                          {issues.slice(0, 2).map((issue: AuditIssue, index: number) => (
                            <Alert key={index} className={getSeverityColor(issue.severity)}>
                              <div className="flex items-start space-x-2">
                                {getSeverityIcon(issue.severity)}
                                <div className="flex-1">
                                  <AlertTitle className="text-sm font-medium">
                                    {issue.type}
                                  </AlertTitle>
                                  <AlertDescription className="text-sm">
                                    {issue.description}
                                  </AlertDescription>
                                  {issue.section && (
                                    <p className="text-xs text-muted-foreground mt-1">
                                      Section: {issue.section}
                                    </p>
                                  )}
                                </div>
                              </div>
                            </Alert>
                          ))}
                          {issues.length > 2 && (
                            <p className="text-sm text-muted-foreground">
                              +{issues.length - 2} more issues found
                            </p>
                          )}
                        </div>
                      ) : (
                        <div className="flex items-center text-success">
                          <CheckCircle className="h-4 w-4 mr-2" />
                          <span className="text-sm">No critical issues found</span>
                        </div>
                      )}
                    </div>
                  );
                })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Audit Modal */}
      <Dialog open={isAuditModalOpen} onOpenChange={setIsAuditModalOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center">
              <Brain className="h-5 w-5 text-primary mr-2" />
              AI Contract Audit
            </DialogTitle>
            <DialogDescription>
              {selectedContract && `Audit contract: ${selectedContract.title}`}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-foreground mb-2 block">
                Contract Text for Analysis
              </label>
              <Textarea
                placeholder="Paste the contract text here for AI analysis..."
                value={auditText}
                onChange={(e) => setAuditText(e.target.value)}
                rows={15}
                className="w-full"
                data-testid="textarea-audit-contract"
              />
              <p className="text-sm text-muted-foreground mt-2">
                Provide the contract text for comprehensive AI analysis. The system will identify 
                potential issues, inconsistencies, and improvement opportunities.
              </p>
            </div>

            <div className="flex justify-end space-x-4">
              <Button
                variant="outline"
                onClick={() => setIsAuditModalOpen(false)}
                data-testid="button-cancel-audit"
              >
                Cancel
              </Button>
              <Button
                onClick={handleSubmitAudit}
                disabled={auditContractMutation.isPending || !auditText.trim()}
                className="bg-primary text-primary-foreground"
                data-testid="button-start-audit"
              >
                {auditContractMutation.isPending ? (
                  <>
                    <Brain className="h-4 w-4 mr-2 animate-pulse" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4 mr-2" />
                    Start AI Audit
                  </>
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
