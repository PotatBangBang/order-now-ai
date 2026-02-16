
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { MenuItem, Order, OrderStatus, OrderItem, OrderType, User, VendorProfile } from './types';
import { INITIAL_MENU } from './constants';

interface AppContextType {
  menu: MenuItem[];
  orders: Order[];
  cart: OrderItem[];
  currentUser: User | null;
  vendorProfile: VendorProfile | null;
  login: (user: User) => void;
  logout: () => void;
  updateVendorProfile: (profile: VendorProfile) => void;
  addToCart: (item: MenuItem) => void;
  updateCartQuantity: (itemId: string, delta: number) => void;
  clearCart: () => void;
  placeOrder: (orderType: OrderType, paymentMethod: 'UPI' | 'NET_BANKING', tableNumber?: string) => string; // Returns token
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  updateMenuItem: (updatedItem: MenuItem) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('ordernow_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [vendorProfile, setVendorProfile] = useState<VendorProfile | null>(() => {
    const saved = localStorage.getItem('ordernow_vendor_profile');
    return saved ? JSON.parse(saved) : {
      hotelName: "Grand Bistro",
      address: "123 Food Street, Bangalore, Karnataka, India",
      contactEmail: "contact@grandbistro.com"
    };
  });

  const [menu, setMenu] = useState<MenuItem[]>(() => {
    const saved = localStorage.getItem('ordernow_menu');
    // Fix: Removed the mapping since INITIAL_MENU now correctly implements the MenuItem interface
    return saved ? JSON.parse(saved) : INITIAL_MENU;
  });

  const [orders, setOrders] = useState<Order[]>(() => {
    const saved = localStorage.getItem('ordernow_orders');
    return saved ? JSON.parse(saved) : [];
  });

  const [cart, setCart] = useState<OrderItem[]>([]);

  useEffect(() => {
    localStorage.setItem('ordernow_user', JSON.stringify(currentUser));
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem('ordernow_vendor_profile', JSON.stringify(vendorProfile));
  }, [vendorProfile]);

  useEffect(() => {
    localStorage.setItem('ordernow_menu', JSON.stringify(menu));
  }, [menu]);

  useEffect(() => {
    localStorage.setItem('ordernow_orders', JSON.stringify(orders));
  }, [orders]);

  const login = (user: User) => setCurrentUser(user);
  const logout = () => setCurrentUser(null);
  const updateVendorProfile = (profile: VendorProfile) => setVendorProfile(profile);

  const addToCart = useCallback((item: MenuItem) => {
    if (!item.available) return;
    setCart(prev => {
      const existing = prev.find(i => i.itemId === item.id);
      const discountedPrice = item.price * (1 - (item.discountPercentage / 100));
      if (existing) {
        return prev.map(i => i.itemId === item.id ? { ...i, quantity: i.quantity + 1 } : i);
      }
      return [...prev, { 
        id: Math.random().toString(36).substr(2, 9), 
        itemId: item.id, 
        name: item.name, 
        price: discountedPrice, 
        quantity: 1 
      }];
    });
  }, []);

  const updateCartQuantity = useCallback((itemId: string, delta: number) => {
    setCart(prev => prev.map(i => {
      if (i.itemId === itemId) {
        const newQty = Math.max(0, i.quantity + delta);
        return { ...i, quantity: newQty };
      }
      return i;
    }).filter(i => i.quantity > 0));
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const placeOrder = useCallback((orderType: OrderType, paymentMethod: 'UPI' | 'NET_BANKING', tableNumber?: string) => {
    if (cart.length === 0 || !currentUser) return '';
    
    const token = Math.floor(100 + Math.random() * 900).toString(); // Generate simple 3-digit token
    const total = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0) * 1.05;
    
    const newOrder: Order = {
      id: `ORD-${Math.random().toString(36).substr(2, 5).toUpperCase()}`,
      tokenNumber: token,
      userId: currentUser.id,
      tableNumber,
      orderType,
      items: [...cart],
      status: OrderStatus.RECEIVED,
      timestamp: Date.now(),
      total,
      paymentMethod,
      paymentStatus: 'PAID'
    };
    
    setOrders(prev => [newOrder, ...prev]);
    setCart([]);
    
    const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3');
    audio.play().catch(() => {});
    
    return token;
  }, [cart, currentUser]);

  const updateOrderStatus = useCallback((orderId: string, status: OrderStatus) => {
    setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status } : o));
  }, []);

  const updateMenuItem = useCallback((updatedItem: MenuItem) => {
    setMenu(prev => prev.map(item => item.id === updatedItem.id ? updatedItem : item));
  }, []);

  return (
    <AppContext.Provider value={{
      menu, orders, cart, currentUser, vendorProfile, login, logout, updateVendorProfile,
      addToCart, updateCartQuantity, clearCart, placeOrder, updateOrderStatus, updateMenuItem
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within an AppProvider');
  return context;
};
