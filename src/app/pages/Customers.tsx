import { motion } from 'motion/react';
import { useState, useEffect } from 'react';
import { Search, Edit, Trash2, Phone, Loader2, Eye, ShoppingBag, Package, CheckCircle, XCircle } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '../components/ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '../components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '../components/ui/alert-dialog';
import { Badge } from '../components/ui/badge';
import { customerAPI } from '../services/api';
import { toast } from 'sonner';

export default function Customers() {
  const [searchTerm, setSearchTerm] = useState('');
  const [customers, setCustomers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<any>(null);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editForm, setEditForm] = useState({ address: '' });
  const [customerOrders, setCustomerOrders] = useState<any[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [selectedStatusFilter, setSelectedStatusFilter] = useState('all');

  // Fetch customers from backend
  useEffect(() => {
    fetchCustomers();
  }, [searchTerm]);

  const fetchCustomers = async () => {
    try {
      setLoading(true);
      const result = await customerAPI.getCustomers({
        search: searchTerm || undefined,
        sortBy: 'createdAt',
        order: 'desc'
      });
      if (result.success) {
        setCustomers(result.data);
      }
    } catch (error: any) {
      toast.error('Failed to fetch customers', {
        description: error.response?.data?.message || 'Please try again'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteCustomer = async (customerId: string) => {
    try {
      setIsDeleting(true);
      const result = await customerAPI.deleteCustomer(customerId);
      if (result.success) {
        toast.success('Customer deleted successfully');
        fetchCustomers();
      } else {
        toast.error('Failed to delete customer');
      }
    } catch (error: any) {
      toast.error('Failed to delete customer', {
        description: error.response?.data?.message || 'Please try again'
      });
    } finally {
      setIsDeleting(false);
    }
  };

  const fetchCustomerOrders = async (customerId: string) => {
    try {
      setOrdersLoading(true);
      const result = await customerAPI.getCustomerById(customerId);
      if (result.success) {
        const orders = result.data.orders || [];
        console.log('Fetched orders:', orders);
        console.log('Order statuses:', orders.map((o: any) => ({ id: o.orderId, status: o.status })));
        setCustomerOrders(orders);
      }
    } catch (error) {
      console.error('Failed to fetch orders', error);
    } finally {
      setOrdersLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-700 border-green-300';
      case 'processing':
        return 'bg-blue-100 text-blue-700 border-blue-300';
      case 'pending':
        return 'bg-yellow-100 text-yellow-700 border-yellow-300';
      case 'cancelled':
        return 'bg-red-100 text-red-700 border-red-300';
      default:
        return 'bg-slate-100 text-slate-700';
    }
  };

  const totalSpent = customers.reduce((sum, c) => sum + (c.totalSpent || 0), 0);
  const avgOrderValue = customers.length > 0
    ? totalSpent / customers.reduce((sum, c) => sum + (c.totalOrders || 0), 0)
    : 0;

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4"
      >
        <div>
          <h2 className="text-3xl font-bold text-[#4f46e5]">
            Customer Management
          </h2>
          <p className="text-slate-600 mt-1">Manage customer information and relationships</p>
        </div>
      </motion.div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Total Customers</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-[#4f46e5]">
                {customers.length}
              </p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Total Revenue</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-[#4f46e5]">
                ₹{totalSpent.toLocaleString()}
              </p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Avg Order Value</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-[#4f46e5]">
                ₹{avgOrderValue.toFixed(2)}
              </p>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Search and Filter */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        <Card>
          <CardContent className="pt-6">
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
                <Input
                  placeholder="Search by name, email, or phone..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Customers Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
      >
        <Card>
          <CardHeader>
            <CardTitle>All Customers</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Customer ID</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Contact</TableHead>
                    <TableHead>Address</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-center">Total Orders</TableHead>
                    <TableHead className="text-right">Total Spent</TableHead>
                    <TableHead>Joined Date</TableHead>
                    <TableHead className="text-center">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={9} className="text-center py-8">
                        <Loader2 className="w-8 h-8 animate-spin mx-auto text-[#4f46e5]" />
                        <p className="text-slate-500 mt-2">Loading customers...</p>
                      </TableCell>
                    </TableRow>
                  ) : customers.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={9} className="text-center py-8">
                        <p className="text-slate-500">No customers found</p>
                      </TableCell>
                    </TableRow>
                  ) : (
                    customers.map((customer: any, index: number) => (
                      <motion.tr
                        key={customer.id || customer._id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.05 }}
                        className="group hover:bg-slate-50"
                      >
                        <TableCell className="font-medium">{customer.id}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-[#4f46e5] flex items-center justify-center text-white font-semibold">
                              {customer.name
                                .split(' ')
                                .map((n: string) => n[0])
                                .join('')}
                            </div>
                            <span className="font-medium">{customer.name}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2 text-sm text-slate-600">
                            <Phone className="w-3 h-3" />
                            {customer.phone}
                          </div>
                        </TableCell>
                        <TableCell className="text-sm text-slate-600 max-w-xs">
                          {customer.address || '-'}
                        </TableCell>
                        <TableCell>
                          <Select value="all" onValueChange={(value) => {
                            setSelectedCustomer(customer);
                            setViewDialogOpen(true);
                          }}>
                            <SelectTrigger className="w-[140px] h-8 text-xs">
                              <div className="flex items-center gap-1">
                                <span>Status</span>
                                {customer.pendingOrders > 0 && (
                                  <Badge className="bg-yellow-100 text-yellow-700 text-[10px] px-1">{customer.pendingOrders}</Badge>
                                )}
                              </div>
                            </SelectTrigger>
                            <SelectContent className="w-[200px]">
                              <SelectItem value="all" className="text-xs">
                                <div className="flex justify-between w-full items-center">
                                  <span>All Orders</span>
                                  <Badge variant="secondary" className="ml-2">{customer.totalOrders}</Badge>
                                </div>
                              </SelectItem>
                              {customer.pendingOrders > 0 && (
                                <SelectItem value="pending" className="text-xs">
                                  <div className="flex justify-between w-full items-center">
                                    <span className="text-yellow-600">Pending</span>
                                    <Badge className="bg-yellow-100 text-yellow-700 ml-2">{customer.pendingOrders}</Badge>
                                  </div>
                                </SelectItem>
                              )}
                              {customer.processingOrders > 0 && (
                                <SelectItem value="processing" className="text-xs">
                                  <div className="flex justify-between w-full items-center">
                                    <span className="text-blue-600">Processing</span>
                                    <Badge className="bg-blue-100 text-blue-700 ml-2">{customer.processingOrders}</Badge>
                                  </div>
                                </SelectItem>
                              )}
                              {customer.completedOrders > 0 && (
                                <SelectItem value="completed" className="text-xs">
                                  <div className="flex justify-between w-full items-center">
                                    <span className="text-green-600">Completed</span>
                                    <Badge className="bg-green-100 text-green-700 ml-2">{customer.completedOrders}</Badge>
                                  </div>
                                </SelectItem>
                              )}
                              {customer.cancelledOrders > 0 && (
                                <SelectItem value="cancelled" className="text-xs">
                                  <div className="flex justify-between w-full items-center">
                                    <span className="text-red-600">Cancelled</span>
                                    <Badge className="bg-red-100 text-red-700 ml-2">{customer.cancelledOrders}</Badge>
                                  </div>
                                </SelectItem>
                              )}
                            </SelectContent>
                          </Select>
                        </TableCell>
                        <TableCell className="text-center font-semibold">
                          {customer.totalOrders || 0}
                        </TableCell>
                        <TableCell className="text-right font-semibold">
                          ₹{(customer.totalSpent || 0).toFixed(2)}
                        </TableCell>
                        <TableCell>{new Date(customer.joinedDate).toLocaleDateString()}</TableCell>
                        <TableCell>
                          <div className="flex justify-center gap-2">
                            {/* View Dialog */}
                            <Dialog open={viewDialogOpen && selectedCustomer?.id === customer.id} onOpenChange={(open) => {
                              setViewDialogOpen(open);
                              if (!open) {
                                setSelectedCustomer(null);
                                setCustomerOrders([]);
                                setSelectedStatusFilter('all');
                              } else {
                                fetchCustomerOrders(customer.id);
                              }
                            }}>
                              <DialogTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => {
                                    setSelectedCustomer(customer);
                                    setViewDialogOpen(true);
                                  }}
                                >
                                  <Eye className="w-4 h-4" />
                                </Button>
                              </DialogTrigger>
                              <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
                                <DialogHeader>
                                  <DialogTitle>Customer Details - {customer.id}</DialogTitle>
                                  <DialogDescription>
                                    {customer.name} • {customer.phone}
                                  </DialogDescription>
                                </DialogHeader>
                                {selectedCustomer && (
                                  <div className="space-y-4">
                                    {/* Status Breakdown Cards */}
                                    <div className="grid grid-cols-4 gap-2">
                                      {selectedCustomer.pendingOrders > 0 && (
                                        <div
                                          className={`p-3 rounded-lg border cursor-pointer transition-colors ${selectedStatusFilter === 'pending' ? 'bg-yellow-50 border-yellow-300' : 'bg-white hover:bg-yellow-50'}`}
                                          onClick={() => setSelectedStatusFilter(selectedStatusFilter === 'pending' ? 'all' : 'pending')}
                                        >
                                          <div className="flex items-center gap-2">
                                            <Package className="w-4 h-4 text-yellow-600" />
                                            <span className="text-xs font-medium text-yellow-700">Pending</span>
                                          </div>
                                          <p className="text-lg font-bold text-yellow-700 mt-1">{selectedCustomer.pendingOrders}</p>
                                          <p className="text-xs text-yellow-600">orders</p>
                                        </div>
                                      )}
                                      {selectedCustomer.processingOrders > 0 && (
                                        <div
                                          className={`p-3 rounded-lg border cursor-pointer transition-colors ${selectedStatusFilter === 'processing' ? 'bg-blue-50 border-blue-300' : 'bg-white hover:bg-blue-50'}`}
                                          onClick={() => setSelectedStatusFilter(selectedStatusFilter === 'processing' ? 'all' : 'processing')}
                                        >
                                          <div className="flex items-center gap-2">
                                            <ShoppingBag className="w-4 h-4 text-blue-600" />
                                            <span className="text-xs font-medium text-blue-700">Processing</span>
                                          </div>
                                          <p className="text-lg font-bold text-blue-700 mt-1">{selectedCustomer.processingOrders}</p>
                                          <p className="text-xs text-blue-600">orders</p>
                                        </div>
                                      )}
                                      {selectedCustomer.completedOrders > 0 && (
                                        <div
                                          className={`p-3 rounded-lg border cursor-pointer transition-colors ${selectedStatusFilter === 'completed' ? 'bg-green-50 border-green-300' : 'bg-white hover:bg-green-50'}`}
                                          onClick={() => setSelectedStatusFilter(selectedStatusFilter === 'completed' ? 'all' : 'completed')}
                                        >
                                          <div className="flex items-center gap-2">
                                            <CheckCircle className="w-4 h-4 text-green-600" />
                                            <span className="text-xs font-medium text-green-700">Completed</span>
                                          </div>
                                          <p className="text-lg font-bold text-green-700 mt-1">{selectedCustomer.completedOrders}</p>
                                          <p className="text-xs text-green-600">orders</p>
                                        </div>
                                      )}
                                      {selectedCustomer.cancelledOrders > 0 && (
                                        <div
                                          className={`p-3 rounded-lg border cursor-pointer transition-colors ${selectedStatusFilter === 'cancelled' ? 'bg-red-50 border-red-300' : 'bg-white hover:bg-red-50'}`}
                                          onClick={() => setSelectedStatusFilter(selectedStatusFilter === 'cancelled' ? 'all' : 'cancelled')}
                                        >
                                          <div className="flex items-center gap-2">
                                            <XCircle className="w-4 h-4 text-red-600" />
                                            <span className="text-xs font-medium text-red-700">Cancelled</span>
                                          </div>
                                          <p className="text-lg font-bold text-red-700 mt-1">{selectedCustomer.cancelledOrders}</p>
                                          <p className="text-xs text-red-600">orders</p>
                                        </div>
                                      )}
                                    </div>

                                    {/* Filter indicator */}
                                    {selectedStatusFilter !== 'all' && (
                                      <div className="flex items-center gap-2 text-sm">
                                        <span className="text-slate-600">Showing:</span>
                                        <Badge className={getStatusColor(selectedStatusFilter)}>
                                          {selectedStatusFilter.charAt(0).toUpperCase() + selectedStatusFilter.slice(1)} Orders
                                        </Badge>
                                        <Button
                                          variant="ghost"
                                          size="sm"
                                          className="h-6 text-xs"
                                          onClick={() => setSelectedStatusFilter('all')}
                                        >
                                          Show All
                                        </Button>
                                      </div>
                                    )}

                                    {/* Orders List */}
                                    <div className="border rounded-lg">
                                      <div className="bg-slate-50 px-4 py-2 border-b flex justify-between items-center">
                                        <p className="text-sm font-medium">Orders</p>
                                        <p className="text-xs text-slate-500">
                                          {ordersLoading ? 'Loading...' : `${customerOrders.filter(o => selectedStatusFilter === 'all' || (o.status && o.status.toLowerCase() === selectedStatusFilter.toLowerCase())).length} shown`}
                                        </p>
                                      </div>
                                      <div className="max-h-[200px] overflow-y-auto">
                                        {ordersLoading ? (
                                          <div className="p-4 text-center">
                                            <Loader2 className="w-5 h-5 animate-spin mx-auto text-[#4f46e5]" />
                                          </div>
                                        ) : customerOrders.length === 0 ? (
                                          <div className="p-4 text-center text-sm text-slate-500">
                                            No orders found
                                          </div>
                                        ) : (
                                          <div className="divide-y">
                                            {(() => {
                                              console.log('Filtering orders:', customerOrders, 'Filter:', selectedStatusFilter);
                                              const filteredOrders = customerOrders.filter(order => {
                                                const match = selectedStatusFilter === 'all' || (order.status && order.status.toLowerCase() === selectedStatusFilter.toLowerCase());
                                                console.log('Order', order.orderId, 'status:', order.status, 'match:', match);
                                                return match;
                                              });
                                              console.log('Filtered orders:', filteredOrders.length);
                                              if (filteredOrders.length === 0) {
                                                return (
                                                  <div className="p-4 text-center text-sm text-slate-500">
                                                    No {selectedStatusFilter !== 'all' ? selectedStatusFilter : ''} orders found
                                                  </div>
                                                );
                                              }
                                              return filteredOrders.map((order: any) => (
                                                <div key={order._id} className="px-4 py-3 flex justify-between items-center hover:bg-slate-50">
                                                  <div className="flex items-center gap-3">
                                                    <Badge className={getStatusColor(order.status || 'unknown')}>
                                                      {order.status || 'Unknown'}
                                                    </Badge>
                                                    <div>
                                                      <p className="text-sm font-medium">{order.orderId}</p>
                                                      <p className="text-xs text-slate-500">
                                                        {new Date(order.createdAt).toLocaleDateString()} • {order.items?.length || 0} items
                                                      </p>
                                                    </div>
                                                  </div>
                                                  <p className="font-semibold text-[#4f46e5]">₹{order.total?.toFixed(2) || '0.00'}</p>
                                                </div>
                                              ));
                                            })()}
                                          </div>
                                        )}
                                      </div>
                                    </div>

                                    {/* Address & Total */}
                                    <div className="border-t pt-4 space-y-3">
                                      <div className="flex justify-between items-start">
                                        <div>
                                          <p className="text-sm text-slate-600">Address</p>
                                          <p className="font-medium">{selectedCustomer.address || '-'}</p>
                                        </div>
                                        <div className="text-right">
                                          <p className="text-sm text-slate-600">Joined</p>
                                          <p className="text-sm">{new Date(selectedCustomer.joinedDate).toLocaleDateString()}</p>
                                        </div>
                                      </div>
                                      <div className="flex justify-between items-center pt-2 border-t">
                                        <p className="text-sm text-slate-600">Total Spent (Completed Orders)</p>
                                        <p className="text-2xl font-bold text-[#4f46e5]">₹{(selectedCustomer.totalSpent || 0).toFixed(2)}</p>
                                      </div>
                                    </div>
                                  </div>
                                )}
                              </DialogContent>
                            </Dialog>

                            {/* Edit Dialog */}
                            <Dialog open={editDialogOpen && selectedCustomer?.id === customer.id} onOpenChange={(open) => {
                              setEditDialogOpen(open);
                              if (!open) {
                                setSelectedCustomer(null);
                                setEditForm({ address: '' });
                              }
                            }}>
                              <DialogTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => {
                                    setSelectedCustomer(customer);
                                    setEditForm({ address: customer.address || '' });
                                    setEditDialogOpen(true);
                                  }}
                                >
                                  <Edit className="w-4 h-4" />
                                </Button>
                              </DialogTrigger>
                              <DialogContent>
                                <DialogHeader>
                                  <DialogTitle>Edit Customer Address</DialogTitle>
                                  <DialogDescription>
                                    Update the address for {selectedCustomer?.name}
                                  </DialogDescription>
                                </DialogHeader>
                                <div className="space-y-4 py-4">
                                  <div>
                                    <label className="text-sm font-medium">Address</label>
                                    <textarea
                                      value={editForm.address}
                                      onChange={(e) => setEditForm({ ...editForm, address: e.target.value })}
                                      className="w-full mt-1 p-2 border rounded-md min-h-[80px] resize-none"
                                      placeholder="Enter customer address..."
                                    />
                                  </div>
                                  <div className="flex justify-end gap-2">
                                    <Button
                                      variant="outline"
                                      onClick={() => {
                                        setEditDialogOpen(false);
                                        setSelectedCustomer(null);
                                        setEditForm({ address: '' });
                                      }}
                                    >
                                      Cancel
                                    </Button>
                                    <Button
                                      className="bg-[#4f46e5] hover:bg-[#4338ca]"
                                      onClick={async () => {
                                        if (!selectedCustomer) return;
                                        try {
                                          setIsUpdating(true);
                                          const response = await fetch(`http://localhost:5000/api/customers/${selectedCustomer.id}`, {
                                            method: 'PUT',
                                            headers: {
                                              'Content-Type': 'application/json',
                                              'Authorization': `Bearer ${localStorage.getItem('token')}`
                                            },
                                            body: JSON.stringify({ address: editForm.address })
                                          });
                                          const result = await response.json();
                                          if (result.success) {
                                            toast.success('Address updated successfully');
                                            fetchCustomers();
                                            setEditDialogOpen(false);
                                            setSelectedCustomer(null);
                                            setEditForm({ address: '' });
                                          } else {
                                            toast.error(result.message || 'Failed to update address');
                                          }
                                        } catch (error) {
                                          toast.error('Failed to update address');
                                        } finally {
                                          setIsUpdating(false);
                                        }
                                      }}
                                      disabled={isUpdating}
                                    >
                                      {isUpdating ? 'Saving...' : 'Save'}
                                    </Button>
                                  </div>
                                </div>
                              </DialogContent>
                            </Dialog>

                            {/* Delete Dialog */}
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button variant="ghost" size="icon" className="text-red-600 hover:text-red-700 hover:bg-red-50">
                                  <Trash2 className="w-4 h-4" />
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>Delete Customer</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    Are you sure you want to delete {customer.name}? This action cannot be undone.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                                  <AlertDialogAction
                                    className="bg-red-600 hover:bg-red-700"
                                    onClick={() => handleDeleteCustomer(customer.id)}
                                  >
                                    Delete
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </div>
                        </TableCell>
                      </motion.tr>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
