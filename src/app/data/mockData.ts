// Mock data for the Shop Management System

export interface Product {
  id: string;
  name: string;
  sku: string;
  category: string;
  price: number;
  stock: number;
  reorderLevel: number;
  supplier: string;
  description: string;
  image?: string;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  totalOrders: number;
  totalSpent: number;
  joinedDate: string;
  status: 'pending' | 'processing' | 'completed' | 'cancelled';
}

export interface Vendor {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  productsSupplied: number;
  totalPurchases: number;
  rating: number;
  status: 'active' | 'inactive';
}

export interface Order {
  id: string;
  customerId: string;
  customerName: string;
  date: string;
  status: 'pending' | 'processing' | 'completed' | 'cancelled';
  total: number;
  items: OrderItem[];
  paymentMethod: string;
}

export interface OrderItem {
  productId: string;
  productName: string;
  quantity: number;
  price: number;
}

export interface StockMovement {
  id: string;
  productId: string;
  productName: string;
  type: 'in' | 'out' | 'adjustment';
  quantity: number;
  date: string;
  reason: string;
}

// Mock Products
export const mockProducts: Product[] = [
  {
    id: 'P001',
    name: 'Wireless Mouse',
    sku: 'WM-001',
    category: 'Electronics',
    price: 29.99,
    stock: 150,
    reorderLevel: 20,
    supplier: 'TechSupply Inc',
    description: 'Ergonomic wireless mouse with 2.4GHz connectivity'
  },
  {
    id: 'P002',
    name: 'USB-C Cable',
    sku: 'UC-002',
    category: 'Electronics',
    price: 12.99,
    stock: 8,
    reorderLevel: 50,
    supplier: 'TechSupply Inc',
    description: 'Premium braided USB-C cable, 6ft'
  },
  {
    id: 'P003',
    name: 'Notebook Set',
    sku: 'NB-003',
    category: 'Stationery',
    price: 15.99,
    stock: 200,
    reorderLevel: 30,
    supplier: 'Office Pro',
    description: 'Set of 3 premium ruled notebooks'
  },
  {
    id: 'P004',
    name: 'Ballpoint Pens (Pack of 10)',
    sku: 'BP-004',
    category: 'Stationery',
    price: 8.99,
    stock: 300,
    reorderLevel: 40,
    supplier: 'Office Pro',
    description: 'Blue ink ballpoint pens, smooth writing'
  },
  {
    id: 'P005',
    name: 'Desk Lamp',
    sku: 'DL-005',
    category: 'Furniture',
    price: 45.99,
    stock: 45,
    reorderLevel: 10,
    supplier: 'Home Essentials',
    description: 'LED desk lamp with adjustable brightness'
  },
  {
    id: 'P006',
    name: 'Water Bottle',
    sku: 'WB-006',
    category: 'Accessories',
    price: 18.99,
    stock: 120,
    reorderLevel: 25,
    supplier: 'EcoGoods',
    description: 'Stainless steel insulated water bottle, 750ml'
  },
  {
    id: 'P007',
    name: 'Bluetooth Speaker',
    sku: 'BS-007',
    category: 'Electronics',
    price: 59.99,
    stock: 75,
    reorderLevel: 15,
    supplier: 'TechSupply Inc',
    description: 'Portable Bluetooth speaker with 12hr battery'
  },
  {
    id: 'P008',
    name: 'Phone Case',
    sku: 'PC-008',
    category: 'Accessories',
    price: 24.99,
    stock: 180,
    reorderLevel: 30,
    supplier: 'MobileMart',
    description: 'Protective silicone phone case, multiple colors'
  }
];

// Mock Customers
export const mockCustomers: Customer[] = [
  {
    id: 'C001',
    name: 'John Smith',
    email: 'john.smith@email.com',
    phone: '+1 (555) 123-4567',
    address: '123 Main St, Springfield, IL 62701',
    totalOrders: 15,
    totalSpent: 1245.50,
    joinedDate: '2024-01-15',
    status: 'completed'
  },
  {
    id: 'C002',
    name: 'Sarah Johnson',
    email: 'sarah.j@email.com',
    phone: '+1 (555) 234-5678',
    address: '456 Oak Ave, Chicago, IL 60601',
    totalOrders: 22,
    totalSpent: 2890.75,
    joinedDate: '2023-11-20',
    status: 'processing'
  },
  {
    id: 'C003',
    name: 'Michael Brown',
    email: 'mbrown@email.com',
    phone: '+1 (555) 345-6789',
    address: '789 Pine Rd, Austin, TX 78701',
    totalOrders: 8,
    totalSpent: 675.20,
    joinedDate: '2024-03-10',
    status: 'pending'
  },
  {
    id: 'C004',
    name: 'Emily Davis',
    email: 'emily.davis@email.com',
    phone: '+1 (555) 456-7890',
    address: '321 Elm St, Seattle, WA 98101',
    totalOrders: 31,
    totalSpent: 3456.90,
    joinedDate: '2023-08-05',
    status: 'completed'
  },
  {
    id: 'C005',
    name: 'David Wilson',
    email: 'dwilson@email.com',
    phone: '+1 (555) 567-8901',
    address: '654 Maple Dr, Denver, CO 80201',
    totalOrders: 12,
    totalSpent: 1023.45,
    joinedDate: '2024-02-28',
    status: 'cancelled'
  }
];

// Mock Vendors
export const mockVendors: Vendor[] = [
  {
    id: 'V001',
    name: 'TechSupply Inc',
    email: 'sales@techsupply.com',
    phone: '+1 (555) 111-2222',
    address: '100 Tech Park, Silicon Valley, CA 94025',
    productsSupplied: 156,
    totalPurchases: 45678.90,
    rating: 4.8,
    status: 'active'
  },
  {
    id: 'V002',
    name: 'Office Pro',
    email: 'orders@officepro.com',
    phone: '+1 (555) 222-3333',
    address: '200 Business Blvd, New York, NY 10001',
    productsSupplied: 243,
    totalPurchases: 32450.60,
    rating: 4.6,
    status: 'active'
  },
  {
    id: 'V003',
    name: 'Home Essentials',
    email: 'contact@homeessentials.com',
    phone: '+1 (555) 333-4444',
    address: '300 Home Way, Los Angeles, CA 90001',
    productsSupplied: 89,
    totalPurchases: 23890.30,
    rating: 4.5,
    status: 'active'
  },
  {
    id: 'V004',
    name: 'EcoGoods',
    email: 'hello@ecogoods.com',
    phone: '+1 (555) 444-5555',
    address: '400 Green St, Portland, OR 97201',
    productsSupplied: 67,
    totalPurchases: 18900.75,
    rating: 4.9,
    status: 'active'
  },
  {
    id: 'V005',
    name: 'MobileMart',
    email: 'support@mobilemart.com',
    phone: '+1 (555) 555-6666',
    address: '500 Mobile Ave, Miami, FL 33101',
    productsSupplied: 124,
    totalPurchases: 28340.50,
    rating: 4.3,
    status: 'inactive'
  }
];

// Mock Orders
export const mockOrders: Order[] = [
  {
    id: 'ORD-001',
    customerId: 'C001',
    customerName: 'John Smith',
    date: '2026-04-05',
    status: 'completed',
    total: 157.96,
    items: [
      { productId: 'P001', productName: 'Wireless Mouse', quantity: 2, price: 29.99 },
      { productId: 'P003', productName: 'Notebook Set', quantity: 3, price: 15.99 },
      { productId: 'P006', productName: 'Water Bottle', quantity: 2, price: 18.99 }
    ],
    paymentMethod: 'Credit Card'
  },
  {
    id: 'ORD-002',
    customerId: 'C002',
    customerName: 'Sarah Johnson',
    date: '2026-04-05',
    status: 'processing',
    total: 234.94,
    items: [
      { productId: 'P007', productName: 'Bluetooth Speaker', quantity: 2, price: 59.99 },
      { productId: 'P005', productName: 'Desk Lamp', quantity: 2, price: 45.99 },
      { productId: 'P004', productName: 'Ballpoint Pens (Pack of 10)', quantity: 3, price: 8.99 }
    ],
    paymentMethod: 'PayPal'
  },
  {
    id: 'ORD-003',
    customerId: 'C003',
    customerName: 'Michael Brown',
    date: '2026-04-04',
    status: 'pending',
    total: 98.95,
    items: [
      { productId: 'P008', productName: 'Phone Case', quantity: 1, price: 24.99 },
      { productId: 'P002', productName: 'USB-C Cable', quantity: 3, price: 12.99 },
      { productId: 'P006', productName: 'Water Bottle', quantity: 2, price: 18.99 }
    ],
    paymentMethod: 'Cash'
  },
  {
    id: 'ORD-004',
    customerId: 'C004',
    customerName: 'Emily Davis',
    date: '2026-04-04',
    status: 'completed',
    total: 321.88,
    items: [
      { productId: 'P001', productName: 'Wireless Mouse', quantity: 4, price: 29.99 },
      { productId: 'P007', productName: 'Bluetooth Speaker', quantity: 2, price: 59.99 },
      { productId: 'P005', productName: 'Desk Lamp', quantity: 1, price: 45.99 },
      { productId: 'P003', productName: 'Notebook Set', quantity: 3, price: 15.99 }
    ],
    paymentMethod: 'Credit Card'
  },
  {
    id: 'ORD-005',
    customerId: 'C005',
    customerName: 'David Wilson',
    date: '2026-04-03',
    status: 'cancelled',
    total: 89.97,
    items: [
      { productId: 'P004', productName: 'Ballpoint Pens (Pack of 10)', quantity: 1, price: 8.99 },
      { productId: 'P008', productName: 'Phone Case', quantity: 1, price: 24.99 },
      { productId: 'P001', productName: 'Wireless Mouse', quantity: 1, price: 29.99 },
      { productId: 'P002', productName: 'USB-C Cable', quantity: 2, price: 12.99 }
    ],
    paymentMethod: 'Credit Card'
  }
];

// Mock Stock Movements
export const mockStockMovements: StockMovement[] = [
  {
    id: 'SM-001',
    productId: 'P002',
    productName: 'USB-C Cable',
    type: 'out',
    quantity: 15,
    date: '2026-04-05',
    reason: 'Sales'
  },
  {
    id: 'SM-002',
    productId: 'P001',
    productName: 'Wireless Mouse',
    type: 'in',
    quantity: 50,
    date: '2026-04-04',
    reason: 'Restocking'
  },
  {
    id: 'SM-003',
    productId: 'P005',
    productName: 'Desk Lamp',
    type: 'adjustment',
    quantity: -5,
    date: '2026-04-03',
    reason: 'Damaged items'
  },
  {
    id: 'SM-004',
    productId: 'P007',
    productName: 'Bluetooth Speaker',
    type: 'out',
    quantity: 8,
    date: '2026-04-03',
    reason: 'Sales'
  },
  {
    id: 'SM-005',
    productId: 'P003',
    productName: 'Notebook Set',
    type: 'in',
    quantity: 100,
    date: '2026-04-02',
    reason: 'New shipment'
  }
];

// Dashboard Statistics
export const dashboardStats = {
  totalRevenue: 12456.89,
  totalOrders: 145,
  totalCustomers: 87,
  lowStockProducts: 3,
  revenueGrowth: 12.5,
  ordersGrowth: 8.3,
  customersGrowth: 15.2,
  topSellingProducts: [
    { name: 'Wireless Mouse', sales: 245 },
    { name: 'Notebook Set', sales: 189 },
    { name: 'Bluetooth Speaker', sales: 156 },
    { name: 'Water Bottle', sales: 134 },
    { name: 'Phone Case', sales: 123 }
  ],
  revenueByMonth: [
    { month: 'Oct', revenue: 8500 },
    { month: 'Nov', revenue: 9200 },
    { month: 'Dec', revenue: 11800 },
    { month: 'Jan', revenue: 10500 },
    { month: 'Feb', revenue: 12000 },
    { month: 'Mar', revenue: 13500 }
  ],
  ordersByStatus: [
    { status: 'Completed', count: 98 },
    { status: 'Processing', count: 28 },
    { status: 'Pending', count: 15 },
    { status: 'Cancelled', count: 4 }
  ],
  categoryDistribution: [
    { name: 'Electronics', value: 45 },
    { name: 'Stationery', value: 25 },
    { name: 'Accessories', value: 20 },
    { name: 'Furniture', value: 10 }
  ]
};
