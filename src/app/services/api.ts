import axios from 'axios';

// API base URL - backend server
const API_URL = 'http://localhost:5000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  },
  timeout: 10000 // 10 second timeout
});

// Request interceptor - add auth token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor - handle errors globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Handle 401 Unauthorized - token expired or invalid
    // But NOT for login requests (let them show error message)
    if (error.response?.status === 401 && !error.config?.url?.includes('/auth/login')) {
      // Clear token and redirect to login
      localStorage.removeItem('token');
      localStorage.removeItem('userData');
      localStorage.removeItem('isLoggedIn');
      // Redirect to login page using hash for Electron compatibility
      window.location.hash = '#/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  // Signup
  signup: async (formData: FormData) => {
    const response = await api.post('/auth/signup', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    return response.data;
  },

  // Login
  login: async (email: string, password: string) => {
    const response = await api.post('/auth/login', { email, password });
    return response.data;
  },

  // Get current user
  getMe: async () => {
    const response = await api.get('/auth/me');
    return response.data;
  },

  // Update profile
  updateProfile: async (updates: {
    shopName?: string;
    ownerName?: string;
    businessType?: string;
    phone?: string;
    address?: string;
    city?: string;
    state?: string;
    zipCode?: string;
  }) => {
    const response = await api.put('/auth/profile', updates);
    return response.data;
  },

  // Update password
  updatePassword: async (currentPassword: string, newPassword: string) => {
    const response = await api.put('/auth/password', { currentPassword, newPassword });
    return response.data;
  }
};

// Order API
export const orderAPI = {
  // Create new order
  createOrder: async (orderData: {
    customerName: string;
    customerPhone?: string;
    customerId?: string;
    items: Array<{
      productId: string;
      productName?: string;  // Optional - backend will look up from Product
      quantity: number;
      price?: number;  // Optional - backend will look up from Product
    }>;
    status?: 'pending' | 'processing' | 'completed' | 'cancelled';
    paymentMethod?: 'cash' | 'credit card' | 'jazzcash';
    notes?: string;
  }) => {
    const response = await api.post('/orders', orderData);
    return response.data;
  },

  // Get all orders with optional filters
  getOrders: async (params?: {
    search?: string;
    status?: string;
    sortBy?: string;
    order?: 'asc' | 'desc';
    page?: number;
    limit?: number;
  }) => {
    const response = await api.get('/orders', { params });
    return response.data;
  },

  // Get single order by ID
  getOrderById: async (id: string) => {
    const response = await api.get(`/orders/${id}`);
    return response.data;
  },

  // Update order
  updateOrder: async (id: string, updates: {
    customerName?: string;
    customerPhone?: string;
    items?: Array<{
      productId: string;
      productName?: string;  // Optional - backend will look up from Product
      quantity: number;
      price?: number;  // Optional - backend will look up from Product
    }>;
    status?: 'pending' | 'processing' | 'completed' | 'cancelled';
    paymentMethod?: 'cash' | 'credit card' | 'jazzcash';
    notes?: string;
  }) => {
    const response = await api.put(`/orders/${id}`, updates);
    return response.data;
  },

  // Delete order
  deleteOrder: async (id: string) => {
    const response = await api.delete(`/orders/${id}`);
    return response.data;
  },

  // Get order statistics
  getOrderStats: async () => {
    const response = await api.get('/orders/stats/overview');
    return response.data;
  }
};

// Product API
export const productAPI = {
  // Create new product
  createProduct: async (productData: {
    name: string;
    sku: string;
    category: string;
    supplier: string;
    price: number;
    stock: number;
    reorderLevel: number;
    description?: string;
  }) => {
    const response = await api.post('/products', productData);
    return response.data;
  },

  // Get all products with optional filters
  getProducts: async (params?: {
    search?: string;
    category?: string;
    supplier?: string;
    status?: string;
    sortBy?: string;
    order?: 'asc' | 'desc';
    page?: number;
    limit?: number;
  }) => {
    const response = await api.get('/products', { params });
    return response.data;
  },

  // Get single product by ID
  getProductById: async (id: string) => {
    const response = await api.get(`/products/${id}`);
    return response.data;
  },

  // Update product
  updateProduct: async (id: string, updates: {
    name?: string;
    sku?: string;
    category?: string;
    supplier?: string;
    price?: number;
    stock?: number;
    reorderLevel?: number;
    description?: string;
  }) => {
    const response = await api.put(`/products/${id}`, updates);
    return response.data;
  },

  // Delete product
  deleteProduct: async (id: string) => {
    const response = await api.delete(`/products/${id}`);
    return response.data;
  },

  // Get low stock products
  getLowStockProducts: async () => {
    const response = await api.get('/products/alerts/low-stock');
    return response.data;
  },

  // Get product statistics
  getProductStats: async () => {
    const response = await api.get('/products/stats/overview');
    return response.data;
  }
};

// Stock Movement API
export const stockAPI = {
  // Create stock movement
  createStockMovement: async (movementData: {
    productId: string;
    movementType: 'In' | 'Out' | 'Adjustment';
    quantity: number;
    reason: string;
  }) => {
    const response = await api.post('/stock-movements', movementData);
    return response.data;
  },

  // Get stock movements history
  getStockMovements: async (params?: {
    page?: number;
    limit?: number;
    movementType?: string;
    productId?: string;
    search?: string;
    startDate?: string;
    endDate?: string;
  }) => {
    const response = await api.get('/stock-movements', { params });
    return response.data;
  },

  // Get stock movement by ID
  getStockMovementById: async (id: string) => {
    const response = await api.get(`/stock-movements/${id}`);
    return response.data;
  },

  // Get stock statistics
  getStockStats: async () => {
    const response = await api.get('/stock-movements/stats');
    return response.data;
  }
};

// Vendor API
export const vendorAPI = {
  // Create vendor
  createVendor: async (vendorData: {
    name: string;
    email: string;
    phone: string;
    address: string;
    productsSupplied?: number;
    totalPurchases?: number;
    rating?: number;
    status?: 'active' | 'inactive';
  }) => {
    const response = await api.post('/vendors', vendorData);
    return response.data;
  },

  // Get all vendors
  getVendors: async (params?: {
    search?: string;
    status?: string;
    page?: number;
    limit?: number;
  }) => {
    const response = await api.get('/vendors', { params });
    return response.data;
  },

  // Get vendor by ID
  getVendorById: async (id: string) => {
    const response = await api.get(`/vendors/${id}`);
    return response.data;
  },

  // Update vendor
  updateVendor: async (id: string, vendorData: any) => {
    const response = await api.put(`/vendors/${id}`, vendorData);
    return response.data;
  },

  // Delete vendor
  deleteVendor: async (id: string) => {
    const response = await api.delete(`/vendors/${id}`);
    return response.data;
  },

  // Get vendor statistics
  getVendorStats: async () => {
    const response = await api.get('/vendors/stats');
    return response.data;
  }
};

// Customer API
export const customerAPI = {
  // Get all customers with dynamic statistics
  getCustomers: async (params?: {
    search?: string;
    sortBy?: string;
    order?: 'asc' | 'desc';
    page?: number;
    limit?: number;
  }) => {
    const response = await api.get('/customers', { params });
    return response.data;
  },

  // Get single customer with orders
  getCustomerById: async (id: string) => {
    const response = await api.get(`/customers/${id}`);
    return response.data;
  },

  // Delete customer
  deleteCustomer: async (id: string) => {
    const response = await api.delete(`/customers/${id}`);
    return response.data;
  },

  // Get customer statistics
  getCustomerStats: async () => {
    const response = await api.get('/customers/stats/overview');
    return response.data;
  }
};

// Dashboard API
export const dashboardAPI = {
  // Get complete dashboard overview
  getOverview: async () => {
    const response = await api.get('/dashboard/overview');
    return response.data;
  },

  // Get KPIs only (lightweight)
  getKPIs: async () => {
    const response = await api.get('/dashboard/kpi');
    return response.data;
  },

  // Get revenue trend
  getRevenueTrend: async () => {
    const response = await api.get('/dashboard/revenue-trend');
    return response.data;
  },

  // Get orders by status
  getOrdersByStatus: async () => {
    const response = await api.get('/dashboard/orders-by-status');
    return response.data;
  },

  // Get top products
  getTopProducts: async () => {
    const response = await api.get('/dashboard/top-products');
    return response.data;
  },

  // Get category distribution
  getCategoryDistribution: async () => {
    const response = await api.get('/dashboard/category-distribution');
    return response.data;
  }
};

// Reports API
export const reportAPI = {
  // Sales Report
  getSalesReport: async (range?: string) => {
    const response = await api.get('/reports/sales', { params: { range } });
    return response.data;
  },

  // Inventory Report
  getInventoryReport: async () => {
    const response = await api.get('/reports/inventory');
    return response.data;
  },

  // Customer Report
  getCustomerReport: async (range?: string) => {
    const response = await api.get('/reports/customers', { params: { range } });
    return response.data;
  },

  // Vendor Report
  getVendorReport: async () => {
    const response = await api.get('/reports/vendors');
    return response.data;
  },

  // Sales Trend (Line Chart)
  getSalesTrend: async (range?: string) => {
    const response = await api.get('/reports/sales-trend', { params: { range } });
    return response.data;
  },

  // Orders by Month (Bar Chart)
  getOrdersByMonth: async (range?: string) => {
    const response = await api.get('/reports/orders-by-month', { params: { range } });
    return response.data;
  },

  // Export Report
  exportReport: async (type: string, format: 'csv' | 'json', range?: string) => {
    const response = await api.get('/reports/export', {
      params: { type, format, range },
      responseType: format === 'csv' ? 'blob' : 'json'
    });
    return response.data;
  }
};

export default api;
