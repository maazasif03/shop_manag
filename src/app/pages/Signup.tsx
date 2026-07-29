import { motion } from 'motion/react';
import { useState } from 'react';
import { useNavigate, Link } from 'react-router';
import { Store, User, MapPin, Phone, Mail, Building2, Lock, Key, UserPlus, Image, Upload } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'sonner';

export default function Signup() {
  const navigate = useNavigate();
  const { signup } = useAuth();
  const [step, setStep] = useState(1);
  const [adminKeyVerified, setAdminKeyVerified] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [shopPhotoPreview, setShopPhotoPreview] = useState<string | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [customBusinessType, setCustomBusinessType] = useState('');
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    adminKey: '',
    shopName: '',
    ownerName: '',
    businessType: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    zipCode: '',
    shopPhoto: null as File | null,
    logo: null as File | null
  });

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleFileChange = (field: 'shopPhoto' | 'logo', file: File | null) => {
    setFormData(prev => ({ ...prev, [field]: file }));
    
    // Create preview
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (field === 'shopPhoto') {
          setShopPhotoPreview(reader.result as string);
        } else {
          setLogoPreview(reader.result as string);
        }
      };
      reader.readAsDataURL(file);
    } else {
      if (field === 'shopPhoto') {
        setShopPhotoPreview(null);
      } else {
        setLogoPreview(null);
      }
    }
  };

  const handleStep1Next = () => {
    if (!formData.adminKey) {
      toast.error('Please enter the admin key');
      return;
    }

    if (formData.adminKey !== 'ADMIN2026') {
      toast.error('Invalid admin key');
      return;
    }

    setAdminKeyVerified(true);
    setStep(2);
  };

  const handleStep2Next = () => {
    if (!formData.email || !formData.password || !formData.confirmPassword) {
      toast.error('Please fill in all required fields');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    if (formData.password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }

    setStep(3);
  };

  const handleComplete = async () => {
    if (!formData.shopName || !formData.ownerName || !formData.businessType || !formData.phone || !formData.address) {
      toast.error('Please fill in all required fields');
      return;
    }

    // If "Other" is selected, ensure custom business type is provided
    if (formData.businessType === 'Other' && !customBusinessType.trim()) {
      toast.error('Please specify your business type');
      return;
    }

    setIsSubmitting(true);

    // Create FormData for file upload
    const formDataToSend = new FormData();
    formDataToSend.append('email', formData.email);
    formDataToSend.append('password', formData.password);
    formDataToSend.append('adminKey', formData.adminKey);
    formDataToSend.append('shopName', formData.shopName);
    formDataToSend.append('ownerName', formData.ownerName);
    formDataToSend.append('businessType', formData.businessType === 'Other' ? customBusinessType : formData.businessType);
    formDataToSend.append('phone', formData.phone);
    formDataToSend.append('address', formData.address);
    formDataToSend.append('city', formData.city);
    formDataToSend.append('state', formData.state);
    formDataToSend.append('zipCode', formData.zipCode);
    
    if (formData.shopPhoto) {
      formDataToSend.append('shopPhoto', formData.shopPhoto);
    }
    if (formData.logo) {
      formDataToSend.append('logo', formData.logo);
    }

    const result = await signup(formDataToSend);

    if (result.success) {
      toast.success('Account created successfully!', {
        description: `Welcome to ${formData.shopName}!`
      });
      navigate('/');
    } else {
      toast.error('Signup failed', {
        description: result.message
      });
      // Don't reset to step 1, stay on current step so user can see the error
      // Only go back to step 1 if admin key was invalid
      if (result.message?.toLowerCase().includes('admin key')) {
        setStep(1);
      }
    }

    setIsSubmitting(false);
  };

  return (
    <div className="min-h-screen bg-[#eef2ff] flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-2xl"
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
              Create Your Account
            </CardTitle>
            <CardDescription className="text-base mt-2">
              {step === 1 ? 'Enter admin key to get started' : 'Set up your shop account'}
            </CardDescription>
          </CardHeader>

          <CardContent className="pt-6">
            {/* Progress Indicator - Hidden on Step 1 */}
            {step > 1 && (
              <div className="flex items-center justify-center mb-8">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-[#4f46e5] text-white flex items-center justify-center">
                    <Key className="w-4 h-4" />
                  </div>
                  <div className={`w-20 h-1 ${step >= 2 ? 'bg-[#4f46e5]' : 'bg-slate-200'}`} />
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      step >= 2
                        ? 'bg-[#4f46e5] text-white'
                        : 'bg-slate-200 text-slate-500'
                    }`}
                  >
                    <User className="w-4 h-4" />
                  </div>
                  <div className={`w-20 h-1 ${step >= 3 ? 'bg-[#4f46e5]' : 'bg-slate-200'}`} />
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      step >= 3
                        ? 'bg-[#4f46e5] text-white'
                        : 'bg-slate-200 text-slate-500'
                    }`}
                  >
                    <Store className="w-4 h-4" />
                  </div>
                </div>
              </div>
            )}

            {/* Step 1: Admin Key Only */}
            {step === 1 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-6"
              >
                <div className="text-center space-y-2 mb-6">
                  <div className="w-16 h-16 bg-[#4f46e5]/10 rounded-full flex items-center justify-center mx-auto">
                    <Key className="w-8 h-8 text-[#4f46e5]" />
                  </div>
                  <h3 className="text-xl font-semibold text-slate-800">Admin Verification</h3>
                  <p className="text-sm text-slate-500">Enter the admin key to create an account</p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="adminKey" className="flex items-center gap-2">
                    <Key className="w-4 h-4 text-[#4f46e5]" />
                    Admin Key *
                  </Label>
                  <Input
                    id="adminKey"
                    type="password"
                    placeholder="Enter admin key"
                    value={formData.adminKey}
                    onChange={(e) => handleInputChange('adminKey', e.target.value)}
                    className="h-12 text-center text-lg tracking-widest"
                    autoComplete="off"
                    onKeyDown={(e) => e.key === 'Enter' && handleStep1Next()}
                  />
                </div>

                <Button
                  onClick={handleStep1Next}
                  className="w-full h-12 bg-[#4f46e5] hover:bg-[#4338ca] text-base"
                >
                  Verify & Continue
                </Button>
              </motion.div>
            )}

            {/* Step 2: Account Credentials */}
            {step === 2 && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <h3 className="text-xl font-semibold text-slate-800 mb-4">Account Credentials</h3>

                <div className="space-y-2">
                  <Label htmlFor="email" className="flex items-center gap-2">
                    <Mail className="w-4 h-4 text-[#4f46e5]" />
                    Email Address *
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="Enter your email"
                    value={formData.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    className="h-12"
                    autoComplete="email"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password" className="flex items-center gap-2">
                    <Lock className="w-4 h-4 text-[#4f46e5]" />
                    Password *
                  </Label>
                  <Input
                    id="password"
                    type="password"
                    placeholder="Create a password (min. 6 characters)"
                    value={formData.password}
                    onChange={(e) => handleInputChange('password', e.target.value)}
                    className="h-12"
                    autoComplete="new-password"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="confirmPassword" className="flex items-center gap-2">
                    <Lock className="w-4 h-4 text-[#4f46e5]" />
                    Confirm Password *
                  </Label>
                  <Input
                    id="confirmPassword"
                    type="password"
                    placeholder="Re-enter your password"
                    value={formData.confirmPassword}
                    onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
                    className="h-12"
                    autoComplete="new-password"
                  />
                </div>

                <div className="flex gap-4 pt-4">
                  <Button
                    variant="outline"
                    onClick={() => setStep(1)}
                    className="flex-1 h-12"
                  >
                    Back
                  </Button>
                  <Button
                    onClick={handleStep2Next}
                    className="flex-1 h-12 bg-[#4f46e5] hover:bg-[#4338ca] text-base"
                  >
                    Continue
                  </Button>
                </div>
              </motion.div>
            )}

            {/* Step 3: Shop & Contact Information */}
            {step === 3 && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-5"
              >
                <h3 className="text-xl font-semibold text-slate-800 mb-4">Shop Details</h3>

                <div className="space-y-2">
                  <Label htmlFor="shopName" className="flex items-center gap-2">
                    <Store className="w-4 h-4 text-[#4f46e5]" />
                    Shop Name *
                  </Label>
                  <Input
                    id="shopName"
                    placeholder="Enter your shop name"
                    value={formData.shopName}
                    onChange={(e) => handleInputChange('shopName', e.target.value)}
                    className="h-12"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="ownerName" className="flex items-center gap-2">
                      <User className="w-4 h-4 text-[#4f46e5]" />
                      Owner Name *
                    </Label>
                    <Input
                      id="ownerName"
                      placeholder="Owner's name"
                      value={formData.ownerName}
                      onChange={(e) => handleInputChange('ownerName', e.target.value)}
                      className="h-12"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="businessType" className="flex items-center gap-2">
                      <Building2 className="w-4 h-4 text-[#4f46e5]" />
                      Business Type *
                    </Label>
                    <Select value={formData.businessType} onValueChange={(value) => handleInputChange('businessType', value)}>
                      <SelectTrigger className="h-12">
                        <SelectValue placeholder="Select type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Retail Store">Retail Store</SelectItem>
                        <SelectItem value="Grocery Store">Grocery Store</SelectItem>
                        <SelectItem value="Electronics Shop">Electronics Shop</SelectItem>
                        <SelectItem value="Clothing Store">Clothing Store</SelectItem>
                        <SelectItem value="Pharmacy">Pharmacy</SelectItem>
                        <SelectItem value="Bakery">Bakery</SelectItem>
                        <SelectItem value="Hardware Store">Hardware Store</SelectItem>
                        <SelectItem value="Book Store">Book Store</SelectItem>
                        <SelectItem value="Other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                    {formData.businessType === 'Other' && (
                      <Input
                        placeholder="Enter your business type"
                        value={customBusinessType}
                        onChange={(e) => setCustomBusinessType(e.target.value)}
                        className="h-12 mt-2"
                      />
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phone" className="flex items-center gap-2">
                    <Phone className="w-4 h-4 text-[#4f46e5]" />
                    Phone *
                  </Label>
                  <Input
                    id="phone"
                    type="tel"
                    placeholder="+1 (555) 123-4567"
                    value={formData.phone}
                    onChange={(e) => handleInputChange('phone', e.target.value)}
                    className="h-12"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="address" className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-[#4f46e5]" />
                    Address *
                  </Label>
                  <Input
                    id="address"
                    placeholder="Street address"
                    value={formData.address}
                    onChange={(e) => handleInputChange('address', e.target.value)}
                    className="h-12"
                  />
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="city">City</Label>
                    <Input
                      id="city"
                      placeholder="City"
                      value={formData.city}
                      onChange={(e) => handleInputChange('city', e.target.value)}
                      className="h-12"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="state">State</Label>
                    <Input
                      id="state"
                      placeholder="State"
                      value={formData.state}
                      onChange={(e) => handleInputChange('state', e.target.value)}
                      className="h-12"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="zipCode">ZIP</Label>
                    <Input
                      id="zipCode"
                      placeholder="12345"
                      value={formData.zipCode}
                      onChange={(e) => handleInputChange('zipCode', e.target.value)}
                      className="h-12"
                    />
                  </div>
                </div>

                {/* Optional: Shop Photo and Logo Upload */}
                <div className="grid grid-cols-2 gap-4 pt-4">
                  <div className="space-y-2">
                    <Label htmlFor="shopPhoto" className="flex items-center gap-2">
                      <Image className="w-4 h-4 text-[#4f46e5]" />
                      Shop Photo (Optional)
                    </Label>
                    <div className="relative">
                      <Input
                        id="shopPhoto"
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleFileChange('shopPhoto', e.target.files?.[0] || null)}
                        className="h-12 cursor-pointer"
                      />
                      {shopPhotoPreview && (
                        <div className="mt-2 rounded-lg overflow-hidden border-2 border-slate-200">
                          <img src={shopPhotoPreview} alt="Shop Photo Preview" className="w-full h-32 object-cover" />
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="logo" className="flex items-center gap-2">
                      <Upload className="w-4 h-4 text-[#4f46e5]" />
                      Logo (Optional)
                    </Label>
                    <div className="relative">
                      <Input
                        id="logo"
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleFileChange('logo', e.target.files?.[0] || null)}
                        className="h-12 cursor-pointer"
                      />
                      {logoPreview && (
                        <div className="mt-2 rounded-lg overflow-hidden border-2 border-slate-200">
                          <img src={logoPreview} alt="Logo Preview" className="w-full h-32 object-contain bg-slate-50" />
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex gap-4 pt-4">
                  <Button
                    variant="outline"
                    onClick={() => setStep(2)}
                    className="flex-1 h-12"
                  >
                    Back
                  </Button>
                  <Button
                    onClick={handleComplete}
                    disabled={isSubmitting}
                    className="flex-1 h-12 bg-[#4f46e5] hover:bg-[#4338ca] text-base"
                  >
                    {isSubmitting ? (
                      <span>Creating...</span>
                    ) : (
                      <>
                        <UserPlus className="w-4 h-4 mr-2" />
                        Create Account
                      </>
                    )}
                  </Button>
                </div>
              </motion.div>
            )}

            <div className="mt-6 text-center">
              <p className="text-sm text-slate-600">
                Already have an account?{' '}
                <Link
                  to="/login"
                  className="text-[#4f46e5] hover:text-[#4338ca] font-medium hover:underline"
                >
                  Sign in here
                </Link>
              </p>
            </div>
          </CardContent>
        </Card>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="text-center text-slate-600 mt-6"
        >
          All fields marked with * are required
        </motion.p>
      </motion.div>
    </div>
  );
}
