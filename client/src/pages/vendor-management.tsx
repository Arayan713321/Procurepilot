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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { Plus, Search, Star, Building, Phone, Mail, Eye, Edit, FileText } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import VendorPerformanceChart from "@/components/vendor/vendor-performance-chart";
import type { Vendor } from "@shared/schema";

const createVendorSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Valid email is required"),
  phone: z.string().optional(),
  address: z.string().optional(),
  specialties: z.string().optional(),
  certifications: z.string().optional(),
});

type CreateVendorFormData = z.infer<typeof createVendorSchema>;

export default function VendorManagement() {
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedVendor, setSelectedVendor] = useState<Vendor | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: vendors, isLoading } = useQuery<Vendor[]>({
    queryKey: ["/api/vendors"],
  });

  const { data: quotations } = useQuery({
    queryKey: ["/api/quotations"],
  });

  const { data: contracts } = useQuery({
    queryKey: ["/api/contracts"],
  });

  const form = useForm<CreateVendorFormData>({
    resolver: zodResolver(createVendorSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      address: "",
      specialties: "",
      certifications: "",
    },
  });

  const createVendorMutation = useMutation({
    mutationFn: async (data: CreateVendorFormData) => {
      const vendorData = {
        ...data,
        specialties: data.specialties ? data.specialties.split(',').map(s => s.trim()) : [],
        certifications: data.certifications ? data.certifications.split(',').map(c => c.trim()) : [],
        rating: "0.00",
        complianceScore: "0.00",
        performanceScore: "0.00",
        totalContracts: 0,
        activeContracts: 0,
        isActive: true,
      };
      
      const response = await apiRequest("POST", "/api/vendors", vendorData);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Vendor created successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/vendors"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/metrics"] });
      form.reset();
      setIsCreateModalOpen(false);
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to create vendor: " + error.message,
        variant: "destructive",
      });
    },
  });

  const getVendorStats = (vendorId: string) => {
    const vendorQuotations = quotations?.filter((q: any) => q.vendorId === vendorId) || [];
    const vendorContracts = contracts?.filter((c: any) => c.vendorId === vendorId) || [];
    
    return {
      quotations: vendorQuotations.length,
      contracts: vendorContracts.length,
      activeContracts: vendorContracts.filter((c: any) => c.status === 'active').length,
    };
  };

  const filteredVendors = vendors?.filter((vendor) =>
    vendor.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    vendor.email.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  const getPerformanceColor = (score: number) => {
    if (score >= 90) return "text-success";
    if (score >= 70) return "text-warning";
    return "text-destructive";
  };

  const getComplianceColor = (score: number) => {
    if (score >= 95) return "text-success";
    if (score >= 85) return "text-warning";
    return "text-destructive";
  };

  const onSubmit = (data: CreateVendorFormData) => {
    createVendorMutation.mutate(data);
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-foreground">Vendor Management</h1>
            <p className="text-sm text-muted-foreground mt-1">Manage vendor relationships and performance</p>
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
          <h1 className="text-2xl font-semibold text-foreground">Vendor Management</h1>
          <p className="text-sm text-muted-foreground mt-1">Manage vendor relationships and performance</p>
        </div>
        <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
          <DialogTrigger asChild>
            <Button 
              className="bg-primary text-primary-foreground hover:bg-primary/90"
              data-testid="button-create-vendor"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Vendor
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Add New Vendor</DialogTitle>
              <DialogDescription>
                Register a new vendor in the procurement system.
              </DialogDescription>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Company Name</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="e.g., TechCorp Solutions" 
                            {...field} 
                            data-testid="input-vendor-name"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Email</FormLabel>
                        <FormControl>
                          <Input 
                            type="email"
                            placeholder="contact@techcorp.com" 
                            {...field} 
                            data-testid="input-vendor-email"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="phone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Phone</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="+1 (555) 123-4567" 
                            {...field} 
                            data-testid="input-vendor-phone"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="address"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Address</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="123 Business St, City, State" 
                            {...field} 
                            data-testid="input-vendor-address"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="specialties"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Specialties (comma-separated)</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="IT Hardware, Software Licensing, Cloud Services" 
                          {...field} 
                          data-testid="textarea-vendor-specialties"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="certifications"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Certifications (comma-separated)</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="ISO 9001, SOC 2, AWS Partner" 
                          {...field} 
                          data-testid="textarea-vendor-certifications"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="flex justify-end space-x-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setIsCreateModalOpen(false)}
                    data-testid="button-cancel-vendor"
                  >
                    Cancel
                  </Button>
                  <Button 
                    type="submit" 
                    disabled={createVendorMutation.isPending}
                    data-testid="button-save-vendor"
                  >
                    {createVendorMutation.isPending ? "Creating..." : "Create Vendor"}
                  </Button>
                </div>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Search */}
      <Card>
        <CardContent className="p-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search vendors..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
              data-testid="input-search-vendors"
            />
          </div>
        </CardContent>
      </Card>

      {/* Performance Chart */}
      {vendors && vendors.length > 0 && (
        <VendorPerformanceChart vendors={vendors.slice(0, 5)} />
      )}

      {/* Vendors Table */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold">Vendors ({filteredVendors.length})</h3>
            <Badge className="ai-badge">AI Performance Tracking</Badge>
          </div>
        </CardHeader>
        <CardContent>
          {filteredVendors.length === 0 ? (
            <div className="text-center py-12">
              <Building className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-foreground mb-2">No Vendors Found</h3>
              <p className="text-muted-foreground mb-4">
                {vendors?.length === 0 
                  ? "Start building your vendor network by adding your first vendor."
                  : "No vendors match your search criteria."
                }
              </p>
              {vendors?.length === 0 && (
                <Button onClick={() => setIsCreateModalOpen(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add First Vendor
                </Button>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Vendor</TableHead>
                    <TableHead>Contact</TableHead>
                    <TableHead>Performance Score</TableHead>
                    <TableHead>Compliance Score</TableHead>
                    <TableHead>Contracts</TableHead>
                    <TableHead>Rating</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredVendors.map((vendor) => {
                    const stats = getVendorStats(vendor.id);
                    const performanceScore = parseFloat(vendor.performanceScore || "0");
                    const complianceScore = parseFloat(vendor.complianceScore || "0");
                    const rating = parseFloat(vendor.rating || "0");
                    
                    return (
                      <TableRow key={vendor.id} className="table-row" data-testid={`row-vendor-${vendor.id}`}>
                        <TableCell>
                          <div className="flex items-center space-x-3">
                            <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                              <Building className="h-5 w-5 text-primary" />
                            </div>
                            <div>
                              <h4 className="font-semibold text-foreground" data-testid={`text-vendor-name-${vendor.id}`}>
                                {vendor.name}
                              </h4>
                              <div className="flex flex-wrap gap-1 mt-1">
                                {vendor.specialties?.slice(0, 2).map((specialty, idx) => (
                                  <Badge key={idx} variant="outline" className="text-xs">
                                    {specialty}
                                  </Badge>
                                ))}
                                {vendor.specialties && vendor.specialties.length > 2 && (
                                  <Badge variant="outline" className="text-xs">
                                    +{vendor.specialties.length - 2} more
                                  </Badge>
                                )}
                              </div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="space-y-1">
                            <div className="flex items-center text-sm">
                              <Mail className="h-3 w-3 mr-1 text-muted-foreground" />
                              <span className="truncate max-w-xs">{vendor.email}</span>
                            </div>
                            {vendor.phone && (
                              <div className="flex items-center text-sm text-muted-foreground">
                                <Phone className="h-3 w-3 mr-1" />
                                <span>{vendor.phone}</span>
                              </div>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            <div className="w-16 bg-muted rounded-full h-2">
                              <div 
                                className={`h-2 rounded-full progress-bar ${
                                  performanceScore >= 90 ? 'bg-success' : 
                                  performanceScore >= 70 ? 'bg-warning' : 'bg-destructive'
                                }`}
                                style={{ width: `${performanceScore}%` }}
                              />
                            </div>
                            <span className={`text-sm font-semibold ${getPerformanceColor(performanceScore)}`}>
                              {Math.round(performanceScore)}%
                            </span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            <div className="w-16 bg-muted rounded-full h-2">
                              <div 
                                className={`h-2 rounded-full progress-bar ${
                                  complianceScore >= 95 ? 'bg-success' : 
                                  complianceScore >= 85 ? 'bg-warning' : 'bg-destructive'
                                }`}
                                style={{ width: `${complianceScore}%` }}
                              />
                            </div>
                            <span className={`text-sm font-semibold ${getComplianceColor(complianceScore)}`}>
                              {Math.round(complianceScore)}%
                            </span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="text-sm">
                            <div className="font-semibold">{stats.activeContracts} active</div>
                            <div className="text-muted-foreground">{stats.contracts} total</div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center">
                            <Star className="h-4 w-4 text-warning mr-1" />
                            <span className="font-semibold">{rating.toFixed(1)}</span>
                            <span className="text-muted-foreground ml-1">/5</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant={vendor.isActive ? "default" : "secondary"}>
                            {vendor.isActive ? "Active" : "Inactive"}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            <Button 
                              variant="ghost" 
                              size="sm" 
                              onClick={() => setSelectedVendor(vendor)}
                              data-testid={`button-view-vendor-${vendor.id}`}
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="sm" data-testid={`button-edit-vendor-${vendor.id}`}>
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="sm" data-testid={`button-contracts-vendor-${vendor.id}`}>
                              <FileText className="h-4 w-4" />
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

      {/* Vendor Details Modal */}
      {selectedVendor && (
        <Dialog open={!!selectedVendor} onOpenChange={() => setSelectedVendor(null)}>
          <DialogContent className="max-w-3xl">
            <DialogHeader>
              <DialogTitle>{selectedVendor.name}</DialogTitle>
              <DialogDescription>Detailed vendor information and performance metrics</DialogDescription>
            </DialogHeader>
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <h4 className="font-semibold mb-3">Contact Information</h4>
                  <div className="space-y-2 text-sm">
                    <div><strong>Email:</strong> {selectedVendor.email}</div>
                    {selectedVendor.phone && <div><strong>Phone:</strong> {selectedVendor.phone}</div>}
                    {selectedVendor.address && <div><strong>Address:</strong> {selectedVendor.address}</div>}
                  </div>
                </div>
                <div>
                  <h4 className="font-semibold mb-3">Performance Metrics</h4>
                  <div className="space-y-2 text-sm">
                    <div><strong>Performance Score:</strong> {selectedVendor.performanceScore}%</div>
                    <div><strong>Compliance Score:</strong> {selectedVendor.complianceScore}%</div>
                    <div><strong>Rating:</strong> {selectedVendor.rating}/5</div>
                    <div><strong>Total Contracts:</strong> {selectedVendor.totalContracts}</div>
                    <div><strong>Active Contracts:</strong> {selectedVendor.activeContracts}</div>
                  </div>
                </div>
              </div>
              
              {selectedVendor.specialties && selectedVendor.specialties.length > 0 && (
                <div>
                  <h4 className="font-semibold mb-3">Specialties</h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedVendor.specialties.map((specialty, idx) => (
                      <Badge key={idx} variant="outline">{specialty}</Badge>
                    ))}
                  </div>
                </div>
              )}
              
              {selectedVendor.certifications && selectedVendor.certifications.length > 0 && (
                <div>
                  <h4 className="font-semibold mb-3">Certifications</h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedVendor.certifications.map((cert, idx) => (
                      <Badge key={idx} variant="secondary">{cert}</Badge>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
