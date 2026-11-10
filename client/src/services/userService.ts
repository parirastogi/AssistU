import { apiClient } from './api';
import { UserProfile } from '../types';

export const userService = {
  /**
   * Fetch current user's profile from Express backend API
   */
  async getProfile(): Promise<UserProfile> {
    const response = await apiClient.get<{ success: boolean; data: UserProfile }>(
      '/user/profile'
    );
    return response.data.data;
  },

  /**
   * Update current user's profile details via Express backend API
   */
  async updateProfile(updates: { name: string }): Promise<UserProfile> {
    const response = await apiClient.put<{ success: boolean; data: UserProfile }>(
      '/user/profile',
      updates
    );
    return response.data.data;
  },

  /**
   * Test admin authorization on backend
   */
  async checkAdminAccess(): Promise<{ success: boolean; message: string }> {
    const response = await apiClient.get<{ success: boolean; message: string }>(
      '/user/admin-only'
    );
    return response.data;
  },
};
