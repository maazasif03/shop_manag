import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export interface ShopData {
  shopName: string;
  ownerName: string;
  businessType: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
}

interface ShopContextType {
  shopData: ShopData | null;
  isSetupComplete: boolean;
  updateShopData: (data: ShopData) => void;
}

const ShopContext = createContext<ShopContextType | undefined>(undefined);

export function ShopProvider({ children }: { children: ReactNode }) {
  const [shopData, setShopData] = useState<ShopData | null>(null);
  const [isSetupComplete, setIsSetupComplete] = useState(false);

  useEffect(() => {
    // Load shop data from localStorage on mount
    const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
    const storedData = localStorage.getItem('shopData');

    if (isLoggedIn && storedData) {
      setShopData(JSON.parse(storedData));
      setIsSetupComplete(true);
    }
  }, []);

  const updateShopData = (data: ShopData) => {
    setShopData(data);
    setIsSetupComplete(true);
    localStorage.setItem('shopData', JSON.stringify(data));
    localStorage.setItem('shopSetupComplete', 'true');
  };

  return (
    <ShopContext.Provider value={{ shopData, isSetupComplete, updateShopData }}>
      {children}
    </ShopContext.Provider>
  );
}

export function useShop() {
  const context = useContext(ShopContext);
  if (context === undefined) {
    throw new Error('useShop must be used within a ShopProvider');
  }
  return context;
}
