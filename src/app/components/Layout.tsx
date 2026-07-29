import { Link, Outlet, useLocation, useNavigate } from 'react-router';
import { motion } from 'motion/react';
import {
  LayoutDashboard,
  ShoppingCart,
  Package,
  Users,
  Truck,
  FileText,
  Settings,
  Menu,
  X,
  LogOut,
  BarChart3
} from 'lucide-react';
import { useState } from 'react';
import { Button } from './ui/button';
import { useShop } from '../contexts/ShopContext';
import { useAuth } from '../contexts/AuthContext';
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
} from './ui/alert-dialog';

interface NavItem {
  path: string;
  label: string;
  icon: React.ReactNode;
}

const navItems: NavItem[] = [
  { path: '/', label: 'Dashboard', icon: <LayoutDashboard className="w-5 h-5" /> },
  { path: '/orders', label: 'Orders', icon: <ShoppingCart className="w-5 h-5" /> },
  { path: '/products', label: 'Products', icon: <Package className="w-5 h-5" /> },
  { path: '/stock', label: 'Stock', icon: <BarChart3 className="w-5 h-5" /> },
  { path: '/customers', label: 'Customers', icon: <Users className="w-5 h-5" /> },
  { path: '/vendors', label: 'Vendors', icon: <Truck className="w-5 h-5" /> },
  { path: '/reports', label: 'Reports', icon: <FileText className="w-5 h-5" /> },
  { path: '/access', label: 'Access', icon: <Settings className="w-5 h-5" /> }
];

export function Layout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { shopData } = useShop();
  const { logout, user } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);

  // Format business type for display
  const formatBusinessType = (type: string | undefined) => {
    if (!type) return 'Management System';
    return type.split(' ').map(word =>
      word.charAt(0).toUpperCase() + word.slice(1)
    ).join(' ');
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Top Bar */}
      <motion.header
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        className="bg-white border-b border-slate-200 fixed top-0 left-0 right-0 z-40 shadow-sm"
      >
        <div className="flex items-center justify-between px-4 h-16">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="hidden md:flex"
            >
              <Menu className="w-5 h-5" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setMobileOpen(!mobileOpen)}
              className="md:hidden"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </Button>
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="flex items-center gap-2"
            >
              {user?.logo ? (
                <img 
                  src={`http://localhost:5000${user.logo}`} 
                  alt="Shop Logo" 
                  className="w-8 h-8 object-contain rounded-lg"
                />
              ) : (
                <div className="w-8 h-8 bg-[#4f46e5] rounded-lg flex items-center justify-center">
                  <Package className="w-5 h-5 text-white" />
                </div>
              )}
              <div className="flex flex-col">
                <h1 className="font-bold text-lg leading-tight">
                  {user?.shopName || shopData?.shopName || 'ShopManager'}
                </h1>
                <p className="text-xs text-slate-500">{formatBusinessType(user?.businessType || shopData?.businessType)}</p>
              </div>
            </motion.div>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex flex-col items-end">
              <span className="text-sm font-medium">{user?.ownerName || shopData?.ownerName || 'Admin'}</span>
              <span className="text-xs text-slate-500">{user?.email || shopData?.email || 'admin@shopmanager.com'}</span>
            </div>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="ghost" size="icon" className="text-slate-600 hover:text-red-600">
                  <LogOut className="w-5 h-5" />
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Logout Confirmation</AlertDialogTitle>
                  <AlertDialogDescription>
                    Are you sure you want to logout? You will need to sign in again to access the system.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={handleLogout}
                    className="bg-red-600 hover:bg-red-700"
                  >
                    Logout
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>
      </motion.header>

      {/* Mobile Sidebar Overlay */}
      {mobileOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <motion.aside
        initial={false}
        animate={{
          x: sidebarOpen || mobileOpen ? 0 : -280,
          opacity: sidebarOpen || mobileOpen ? 1 : 0
        }}
        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
        className={`fixed left-0 top-16 bottom-0 w-64 bg-white border-r border-slate-200 shadow-lg z-50 ${
          mobileOpen ? 'block md:hidden' : 'hidden md:block'
        }`}
      >
        <nav className="p-4 space-y-2 overflow-y-auto h-full">
          {navItems.map((item, index) => {
            const isActive = location.pathname === item.path;
            return (
              <motion.div
                key={item.path}
                initial={{ x: -50, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: index * 0.05 }}
              >
                <Link
                  to={item.path}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                    isActive
                      ? 'bg-[#4f46e5] text-white shadow-lg shadow-indigo-500/30'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {item.icon}
                  <span className="font-medium">{item.label}</span>
                  {isActive && (
                    <motion.div
                      layoutId="activeNav"
                      className="ml-auto w-1.5 h-1.5 bg-[#4f46e5] rounded-full"
                    />
                  )}
                </Link>
              </motion.div>
            );
          })}
        </nav>
      </motion.aside>

      {/* Main Content */}
      <main
        className={`pt-16 transition-all duration-300 ${
          sidebarOpen ? 'md:pl-64' : 'md:pl-0'
        }`}
      >
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="p-4 md:p-6"
        >
          <Outlet />
        </motion.div>
      </main>
    </div>
  );
}
