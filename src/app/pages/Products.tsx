import { motion } from 'motion/react';
import { useState, useEffect } from 'react';
import { Plus, Search, Edit, Trash2, AlertTriangle, Loader2 } from 'lucide-react';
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
import { Textarea } from '../components/ui/textarea';
import { productAPI } from '../services/api';
import { toast } from 'sonner';

export default function Products() {
  const [searchTerm, setSearchTerm] = useState('');
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [stats, setStats] = useState<any>(null);

  // Fetch products from backend
  useEffect(() => {
    fetchProducts();
    fetchStats();
  }, [searchTerm]);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const result = await productAPI.getProducts({
        search: searchTerm || undefined
      });
      if (result.success) {
        setProducts(result.data);
      }
    } catch (error: any) {
      toast.error('Failed to fetch products', {
        description: error.response?.data?.message || 'Please try again'
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const result = await productAPI.getProductStats();
      if (result.success) {
        setStats(result.data);
      }
    } catch (error) {
      // Silently fail for stats
    }
  };

  const filteredProducts = products;

  const lowStockProducts = products.filter(
    (product) => product.stock <= product.reorderLevel
  );

  // Form state for add product
  const [addForm, setAddForm] = useState({
    name: '',
    sku: '',
    category: '',
    supplier: '',
    price: '',
    stock: '',
    reorderLevel: '',
    description: ''
  });

  const handleAddProduct = async () => {
    if (!addForm.name || !addForm.sku || !addForm.category || !addForm.supplier) {
      toast.error('Please fill in all required fields');
      return;
    }

    setIsAdding(true);
    try {
      const result = await productAPI.createProduct({
        name: addForm.name,
        sku: addForm.sku,
        category: addForm.category,
        supplier: addForm.supplier,
        price: parseFloat(addForm.price) || 0,
        stock: parseInt(addForm.stock) || 0,
        reorderLevel: parseInt(addForm.reorderLevel) || 0,
        description: addForm.description || ''
      });

      if (result.success) {
        toast.success('Product added successfully!', {
          description: 'New product has been added to inventory.'
        });
        // Reset form
        setAddForm({
          name: '',
          sku: '',
          category: '',
          supplier: '',
          price: '',
          stock: '',
          reorderLevel: '',
          description: ''
        });
        fetchProducts();
        fetchStats();
        setAddDialogOpen(false);
      }
    } catch (error: any) {
      toast.error('Failed to add product', {
        description: error.response?.data?.message || 'Please try again'
      });
    } finally {
      setIsAdding(false);
    }
  };

  const handleUpdateProduct = async () => {
    if (!selectedProduct) return;

    const nameInput = document.getElementById('edit-name') as HTMLInputElement;
    const skuInput = document.getElementById('edit-sku') as HTMLInputElement;
    const categorySelect = document.querySelector('[id="edit-category"]') as any;
    const supplierInput = document.getElementById('edit-supplier') as HTMLInputElement;
    const priceInput = document.getElementById('edit-price') as HTMLInputElement;
    const stockInput = document.getElementById('edit-stock') as HTMLInputElement;
    const reorderInput = document.getElementById('edit-reorder') as HTMLInputElement;
    const descInput = document.getElementById('edit-description') as HTMLTextAreaElement;

    setIsUpdating(true);
    try {
      const result = await productAPI.updateProduct(selectedProduct._id, {
        name: nameInput?.value,
        sku: skuInput?.value,
        category: categorySelect?.value,
        supplier: supplierInput?.value,
        price: parseFloat(priceInput?.value),
        stock: parseInt(stockInput?.value),
        reorderLevel: parseInt(reorderInput?.value),
        description: descInput?.value
      });

      if (result.success) {
        toast.success('Product updated successfully!', {
          description: 'Product information has been updated.'
        });
        fetchProducts();
        fetchStats();
        setEditDialogOpen(false);
      }
    } catch (error: any) {
      toast.error('Failed to update product', {
        description: error.response?.data?.message || 'Please try again'
      });
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDeleteProduct = async (productId: string, productName: string) => {
    setIsDeleting(true);
    try {
      const result = await productAPI.deleteProduct(productId);
      if (result.success) {
        toast.success('Product deleted successfully!', {
          description: `${productName} has been removed from inventory.`
        });
        fetchProducts();
        fetchStats();
      }
    } catch (error: any) {
      toast.error('Failed to delete product', {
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
            Product Management
          </h2>
          <p className="text-slate-600 mt-1">Manage your product inventory</p>
        </div>
        
        {/* Add Product Dialog */}
        <Dialog open={addDialogOpen} onOpenChange={setAddDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-[#4f46e5] hover:bg-[#4338ca]">
              <Plus className="w-4 h-4 mr-2" />
              Add Product
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Add New Product</DialogTitle>
              <DialogDescription>Add a new product to your inventory</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="product-name">Product Name</Label>
                  <Input 
                    id="product-name" 
                    placeholder="Enter product name" 
                    value={addForm.name}
                    onChange={(e) => setAddForm({...addForm, name: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="sku">SKU</Label>
                  <Input 
                    id="sku" 
                    placeholder="Enter SKU" 
                    value={addForm.sku}
                    onChange={(e) => setAddForm({...addForm, sku: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="category">Category</Label>
                  <Select 
                    value={addForm.category}
                    onValueChange={(value) => setAddForm({...addForm, category: value})}
                  >
                    <SelectTrigger id="category">
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="electronics">Electronics</SelectItem>
                      <SelectItem value="stationery">Stationery</SelectItem>
                      <SelectItem value="furniture">Furniture</SelectItem>
                      <SelectItem value="accessories">Accessories</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="supplier">Supplier</Label>
                  <Input 
                    id="supplier" 
                    placeholder="Supplier name" 
                    value={addForm.supplier}
                    onChange={(e) => setAddForm({...addForm, supplier: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="price">Price (₹)</Label>
                  <Input 
                    id="price" 
                    type="number" 
                    placeholder="0.00" 
                    step="0.01" 
                    value={addForm.price}
                    onChange={(e) => setAddForm({...addForm, price: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="stock">Stock Quantity</Label>
                  <Input 
                    id="stock" 
                    type="number" 
                    placeholder="0" 
                    value={addForm.stock}
                    onChange={(e) => setAddForm({...addForm, stock: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="reorder">Reorder Level</Label>
                  <Input 
                    id="reorder" 
                    type="number" 
                    placeholder="0" 
                    value={addForm.reorderLevel}
                    onChange={(e) => setAddForm({...addForm, reorderLevel: e.target.value})}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea 
                  id="description" 
                  placeholder="Product description..." 
                  rows={3} 
                  value={addForm.description}
                  onChange={(e) => setAddForm({...addForm, description: e.target.value})}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setAddDialogOpen(false)}>
                Cancel
              </Button>
              <Button
                className="bg-[#4f46e5] hover:bg-[#4338ca]"
                onClick={handleAddProduct}
                disabled={isAdding}
              >
                {isAdding ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Adding...
                  </>
                ) : (
                  'Add Product'
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </motion.div>

      {/* Low Stock Alert */}
      {lowStockProducts.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="border-orange-200 bg-orange-50">
            <CardContent className="pt-6">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-semibold text-orange-900">Low Stock Alert</h3>
                  <p className="text-sm text-orange-700 mt-1">
                    {lowStockProducts.length} product(s) are running low on stock and need reordering:
                    <span className="font-medium ml-1">
                      {lowStockProducts.map((p) => p.name).join(', ')}
                    </span>
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Search */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <Card>
          <CardContent className="pt-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
              <Input
                placeholder="Search products by name, SKU, or category..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Products Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <Card>
          <CardHeader>
            <CardTitle>All Products</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>SKU</TableHead>
                    <TableHead>Product Name</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Supplier</TableHead>
                    <TableHead className="text-right">Price</TableHead>
                    <TableHead className="text-center">Stock</TableHead>
                    <TableHead className="text-center">Status</TableHead>
                    <TableHead className="text-center">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center py-8">
                        <Loader2 className="w-8 h-8 animate-spin mx-auto text-[#4f46e5]" />
                        <p className="text-slate-500 mt-2">Loading products...</p>
                      </TableCell>
                    </TableRow>
                  ) : filteredProducts.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center py-8">
                        <p className="text-slate-500">No products found</p>
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredProducts.map((product, index) => {
                    const isLowStock = product.stock <= product.reorderLevel;
                    return (
                      <motion.tr
                        key={product._id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.05 }}
                        className="group hover:bg-slate-50"
                      >
                        <TableCell className="font-medium">{product.sku}</TableCell>
                        <TableCell>
                          <div>
                            <p className="font-medium">{product.name}</p>
                            <p className="text-sm text-slate-500">{product.description}</p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">{product.category}</Badge>
                        </TableCell>
                        <TableCell className="text-sm text-slate-600">
                          {product.supplier}
                        </TableCell>
                        <TableCell className="text-right font-semibold">
                          ₹{product.price.toFixed(2)}
                        </TableCell>
                        <TableCell className="text-center">
                          <span className={isLowStock ? 'text-orange-600 font-semibold' : ''}>
                            {product.stock}
                          </span>
                        </TableCell>
                        <TableCell className="text-center">
                          {isLowStock ? (
                            <Badge className="bg-orange-100 text-orange-700 border-orange-300">
                              Low Stock
                            </Badge>
                          ) : (
                            <Badge className="bg-green-100 text-green-700 border-green-300">
                              In Stock
                            </Badge>
                          )}
                        </TableCell>
                        <TableCell>
                          <div className="flex justify-center gap-2">
                            {/* Edit Dialog */}
                            <Dialog open={editDialogOpen && selectedProduct?._id === product._id} onOpenChange={(open) => {
                              setEditDialogOpen(open);
                              if (!open) setSelectedProduct(null);
                            }}>
                              <DialogTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => {
                                    setSelectedProduct(product);
                                    setEditDialogOpen(true);
                                  }}
                                >
                                  <Edit className="w-4 h-4" />
                                </Button>
                              </DialogTrigger>
                              <DialogContent className="max-w-2xl">
                                <DialogHeader>
                                  <DialogTitle>Edit Product - {product.name}</DialogTitle>
                                  <DialogDescription>Update product information</DialogDescription>
                                </DialogHeader>
                                <div className="space-y-4 py-4">
                                  <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                      <Label htmlFor="edit-name">Product Name</Label>
                                      <Input id="edit-name" defaultValue={product.name} />
                                    </div>
                                    <div className="space-y-2">
                                      <Label htmlFor="edit-sku">SKU</Label>
                                      <Input id="edit-sku" defaultValue={product.sku} />
                                    </div>
                                    <div className="space-y-2">
                                      <Label htmlFor="edit-category">Category</Label>
                                      <Select defaultValue={product.category.toLowerCase()} name="edit-category">
                                        <SelectTrigger id="edit-category">
                                          <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                          <SelectItem value="electronics">Electronics</SelectItem>
                                          <SelectItem value="stationery">Stationery</SelectItem>
                                          <SelectItem value="furniture">Furniture</SelectItem>
                                          <SelectItem value="accessories">Accessories</SelectItem>
                                        </SelectContent>
                                      </Select>
                                    </div>
                                    <div className="space-y-2">
                                      <Label htmlFor="edit-supplier">Supplier</Label>
                                      <Input id="edit-supplier" defaultValue={product.supplier} />
                                    </div>
                                    <div className="space-y-2">
                                      <Label htmlFor="edit-price">Price (₹)</Label>
                                      <Input id="edit-price" type="number" defaultValue={product.price} step="0.01" />
                                    </div>
                                    <div className="space-y-2">
                                      <Label htmlFor="edit-stock">Stock Quantity</Label>
                                      <Input id="edit-stock" type="number" defaultValue={product.stock} />
                                    </div>
                                    <div className="space-y-2">
                                      <Label htmlFor="edit-reorder">Reorder Level</Label>
                                      <Input id="edit-reorder" type="number" defaultValue={product.reorderLevel} />
                                    </div>
                                  </div>
                                  <div className="space-y-2">
                                    <Label htmlFor="edit-description">Description</Label>
                                    <Textarea id="edit-description" defaultValue={product.description} rows={3} />
                                  </div>
                                </div>
                                <DialogFooter>
                                  <Button variant="outline" onClick={() => setEditDialogOpen(false)}>
                                    Cancel
                                  </Button>
                                  <Button
                                    className="bg-[#4f46e5] hover:bg-[#4338ca]"
                                    onClick={handleUpdateProduct}
                                    disabled={isUpdating}
                                  >
                                    {isUpdating ? (
                                      <>
                                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                        Updating...
                                      </>
                                    ) : (
                                      'Update Product'
                                    )}
                                  </Button>
                                </DialogFooter>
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
                                  <AlertDialogTitle>Delete Product</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    Are you sure you want to delete {product.name}? This action cannot be undone.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                                  <AlertDialogAction
                                    className="bg-red-600 hover:bg-red-700"
                                    onClick={() => handleDeleteProduct(product._id, product.name)}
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
                        </TableCell>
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

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.4 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Total Products</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-[#4f46e5]">
                {stats?.totalProducts ?? products.length}
              </p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.5 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Total Stock Value</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-[#4f46e5]">
                ₹{stats?.totalValue?.toLocaleString() ?? 
                  products.reduce((sum, p) => sum + p.price * p.stock, 0).toLocaleString()}
              </p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.6 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Categories</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-[#4f46e5]">
                {stats?.categoryCount ?? new Set(products.map((p) => p.category)).size}
              </p>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}