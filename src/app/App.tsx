import { RouterProvider } from 'react-router';
import { useEffect } from 'react';
import { router } from './routes';
import { Toaster } from './components/ui/sonner';
import { ShopProvider } from './contexts/ShopContext';
import { AuthProvider } from './contexts/AuthContext';

export default function App() {
  useEffect(() => {
    // Check authentication on initial load
    const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
    const hash = window.location.hash;

    // In Electron, we use HashRouter, so we check the hash for the current route
    if (!isLoggedIn && !hash.includes('#/login') && !hash.includes('#/signup')) {
      window.location.hash = '#/login';
    }
  }, []);

  return (
    <AuthProvider>
      <ShopProvider>
        <RouterProvider router={router} />
        <Toaster position="top-right" />
      </ShopProvider>
    </AuthProvider>
  );
}