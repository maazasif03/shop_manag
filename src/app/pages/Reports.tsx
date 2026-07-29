import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Download, FileText, TrendingUp, Calendar, Loader2, Users, Package, Store } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '../components/ui/select';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { reportAPI } from '../services/api';
import { toast } from 'sonner';

interface SalesData {
  totalRevenue: number;
  totalOrders: number;
  averageOrderValue: number;
  revenueByDate: Array<{ date: string; revenue: number; orders: number }>;
}

interface InventoryData {
  totalProducts: number;
  lowStockProducts: number;
  outOfStockProducts: number;
  totalStockValue: number;
}

interface TrendData {
  month: string;
  revenue: number;
  orders?: number;
}

export default function Reports() {
  const [dateRange, setDateRange] = useState('6months');
  const [salesData, setSalesData] = useState<SalesData | null>(null);
  const [inventoryData, setInventoryData] = useState<InventoryData | null>(null);
  const [salesTrend, setSalesTrend] = useState<TrendData[]>([]);
  const [ordersByMonth, setOrdersByMonth] = useState<TrendData[]>([]);
  const [loading, setLoading] = useState({
    sales: false,
    inventory: false,
    trend: false
  });
  const [selectedReport, setSelectedReport] = useState<string | null>(null);
  const [reportDetails, setReportDetails] = useState<any>(null);

  // Auto-fetch charts on page load
  useEffect(() => {
    fetchSalesTrend();
    fetchOrdersByMonth();
  }, [dateRange]);

  const fetchSalesReport = async () => {
    try {
      setLoading(prev => ({ ...prev, sales: true }));
      const result = await reportAPI.getSalesReport(dateRange);
      if (result.success) {
        setSalesData(result.data);
        setReportDetails(result.data);
        setSelectedReport('Sales Report');
      }
    } catch (error: any) {
      toast.error('Failed to load sales report');
    } finally {
      setLoading(prev => ({ ...prev, sales: false }));
    }
  };

  const fetchInventoryReport = async () => {
    try {
      setLoading(prev => ({ ...prev, inventory: true }));
      const result = await reportAPI.getInventoryReport();
      if (result.success) {
        setInventoryData(result.data);
        setReportDetails(result.data);
        setSelectedReport('Inventory Report');
      }
    } catch (error: any) {
      toast.error('Failed to load inventory report');
    } finally {
      setLoading(prev => ({ ...prev, inventory: false }));
    }
  };

  const fetchCustomerReport = async () => {
    try {
      const result = await reportAPI.getCustomerReport(dateRange);
      console.log('Customer Report API response:', result);
      if (result.success) {
        setReportDetails(result.data);
        setSelectedReport('Customer Report');
        toast.success('Customer report loaded successfully');
      }
    } catch (error: any) {
      console.error('Failed to load customer report:', error);
      toast.error('Failed to load customer report');
    }
  };

  const fetchVendorReport = async () => {
    try {
      const result = await reportAPI.getVendorReport();
      console.log('Vendor Report API response:', result);
      if (result.success) {
        setReportDetails(result.data);
        setSelectedReport('Vendor Report');
        toast.success('Vendor report loaded successfully');
      }
    } catch (error: any) {
      console.error('Failed to load vendor report:', error);
      toast.error('Failed to load vendor report');
    }
  };

  const fetchSalesTrend = async () => {
    try {
      setLoading(prev => ({ ...prev, trend: true }));
      const result = await reportAPI.getSalesTrend(dateRange);
      console.log('Sales Trend API response:', result);
      if (result.success) {
        console.log('Setting sales trend data:', result.data);
        setSalesTrend(result.data);
      }
    } catch (error: any) {
      console.error('Failed to load sales trend:', error);
      toast.error('Failed to load sales trend');
    } finally {
      setLoading(prev => ({ ...prev, trend: false }));
    }
  };

  const fetchOrdersByMonth = async () => {
    try {
      const result = await reportAPI.getOrdersByMonth(dateRange);
      console.log('Orders by Month API response:', result);
      if (result.success) {
        console.log('Setting orders by month data:', result.data);
        setOrdersByMonth(result.data);
      }
    } catch (error: any) {
      console.error('Failed to load orders by month:', error);
    }
  };

  const handleExport = async (type: string, format: 'csv' | 'json') => {
    try {
      const data = await reportAPI.exportReport(type, format, dateRange);
      
      if (format === 'csv') {
        // Create blob and download
        const blob = new Blob([data], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${type}-report.csv`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      } else {
        // Download JSON
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${type}-report.json`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      }
      
      toast.success(`${type} report exported as ${format.toUpperCase()}`);
    } catch (error: any) {
      toast.error('Failed to export report');
    }
  };

  const reportTypes = [
    {
      title: 'Sales Report',
      description: `Revenue: ₹${salesData?.totalRevenue?.toLocaleString() || 0}`,
      icon: TrendingUp,
      color: 'from-[#4f46e5] to-[#6366f1]',
      loading: loading.sales,
      onGenerate: () => fetchSalesReport()
    },
    {
      title: 'Inventory Report',
      description: `${inventoryData?.totalProducts || 0} products • ${inventoryData?.lowStockProducts || 0} low stock`,
      icon: Package,
      color: 'from-[#4f46e5] to-[#4338ca]',
      loading: loading.inventory,
      onGenerate: () => fetchInventoryReport()
    },
    {
      title: 'Customer Report',
      description: 'Customer behavior and demographics',
      icon: Users,
      color: 'from-[#4f46e5] to-[#818cf8]',
      loading: false,
      onGenerate: () => fetchCustomerReport()
    },
    {
      title: 'Vendor Report',
      description: 'Vendor performance and statistics',
      icon: Store,
      color: 'from-[#4f46e5] to-[#a5b4fc]',
      loading: false,
      onGenerate: () => fetchVendorReport()
    }
  ];

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4"
      >
        <div>
          <h2 className="text-3xl font-bold text-[#4f46e5]">
            Report Management
          </h2>
          <p className="text-slate-600 mt-1">Generate and analyze business reports</p>
        </div>
        <div className="flex gap-2">
          <Select value={dateRange} onValueChange={setDateRange}>
            <SelectTrigger className="w-[180px]">
              <Calendar className="w-4 h-4 mr-2" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7days">Last 7 Days</SelectItem>
              <SelectItem value="30days">Last 30 Days</SelectItem>
              <SelectItem value="90days">Last 90 Days</SelectItem>
              <SelectItem value="thisMonth">This Month</SelectItem>
              <SelectItem value="lastMonth">Last Month</SelectItem>
              <SelectItem value="thisYear">This Year</SelectItem>
              <SelectItem value="all">All Time</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </motion.div>

      {/* Quick Report Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {reportTypes.map((report, index) => (
          <motion.div
            key={report.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Card className="group hover:shadow-lg transition-all cursor-pointer">
              <CardHeader>
                <div className={`w-12 h-12 rounded-lg bg-gradient-to-br ${report.color} flex items-center justify-center mb-3`}>
                  <report.icon className="w-6 h-6 text-white" />
                </div>
                <CardTitle className="text-base">{report.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-slate-600 mb-4">{report.description}</p>
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="w-full group-hover:bg-slate-50"
                  onClick={report.onGenerate}
                  disabled={report.loading}
                >
                  {report.loading ? (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <Download className="w-4 h-4 mr-2" />
                  )}
                  Generate
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Sales Trend */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Sales Trend</CardTitle>
              <Button variant="outline" size="sm">
                <Download className="w-4 h-4 mr-2" />
                Export
              </Button>
            </CardHeader>
            <CardContent>
              {loading.trend ? (
                <div className="h-[300px] flex items-center justify-center">
                  <Loader2 className="w-6 h-6 animate-spin text-[#4f46e5]" />
                </div>
              ) : (
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={salesTrend || []}>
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
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="revenue"
                    stroke="#3b82f6"
                    strokeWidth={2}
                    name="Revenue (₹)"
                  />
                </LineChart>
              </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Orders by Month */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Orders by Month</CardTitle>
              <Button variant="outline" size="sm" onClick={() => handleExport('sales', 'csv')}>
                <Download className="w-4 h-4 mr-2" />
                Export
              </Button>
            </CardHeader>
            <CardContent>
              {loading.trend ? (
                <div className="h-[300px] flex items-center justify-center">
                  <Loader2 className="w-6 h-6 animate-spin text-[#4f46e5]" />
                </div>
              ) : (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={ordersByMonth || []}>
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
                  <Legend />
                  <Bar dataKey="orders" fill="#8b5cf6" radius={[8, 8, 0, 0]} name="Orders" />
                </BarChart>
              </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Summary Statistics */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
      >
        <Card>
          <CardHeader>
            <CardTitle>Summary Statistics</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="space-y-2">
                <p className="text-sm text-slate-600">Total Orders ({dateRange === 'all' ? 'All Time' : dateRange})</p>
                <p className="text-2xl font-bold text-[#4f46e5]">
                  {salesData?.totalOrders?.toLocaleString() || 0}
                </p>
                <p className="text-sm text-green-600 flex items-center gap-1">
                  <TrendingUp className="w-4 h-4" />
                  +15.2% vs previous period
                </p>
              </div>
              <div className="space-y-2">
                <p className="text-sm text-slate-600">Total Revenue</p>
                <p className="text-2xl font-bold text-[#4f46e5]">
                  ₹{salesData?.totalRevenue?.toLocaleString() || 0}
                </p>
                <p className="text-sm text-green-600 flex items-center gap-1">
                  <TrendingUp className="w-4 h-4" />
                  +18.3% vs previous period
                </p>
              </div>
              <div className="space-y-2">
                <p className="text-sm text-slate-600">Average Order Value</p>
                <p className="text-2xl font-bold text-[#4f46e5]">
                  ₹{salesData?.averageOrderValue?.toLocaleString() || 0}
                </p>
                <p className="text-sm text-green-600 flex items-center gap-1">
                  <TrendingUp className="w-4 h-4" />
                  +2.8% vs previous period
                </p>
              </div>
              <div className="space-y-2">
                <p className="text-sm text-slate-600">Low Stock Alerts</p>
                <p className={`text-2xl font-bold ${inventoryData && inventoryData.lowStockProducts > 0 ? 'text-red-500' : 'text-[#4f46e5]'}`}>
                  {inventoryData?.lowStockProducts || 0}
                </p>
                <p className="text-sm text-slate-500">
                  Out of stock: {inventoryData?.outOfStockProducts || 0}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Export Options */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}
      >
        <Card>
          <CardHeader>
            <CardTitle>Export Reports</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-3">
              <Button className="bg-[#4f46e5] hover:bg-[#4338ca]" onClick={() => handleExport('sales', 'csv')}>
                <Download className="w-4 h-4 mr-2" />
                Export Sales CSV
              </Button>
              <Button variant="outline" onClick={() => handleExport('inventory', 'csv')}>
                <Download className="w-4 h-4 mr-2" />
                Export Inventory CSV
              </Button>
              <Button variant="outline" onClick={() => handleExport('sales', 'json')}>
                <Download className="w-4 h-4 mr-2" />
                Export JSON
              </Button>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Report Details Modal */}
      {selectedReport && reportDetails && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={() => setSelectedReport(null)}>
          <div className="bg-white rounded-lg p-6 max-w-4xl w-full max-h-[80vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold text-[#4f46e5]">{selectedReport}</h3>
              <Button variant="ghost" size="sm" onClick={() => setSelectedReport(null)}>✕</Button>
            </div>
            
            {/* Sales Report Display */}
            {selectedReport === 'Sales Report' && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-slate-50 p-4 rounded-lg">
                    <p className="text-sm text-slate-500">Total Revenue</p>
                    <p className="text-2xl font-bold text-[#4f46e5]">₹{reportDetails.totalRevenue?.toLocaleString() || 0}</p>
                  </div>
                  <div className="bg-slate-50 p-4 rounded-lg">
                    <p className="text-sm text-slate-500">Total Orders</p>
                    <p className="text-2xl font-bold text-[#4f46e5]">{reportDetails.totalOrders || 0}</p>
                  </div>
                  <div className="bg-slate-50 p-4 rounded-lg">
                    <p className="text-sm text-slate-500">Average Order Value</p>
                    <p className="text-2xl font-bold text-[#4f46e5]">₹{reportDetails.averageOrderValue?.toLocaleString() || 0}</p>
                  </div>
                </div>
                {reportDetails.revenueByDate && reportDetails.revenueByDate.length > 0 && (
                  <div>
                    <h4 className="font-semibold mb-2">Revenue by Date</h4>
                    <table className="w-full border-collapse">
                      <thead>
                        <tr className="bg-slate-100">
                          <th className="p-2 text-left">Date</th>
                          <th className="p-2 text-right">Revenue</th>
                          <th className="p-2 text-right">Orders</th>
                        </tr>
                      </thead>
                      <tbody>
                        {reportDetails.revenueByDate.map((item: any, idx: number) => (
                          <tr key={idx} className="border-b">
                            <td className="p-2">{item.date}</td>
                            <td className="p-2 text-right">₹{item.revenue?.toLocaleString() || 0}</td>
                            <td className="p-2 text-right">{item.orders || 0}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* Inventory Report Display */}
            {selectedReport === 'Inventory Report' && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-slate-50 p-4 rounded-lg">
                    <p className="text-sm text-slate-500">Total Products</p>
                    <p className="text-2xl font-bold text-[#4f46e5]">{reportDetails.totalProducts || 0}</p>
                  </div>
                  <div className="bg-slate-50 p-4 rounded-lg">
                    <p className="text-sm text-slate-500">Low Stock Items</p>
                    <p className="text-2xl font-bold text-red-500">{reportDetails.lowStockProducts || 0}</p>
                  </div>
                  <div className="bg-slate-50 p-4 rounded-lg">
                    <p className="text-sm text-slate-500">Out of Stock</p>
                    <p className="text-2xl font-bold text-red-600">{reportDetails.outOfStockProducts || 0}</p>
                  </div>
                  <div className="bg-slate-50 p-4 rounded-lg">
                    <p className="text-sm text-slate-500">Total Stock Value</p>
                    <p className="text-2xl font-bold text-[#4f46e5]">₹{reportDetails.totalStockValue?.toLocaleString() || 0}</p>
                  </div>
                </div>
                {reportDetails.lowStockItems && reportDetails.lowStockItems.length > 0 && (
                  <div>
                    <h4 className="font-semibold mb-2">Low Stock Items</h4>
                    <table className="w-full border-collapse">
                      <thead>
                        <tr className="bg-slate-100">
                          <th className="p-2 text-left">Product</th>
                          <th className="p-2 text-right">Stock</th>
                          <th className="p-2 text-right">Reorder Level</th>
                        </tr>
                      </thead>
                      <tbody>
                        {reportDetails.lowStockItems.map((item: any, idx: number) => (
                          <tr key={idx} className="border-b">
                            <td className="p-2">{item.name}</td>
                            <td className="p-2 text-right text-red-500">{item.stock}</td>
                            <td className="p-2 text-right">{item.reorderLevel}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* Customer Report Display */}
            {selectedReport === 'Customer Report' && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-slate-50 p-4 rounded-lg">
                    <p className="text-sm text-slate-500">Total Customers</p>
                    <p className="text-2xl font-bold text-[#4f46e5]">{reportDetails.totalCustomers || 0}</p>
                  </div>
                  <div className="bg-slate-50 p-4 rounded-lg">
                    <p className="text-sm text-slate-500">New Customers</p>
                    <p className="text-2xl font-bold text-green-500">{reportDetails.customerRetention?.new || 0}</p>
                  </div>
                  <div className="bg-slate-50 p-4 rounded-lg">
                    <p className="text-sm text-slate-500">Returning Customers</p>
                    <p className="text-2xl font-bold text-blue-500">{reportDetails.customerRetention?.returning || 0}</p>
                  </div>
                </div>
                {reportDetails.topCustomers && reportDetails.topCustomers.length > 0 && (
                  <div>
                    <h4 className="font-semibold mb-2">Top Customers</h4>
                    <table className="w-full border-collapse">
                      <thead>
                        <tr className="bg-slate-100">
                          <th className="p-2 text-left">Customer</th>
                          <th className="p-2 text-right">Total Spent</th>
                          <th className="p-2 text-right">Orders</th>
                        </tr>
                      </thead>
                      <tbody>
                        {reportDetails.topCustomers.map((item: any, idx: number) => (
                          <tr key={idx} className="border-b">
                            <td className="p-2">{item.customerName}</td>
                            <td className="p-2 text-right">₹{item.totalSpent?.toLocaleString() || 0}</td>
                            <td className="p-2 text-right">{item.orderCount || 0}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* Vendor Report Display */}
            {selectedReport === 'Vendor Report' && (
              <div className="space-y-4">
                <div className="bg-slate-50 p-4 rounded-lg">
                  <p className="text-sm text-slate-500">Total Vendors</p>
                  <p className="text-2xl font-bold text-[#4f46e5]">{reportDetails.totalVendors || 0}</p>
                </div>
                {reportDetails.topVendors && reportDetails.topVendors.length > 0 && (
                  <div>
                    <h4 className="font-semibold mb-2">Top Suppliers</h4>
                    <table className="w-full border-collapse">
                      <thead>
                        <tr className="bg-slate-100">
                          <th className="p-2 text-left">Supplier</th>
                          <th className="p-2 text-right">Total Sales</th>
                          <th className="p-2 text-right">Units Sold</th>
                        </tr>
                      </thead>
                      <tbody>
                        {reportDetails.topVendors.map((item: any, idx: number) => (
                          <tr key={idx} className="border-b">
                            <td className="p-2">{item.supplierName}</td>
                            <td className="p-2 text-right">₹{item.totalSales?.toLocaleString() || 0}</td>
                            <td className="p-2 text-right">{item.unitsSold || 0}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
