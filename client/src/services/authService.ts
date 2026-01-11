import { apiService } from './api';
import { 
  User, 
  AuthResponse, 
  LoginCredentials, 
  RegisterData, 
  ApiResponse 
} from '@/types';

class AuthService {
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    const response = await apiService.post<ApiResponse<AuthResponse>>('/auth/login', credentials);
    if (!response.success || !response.data) {
      throw new Error(response.error || 'Login failed');
    }
    return response.data;
  }

  async register(data: RegisterData): Promise<AuthResponse> {
    const response = await apiService.post<ApiResponse<AuthResponse>>('/auth/register', data);
    if (!response.success || !response.data) {
      throw new Error(response.error || 'Registration failed');
    }
    return response.data;
  }

  async logout(refreshToken: string): Promise<void> {
    try {
      await apiService.post('/auth/logout', { refreshToken });
    } catch (error) {
      // Ignore logout errors
      console.warn('Logout error:', error);
    }
  }

  async getCurrentUser(): Promise<User> {
    const response = await apiService.get<ApiResponse<User>>('/auth/me');
    if (!response.success || !response.data) {
      throw new Error(response.error || 'Failed to get user');
    }
    return response.data;
  }

  async refreshToken(refreshToken: string): Promise<{ token: string; refreshToken: string }> {
    const response = await apiService.post<ApiResponse<{ token: string; refreshToken: string }>>(
      '/auth/refresh-token',
      { refreshToken }
    );
    if (!response.success || !response.data) {
      throw new Error(response.error || 'Token refresh failed');
    }
    return response.data;
  }

  async changePassword(currentPassword: string, newPassword: string): Promise<void> {
    const response = await apiService.post<ApiResponse<void>>('/auth/change-password', {
      currentPassword,
      newPassword,
    });
    if (!response.success) {
      throw new Error(response.error || 'Password change failed');
    }
  }

  async forgotPassword(email: string): Promise<void> {
    const response = await apiService.post<ApiResponse<void>>('/auth/forgot-password', { email });
    if (!response.success) {
      throw new Error(response.error || 'Failed to send reset email');
    }
  }

  async resetPassword(token: string, newPassword: string): Promise<void> {
    const response = await apiService.post<ApiResponse<void>>('/auth/reset-password', {
      token,
      newPassword,
    });
    if (!response.success) {
      throw new Error(response.error || 'Password reset failed');
    }
  }

  async updateProfile(data: Partial<User>): Promise<User> {
    const response = await apiService.put<ApiResponse<User>>('/users/profile', data);
    if (!response.success || !response.data) {
      throw new Error(response.error || 'Profile update failed');
    }
    return response.data;
  }

  async deleteAccount(password: string): Promise<void> {
    const response = await apiService.delete<ApiResponse<void>>('/users/account', {
      data: { password },
    });
    if (!response.success) {
      throw new Error(response.error || 'Account deletion failed');
    }
  }
}

export const authService = new AuthService();
export default authService;
