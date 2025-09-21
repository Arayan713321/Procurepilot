import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { 
  RFP, 
  Vendor, 
  Quotation, 
  Contract, 
  Document, 
  Notification, 
  Activity,
  InsertRFP,
  InsertVendor,
  InsertQuotation,
  InsertContract 
} from "@shared/schema";

// Dashboard metrics hook
export function useDashboardMetrics() {
  return useQuery<{
    activeRFPs: number;
    pendingApprovals: number;
    costSavings: number;
    activeVendors: number;
  }>({
    queryKey: ["/api/dashboard/metrics"],
  });
}

// RFP hooks
export function useRFPs() {
  return useQuery<RFP[]>({
    queryKey: ["/api/rfps"],
  });
}

export function useRFP(id: string) {
  return useQuery<RFP>({
    queryKey: ["/api/rfps", id],
    enabled: !!id,
  });
}

export function useCreateRFP() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: InsertRFP) => {
      const response = await apiRequest("POST", "/api/rfps", data);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "RFP created successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/rfps"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/metrics"] });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to create RFP: " + error.message,
        variant: "destructive",
      });
    },
  });
}

export function useUpdateRFP() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  return useMutation({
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
}

// Vendor hooks
export function useVendors() {
  return useQuery<Vendor[]>({
    queryKey: ["/api/vendors"],
  });
}

export function useVendor(id: string) {
  return useQuery<Vendor>({
    queryKey: ["/api/vendors", id],
    enabled: !!id,
  });
}

export function useCreateVendor() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: InsertVendor) => {
      const response = await apiRequest("POST", "/api/vendors", data);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Vendor created successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/vendors"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/metrics"] });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to create vendor: " + error.message,
        variant: "destructive",
      });
    },
  });
}

export function useUpdateVendor() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: Partial<Vendor> }) => {
      const response = await apiRequest("PUT", `/api/vendors/${id}`, updates);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Vendor updated successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/vendors"] });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to update vendor: " + error.message,
        variant: "destructive",
      });
    },
  });
}

// Quotation hooks
export function useQuotations(rfpId?: string) {
  return useQuery<Quotation[]>({
    queryKey: rfpId ? ["/api/quotations", { rfpId }] : ["/api/quotations"],
    queryFn: async () => {
      const url = rfpId ? `/api/quotations?rfpId=${rfpId}` : "/api/quotations";
      const response = await fetch(url, { credentials: "include" });
      if (!response.ok) throw new Error("Failed to fetch quotations");
      return response.json();
    },
  });
}

export function useQuotation(id: string) {
  return useQuery<Quotation>({
    queryKey: ["/api/quotations", id],
    enabled: !!id,
  });
}

export function useCreateQuotation() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: InsertQuotation) => {
      const response = await apiRequest("POST", "/api/quotations", data);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Quotation created successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/quotations"] });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to create quotation: " + error.message,
        variant: "destructive",
      });
    },
  });
}

export function useEvaluateQuotation() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  return useMutation({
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
}

// Contract hooks
export function useContracts() {
  return useQuery<Contract[]>({
    queryKey: ["/api/contracts"],
  });
}

export function useContract(id: string) {
  return useQuery<Contract>({
    queryKey: ["/api/contracts", id],
    enabled: !!id,
  });
}

export function useCreateContract() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: InsertContract) => {
      const response = await apiRequest("POST", "/api/contracts", data);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Contract created successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/contracts"] });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to create contract: " + error.message,
        variant: "destructive",
      });
    },
  });
}

export function useAuditContract() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  return useMutation({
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
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to audit contract: " + error.message,
        variant: "destructive",
      });
    },
  });
}

// Document hooks
export function useDocuments() {
  return useQuery<Document[]>({
    queryKey: ["/api/documents"],
  });
}

export function useDocument(id: string) {
  return useQuery<Document>({
    queryKey: ["/api/documents", id],
    enabled: !!id,
  });
}

// Activity hooks
export function useActivities() {
  return useQuery<Activity[]>({
    queryKey: ["/api/activities"],
  });
}

// Notification hooks
export function useNotifications(userId: string) {
  return useQuery<Notification[]>({
    queryKey: ["/api/notifications", userId],
    enabled: !!userId,
  });
}

export function useMarkNotificationAsRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (notificationId: string) => {
      const response = await apiRequest("PUT", `/api/notifications/${notificationId}/read`);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/notifications"] });
    },
  });
}

// AI-powered hooks
export function useCostOptimization() {
  return useQuery({
    queryKey: ["/api/ai/cost-optimization"],
  });
}

// Search hook
export function useSearch(query: string, type?: string) {
  return useQuery({
    queryKey: ["/api/search", { q: query, type }],
    enabled: !!query && query.length > 2,
    queryFn: async () => {
      const params = new URLSearchParams({ q: query });
      if (type) params.append("type", type);
      
      const response = await fetch(`/api/search?${params.toString()}`, {
        credentials: "include",
      });
      
      if (!response.ok) throw new Error("Search failed");
      return response.json();
    },
  });
}

// Combined data hook for dashboard
export function useProcurementData() {
  const metricsQuery = useDashboardMetrics();
  const rfpsQuery = useRFPs();
  const vendorsQuery = useVendors();
  const quotationsQuery = useQuotations();
  const contractsQuery = useContracts();
  const activitiesQuery = useActivities();
  const costOptimizationQuery = useCostOptimization();

  return {
    metrics: metricsQuery.data,
    rfps: rfpsQuery.data,
    vendors: vendorsQuery.data,
    quotations: quotationsQuery.data,
    contracts: contractsQuery.data,
    activities: activitiesQuery.data,
    costOptimization: costOptimizationQuery.data,
    isLoading: metricsQuery.isLoading || rfpsQuery.isLoading || vendorsQuery.isLoading,
    error: metricsQuery.error || rfpsQuery.error || vendorsQuery.error,
  };
}

// Utility hook for managing procurement workflow state
export function useProcurementWorkflow() {
  const queryClient = useQueryClient();

  const invalidateAll = () => {
    queryClient.invalidateQueries({ queryKey: ["/api/rfps"] });
    queryClient.invalidateQueries({ queryKey: ["/api/vendors"] });
    queryClient.invalidateQueries({ queryKey: ["/api/quotations"] });
    queryClient.invalidateQueries({ queryKey: ["/api/contracts"] });
    queryClient.invalidateQueries({ queryKey: ["/api/dashboard/metrics"] });
    queryClient.invalidateQueries({ queryKey: ["/api/activities"] });
  };

  const refreshData = () => {
    invalidateAll();
  };

  return {
    refreshData,
    invalidateAll,
  };
}
