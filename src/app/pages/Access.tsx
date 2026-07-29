import { motion } from 'motion/react';
import { useState } from 'react';
import { Shield, Key, Lock, User, Database, Activity, Store, Phone, MapPin, Mail, Code, RefreshCw, Image, Upload, X } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Switch } from '../components/ui/switch';
import { Separator } from '../components/ui/separator';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'sonner';

export default function Access() {
  const { user, updateProfile, updatePassword } = useAuth();

  const [profileData, setProfileData] = useState({
    shopName: user?.shopName || '',
    ownerName: user?.ownerName || '',
    businessType: user?.businessType || '',
    email: user?.email || '',
    phone: user?.phone || '',
    address: user?.address || '',
    city: user?.city || '',
    state: user?.state || '',
    zipCode: user?.zipCode || ''
  });

  const [customBusinessType, setCustomBusinessType] = useState(
    user?.businessType && 
    !['Retail Store', 'Grocery Store', 'Electronics Shop', 'Clothing Store', 'Pharmacy', 'Bakery', 'Hardware Store', 'Book Store'].includes(user.businessType) 
      ? user.businessType 
      : ''
  );

  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  const [imageData, setImageData] = useState({
    shopPhoto: null as File | null,
    logo: null as File | null
  });

  const [imagePreviews, setImagePreviews] = useState({
    shopPhoto: user?.shopPhoto ? `http://localhost:5000${user.shopPhoto}` : null,
    logo: user?.logo ? `http://localhost:5000${user.logo}` : null
  });

  const [isUpdatingProfile, setIsUpdatingProfile] = useState(false);
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);
  const [isUpdatingImages, setIsUpdatingImages] = useState(false);
  const [updateStats, setUpdateStats] = useState({
    profileUpdates: 0,
    passwordUpdates: 0
  });

  const handleProfileUpdate = async () => {
    // If "Other" is selected, ensure custom business type is provided
    if (profileData.businessType === 'Other' && !customBusinessType.trim()) {
      toast.error('Please specify your business type');
      return;
    }

    setIsUpdatingProfile(true);
    
    // If "Other" is selected, use custom business type
    const businessTypeToSend = profileData.businessType === 'Other' ? customBusinessType : profileData.businessType;
    
    console.log('Updating profile with business type:', businessTypeToSend);
    
    const result = await updateProfile({
      ...profileData,
      businessType: businessTypeToSend
    });
    
    if (result.success) {
      setUpdateStats(prev => ({ ...prev, profileUpdates: prev.profileUpdates + 1 }));
      toast.success('Profile updated successfully!', {
        description: result.message || 'Your profile information has been saved.'
      });
    } else {
      toast.error('Profile update failed', {
        description: result.message || 'Please try again.'
      });
    }
    setIsUpdatingProfile(false);
  };

  const handlePasswordUpdate = async () => {
    if (!passwordData.currentPassword || !passwordData.newPassword || !passwordData.confirmPassword) {
      toast.error('Please fill in all password fields');
      return;
    }

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }

    if (passwordData.newPassword.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }

    setIsUpdatingPassword(true);
    const result = await updatePassword(passwordData.currentPassword, passwordData.newPassword);

    if (result.success) {
      setUpdateStats(prev => ({ ...prev, passwordUpdates: prev.passwordUpdates + 1 }));
      toast.success('Password updated successfully!');
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } else {
      toast.error('Password update failed', {
        description: result.message
      });
    }
    setIsUpdatingPassword(false);
  };

  const handleFileChange = (field: 'shopPhoto' | 'logo', file: File | null) => {
    setImageData(prev => ({ ...prev, [field]: file }));
    
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreviews(prev => ({ ...prev, [field]: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveImage = (field: 'shopPhoto' | 'logo') => {
    setImageData(prev => ({ ...prev, [field]: null }));
    setImagePreviews(prev => ({ ...prev, [field]: null }));
  };

  const handleImageUpdate = async () => {
    if (!imageData.shopPhoto && !imageData.logo) {
      toast.error('Please select at least one image to update');
      return;
    }

    setIsUpdatingImages(true);
    
    try {
      const formData = new FormData();
      if (imageData.shopPhoto) {
        formData.append('shopPhoto', imageData.shopPhoto);
      }
      if (imageData.logo) {
        formData.append('logo', imageData.logo);
      }

      // Call the update profile API with FormData
      const response = await fetch('http://localhost:5000/api/auth/profile/images', {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: formData
      });

      const result = await response.json();

      if (result.success) {
        // Update localStorage with new image URLs
        if (result.data.shopPhoto) {
          localStorage.setItem('shopPhoto', result.data.shopPhoto);
        }
        
        // Update user data in localStorage
        const userData = JSON.parse(localStorage.getItem('userData') || '{}');
        if (result.data.shopPhoto) userData.shopPhoto = result.data.shopPhoto;
        if (result.data.logo) userData.logo = result.data.logo;
        localStorage.setItem('userData', JSON.stringify(userData));

        toast.success('Images updated successfully!');
        setImageData({ shopPhoto: null, logo: null });
        
        // Reload page to show updated images
        setTimeout(() => window.location.reload(), 1000);
      } else {
        toast.error('Image update failed', {
          description: result.message
        });
      }
    } catch (error) {
      toast.error('Failed to update images');
    }

    setIsUpdatingImages(false);
  };

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        className="flex flex-col gap-2"
      >
        <h2 className="text-3xl font-bold text-[#4f46e5]">
          Profile & Settings
        </h2>
        <p className="text-slate-600">Manage your account, security settings, and preferences</p>
      </motion.div>

      {/* Shop & Personal Profile */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-[#4f46e5] flex items-center justify-center">
                <User className="w-6 h-6 text-white" />
              </div>
              <div>
                <CardTitle>Profile Information</CardTitle>
                <CardDescription>Manage your shop and personal details</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-4">
              <h4 className="font-semibold flex items-center gap-2">
                <Store className="w-4 h-4" />
                Shop Details
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 ml-6">
                <div className="space-y-2">
                  <Label htmlFor="shopName">Shop Name</Label>
                  <Input
                    id="shopName"
                    autoComplete="organization"
                    value={profileData.shopName}
                    onChange={(e) => setProfileData({ ...profileData, shopName: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="businessType">Business Type</Label>
                  <Select
                    value={profileData.businessType}
                    onValueChange={(value) => {
                      setProfileData({ ...profileData, businessType: value });
                      if (value !== 'Other') {
                        setCustomBusinessType('');
                      }
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue />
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
                  {profileData.businessType === 'Other' && (
                    <Input
                      placeholder="Enter your business type"
                      value={customBusinessType}
                      onChange={(e) => setCustomBusinessType(e.target.value)}
                      className="mt-2"
                    />
                  )}
                </div>
              </div>
            </div>

            <Separator />

            <div className="space-y-4">
              <h4 className="font-semibold flex items-center gap-2">
                <User className="w-4 h-4" />
                Personal Information
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 ml-6">
                <div className="space-y-2">
                  <Label htmlFor="ownerName">Owner Name</Label>
                  <Input
                    id="ownerName"
                    autoComplete="name"
                    value={profileData.ownerName}
                    onChange={(e) => setProfileData({ ...profileData, ownerName: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email" className="flex items-center gap-2">
                    <Mail className="w-3 h-3" />
                    Email Address
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    autoComplete="email"
                    value={profileData.email}
                    onChange={(e) => setProfileData({ ...profileData, email: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone" className="flex items-center gap-2">
                    <Phone className="w-3 h-3" />
                    Phone Number
                  </Label>
                  <Input
                    id="phone"
                    autoComplete="tel"
                    value={profileData.phone}
                    onChange={(e) => setProfileData({ ...profileData, phone: e.target.value })}
                  />
                </div>
              </div>
            </div>

            <Separator />

            <div className="space-y-4">
              <h4 className="font-semibold flex items-center gap-2">
                <MapPin className="w-4 h-4" />
                Location
              </h4>
              <div className="grid grid-cols-1 gap-4 ml-6">
                <div className="space-y-2">
                  <Label htmlFor="address">Address</Label>
                  <Input
                    id="address"
                    autoComplete="street-address"
                    value={profileData.address}
                    onChange={(e) => setProfileData({ ...profileData, address: e.target.value })}
                  />
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="city">City</Label>
                    <Input
                      id="city"
                      autoComplete="off"
                      value={profileData.city}
                      onChange={(e) => setProfileData({ ...profileData, city: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="state">State</Label>
                    <Input
                      id="state"
                      autoComplete="off"
                      value={profileData.state}
                      onChange={(e) => setProfileData({ ...profileData, state: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="zipCode">ZIP Code</Label>
                    <Input
                      id="zipCode"
                      autoComplete="off"
                      value={profileData.zipCode}
                      onChange={(e) => setProfileData({ ...profileData, zipCode: e.target.value })}
                    />
                  </div>
                </div>
              </div>
            </div>

            <Separator />

            <div className="flex justify-end">
              <Button
                onClick={handleProfileUpdate}
                disabled={isUpdatingProfile}
                className="bg-[#4f46e5] hover:bg-[#4338ca]"
              >
                {isUpdatingProfile ? 'Saving...' : 'Save Profile Changes'}
              </Button>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Shop Images */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
      >
        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-[#4f46e5] flex items-center justify-center">
                <Image className="w-6 h-6 text-white" />
              </div>
              <div>
                <CardTitle>Shop Images</CardTitle>
                <CardDescription>Manage your shop photo and logo</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Shop Photo */}
              <div className="space-y-3">
                <Label className="flex items-center gap-2">
                  <Image className="w-4 h-4" />
                  Shop Photo (Background)
                </Label>
                <div className="border-2 border-dashed border-slate-300 rounded-lg p-4">
                  {imagePreviews.shopPhoto ? (
                    <div className="relative">
                      <img 
                        src={imagePreviews.shopPhoto} 
                        alt="Shop Photo" 
                        className="w-full h-48 object-cover rounded-lg"
                      />
                      <Button
                        variant="destructive"
                        size="icon"
                        className="absolute top-2 right-2"
                        onClick={() => handleRemoveImage('shopPhoto')}
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <Image className="w-12 h-12 mx-auto text-slate-400 mb-2" />
                      <p className="text-sm text-slate-500">No shop photo uploaded</p>
                    </div>
                  )}
                  <Input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleFileChange('shopPhoto', e.target.files?.[0] || null)}
                    className="mt-3"
                  />
                </div>
              </div>

              {/* Logo */}
              <div className="space-y-3">
                <Label className="flex items-center gap-2">
                  <Upload className="w-4 h-4" />
                  Logo (Header)
                </Label>
                <div className="border-2 border-dashed border-slate-300 rounded-lg p-4">
                  {imagePreviews.logo ? (
                    <div className="relative">
                      <img 
                        src={imagePreviews.logo} 
                        alt="Logo" 
                        className="w-full h-48 object-contain rounded-lg bg-slate-50"
                      />
                      <Button
                        variant="destructive"
                        size="icon"
                        className="absolute top-2 right-2"
                        onClick={() => handleRemoveImage('logo')}
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <Upload className="w-12 h-12 mx-auto text-slate-400 mb-2" />
                      <p className="text-sm text-slate-500">No logo uploaded</p>
                    </div>
                  )}
                  <Input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleFileChange('logo', e.target.files?.[0] || null)}
                    className="mt-3"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end">
              <Button
                onClick={handleImageUpdate}
                disabled={isUpdatingImages || (!imageData.shopPhoto && !imageData.logo)}
                className="bg-[#4f46e5] hover:bg-[#4338ca]"
              >
                {isUpdatingImages ? 'Updating...' : 'Update Images'}
              </Button>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Security Settings */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-[#4f46e5] flex items-center justify-center">
                <Shield className="w-6 h-6 text-white" />
              </div>
              <div>
                <CardTitle>Security Settings</CardTitle>
                <CardDescription>Manage security and authentication settings</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-4">
              <h4 className="font-semibold flex items-center gap-2">
                <Key className="w-4 h-4" />
                Change Password
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 ml-6">
                <div className="space-y-2">
                  <Label htmlFor="current-password">Current Password</Label>
                  <Input
                    id="current-password"
                    type="password"
                    placeholder="••••••••"
                    autoComplete="current-password"
                    value={passwordData.currentPassword}
                    onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="new-password">New Password</Label>
                  <Input
                    id="new-password"
                    type="password"
                    placeholder="••••••••"
                    autoComplete="new-password"
                    value={passwordData.newPassword}
                    onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="confirm-password">Confirm New Password</Label>
                  <Input
                    id="confirm-password"
                    type="password"
                    placeholder="••••••••"
                    autoComplete="new-password"
                    value={passwordData.confirmPassword}
                    onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                  />
                </div>
              </div>
              <div className="ml-6">
                <Button
                  onClick={handlePasswordUpdate}
                  disabled={isUpdatingPassword}
                  variant="outline"
                  className="mt-2"
                >
                  {isUpdatingPassword ? 'Updating...' : 'Update Password'}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* System Info */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-[#4f46e5] flex items-center justify-center">
                <Database className="w-6 h-6 text-white" />
              </div>
              <div>
                <CardTitle>System Information</CardTitle>
                <CardDescription>View system status and information</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {/* Developer Info */}
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#4f46e5]/10 flex items-center justify-center">
                  <Code className="w-5 h-5 text-[#4f46e5]" />
                </div>
                <div>
                  <p className="text-sm text-slate-600">Developed by</p>
                  <p className="font-semibold text-slate-800">MindSpire Software House</p>
                </div>
              </div>

              <Separator />

              {/* Update Statistics */}
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#4f46e5]/10 flex items-center justify-center">
                  <RefreshCw className="w-5 h-5 text-[#4f46e5]" />
                </div>
                <div>
                  <p className="text-sm text-slate-600">Profile/Password Updates</p>
                  <p className="font-semibold text-slate-800">
                    {updateStats.profileUpdates + updateStats.passwordUpdates} times
                  </p>
                </div>
              </div>

              <Separator />

              {/* Database Status */}
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
                  <Database className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <p className="text-sm text-slate-600">Database Status</p>
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-green-500"></span>
                    <span className="font-semibold text-green-600">Connected</span>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
