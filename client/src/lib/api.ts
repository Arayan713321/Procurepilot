import { apiRequest } from "@/lib/queryClient";

// Types for API responses
export interface APIError {
  message: string;
  errors?: any[];
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
}

// Generic API utilities
export class ApiClient {
  private baseUrl: string;

  constructor(baseUrl: string = '/api') {
    this.baseUrl = baseUrl;
  }

  async get<T>(endpoint: string, params?: Record<string, any>): Promise<T> {
    const url = new URL(endpoint, window.location.origin + this.baseUrl);
    
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          url.searchParams.append(key, String(value));
        }
      });
    }

    const response = await fetch(url.toString(), {
      method: 'GET',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(error || response.statusText);
    }

    return response.json();
  }

  async post<T>(endpoint: string, data?: any): Promise<T> {
    const response = await apiRequest('POST', this.baseUrl + endpoint, data);
    return response.json();
  }

  async put<T>(endpoint: string, data?: any): Promise<T> {
    const response = await apiRequest('PUT', this.baseUrl + endpoint, data);
    return response.json();
  }

  async delete<T>(endpoint: string): Promise<T> {
    const response = await apiRequest('DELETE', this.baseUrl + endpoint);
    return response.json();
  }

  async patch<T>(endpoint: string, data?: any): Promise<T> {
    const response = await apiRequest('PATCH', this.baseUrl + endpoint, data);
    return response.json();
  }
}

// Create default API client instance
export const api = new ApiClient();

// Specialized API functions for different domains
export const rfpApi = {
  getAll: () => api.get('/rfps'),
  getById: (id: string) => api.get(`/rfps/${id}`),
  create: (data: any) => api.post('/rfps', data),
  update: (id: string, data: any) => api.put(`/rfps/${id}`, data),
  delete: (id: string) => api.delete(`/rfps/${id}`),
};

export const vendorApi = {
  getAll: () => api.get('/vendors'),
  getById: (id: string) => api.get(`/vendors/${id}`),
  create: (data: any) => api.post('/vendors', data),
  update: (id: string, data: any) => api.put(`/vendors/${id}`, data),
  delete: (id: string) => api.delete(`/vendors/${id}`),
};

export const quotationApi = {
  getAll: (rfpId?: string) => api.get('/quotations', rfpId ? { rfpId } : undefined),
  getById: (id: string) => api.get(`/quotations/${id}`),
  create: (data: any) => api.post('/quotations', data),
  update: (id: string, data: any) => api.put(`/quotations/${id}`, data),
  evaluate: (id: string) => api.post(`/quotations/${id}/evaluate`),
  delete: (id: string) => api.delete(`/quotations/${id}`),
};

export const contractApi = {
  getAll: () => api.get('/contracts'),
  getById: (id: string) => api.get(`/contracts/${id}`),
  create: (data: any) => api.post('/contracts', data),
  update: (id: string, data: any) => api.put(`/contracts/${id}`, data),
  audit: (id: string, contractText: string) => api.post(`/contracts/${id}/audit`, { contractText }),
  delete: (id: string) => api.delete(`/contracts/${id}`),
};

export const documentApi = {
  getAll: () => api.get('/documents'),
  getById: (id: string) => api.get(`/documents/${id}`),
  create: (data: any) => api.post('/documents', data),
  update: (id: string, data: any) => api.put(`/documents/${id}`, data),
  delete: (id: string) => api.delete(`/documents/${id}`),
  archive: (id: string) => api.patch(`/documents/${id}`, { isArchived: true }),
  unarchive: (id: string) => api.patch(`/documents/${id}`, { isArchived: false }),
};

export const notificationApi = {
  getByUserId: (userId: string) => api.get(`/notifications/${userId}`),
  markAsRead: (id: string) => api.put(`/notifications/${id}/read`),
  markAllAsRead: (userId: string) => api.put(`/notifications/${userId}/read-all`),
  delete: (id: string) => api.delete(`/notifications/${id}`),
};

export const activityApi = {
  getAll: () => api.get('/activities'),
  getByUserId: (userId: string) => api.get('/activities', { userId }),
  create: (data: any) => api.post('/activities', data),
};

export const aiApi = {
  getCostOptimization: () => api.get('/ai/cost-optimization'),
  evaluateVendor: (quotationId: string) => api.post(`/quotations/${quotationId}/evaluate`),
  auditContract: (contractId: string, contractText: string) => 
    api.post(`/contracts/${contractId}/audit`, { contractText }),
  compareQuotations: (quotationIds: string[]) => 
    api.post('/ai/compare-quotations', { quotationIds }),
  generateInsights: () => api.get('/ai/insights'),
};

export const searchApi = {
  search: (query: string, type?: string) => api.get('/search', { q: query, type }),
  searchRFPs: (query: string) => api.get('/search', { q: query, type: 'rfps' }),
  searchVendors: (query: string) => api.get('/search', { q: query, type: 'vendors' }),
  searchContracts: (query: string) => api.get('/search', { q: query, type: 'contracts' }),
  searchDocuments: (query: string) => api.get('/search', { q: query, type: 'documents' }),
};

export const dashboardApi = {
  getMetrics: () => api.get('/dashboard/metrics'),
  getChartData: (type: string, period?: string) => 
    api.get(`/dashboard/charts/${type}`, period ? { period } : undefined),
  exportReport: (format: 'pdf' | 'excel' | 'csv', filters?: any) => 
    api.post('/dashboard/export', { format, filters }),
};

// Export utility functions
export const exportApi = {
  exportRFPs: (format: 'pdf' | 'excel' | 'csv', filters?: any) => 
    api.post('/export/rfps', { format, filters }),
  exportVendors: (format: 'pdf' | 'excel' | 'csv', filters?: any) => 
    api.post('/export/vendors', { format, filters }),
  exportContracts: (format: 'pdf' | 'excel' | 'csv', filters?: any) => 
    api.post('/export/contracts', { format, filters }),
  exportAuditReport: (contractId: string, format: 'pdf' | 'excel') => 
    api.post(`/export/audit/${contractId}`, { format }),
  exportDashboard: (format: 'pdf' | 'excel', dateRange?: { start: Date; end: Date }) => 
    api.post('/export/dashboard', { format, dateRange }),
};

// Error handling utilities
export const handleApiError = (error: any): string => {
  if (typeof error === 'string') {
    return error;
  }
  
  if (error?.response?.data?.message) {
    return error.response.data.message;
  }
  
  if (error?.message) {
    return error.message;
  }
  
  return 'An unexpected error occurred';
};

// File upload utilities
export const uploadApi = {
  uploadDocument: async (file: File, metadata: {
    name: string;
    category?: string;
    relatedEntityType?: string;
    relatedEntityId?: string;
    tags?: string[];
  }) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('metadata', JSON.stringify(metadata));

    const response = await fetch('/api/documents/upload', {
      method: 'POST',
      credentials: 'include',
      body: formData,
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(error || 'Upload failed');
    }

    return response.json();
  },

  uploadContractForAudit: async (file: File, contractId: string) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('contractId', contractId);

    const response = await fetch('/api/contracts/upload-audit', {
      method: 'POST',
      credentials: 'include',
      body: formData,
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(error || 'Contract upload failed');
    }

    return response.json();
  },
};

// Batch operations
export const batchApi = {
  bulkUpdateRFPs: (ids: string[], updates: any) => 
    api.put('/rfps/bulk', { ids, updates }),
  
  bulkDeleteDocuments: (ids: string[]) => 
    api.delete('/documents/bulk', { ids }),
  
  bulkAuditContracts: (contractIds: string[]) => 
    api.post('/contracts/bulk-audit', { contractIds }),
  
  bulkExportDocuments: (documentIds: string[], format: 'zip' | 'pdf') => 
    api.post('/documents/bulk-export', { documentIds, format }),
};

// Utility functions for working with API responses
export const isApiError = (response: any): response is APIError => {
  return response && typeof response.message === 'string';
};

export const extractErrorMessage = (error: any): string => {
  if (isApiError(error)) {
    return error.message;
  }
  return handleApiError(error);
};

// Cache management utilities
export const cacheUtils = {
  clearAllCache: () => {
    // This would be used with React Query's queryClient
    // queryClient.clear();
  },
  
  invalidateCache: (keys: string[]) => {
    // This would be used with React Query's queryClient
    // keys.forEach(key => queryClient.invalidateQueries({ queryKey: [key] }));
  },
};

export default api;
