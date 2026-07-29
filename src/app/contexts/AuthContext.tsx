import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { authAPI } from '../services/api';

export interface UserData {
  _id?: string;
  email: string;
  shopName: string;
  ownerName: string;
  businessType: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  shopPhoto?: string;
  logo?: string;
  createdAt?: string;
  updatedAt?: string;
}

interface AuthContextType {
  user: UserData | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; message?: string }>;
  logout: () => void;
  signup: (formData: FormData) => Promise<{ success: boolean; message: string }>;
  updateProfile: (updates: Partial<UserData>) => Promise<{ success: boolean; message: string }>;
  updatePassword: (currentPassword: string, newPassword: string) => Promise<{ success: boolean; message: string }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserData | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Check if user is logged in on mount (validate token)
  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem('token');
      
      if (token) {
        try {
          const response = await authAPI.getMe();
          if (response.success) {
            setUser(response.data);
            setIsAuthenticated(true);
          }
        } catch (error) {
          // Token invalid or expired - clear it
          localStorage.removeItem('token');
          localStorage.removeItem('userData');
          localStorage.removeItem('isLoggedIn');
        }
      }
      
      setIsLoading(false);
    };

    checkAuth();
  }, []);

  const login = async (email: string, password: string): Promise<{ success: boolean; message?: string }> => {
    try {
      const response = await authAPI.login(email, password);
      
      if (response.success) {
        const { user, token } = response.data;
        
        // Store token and user data
        localStorage.setItem('token', token);
        localStorage.setItem('userData', JSON.stringify(user));
        localStorage.setItem('isLoggedIn', 'true');
        
        // Update state
        setUser(user);
        setIsAuthenticated(true);
        
        return { success: true };
      }
      
      return { success: false, message: response.message || 'Login failed' };
    } catch (error: any) {
      const message = error.response?.data?.message || 'Network error. Please check if the server is running.';
      return { success: false, message };
    }
  };

  const logout = () => {
    setUser(null);
    setIsAuthenticated(false);
    localStorage.removeItem('token');
    localStorage.removeItem('userData');
    localStorage.removeItem('isLoggedIn');
  };

  const signup = async (formData: FormData): Promise<{ success: boolean; message: string }> => {
    try {
      const response = await authAPI.signup(formData);
      
      if (response.success) {
        const { user, token } = response.data;
        
        // Store token and user data
        localStorage.setItem('token', token);
        localStorage.setItem('userData', JSON.stringify(user));
        localStorage.setItem('isLoggedIn', 'true');
        
        // Store shop photo for login page background
        if (user.shopPhoto) {
          localStorage.setItem('shopPhoto', user.shopPhoto);
        }
        
        // Update state
        setUser(user);
        setIsAuthenticated(true);
        
        return { success: true, message: response.message };
      }
      
      return { success: false, message: response.message || 'Signup failed' };
    } catch (error: any) {
      const message = error.response?.data?.message || error.response?.data?.errors?.[0]?.message || 'Network error. Please check if the server is running.';
      return { success: false, message };
    }
  };

  const updateProfile = async (updates: Partial<UserData>): Promise<{ success: boolean; message: string }> => {
    try {
      const response = await authAPI.updateProfile(updates);
      
      if (response.success) {
        setUser(response.data);
        localStorage.setItem('userData', JSON.stringify(response.data));
        return { success: true, message: response.message };
      }
      
      return { success: false, message: response.message || 'Update failed' };
    } catch (error: any) {
      const message = error.response?.data?.message || 'Network error. Please try again.';
      return { success: false, message };
    }
  };

  const updatePassword = async (currentPassword: string, newPassword: string): Promise<{ success: boolean; message: string }> => {
    try {
      const response = await authAPI.updatePassword(currentPassword, newPassword);
      
      if (response.success) {
        return { success: true, message: response.message };
      }
      
      return { success: false, message: response.message || 'Password update failed' };
    } catch (error: any) {
      const message = error.response?.data?.message || 'Network error. Please try again.';
      return { success: false, message };
    }
  };

  return (
    <AuthContext.Provider value={{ user, isAuthenticated, isLoading, login, logout, signup, updateProfile, updatePassword }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
