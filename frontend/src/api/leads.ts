import apiClient from './client';
import { ApiResponse, Lead, LeadFilters, LeadFormData, LeadStats } from '../types';

export const leadsApi = {
  getLeads: async (filters: LeadFilters = {}) => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== '') {
        params.append(key, String(value));
      }
    });
    const res = await apiClient.get<ApiResponse<{ leads: Lead[] }>>(`/leads?${params}`);
    return res.data;
  },

  getLead: async (id: string) => {
    const res = await apiClient.get<ApiResponse<{ lead: Lead }>>(`/leads/${id}`);
    return res.data;
  },

  createLead: async (data: LeadFormData) => {
    const res = await apiClient.post<ApiResponse<{ lead: Lead }>>('/leads', data);
    return res.data;
  },

  updateLead: async (id: string, data: Partial<LeadFormData>) => {
    const res = await apiClient.put<ApiResponse<{ lead: Lead }>>(`/leads/${id}`, data);
    return res.data;
  },

  deleteLead: async (id: string) => {
    const res = await apiClient.delete<ApiResponse<null>>(`/leads/${id}`);
    return res.data;
  },

  getStats: async () => {
    const res = await apiClient.get<ApiResponse<LeadStats>>('/leads/stats');
    return res.data;
  },

  exportCSV: async (filters: LeadFilters = {}) => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== '' && key !== 'page' && key !== 'limit') {
        params.append(key, String(value));
      }
    });
    const res = await apiClient.get(`/leads/export/csv?${params}`, {
      responseType: 'blob',
    });
    return res.data as Blob;
  },
};
