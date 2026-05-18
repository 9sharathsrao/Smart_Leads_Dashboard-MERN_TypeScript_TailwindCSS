import apiClient from './client';
import { ApiResponse, User } from '../types';

interface AuthData {
  token: string;
  user: User;
}

export const authApi = {
  register: async (data: { name: string; email: string; password: string; role?: string }) => {
    const res = await apiClient.post<ApiResponse<AuthData>>('/auth/register', data);
    return res.data;
  },

  login: async (data: { email: string; password: string }) => {
    const res = await apiClient.post<ApiResponse<AuthData>>('/auth/login', data);
    return res.data;
  },

  getMe: async () => {
    const res = await apiClient.get<ApiResponse<{ user: User }>>('/auth/me');
    return res.data;
  },

  getUsers: async () => {
    const res = await apiClient.get<ApiResponse<{ users: User[] }>>('/auth/users');
    return res.data;
  },
};
