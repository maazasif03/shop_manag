import { createHashRouter } from 'react-router';
import { Layout } from './components/Layout';
import Dashboard from './pages/Dashboard';
import Orders from './pages/Orders';
import CreateOrder from './pages/CreateOrder';
import Products from './pages/Products';
import Stock from './pages/Stock';
import Customers from './pages/Customers';
import Vendors from './pages/Vendors';
import Reports from './pages/Reports';
import Access from './pages/Access';
import NotFound from './pages/NotFound';
import Login from './pages/Login';
import Signup from './pages/Signup';

export const router = createHashRouter([
  {
    path: '/login',
    Component: Login
  },
  {
    path: '/signup',
    Component: Signup
  },
  {
    path: '/orders/create',
    Component: CreateOrder
  },
  {
    path: '/',
    Component: Layout,
    children: [
      { index: true, Component: Dashboard },
      { path: 'orders', Component: Orders },
      { path: 'products', Component: Products },
      { path: 'stock', Component: Stock },
      { path: 'customers', Component: Customers },
      { path: 'vendors', Component: Vendors },
      { path: 'reports', Component: Reports },
      { path: 'access', Component: Access },
      { path: '*', Component: NotFound }
    ]
  }
]);
