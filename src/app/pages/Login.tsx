import { motion } from 'motion/react';
import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router';
import { Store, Mail, Lock, LogIn } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'sonner';

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [shopPhoto, setShopPhoto] = useState<string | null>(null);

  // Load shop photo from localStorage on mount
  useEffect(() => {
    const photo = localStorage.getItem('shopPhoto');
    if (photo) {
      setShopPhoto(`http://localhost:5000${photo}`);
    }
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email || !password) {
      toast.error('Please fill in all fields');
      return;
    }

    setIsLoading(true);

    const result = await login(email, password);

    if (result.success) {
      toast.success('Login successful!', {
        description: 'Welcome back!'
      });
      navigate('/');
    } else {
      toast.error('Login failed', {
        description: result.message || 'Invalid email or password'
      });
    }

    setIsLoading(false);
  };

  return (
    <div 
      className="min-h-screen bg-[#eef2ff] flex items-center justify-center p-4 relative"
      style={{
        backgroundImage: shopPhoto ? `url(${shopPhoto})` : 'none',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat'
      }}
    >
      {/* Dark overlay for better readability when background image is present */}
      {shopPhoto && (
        <div className="absolute inset-0 bg-black/50" />
      )}
      
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md relative z-10"
      >
        <Card className="shadow-2xl border-0">
          <CardHeader className="text-center pb-4">
            <motion.div
              initial={{ y: -20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="flex justify-center mb-4"
            >
              <div className="w-20 h-20 bg-[#4f46e5] rounded-2xl flex items-center justify-center">
                <Store className="w-10 h-10 text-white" />
              </div>
            </motion.div>
            <CardTitle className="text-3xl text-[#4f46e5]">
              Welcome Back
            </CardTitle>
            <CardDescription className="text-base mt-2">
              Sign in to your Shop Management System
            </CardDescription>
          </CardHeader>

          <CardContent className="pt-6">
            <form onSubmit={handleLogin} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="email" className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-[#4f46e5]" />
                  Email Address
                </Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-12"
                  autoComplete="email"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password" className="flex items-center gap-2">
                  <Lock className="w-4 h-4 text-[#4f46e5]" />
                  Password
                </Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="h-12"
                  autoComplete="current-password"
                />
              </div>

              <Button
                type="submit"
                disabled={isLoading}
                className="w-full h-12 bg-[#4f46e5] hover:bg-[#4338ca] text-base font-semibold"
              >
                {isLoading ? (
                  <span>Signing in...</span>
                ) : (
                  <>
                    <LogIn className="w-5 h-5 mr-2" />
                    Sign In
                  </>
                )}
              </Button>
            </form>

            <div className="mt-6 text-center">
              <p className="text-sm text-slate-600">
                Don't have an account?{' '}
                <Link
                  to="/signup"
                  className="text-[#4f46e5] hover:text-blue-700 font-medium hover:underline"
                >
                  Sign up here
                </Link>
              </p>
            </div>
          </CardContent>
        </Card>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="text-center text-slate-600 mt-6 text-sm"
        >
          Secure login with encrypted credentials
        </motion.p>
      </motion.div>
    </div>
  );
}
