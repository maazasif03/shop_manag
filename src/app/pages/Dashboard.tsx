import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  ShoppingCart,
  Users,
  AlertTriangle,
  Loader2
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend
} from 'recharts';
import { dashboardAPI } from '../services/api';
import { toast } from 'sonner';

const StatCard = ({
  title,
  value,
  growth,
  icon: Icon,
  delay
}: {
  title: string;
  value: string | number;
  growth: number;
  icon: any;
  delay: number;
}) => {
  const isPositive = growth >= 0;
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ delay, type: 'spring', stiffness: 100 }}
      whileHover={{ scale: 1.02, y: -5 }}
    >
      <Card className="relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-32 h-32 bg-[#4f46e5]/10 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-500" />
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-slate-600">{title}</CardTitle>
          <div className="p-2 bg-[#4f46e5] rounded-lg">
            <Icon className="w-4 h-4 text-white" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold text-[#4f46e5]">
            {value}
          </div>
          <div className="flex items-center gap-1 mt-2">
            {isPositive ? (
              <TrendingUp className="w-4 h-4 text-green-500" />
            ) : (
              <TrendingDown className="w-4 h-4 text-red-500" />
            )}
            <span className={`text-sm font-medium ${isPositive ? 'text-green-500' : 'text-red-500'}`}>
              {Math.abs(growth)}%
            </span>
            <span className="text-sm text-slate-500">vs last month</span>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
};

const COLORS = ['#4f46e5', '#6366f1', '#ec4899', '#f59e0b'];

interface DashboardData {
  totalRevenue: number;
  totalOrders: number;
  totalCustomers: number;
  lowStockItems: number;
  revenueTrend: Array<{ month: string; revenue: number }>;
  ordersByStatus: {
    completed: number;
    pending: number;
    processing: number;
    cancelled: number;
  };
  topProducts: Array<{ productName: string; totalSold: number }>;
  categoryDistribution: Array<{ category: string; count: number }>;
}

export default function Dashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    
    const loadData = async () => {
      try {
        setLoading(true);
        const result = await dashboardAPI.getOverview();
        console.log('Dashboard API response:', result);
        if (mounted && result.success) {
          console.log('Setting dashboard data:', result.data);
          setData(result.data);
        } else {
          console.log('API response success check failed:', result);
        }
      } catch (error: any) {
        console.error('Dashboard API error:', error);
        if (mounted) {
          toast.error('Failed to load dashboard', {
            description: error.response?.data?.message || 'Server error'
          });
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    loadData();
    return () => { mounted = false; };
  }, []);

  // Transform ordersByStatus to array format for chart
  const ordersByStatusArray = data?.ordersByStatus ? [
    { status: 'Completed', count: data.ordersByStatus.completed || 0 },
    { status: 'Pending', count: data.ordersByStatus.pending || 0 },
    { status: 'Processing', count: data.ordersByStatus.processing || 0 },
    { status: 'Cancelled', count: data.ordersByStatus.cancelled || 0 }
  ] : [
    { status: 'Completed', count: 0 },
    { status: 'Pending', count: 0 },
    { status: 'Processing', count: 0 },
    { status: 'Cancelled', count: 0 }
  ];

  // Transform category distribution for pie chart
  const categoryPieData = data?.categoryDistribution?.map(item => ({
    name: item.category || 'Unknown',
    value: item.count || 0
  })) || [];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="w-8 h-8 animate-spin text-[#4f46e5]" />
        <span className="ml-2 text-slate-600">Loading dashboard...</span>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex items-center justify-center h-96">
        <p className="text-slate-500">Failed to load dashboard data</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        className="flex flex-col gap-2"
      >
        <h2 className="text-3xl font-bold text-[#4f46e5]">
          Dashboard Overview
        </h2>
        <p className="text-slate-600">Welcome back! Here's what's happening today.</p>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Revenue"
          value={`₹${(data?.totalRevenue || 0).toLocaleString()}`}
          growth={12}
          icon={DollarSign}
          delay={0}
        />
        <StatCard
          title="Total Orders"
          value={data?.totalOrders || 0}
          growth={8}
          icon={ShoppingCart}
          delay={0.1}
        />
        <StatCard
          title="Total Customers"
          value={data?.totalCustomers || 0}
          growth={15}
          icon={Users}
          delay={0.2}
        />
        <StatCard
          title="Low Stock Items"
          value={data?.lowStockItems || 0}
          growth={(data?.lowStockItems || 0) > 5 ? -20 : 5}
          icon={AlertTriangle}
          delay={0.3}
        />
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card>
            <CardHeader>
              <CardTitle>Revenue Trend</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={data?.revenueTrend || []}>
                  <defs>
                    <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#4f46e5" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="month" stroke="#64748b" />
                  <YAxis stroke="#64748b" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'white',
                      border: '1px solid #e2e8f0',
                      borderRadius: '8px'
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    stroke="#4f46e5"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#colorRevenue)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </motion.div>

        {/* Orders by Status */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <Card>
            <CardHeader>
              <CardTitle>Orders by Status</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={ordersByStatusArray}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="status" stroke="#64748b" />
                  <YAxis stroke="#64748b" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'white',
                      border: '1px solid #e2e8f0',
                      borderRadius: '8px'
                    }}
                  />
                  <Bar dataKey="count" fill="#6366f1" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Bottom Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Selling Products */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
        >
          <Card>
            <CardHeader>
              <CardTitle>Top Selling Products</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {(data?.topProducts || []).map((product: { productName: string; totalSold: number }, index: number) => (
                  <motion.div
                    key={product.productName}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.7 + index * 0.05 }}
                    className="flex items-center gap-3"
                  >
                    <div className="flex-1">
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-sm font-medium">{product.productName}</span>
                        <span className="text-sm text-slate-600">{product.totalSold} units</span>
                      </div>
                      <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${(product.totalSold / Math.max(1, ...(data?.topProducts || []).map(p => p.totalSold))) * 100}%` }}
                          transition={{ delay: 0.8 + index * 0.05, duration: 0.5 }}
                          className="h-full bg-[#4f46e5] rounded-full"
                        />
                      </div>
                    </div>
                  </motion.div>
                ))}
                {(!data?.topProducts || data.topProducts.length === 0) && (
                  <p className="text-sm text-slate-500 text-center py-4">No sales data available</p>
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Category Distribution */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
        >
          <Card>
            <CardHeader>
              <CardTitle>Category Distribution</CardTitle>
            </CardHeader>
            <CardContent className="flex items-center justify-center">
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie
                    data={categoryPieData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={90}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {categoryPieData.map((entry: { name: string; value: number }, index: number) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
