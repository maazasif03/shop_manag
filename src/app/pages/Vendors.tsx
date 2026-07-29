import { motion } from 'motion/react';
import { useState, useEffect } from 'react';
import { Plus, Search, Edit, Trash2, Star, Mail, Phone, Loader2, X } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Label } from '../components/ui/label';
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
  SelectValue
} from '../components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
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
  AlertDialogTitle
} from '../components/ui/alert-dialog';
import { vendorAPI } from '../services/api';
import { toast } from 'sonner';

export default function Vendors() {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [vendors, setVendors] = useState<any[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // Dialog states
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedVendor, setSelectedVendor] = useState<any>(null);

  // Form states
  const [addForm, setAddForm] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    productsSupplied: '',
    totalPurchases: '',
    rating: '',
    status: 'active'
  });

  const [editForm, setEditForm] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    productsSupplied: '',
    totalPurchases: '',
    rating: '',
    status: 'active'
  });

  // Fetch vendors and stats
  useEffect(() => {
    fetchVendors();
    fetchStats();
  }, [searchTerm, statusFilter]);

  const fetchVendors = async () => {
    try {
      setLoading(true);
      const searchParam = searchTerm.trim() || undefined;
      const statusParam = statusFilter === 'all' ? undefined : statusFilter;
      const result = await vendorAPI.getVendors({
        search: searchParam,
        status: statusParam
      });
      if (result.success) {
        setVendors(result.data);
      }
    } catch (error) {
      console.error('Failed to fetch vendors:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const result = await vendorAPI.getVendorStats();
      if (result.success) {
        setStats(result.data);
      }
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    }
  };

  // Handle Add Vendor
  const handleAddVendor = async () => {
    if (!addForm.name || !addForm.email || !addForm.phone || !addForm.address) {
      toast.error('Please fill in all required fields');
      return;
    }

    setIsAdding(true);
    try {
      const result = await vendorAPI.createVendor({
        name: addForm.name,
        email: addForm.email,
        phone: addForm.phone,
        address: addForm.address,
        productsSupplied: parseInt(addForm.productsSupplied) || 0,
        totalPurchases: parseFloat(addForm.totalPurchases) || 0,
        rating: parseFloat(addForm.rating) || 0,
        status: addForm.status as 'active' | 'inactive'
      });

      if (result.success) {
        toast.success('Vendor added successfully!', {
          description: `Vendor ${result.data.vendorId} has been created.`
        });
        setAddForm({
          name: '',
          email: '',
          phone: '',
          address: '',
          productsSupplied: '',
          totalPurchases: '',
          rating: '',
          status: 'active'
        });
        fetchVendors();
        fetchStats();
        setAddDialogOpen(false);
      }
    } catch (error: any) {
      toast.error('Failed to add vendor', {
        description: error.response?.data?.message || 'Please try again'
      });
    } finally {
      setIsAdding(false);
    }
  };

  // Handle Edit Vendor
  const handleEditVendor = async () => {
    if (!selectedVendor) return;

    setIsUpdating(true);
    try {
      const result = await vendorAPI.updateVendor(selectedVendor._id, {
        name: editForm.name,
        email: editForm.email,
        phone: editForm.phone,
        address: editForm.address,
        productsSupplied: parseInt(editForm.productsSupplied) || 0,
        totalPurchases: parseFloat(editForm.totalPurchases) || 0,
        rating: parseFloat(editForm.rating) || 0,
        status: editForm.status
      });

      if (result.success) {
        toast.success('Vendor updated successfully!');
        fetchVendors();
        fetchStats();
        setEditDialogOpen(false);
        setSelectedVendor(null);
      }
    } catch (error: any) {
      toast.error('Failed to update vendor', {
        description: error.response?.data?.message || 'Please try again'
      });
    } finally {
      setIsUpdating(false);
    }
  };

  // Handle Delete Vendor
  const handleDeleteVendor = async () => {
    if (!selectedVendor) return;

    setIsDeleting(true);
    try {
      const result = await vendorAPI.deleteVendor(selectedVendor._id);
      if (result.success) {
        toast.success('Vendor deleted successfully!', {
          description: `${selectedVendor.name} has been removed.`
        });
        fetchVendors();
        fetchStats();
        setDeleteDialogOpen(false);
        setSelectedVendor(null);
      }
    } catch (error: any) {
      toast.error('Failed to delete vendor', {
        description: error.response?.data?.message || 'Please try again'
      });
    } finally {
      setIsDeleting(false);
    }
  };

  // Open edit dialog with vendor data
  const openEditDialog = (vendor: any) => {
    setSelectedVendor(vendor);
    setEditForm({
      name: vendor.name,
      email: vendor.email,
      phone: vendor.phone,
      address: vendor.address,
      productsSupplied: vendor.productsSupplied?.toString() || '',
      totalPurchases: vendor.totalPurchases?.toString() || '',
      rating: vendor.rating?.toString() || '',
      status: vendor.status
    });
    setEditDialogOpen(true);
  };

  // Open delete dialog
  const openDeleteDialog = (vendor: any) => {
    setSelectedVendor(vendor);
    setDeleteDialogOpen(true);
  };

  // Calculate stats
  const totalVendors = stats?.totalVendors ?? vendors.length;
  const activeVendors = stats?.activeVendors ?? vendors.filter((v) => v.status === 'active').length;
  const totalPurchases = stats?.totalPurchases ?? vendors.reduce((sum, v) => sum + (v.totalPurchases || 0), 0);
  const avgRating = stats?.averageRating ?? (vendors.length > 0
    ? vendors.reduce((sum, v) => sum + (v.rating || 0), 0) / vendors.length
    : 0);

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4"
      >
        <div>
          <h2 className="text-3xl font-bold text-[#4f46e5]">
            Vendor Management
          </h2>
          <p className="text-slate-600 mt-1">Manage suppliers and vendor relationships</p>
        </div>
        <Dialog open={addDialogOpen} onOpenChange={setAddDialogOpen}>
          <Button
            className="bg-[#4f46e5] hover:bg-[#4338ca]"
            onClick={() => setAddDialogOpen(true)}
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Vendor
          </Button>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Add New Vendor</DialogTitle>
              <DialogDescription>
                Create a new vendor/supplier. Vendor ID will be auto-generated.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Vendor Name *</Label>
                  <Input
                    id="name"
                    placeholder="Enter vendor name"
                    value={addForm.name}
                    onChange={(e) => setAddForm({ ...addForm, name: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email *</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="vendor@email.com"
                    value={addForm.email}
                    onChange={(e) => setAddForm({ ...addForm, email: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone *</Label>
                  <Input
                    id="phone"
                    placeholder="+1 (555) 123-4567"
                    value={addForm.phone}
                    onChange={(e) => setAddForm({ ...addForm, phone: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="status">Status</Label>
                  <Select
                    value={addForm.status}
                    onValueChange={(value) => setAddForm({ ...addForm, status: value })}
                  >
                    <SelectTrigger id="status">
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="inactive">Inactive</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="productsSupplied">Products Supplied</Label>
                  <Input
                    id="productsSupplied"
                    type="number"
                    placeholder="0"
                    value={addForm.productsSupplied}
                    onChange={(e) => setAddForm({ ...addForm, productsSupplied: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="totalPurchases">Total Purchases (₹)</Label>
                  <Input
                    id="totalPurchases"
                    type="number"
                    placeholder="0.00"
                    step="0.01"
                    value={addForm.totalPurchases}
                    onChange={(e) => setAddForm({ ...addForm, totalPurchases: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="rating">Rating (0-5)</Label>
                  <Input
                    id="rating"
                    type="number"
                    placeholder="0"
                    min="0"
                    max="5"
                    step="0.1"
                    value={addForm.rating}
                    onChange={(e) => setAddForm({ ...addForm, rating: e.target.value })}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="address">Address *</Label>
                <Input
                  id="address"
                  placeholder="Full address"
                  value={addForm.address}
                  onChange={(e) => setAddForm({ ...addForm, address: e.target.value })}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setAddDialogOpen(false)}>
                Cancel
              </Button>
              <Button
                className="bg-[#4f46e5] hover:bg-[#4338ca]"
                onClick={handleAddVendor}
                disabled={isAdding}
              >
                {isAdding ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Adding...
                  </>
                ) : (
                  'Add Vendor'
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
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
              <CardTitle className="text-base">Total Vendors</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-[#4f46e5]">
                {totalVendors}
              </p>
              <p className="text-sm text-slate-600 mt-1">{activeVendors} active</p>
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
              <CardTitle className="text-base">Total Purchases</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-[#4f46e5]">
                ₹{totalPurchases.toLocaleString()}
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
              <CardTitle className="text-base">Avg Rating</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-[#4f46e5]">
                {avgRating.toFixed(1)}
              </p>
              <div className="flex items-center gap-1 mt-1">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`w-4 h-4 ${
                      i < Math.round(avgRating)
                        ? 'fill-yellow-400 text-yellow-400'
                        : 'text-slate-300'
                    }`}
                  />
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Filters */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        <Card>
          <CardContent className="pt-6">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
                <Input
                  placeholder="Search by vendor name or email..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 pr-10"
                />
                {searchTerm && (
                  <button
                    onClick={() => setSearchTerm('')}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-full md:w-[180px]">
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="inactive">Inactive</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Vendors Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
      >
        <Card>
          <CardHeader>
            <CardTitle>All Vendors</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Vendor ID</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Contact</TableHead>
                    <TableHead>Address</TableHead>
                    <TableHead className="text-center">Products</TableHead>
                    <TableHead className="text-right">Total Purchases</TableHead>
                    <TableHead className="text-center">Rating</TableHead>
                    <TableHead className="text-center">Status</TableHead>
                    <TableHead className="text-center">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={9} className="text-center py-8">
                        <Loader2 className="w-8 h-8 animate-spin mx-auto text-[#4f46e5]" />
                        <p className="text-slate-500 mt-2">Loading vendors...</p>
                      </TableCell>
                    </TableRow>
                  ) : vendors.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={9} className="text-center py-8">
                        <p className="text-slate-500">No vendors found</p>
                      </TableCell>
                    </TableRow>
                  ) : (
                    vendors.map((vendor, index) => (
                      <motion.tr
                        key={vendor._id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.05 }}
                        className="group hover:bg-slate-50"
                      >
                        <TableCell className="font-medium">{vendor.vendorId}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-[#4f46e5] flex items-center justify-center text-white font-semibold">
                              {vendor.name
                                .split(' ')
                                .map((n: string) => n[0])
                                .join('')
                                .slice(0, 2)}
                            </div>
                            <span className="font-medium">{vendor.name}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="space-y-1 text-sm">
                            <div className="flex items-center gap-2 text-slate-600">
                              <Mail className="w-3 h-3" />
                              {vendor.email}
                            </div>
                            <div className="flex items-center gap-2 text-slate-600">
                              <Phone className="w-3 h-3" />
                              {vendor.phone}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="text-sm text-slate-600 max-w-xs">
                          {vendor.address}
                        </TableCell>
                        <TableCell className="text-center font-semibold">
                          {vendor.productsSupplied}
                        </TableCell>
                        <TableCell className="text-right font-semibold">
                          ₹{(vendor.totalPurchases || 0).toLocaleString()}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center justify-center gap-1">
                            <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                            <span className="font-medium">{vendor.rating || 0}</span>
                          </div>
                        </TableCell>
                        <TableCell className="text-center">
                          {vendor.status === 'active' ? (
                            <Badge className="bg-green-100 text-green-700 border-green-300">
                              Active
                            </Badge>
                          ) : (
                            <Badge className="bg-slate-100 text-slate-700 border-slate-300">
                              Inactive
                            </Badge>
                          )}
                        </TableCell>
                        <TableCell>
                          <div className="flex justify-center gap-2">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => openEditDialog(vendor)}
                            >
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="text-red-600"
                              onClick={() => openDeleteDialog(vendor)}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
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

      {/* Edit Vendor Dialog */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Vendor</DialogTitle>
            <DialogDescription>
              Update vendor information. Changes will be saved immediately.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-name">Vendor Name *</Label>
                <Input
                  id="edit-name"
                  placeholder="Enter vendor name"
                  value={editForm.name}
                  onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-email">Email *</Label>
                <Input
                  id="edit-email"
                  type="email"
                  placeholder="vendor@email.com"
                  value={editForm.email}
                  onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-phone">Phone *</Label>
                <Input
                  id="edit-phone"
                  placeholder="+1 (555) 123-4567"
                  value={editForm.phone}
                  onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-status">Status</Label>
                <Select
                  value={editForm.status}
                  onValueChange={(value) => setEditForm({ ...editForm, status: value })}
                >
                  <SelectTrigger id="edit-status">
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-productsSupplied">Products Supplied</Label>
                <Input
                  id="edit-productsSupplied"
                  type="number"
                  placeholder="0"
                  value={editForm.productsSupplied}
                  onChange={(e) => setEditForm({ ...editForm, productsSupplied: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-totalPurchases">Total Purchases (₹)</Label>
                <Input
                  id="edit-totalPurchases"
                  type="number"
                  placeholder="0.00"
                  step="0.01"
                  value={editForm.totalPurchases}
                  onChange={(e) => setEditForm({ ...editForm, totalPurchases: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-rating">Rating (0-5)</Label>
                <Input
                  id="edit-rating"
                  type="number"
                  placeholder="0"
                  min="0"
                  max="5"
                  step="0.1"
                  value={editForm.rating}
                  onChange={(e) => setEditForm({ ...editForm, rating: e.target.value })}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-address">Address *</Label>
              <Input
                id="edit-address"
                placeholder="Full address"
                value={editForm.address}
                onChange={(e) => setEditForm({ ...editForm, address: e.target.value })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              className="bg-[#4f46e5] hover:bg-[#4338ca]"
              onClick={handleEditVendor}
              disabled={isUpdating}
            >
              {isUpdating ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Updating...
                </>
              ) : (
                'Update Vendor'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete <strong>{selectedVendor?.name}</strong> ({selectedVendor?.vendorId}).
              This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setDeleteDialogOpen(false)}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteVendor}
              className="bg-red-600 hover:bg-red-700"
              disabled={isDeleting}
            >
              {isDeleting ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Deleting...
                </>
              ) : (
                'Delete'
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
