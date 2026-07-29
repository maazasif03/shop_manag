import { motion } from 'motion/react';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { Plus, Search, Eye, Edit, Trash2, Filter, Loader2 } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '../components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter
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
  AlertDialogTrigger
} from '../components/ui/alert-dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '../components/ui/select';
import { orderAPI } from '../services/api';
import { toast } from 'sonner';

export default function Orders() {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [editForm, setEditForm] = useState({
    status: '',
    paymentMethod: '',
    notes: '',
    customerName: '',
    customerPhone: ''
  });

  // Fetch orders from backend
  useEffect(() => {
    fetchOrders();
  }, [searchTerm, statusFilter]);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const result = await orderAPI.getOrders({
        search: searchTerm || undefined,
        status: statusFilter !== 'all' ? statusFilter : undefined
      });
      if (result.success) {
        setOrders(result.data);
      }
    } catch (error: any) {
      toast.error('Failed to fetch orders', {
        description: error.response?.data?.message || 'Please try again'
      });
    } finally {
      setLoading(false);
    }
  };

  const filteredOrders = orders;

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

  const handleUpdateOrder = async (orderId: string, updates: any) => {
    setIsUpdating(true);
    try {
      const result = await orderAPI.updateOrder(orderId, updates);
      if (result.success) {
        toast.success('Order updated successfully!', {
          description: 'Order details have been updated.'
        });
        fetchOrders();
        setEditDialogOpen(false);
      }
    } catch (error: any) {
      toast.error('Failed to update order', {
        description: error.response?.data?.message || 'Please try again'
      });
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDeleteOrder = async (orderId: string) => {
    setIsDeleting(true);
    try {
      const result = await orderAPI.deleteOrder(orderId);
      if (result.success) {
        toast.success('Order deleted successfully!', {
          description: `Order ${orderId} has been removed from the system.`
        });
        fetchOrders();
      }
    } catch (error: any) {
      toast.error('Failed to delete order', {
        description: error.response?.data?.message || 'Please try again'
      });
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4"
      >
        <div>
          <h2 className="text-3xl font-bold text-[#4f46e5]">
            Order Management
          </h2>
          <p className="text-slate-600 mt-1">Manage and track all customer orders</p>
        </div>

        <Button
          onClick={() => navigate('/orders/create')}
          className="bg-[#4f46e5] hover:bg-[#4338ca]"
        >
          <Plus className="w-4 h-4 mr-2" />
          New Order
        </Button>
      </motion.div>

      {/* Filters */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <Card>
          <CardContent className="pt-6">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
                <Input
                  placeholder="Search by order ID or customer name..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              <div className="flex gap-2">
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-[180px]">
                    <Filter className="w-4 h-4 mr-2" />
                    <SelectValue placeholder="Filter by status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="processing">Processing</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                    <SelectItem value="cancelled">Cancelled</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Orders Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <Card>
          <CardHeader>
            <CardTitle>Recent Orders</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Order ID</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead>Contact</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Payment</TableHead>
                    <TableHead className="text-right">Total</TableHead>
                    <TableHead className="text-center">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center py-8">
                        <Loader2 className="w-8 h-8 animate-spin mx-auto text-[#4f46e5]" />
                        <p className="text-slate-500 mt-2">Loading orders...</p>
                      </TableCell>
                    </TableRow>
                  ) : filteredOrders.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center py-8">
                        <p className="text-slate-500">No orders found</p>
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredOrders.map((order, index) => (
                    <motion.tr
                      key={order.orderId || order._id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className="group hover:bg-slate-50"
                    >
                      <TableCell className="font-medium">{order.orderId}</TableCell>
                      <TableCell>{order.customerName}</TableCell>
                      <TableCell>{order.customerPhone || '-'}</TableCell>
                      <TableCell>{new Date(order.createdAt).toLocaleDateString()}</TableCell>
                      <TableCell>
                        <Badge className={getStatusColor(order.status)}>
                          {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                        </Badge>
                      </TableCell>
                      <TableCell>{order.paymentMethod}</TableCell>
                      <TableCell className="text-right font-semibold">
                        ₹{order.total.toFixed(2)}
                      </TableCell>
                      <TableCell>
                        <div className="flex justify-center gap-2">
                          {/* View Dialog */}
                          <Dialog open={viewDialogOpen && selectedOrder?.orderId === order.orderId} onOpenChange={(open) => {
                            setViewDialogOpen(open);
                            if (!open) setSelectedOrder(null);
                          }}>
                            <DialogTrigger asChild>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => {
                                  setSelectedOrder(order);
                                  setViewDialogOpen(true);
                                }}
                              >
                                <Eye className="w-4 h-4" />
                              </Button>
                            </DialogTrigger>
                            <DialogContent className="max-w-2xl">
                              <DialogHeader>
                                <DialogTitle>Order Details - {order.orderId}</DialogTitle>
                                <DialogDescription>
                                  View complete order information
                                </DialogDescription>
                              </DialogHeader>
                              {selectedOrder && (
                                <div className="space-y-4">
                                  <div className="grid grid-cols-2 gap-4">
                                    <div>
                                      <p className="text-sm text-slate-600">Customer</p>
                                      <p className="font-medium">{selectedOrder.customerName}</p>
                                    </div>
                                    <div>
                                      <p className="text-sm text-slate-600">Contact</p>
                                      <p className="font-medium">{selectedOrder.customerPhone || '-'}</p>
                                    </div>
                                    <div>
                                      <p className="text-sm text-slate-600">Order Date</p>
                                      <p className="font-medium">
                                        {new Date(selectedOrder.createdAt).toLocaleDateString()}
                                      </p>
                                    </div>
                                    <div>
                                      <p className="text-sm text-slate-600">Status</p>
                                      <Badge className={getStatusColor(selectedOrder.status)}>
                                        {selectedOrder.status}
                                      </Badge>
                                    </div>
                                    <div>
                                      <p className="text-sm text-slate-600">Payment Method</p>
                                      <p className="font-medium">{selectedOrder.paymentMethod}</p>
                                    </div>
                                  </div>
                                  <div>
                                    <p className="text-sm text-slate-600 mb-2">Order Items</p>
                                    <div className="border rounded-lg overflow-hidden">
                                      <Table>
                                        <TableHeader>
                                          <TableRow>
                                            <TableHead>Product</TableHead>
                                            <TableHead className="text-center">Quantity</TableHead>
                                            <TableHead className="text-right">Price</TableHead>
                                            <TableHead className="text-right">Subtotal</TableHead>
                                          </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                          {selectedOrder.items.map((item: any) => (
                                            <TableRow key={item.productId}>
                                              <TableCell>{item.productName}</TableCell>
                                              <TableCell className="text-center">
                                                {item.quantity}
                                              </TableCell>
                                              <TableCell className="text-right">
                                                ₹{item.price.toFixed(2)}
                                              </TableCell>
                                              <TableCell className="text-right font-medium">
                                                ₹{(item.quantity * item.price).toFixed(2)}
                                              </TableCell>
                                            </TableRow>
                                          ))}
                                        </TableBody>
                                      </Table>
                                    </div>
                                  </div>
                                  <div className="flex justify-between items-center pt-4 border-t">
                                    <span className="text-lg font-semibold">Total</span>
                                    <span className="text-2xl font-bold text-[#4f46e5]">
                                      ₹{selectedOrder.total.toFixed(2)}
                                    </span>
                                  </div>
                                </div>
                              )}
                            </DialogContent>
                          </Dialog>

                          {/* Edit Dialog */}
                          <Dialog open={editDialogOpen && selectedOrder?.orderId === order.orderId} onOpenChange={(open) => {
                            setEditDialogOpen(open);
                            if (!open) {
                              setSelectedOrder(null);
                              setEditForm({ status: '', paymentMethod: '', notes: '', customerName: '', customerPhone: '' });
                            }
                          }}>
                            <DialogTrigger asChild>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => {
                                  setSelectedOrder(order);
                                  setEditForm({
                                    status: order.status,
                                    paymentMethod: order.paymentMethod?.toLowerCase() || 'cash',
                                    notes: order.notes || '',
                                    customerName: order.customerName || '',
                                    customerPhone: order.customerPhone || ''
                                  });
                                  setEditDialogOpen(true);
                                }}
                              >
                                <Edit className="w-4 h-4" />
                              </Button>
                            </DialogTrigger>
                            <DialogContent>
                              <DialogHeader>
                                <DialogTitle>Edit Order - {order.orderId}</DialogTitle>
                                <DialogDescription>Update order information</DialogDescription>
                              </DialogHeader>
                              <div className="space-y-4 py-4">
                                <div className="grid grid-cols-2 gap-4">
                                  <div className="space-y-2">
                                    <Label>Customer Name</Label>
                                    <Input
                                      value={editForm.customerName}
                                      onChange={(e) => setEditForm({ ...editForm, customerName: e.target.value })}
                                    />
                                  </div>
                                  <div className="space-y-2">
                                    <Label>Contact Number</Label>
                                    <Input
                                      value={editForm.customerPhone}
                                      onChange={(e) => setEditForm({ ...editForm, customerPhone: e.target.value })}
                                    />
                                  </div>
                                </div>
                                <div className="space-y-2">
                                  <Label>Order Status</Label>
                                  <Select
                                    value={editForm.status}
                                    onValueChange={(value) => setEditForm({ ...editForm, status: value })}
                                  >
                                    <SelectTrigger>
                                      <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                      <SelectItem value="pending">Pending</SelectItem>
                                      <SelectItem value="processing">Processing</SelectItem>
                                      <SelectItem value="completed">Completed</SelectItem>
                                      <SelectItem value="cancelled">Cancelled</SelectItem>
                                    </SelectContent>
                                  </Select>
                                </div>
                                <div className="space-y-2">
                                  <Label>Payment Method</Label>
                                  <Select
                                    value={editForm.paymentMethod}
                                    onValueChange={(value) => setEditForm({ ...editForm, paymentMethod: value })}
                                  >
                                    <SelectTrigger>
                                      <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                      <SelectItem value="cash">Cash</SelectItem>
                                      <SelectItem value="credit card">Credit Card</SelectItem>
                                      <SelectItem value="jazzcash">JazzCash</SelectItem>
                                    </SelectContent>
                                  </Select>
                                </div>
                                <div className="space-y-2">
                                  <Label htmlFor="edit-notes">Notes</Label>
                                  <Textarea
                                    id="edit-notes"
                                    placeholder="Add notes..."
                                    rows={3}
                                    value={editForm.notes}
                                    onChange={(e) => setEditForm({ ...editForm, notes: e.target.value })}
                                  />
                                </div>
                              </div>
                              <DialogFooter>
                                <Button variant="outline" onClick={() => setEditDialogOpen(false)}>
                                  Cancel
                                </Button>
                                <Button
                                  className="bg-[#4f46e5] hover:bg-[#4338ca]"
                                  onClick={() => {
                                    const updates: any = {
                                      status: editForm.status,
                                      paymentMethod: editForm.paymentMethod
                                    };
                                    if (editForm.customerName) updates.customerName = editForm.customerName;
                                    if (editForm.customerPhone) updates.customerPhone = editForm.customerPhone;
                                    if (editForm.notes) updates.notes = editForm.notes;
                                    handleUpdateOrder(order.orderId, updates);
                                  }}
                                  disabled={isUpdating}
                                >
                                  {isUpdating ? (
                                    <>
                                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                      Updating...
                                    </>
                                  ) : (
                                    'Update Order'
                                  )}
                                </Button>
                              </DialogFooter>
                            </DialogContent>
                          </Dialog>

                          {/* Quick Complete Button */}
                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-green-600 hover:text-green-700 hover:bg-green-50"
                            onClick={() => handleUpdateOrder(order.orderId, { status: 'completed' })}
                            disabled={order.status === 'completed' || isUpdating}
                            title="Mark as Completed"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                            </svg>
                          </Button>

                          {/* Delete Dialog */}
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button variant="ghost" size="icon" className="text-red-600 hover:text-red-700 hover:bg-red-50">
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Delete Order</AlertDialogTitle>
                                <AlertDialogDescription>
                                  Are you sure you want to delete order {order.orderId}? This action cannot be undone.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction
                                  className="bg-red-600 hover:bg-red-700"
                                  onClick={() => handleDeleteOrder(order.orderId)}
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