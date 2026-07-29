import { motion } from 'motion/react';
import { useState, useEffect } from 'react';
import { Search, TrendingUp, TrendingDown, Package, AlertCircle, Loader2 } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '../components/ui/select';
import { Textarea } from '../components/ui/textarea';
import { stockAPI, productAPI } from '../services/api';
import { toast } from 'sonner';

export default function Stock() {
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [movements, setMovements] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });

  // Form state for add movement
  const [addForm, setAddForm] = useState({
    productId: '',
    movementType: '',
    quantity: '',
    reason: ''
  });

  // Fetch data on mount and when filters change
  useEffect(() => {
    fetchMovements();
    fetchStats();
    fetchProducts();
  }, [searchTerm, typeFilter]);

  const fetchMovements = async () => {
    try {
      setLoading(true);
      const result = await stockAPI.getStockMovements({
        search: searchTerm || undefined,
        movementType: typeFilter !== 'all' ? typeFilter : undefined
      });
      if (result.success) {
        setMovements(result.data);
        setPagination(result.pagination);
      }
    } catch (error: any) {
      toast.error('Failed to fetch stock movements', {
        description: error.response?.data?.message || 'Please try again'
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const result = await stockAPI.getStockStats();
      if (result.success) {
        setStats(result.data);
      }
    } catch (error) {
      // Silently fail for stats
    }
  };

  const fetchProducts = async () => {
    try {
      const result = await productAPI.getProducts();
      if (result.success) {
        setProducts(result.data);
      }
    } catch (error) {
      // Silently fail
    }
  };

  const filteredMovements = movements;

  const getTypeIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case 'in':
        return <TrendingUp className="w-4 h-4 text-green-600" />;
      case 'out':
        return <TrendingDown className="w-4 h-4 text-red-600" />;
      case 'adjustment':
        return <AlertCircle className="w-4 h-4 text-orange-600" />;
      default:
        return null;
    }
  };

  const getTypeBadge = (type: string) => {
    switch (type.toLowerCase()) {
      case 'in':
        return 'bg-green-100 text-green-700 border-green-300';
      case 'out':
        return 'bg-red-100 text-red-700 border-red-300';
      case 'adjustment':
        return 'bg-orange-100 text-orange-700 border-orange-300';
      default:
        return '';
    }
  };

  const handleAddMovement = async () => {
    if (!addForm.productId || !addForm.movementType || !addForm.quantity || !addForm.reason) {
      toast.error('Please fill in all required fields');
      return;
    }

    const qty = parseInt(addForm.quantity);
    if (isNaN(qty) || qty <= 0) {
      toast.error('Please enter a valid quantity');
      return;
    }

    setIsAdding(true);
    try {
      const result = await stockAPI.createStockMovement({
        productId: addForm.productId,
        movementType: addForm.movementType as 'In' | 'Out' | 'Adjustment',
        quantity: qty,
        reason: addForm.reason
      });

      if (result.success) {
        toast.success('Stock movement added successfully!', {
          description: 'Inventory has been updated.'
        });
        // Reset form
        setAddForm({
          productId: '',
          movementType: '',
          quantity: '',
          reason: ''
        });
        fetchMovements();
        fetchStats();
        fetchProducts();
        setAddDialogOpen(false);
      }
    } catch (error: any) {
      toast.error('Failed to add stock movement', {
        description: error.response?.data?.message || 'Please try again'
      });
    } finally {
      setIsAdding(false);
    }
  };

  const totalStock = stats?.totalStock ?? products.reduce((sum, p) => sum + p.stock, 0);
  const lowStockCount = stats?.lowStockItems ?? products.filter((p) => p.stock <= p.reorderLevel).length;
  const stockInToday = stats?.stockInToday ?? 0;
  const stockOutToday = stats?.stockOutToday ?? 0;

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4"
      >
        <div>
          <h2 className="text-3xl font-bold text-[#4f46e5]">
            Stock Management
          </h2>
          <p className="text-slate-600 mt-1">Track inventory movements and stock levels</p>
        </div>
        
        {/* Add Stock Movement Dialog */}
        <Dialog open={addDialogOpen} onOpenChange={setAddDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-[#4f46e5] hover:bg-[#4338ca]">
              <Package className="w-4 h-4 mr-2" />
              Add Stock Movement
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add Stock Movement</DialogTitle>
              <DialogDescription>Record a new stock movement transaction</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="product">Product</Label>
                <Select
                  value={addForm.productId}
                  onValueChange={(value) => setAddForm({...addForm, productId: value})}
                >
                  <SelectTrigger id="product">
                    <SelectValue placeholder="Select product" />
                  </SelectTrigger>
                  <SelectContent>
                    {products.map((product) => (
                      <SelectItem key={product._id} value={product._id}>
                        {product.name} (Current: {product.stock})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="type">Movement Type</Label>
                  <Select
                    value={addForm.movementType}
                    onValueChange={(value) => setAddForm({...addForm, movementType: value})}
                  >
                    <SelectTrigger id="type">
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="In">Stock In</SelectItem>
                      <SelectItem value="Out">Stock Out</SelectItem>
                      <SelectItem value="Adjustment">Adjustment</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="quantity">Quantity</Label>
                  <Input 
                    id="quantity" 
                    type="number" 
                    placeholder="0" 
                    value={addForm.quantity}
                    onChange={(e) => setAddForm({...addForm, quantity: e.target.value})}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="reason">Reason</Label>
                <Textarea 
                  id="reason" 
                  placeholder="Reason for stock movement..." 
                  rows={3}
                  value={addForm.reason}
                  onChange={(e) => setAddForm({...addForm, reason: e.target.value})}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setAddDialogOpen(false)}>
                Cancel
              </Button>
              <Button
                className="bg-[#4f46e5] hover:bg-[#4338ca]"
                onClick={handleAddMovement}
                disabled={isAdding}
              >
                {isAdding ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Adding...
                  </>
                ) : (
                  'Add Movement'
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </motion.div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Package className="w-4 h-4" />
                Total Stock
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-[#4f46e5]">
                {totalStock}
              </p>
              <p className="text-sm text-slate-600 mt-1">units across all products</p>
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
              <CardTitle className="text-base flex items-center gap-2">
                <AlertCircle className="w-4 h-4" />
                Low Stock Items
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-orange-600">{lowStockCount}</p>
              <p className="text-sm text-slate-600 mt-1">need reordering</p>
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
              <CardTitle className="text-base flex items-center gap-2">
                <TrendingUp className="w-4 h-4" />
                Stock In (Today)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-green-600">
                {stockInToday}
              </p>
              <p className="text-sm text-slate-600 mt-1">units received</p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <TrendingDown className="w-4 h-4" />
                Stock Out (Today)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-red-600">
                {stockOutToday}
              </p>
              <p className="text-sm text-slate-600 mt-1">units sold</p>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Filters */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
      >
        <Card>
          <CardContent className="pt-6">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
                <Input
                  placeholder="Search by product name..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger className="w-full md:w-[200px]">
                  <SelectValue placeholder="Filter by type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="In">Stock In</SelectItem>
                  <SelectItem value="Out">Stock Out</SelectItem>
                  <SelectItem value="Adjustment">Adjustment</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Stock Movements Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
      >
        <Card>
          <CardHeader>
            <CardTitle>Stock Movements</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Movement ID</TableHead>
                    <TableHead>Product</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead className="text-center">Quantity</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Reason</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8">
                        <Loader2 className="w-8 h-8 animate-spin mx-auto text-[#4f46e5]" />
                        <p className="text-slate-500 mt-2">Loading stock movements...</p>
                      </TableCell>
                    </TableRow>
                  ) : filteredMovements.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8">
                        <p className="text-slate-500">No stock movements found</p>
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredMovements.map((movement, index) => {
                      const type = movement.movementType?.toLowerCase() || '';
                      return (
                        <motion.tr
                          key={movement._id}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: index * 0.05 }}
                          className="group hover:bg-slate-50"
                        >
                          <TableCell className="font-medium">{movement._id?.slice(-6).toUpperCase()}</TableCell>
                          <TableCell>
                            {movement.product?.name || 'Unknown Product'}
                            <p className="text-xs text-slate-500">{movement.product?.sku}</p>
                          </TableCell>
                          <TableCell>
                            <Badge className={getTypeBadge(type)}>
                              <span className="flex items-center gap-1">
                                {getTypeIcon(type)}
                                {movement.movementType}
                              </span>
                            </Badge>
                          </TableCell>
                          <TableCell className="text-center">
                            <span
                              className={`font-semibold ${
                                type === 'in'
                                  ? 'text-green-600'
                                  : type === 'out'
                                  ? 'text-red-600'
                                  : 'text-orange-600'
                              }`}
                            >
                              {type === 'in' && '+'}
                              {type === 'out' && '-'}
                              {Math.abs(movement.quantity)}
                            </span>
                          </TableCell>
                          <TableCell>{new Date(movement.createdAt).toLocaleDateString()}</TableCell>
                          <TableCell className="text-sm text-slate-600">{movement.reason}</TableCell>
                        </motion.tr>
                      );
                    })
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