import { motion } from 'motion/react';
import { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { Search, ShoppingCart, X, Plus, Minus, Trash2, Check, Package, Loader2 } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Card } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { toast } from 'sonner';
import { orderAPI, productAPI } from '../services/api';

interface Product {
  _id: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  sku?: string;
}

interface CartItem extends Product {
  quantity: number;
}

export default function CreateOrder() {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'credit card' | 'jazzcash'>('cash');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch real products from API
  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const result = await productAPI.getProducts();
      if (result.success) {
        setProducts(result.data);
      } else {
        toast.error('Failed to load products', {
          description: result.message || 'Server error'
        });
      }
    } catch (error: any) {
      const status = error.response?.status;
      const message = error.response?.data?.message;

      if (status === 401) {
        toast.error('Session expired', {
          description: 'Please log in again'
        });
      } else if (status === 500) {
        toast.error('Server error', {
          description: message || 'Backend server error. Please check console.'
        });
      } else {
        toast.error('Failed to load products', {
          description: message || 'Network error. Is the server running?'
        });
      }
    } finally {
      setLoading(false);
    }
  };

  // Get unique categories from products
  const categories = useMemo(() => {
    const cats = Array.from(new Set(products.map(p => p.category)));
    return ['ALL', ...cats];
  }, [products]);

  // Filter products based on search and category
  const filteredProducts = useMemo(() => {
    return products.filter(product => {
      const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           product.category.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = selectedCategory === 'ALL' || product.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [searchTerm, selectedCategory, products]);

  // Add product to cart
  const addToCart = (product: Product) => {
    setCart(prev => {
      const existingItem = prev.find(item => item._id === product._id);
      if (existingItem) {
        return prev.map(item =>
          item._id === product._id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  // Update cart item quantity
  const updateQuantity = (productId: string, delta: number) => {
    setCart(prev => {
      return prev.map(item => {
        if (item._id === productId) {
          const newQuantity = item.quantity + delta;
          return newQuantity > 0 ? { ...item, quantity: newQuantity } : item;
        }
        return item;
      }).filter(item => item.quantity > 0);
    });
  };

  // Remove item from cart
  const removeFromCart = (productId: string) => {
    setCart(prev => prev.filter(item => item._id !== productId));
  };

  // Calculate totals
  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const total = subtotal;

  // Complete order
  const handleCompleteOrder = async () => {
    if (cart.length === 0) {
      toast.error('Cart is empty', {
        description: 'Please add products to cart before completing order'
      });
      return;
    }

    if (!customerName.trim()) {
      toast.error('Customer name required', {
        description: 'Please enter customer name before completing order'
      });
      return;
    }

    if (!customerPhone.trim()) {
      toast.error('Customer phone required', {
        description: 'Please enter customer phone number before completing order'
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const orderData = {
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        items: cart.map(item => ({
          productId: item._id,
          quantity: item.quantity
        })),
        status: 'processing' as const,
        paymentMethod
      };

      const result = await orderAPI.createOrder(orderData);

      if (result.success) {
        toast.success('Order created successfully!', {
          description: `Order ${result.data.orderId} with ${cart.length} items totaling ₹${total.toFixed(2)}`
        });
        navigate('/orders');
      } else {
        toast.error('Failed to create order', {
          description: result.message || 'Please try again'
        });
      }
    } catch (error: any) {
      toast.error('Failed to create order', {
        description: error.response?.data?.message || 'Server error. Please try again.'
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#eef2ff]">
      {/* Header */}
      <motion.div
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="bg-white border-b border-slate-200 px-6 py-4 sticky top-0 z-10 shadow-sm"
      >
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-[#4f46e5]">
              Select Products
            </h1>
          </div>

          <div className="flex items-center gap-4">
            <Button
              variant="outline"
              onClick={() => navigate('/orders')}
              className="border-slate-300"
            >
              <X className="w-4 h-4 mr-2" />
              Cancel
            </Button>
          </div>
        </div>
      </motion.div>

      <div className="max-w-7xl mx-auto p-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Products Section */}
          <div className="lg:col-span-2 space-y-6">
            {/* Search Bar */}
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.1 }}
            >
              <div className="relative">
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
                <Input
                  placeholder="Search products..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-12 h-14 text-base bg-white shadow-sm border-slate-200"
                />
              </div>
            </motion.div>

            {/* Category Filters */}
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="flex gap-3 overflow-x-auto pb-2"
            >
              {categories.map((category, index) => (
                <motion.button
                  key={category}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.3 + index * 0.05 }}
                  onClick={() => setSelectedCategory(category)}
                  className={`px-6 py-3 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
                    selectedCategory === category
                      ? 'bg-[#4f46e5] text-white shadow-lg'
                      : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
                  }`}
                >
                  {category}
                </motion.button>
              ))}
            </motion.div>

            {/* Loading State */}
            {loading && (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="w-8 h-8 animate-spin text-[#4f46e5]" />
                <span className="ml-2 text-slate-600">Loading products...</span>
              </div>
            )}

            {/* Products Grid */}
            {!loading && (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {filteredProducts.map((product, index) => (
                  <motion.div
                    key={product._id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 + index * 0.05 }}
                  >
                    <Card
                      onClick={() => addToCart(product)}
                      className={`cursor-pointer hover:shadow-lg transition-all duration-300 hover:scale-105 p-4 bg-white border-slate-200 ${product.stock === 0 ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                      <div className="space-y-3">
                        {/* Product Icon */}
                        <div className="w-14 h-14 rounded-xl bg-slate-100 flex items-center justify-center">
                          <Package className="w-7 h-7 text-slate-400" />
                        </div>

                        {/* Product Info */}
                        <div>
                          <h3 className="font-medium text-slate-900 line-clamp-1">{product.name}</h3>
                          <p className="text-xs text-slate-500 uppercase tracking-wide mt-1">
                            {product.category}
                          </p>
                        </div>

                        {/* Price */}
                        <p className="text-lg font-semibold text-[#4f46e5]">
                          ₹{product.price.toFixed(2)}
                        </p>

                        {/* Stock Badge */}
                        <Badge variant={product.stock > 0 ? 'default' : 'secondary'} className="text-xs">
                          {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
                        </Badge>
                      </div>
                    </Card>
                  </motion.div>
                ))}
              </div>
            )}

            {!loading && filteredProducts.length === 0 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center py-12"
              >
                <Package className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                <p className="text-slate-500 text-lg">No products found</p>
              </motion.div>
            )}
          </div>

          {/* Cart Sidebar */}
          <motion.div
            initial={{ x: 20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="lg:sticky lg:top-24 h-fit"
          >
            <Card className="bg-white shadow-xl border-slate-200 overflow-hidden">
              {/* Cart Header */}
              <div className="bg-[#4f46e5] p-6 text-white">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
                      <ShoppingCart className="w-6 h-6" />
                    </div>
                    <div>
                      <h2 className="text-xl font-bold">Cart</h2>
                      <p className="text-sm text-blue-100">{cart.length} items</p>
                    </div>
                  </div>
                  <Badge className="bg-white text-[#4f46e5] text-base px-3 py-1">
                    {cart.length}
                  </Badge>
                </div>
              </div>

              {/* Cart Items */}
              <div className="max-h-96 overflow-y-auto p-4 space-y-3">
                {cart.length === 0 ? (
                  <div className="text-center py-12">
                    <ShoppingCart className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                    <p className="text-slate-500">Your cart is empty</p>
                    <p className="text-sm text-slate-400 mt-1">Add products to get started</p>
                  </div>
                ) : (
                  cart.map((item, index) => (
                    <motion.div
                      key={item._id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className="bg-slate-50 rounded-lg p-3 flex items-center gap-3"
                    >
                      <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center flex-shrink-0">
                        <Package className="w-5 h-5 text-slate-400" />
                      </div>

                      <div className="flex-1 min-w-0">
                        <h4 className="font-medium text-sm text-slate-900 truncate">
                          {item.name}
                        </h4>
                        <p className="text-xs text-slate-500">
                          ₹{item.price.toFixed(2)} / unit
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <Button
                          size="icon"
                          variant="outline"
                          className="h-8 w-8 rounded-full"
                          onClick={() => updateQuantity(item._id, -1)}
                        >
                          <Minus className="w-3 h-3" />
                        </Button>
                        <span className="w-8 text-center font-medium">{item.quantity}</span>
                        <Button
                          size="icon"
                          variant="outline"
                          className="h-8 w-8 rounded-full"
                          onClick={() => updateQuantity(item._id, 1)}
                        >
                          <Plus className="w-3 h-3" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-50"
                          onClick={() => removeFromCart(item._id)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </motion.div>
                  ))
                )}
              </div>

              {/* Cart Footer */}
              {cart.length > 0 && (
                <div className="border-t border-slate-200 p-6 space-y-4 bg-slate-50">
                  {/* Customer Name */}
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700">Customer Name *</label>
                    <Input
                      placeholder="Enter customer name..."
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className="bg-white"
                    />
                  </div>

                  {/* Customer Phone */}
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700">Customer Phone <span className="text-red-500">*</span></label>
                    <Input
                      placeholder="Enter phone number..."
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      className="bg-white"
                      type="tel"
                    />
                  </div>

                  {/* Payment Method */}
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700">Payment Method</label>
                    <select
                      value={paymentMethod}
                      onChange={(e) => setPaymentMethod(e.target.value as 'cash' | 'credit card' | 'jazzcash')}
                      className="w-full h-10 px-3 rounded-md border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#4f46e5]"
                    >
                      <option value="cash">Cash</option>
                      <option value="credit card">Credit Card</option>
                      <option value="jazzcash">JazzCash</option>
                    </select>
                  </div>

                  <div className="space-y-2 pt-2">
                    <div className="flex justify-between text-sm text-slate-600">
                      <span>Subtotal</span>
                      <span className="font-medium">₹{subtotal.toFixed(2)}</span>
                    </div>
                  </div>

                  <div className="flex justify-between items-center pt-3 border-t border-slate-200">
                    <span className="text-lg font-semibold text-slate-900">Total Amount</span>
                    <span className="text-2xl font-bold text-[#4f46e5]">
                      ₹{total.toFixed(2)}
                    </span>
                  </div>

                  <Button
                    onClick={handleCompleteOrder}
                    disabled={isSubmitting || !customerName.trim()}
                    className="w-full h-14 bg-[#4f46e5] hover:bg-[#4338ca] text-base font-semibold shadow-lg disabled:opacity-50"
                  >
                    {isSubmitting ? (
                      <>
                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2" />
                        Creating Order...
                      </>
                    ) : (
                      <>
                        <Check className="w-5 h-5 mr-2" />
                        Complete Order
                      </>
                    )}
                  </Button>
                </div>
              )}
            </Card>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
