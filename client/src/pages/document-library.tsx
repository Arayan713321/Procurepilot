import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
  Upload, 
  Search, 
  FolderOpen, 
  FileText, 
  Download, 
  Eye, 
  Trash2,
  Filter,
  Calendar,
  User,
  Archive
} from "lucide-react";
import { format } from "date-fns";
import type { Document } from "@shared/schema";

const getFileIcon = (mimeType: string) => {
  if (mimeType?.includes('pdf')) return '📄';
  if (mimeType?.includes('word')) return '📝';
  if (mimeType?.includes('excel') || mimeType?.includes('spreadsheet')) return '📊';
  if (mimeType?.includes('image')) return '🖼️';
  return '📎';
};

const getFileSize = (sizeInBytes: number) => {
  if (sizeInBytes < 1024) return `${sizeInBytes} B`;
  if (sizeInBytes < 1024 * 1024) return `${(sizeInBytes / 1024).toFixed(1)} KB`;
  return `${(sizeInBytes / (1024 * 1024)).toFixed(1)} MB`;
};

const getCategoryColor = (category: string) => {
  switch (category) {
    case 'contract': return 'bg-primary/10 text-primary';
    case 'rfp': return 'bg-accent/10 text-accent';
    case 'quotation': return 'bg-warning/10 text-warning';
    case 'invoice': return 'bg-destructive/10 text-destructive';
    default: return 'bg-muted/10 text-muted-foreground';
  }
};

export default function DocumentLibrary() {
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);

  const { data: documents, isLoading } = useQuery<Document[]>({
    queryKey: ["/api/documents"],
  });

  const filteredDocuments = documents?.filter((doc) => {
    const matchesSearch = doc.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter === "all" || doc.category === categoryFilter;
    const matchesType = typeFilter === "all" || doc.type === typeFilter;
    
    return matchesSearch && matchesCategory && matchesType && !doc.isArchived;
  }) || [];

  const documentStats = {
    total: documents?.length || 0,
    contracts: documents?.filter(d => d.category === 'contract').length || 0,
    rfps: documents?.filter(d => d.category === 'rfp').length || 0,
    quotations: documents?.filter(d => d.category === 'quotation').length || 0,
    archived: documents?.filter(d => d.isArchived).length || 0,
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-foreground">Document Library</h1>
            <p className="text-sm text-muted-foreground mt-1">Centralized document management and storage</p>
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
          <h1 className="text-2xl font-semibold text-foreground flex items-center">
            <FolderOpen className="h-6 w-6 text-primary mr-3" />
            Document Library
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Centralized document management and storage
          </p>
        </div>
        <Dialog open={isUploadModalOpen} onOpenChange={setIsUploadModalOpen}>
          <DialogTrigger asChild>
            <Button 
              className="bg-primary text-primary-foreground hover:bg-primary/90"
              data-testid="button-upload-document"
            >
              <Upload className="h-4 w-4 mr-2" />
              Upload Document
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Upload Document</DialogTitle>
              <DialogDescription>
                Upload a new document to the procurement library.
              </DialogDescription>
            </DialogHeader>
            <div className="text-center py-12">
              <Upload className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-foreground mb-2">Document Upload</h3>
              <p className="text-muted-foreground">
                File upload functionality would be implemented here with proper drag-and-drop interface.
              </p>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Document Stats */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <Card className="card-hover">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Documents</p>
                <p className="text-2xl font-bold text-foreground mt-1" data-testid="text-total-documents">
                  {documentStats.total}
                </p>
              </div>
              <FileText className="h-8 w-8 text-primary" />
            </div>
          </CardContent>
        </Card>

        <Card className="card-hover">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Contracts</p>
                <p className="text-2xl font-bold text-foreground mt-1" data-testid="text-contract-documents">
                  {documentStats.contracts}
                </p>
              </div>
              <div className="text-2xl">📄</div>
            </div>
          </CardContent>
        </Card>

        <Card className="card-hover">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">RFPs</p>
                <p className="text-2xl font-bold text-foreground mt-1" data-testid="text-rfp-documents">
                  {documentStats.rfps}
                </p>
              </div>
              <div className="text-2xl">📋</div>
            </div>
          </CardContent>
        </Card>

        <Card className="card-hover">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Quotations</p>
                <p className="text-2xl font-bold text-foreground mt-1" data-testid="text-quotation-documents">
                  {documentStats.quotations}
                </p>
              </div>
              <div className="text-2xl">💰</div>
            </div>
          </CardContent>
        </Card>

        <Card className="card-hover">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Archived</p>
                <p className="text-2xl font-bold text-foreground mt-1" data-testid="text-archived-documents">
                  {documentStats.archived}
                </p>
              </div>
              <Archive className="h-8 w-8 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search and Filters */}
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search documents..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
                data-testid="input-search-documents"
              />
            </div>
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-full sm:w-48" data-testid="select-category-filter">
                <SelectValue placeholder="Filter by category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                <SelectItem value="contract">Contracts</SelectItem>
                <SelectItem value="rfp">RFPs</SelectItem>
                <SelectItem value="quotation">Quotations</SelectItem>
                <SelectItem value="invoice">Invoices</SelectItem>
                <SelectItem value="specification">Specifications</SelectItem>
                <SelectItem value="other">Other</SelectItem>
              </SelectContent>
            </Select>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-full sm:w-48" data-testid="select-type-filter">
                <SelectValue placeholder="Filter by type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="pdf">PDF</SelectItem>
                <SelectItem value="word">Word Document</SelectItem>
                <SelectItem value="excel">Excel</SelectItem>
                <SelectItem value="image">Images</SelectItem>
                <SelectItem value="other">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Documents Table */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold">Documents ({filteredDocuments.length})</h3>
            <div className="flex items-center space-x-2">
              <Button variant="outline" size="sm">
                <Filter className="h-4 w-4 mr-2" />
                Advanced Filters
              </Button>
              <Button variant="outline" size="sm">
                <Download className="h-4 w-4 mr-2" />
                Bulk Download
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {filteredDocuments.length === 0 ? (
            <div className="text-center py-12">
              <FolderOpen className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-foreground mb-2">No Documents Found</h3>
              <p className="text-muted-foreground mb-4">
                {documents?.length === 0 
                  ? "Start by uploading your first document to the library."
                  : "No documents match your current filters."
                }
              </p>
              {documents?.length === 0 && (
                <Button onClick={() => setIsUploadModalOpen(true)}>
                  <Upload className="h-4 w-4 mr-2" />
                  Upload First Document
                </Button>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Document</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Size</TableHead>
                    <TableHead>Related Entity</TableHead>
                    <TableHead>Uploaded</TableHead>
                    <TableHead>Tags</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredDocuments.map((document) => (
                    <TableRow key={document.id} className="table-row" data-testid={`row-document-${document.id}`}>
                      <TableCell>
                        <div className="flex items-center space-x-3">
                          <div className="text-2xl">
                            {getFileIcon(document.mimeType || '')}
                          </div>
                          <div>
                            <h4 className="font-semibold text-foreground" data-testid={`text-document-name-${document.id}`}>
                              {document.name}
                            </h4>
                            <p className="text-sm text-muted-foreground truncate max-w-xs">
                              {document.filePath}
                            </p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        {document.category && (
                          <Badge className={getCategoryColor(document.category)}>
                            {document.category.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        <span className="text-sm font-medium">
                          {document.type || 'Unknown'}
                        </span>
                      </TableCell>
                      <TableCell>
                        <span className="text-sm">
                          {document.fileSize ? getFileSize(document.fileSize) : 'Unknown'}
                        </span>
                      </TableCell>
                      <TableCell>
                        {document.relatedEntityType && document.relatedEntityId ? (
                          <div className="text-sm">
                            <div className="font-medium">
                              {document.relatedEntityType.replace(/\b\w/g, l => l.toUpperCase())}
                            </div>
                            <div className="text-muted-foreground text-xs">
                              ID: {document.relatedEntityId.slice(0, 8)}...
                            </div>
                          </div>
                        ) : (
                          <span className="text-muted-foreground text-sm">No relation</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center text-sm text-muted-foreground">
                          <Calendar className="h-3 w-3 mr-1" />
                          {document.createdAt ? format(new Date(document.createdAt), 'MMM dd, yyyy') : 'Unknown'}
                        </div>
                      </TableCell>
                      <TableCell>
                        {document.tags && document.tags.length > 0 ? (
                          <div className="flex flex-wrap gap-1">
                            {document.tags.slice(0, 2).map((tag, idx) => (
                              <Badge key={idx} variant="outline" className="text-xs">
                                {tag}
                              </Badge>
                            ))}
                            {document.tags.length > 2 && (
                              <Badge variant="outline" className="text-xs">
                                +{document.tags.length - 2}
                              </Badge>
                            )}
                          </div>
                        ) : (
                          <span className="text-muted-foreground text-sm">No tags</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          <Button variant="ghost" size="sm" data-testid={`button-view-document-${document.id}`}>
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm" data-testid={`button-download-document-${document.id}`}>
                            <Download className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm" data-testid={`button-archive-document-${document.id}`}>
                            <Archive className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm" data-testid={`button-delete-document-${document.id}`}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Quick Access */}
      <Card>
        <CardHeader>
          <h3 className="text-lg font-semibold">Quick Access</h3>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 border border-border rounded-lg hover:bg-muted/50 transition-colors cursor-pointer">
              <div className="flex items-center space-x-3">
                <div className="text-3xl">📋</div>
                <div>
                  <h4 className="font-semibold">Recent Contracts</h4>
                  <p className="text-sm text-muted-foreground">
                    {documentStats.contracts} contract documents
                  </p>
                </div>
              </div>
            </div>

            <div className="p-4 border border-border rounded-lg hover:bg-muted/50 transition-colors cursor-pointer">
              <div className="flex items-center space-x-3">
                <div className="text-3xl">📄</div>
                <div>
                  <h4 className="font-semibold">RFP Templates</h4>
                  <p className="text-sm text-muted-foreground">
                    {documentStats.rfps} RFP documents
                  </p>
                </div>
              </div>
            </div>

            <div className="p-4 border border-border rounded-lg hover:bg-muted/50 transition-colors cursor-pointer">
              <div className="flex items-center space-x-3">
                <div className="text-3xl">💰</div>
                <div>
                  <h4 className="font-semibold">Vendor Quotations</h4>
                  <p className="text-sm text-muted-foreground">
                    {documentStats.quotations} quotation documents
                  </p>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
