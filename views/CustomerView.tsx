
import React, { useState, useMemo } from 'react';
import { useApp } from '../AppContext';
import { CATEGORIES } from '../constants';
import { OrderStatus, OrderType } from '../types';
import { Container, Badge, Card } from '../components/Layout';
import { getSmartAssistantResponse } from '../services/geminiService';

const CustomerView: React.FC = () => {
  const { menu, cart, addToCart, updateCartQuantity, placeOrder, orders, currentUser, login, logout } = useApp();
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [search, setSearch] = useState('');
  const [showCart, setShowCart] = useState(false);
  const [orderType, setOrderType] = useState<OrderType>('DINE_IN');
  const [paymentMode, setPaymentMode] = useState<'UPI' | 'NET_BANKING'>('UPI');
  const [isPaying, setIsPaying] = useState(false);
  const [lastToken, setLastToken] = useState<string | null>(null);
  
  // Auth Form State
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authForm, setAuthForm] = useState({ name: '', phone: '' });

  const [aiInput, setAiInput] = useState('');
  const [aiResponse, setAiResponse] = useState<string | null>(null);
  const [isAiLoading, setIsAiLoading] = useState(false);

  const filteredMenu = useMemo(() => {
    return menu.filter(item => 
      (activeCategory === 'All' || item.category === activeCategory) &&
      (item.name.toLowerCase().includes(search.toLowerCase()) || item.description.toLowerCase().includes(search.toLowerCase()))
    );
  }, [menu, activeCategory, search]);

  const activeOrders = useMemo(() => orders.filter(o => o.status !== OrderStatus.PAID && o.status !== OrderStatus.SERVED), [orders]);
  const cartTotal = useMemo(() => cart.reduce((acc, i) => acc + i.price * i.quantity, 0), [cart]);

  const handleCheckoutClick = () => {
    if (!currentUser) {
      setShowAuthModal(true);
    } else {
      setShowCart(true);
    }
  };

  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    login({ id: Date.now().toString(), name: authForm.name, phone: authForm.phone, role: 'CUSTOMER' });
    setShowAuthModal(false);
    setShowCart(true);
  };

  const handlePayment = () => {
    setIsPaying(true);
    setTimeout(() => {
      const token = placeOrder(orderType, paymentMode, orderType === 'DINE_IN' ? '04' : undefined);
      setLastToken(token);
      setIsPaying(false);
      setShowCart(false);
    }, 1500);
  };

  const handleAiAsk = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiInput.trim()) return;
    setIsAiLoading(true);
    try {
      const resp = await getSmartAssistantResponse(aiInput, menu, addToCart);
      setAiResponse(resp || "I couldn't quite catch that.");
    } catch (err) {
      setAiResponse("AI service is busy. Try again!");
    } finally {
      setIsAiLoading(false);
      setAiInput('');
    }
  };

  return (
    <div className="pb-24 pt-4 min-h-screen bg-slate-50">
      <Container>
        {/* User Status Bar */}
        <div className="flex justify-between items-center mb-4 bg-white p-2 rounded-lg shadow-sm border border-slate-100">
          {currentUser ? (
            <div className="flex items-center gap-2 px-2">
              <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold text-xs">
                {currentUser.name[0]}
              </div>
              <span className="text-sm font-medium text-slate-700">Hi, {currentUser.name}</span>
              <button onClick={logout} className="text-[10px] text-slate-400 hover:text-red-500 underline ml-2">Logout</button>
            </div>
          ) : (
            <button 
              onClick={() => setShowAuthModal(true)}
              className="text-sm font-bold text-indigo-600 px-2"
            >
              Sign in to track orders
            </button>
          )}
          <Badge color="yellow">Offers Available!</Badge>
        </div>

        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">OrderNow</h1>
            <p className="text-sm text-slate-500">Grand Bistro • Open Now</p>
          </div>
          <button 
            onClick={handleCheckoutClick}
            className="relative p-3 bg-white rounded-full shadow-md border border-slate-200"
          >
            🛒
            {cart.length > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] w-5 h-5 flex items-center justify-center rounded-full font-bold">
                {cart.reduce((a, b) => a + b.quantity, 0)}
              </span>
            )}
          </button>
        </div>

        {/* Successful Order Token Display */}
        {lastToken && (
          <Card className="mb-8 p-6 bg-green-50 border-green-200 text-center animate-bounce">
            <h3 className="text-green-800 font-bold mb-1">Order Confirmed!</h3>
            <p className="text-slate-500 text-xs mb-3">Please show this token at the counter</p>
            <div className="text-4xl font-extrabold text-green-700 tracking-widest">#{lastToken}</div>
            <button onClick={() => setLastToken(null)} className="mt-4 text-xs text-green-600 font-bold uppercase">Dismiss</button>
          </Card>
        )}

        {/* Search & Categories */}
        <div className="mb-8">
          <input 
            type="text" 
            placeholder="What are you craving?" 
            className="w-full p-4 rounded-2xl border-none bg-white shadow-xl shadow-slate-200/50 mb-6"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <div className="flex gap-3 overflow-x-auto pb-2 no-scrollbar">
            <button onClick={() => setActiveCategory('All')} className={`px-5 py-2.5 rounded-full whitespace-nowrap text-sm font-bold transition-all ${activeCategory === 'All' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200' : 'bg-white text-slate-500 border border-slate-100'}`}>All</button>
            {CATEGORIES.map(cat => (
              <button key={cat.id} onClick={() => setActiveCategory(cat.name)} className={`px-5 py-2.5 rounded-full whitespace-nowrap text-sm font-bold transition-all ${activeCategory === cat.name ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200' : 'bg-white text-slate-500 border border-slate-100'}`}>{cat.icon} {cat.name}</button>
            ))}
          </div>
        </div>

        {/* Menu Items */}
        <div className="grid grid-cols-1 gap-4">
          {filteredMenu.map(item => (
            <div key={item.id} className="bg-white rounded-3xl p-4 flex gap-4 shadow-sm border border-slate-100">
              <div className="relative w-28 h-28 flex-shrink-0">
                <img src={item.image} alt={item.name} className="w-full h-full object-cover rounded-2xl" />
                {item.discountPercentage > 0 && (
                  <span className="absolute top-0 left-0 bg-red-500 text-white text-[10px] font-bold px-2 py-1 rounded-br-xl rounded-tl-xl">{item.discountPercentage}% OFF</span>
                )}
              </div>
              <div className="flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-1.5 mb-1">
                    <div className={`w-3 h-3 border flex items-center justify-center ${item.isVeg ? 'border-green-600' : 'border-red-600'}`}>
                      <div className={`w-1.5 h-1.5 rounded-full ${item.isVeg ? 'bg-green-600' : 'bg-red-600'}`} />
                    </div>
                    <h3 className="font-bold text-slate-800 text-base">{item.name}</h3>
                  </div>
                  <p className="text-[11px] text-slate-400 line-clamp-2">{item.description}</p>
                </div>
                <div className="flex justify-between items-end">
                  <div className="flex flex-col">
                    {item.discountPercentage > 0 && (
                      <span className="text-[10px] text-slate-400 line-through">₹{item.price * 80}</span>
                    )}
                    <span className="font-extrabold text-indigo-600">₹{(item.price * (1 - item.discountPercentage/100) * 80).toFixed(0)}</span>
                  </div>
                  <button onClick={() => addToCart(item)} className="bg-white border-2 border-slate-100 text-green-600 px-6 py-1 rounded-xl text-xs font-black shadow-sm hover:border-green-100 transition-colors">ADD</button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Live Tracking */}
        {activeOrders.length > 0 && (
          <div className="mt-12 space-y-4">
            <h2 className="text-lg font-black text-slate-800">Your Active Orders</h2>
            {activeOrders.map(order => (
              <Card key={order.id} className="p-4 border-l-8 border-l-indigo-600">
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{order.orderType}</span>
                    <h4 className="font-black text-2xl text-indigo-700">#{order.tokenNumber}</h4>
                  </div>
                  <Badge color="blue">{order.status}</Badge>
                </div>
                <div className="mt-3 text-xs text-slate-500 flex justify-between items-center">
                   <span>{order.items.length} items • ₹{order.total * 80}</span>
                   <span className="animate-pulse-slow text-indigo-500 font-bold">● Tracking...</span>
                </div>
              </Card>
            ))}
          </div>
        )}
      </Container>

      {/* Login Modal */}
      {showAuthModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-md" onClick={() => setShowAuthModal(false)} />
          <form onSubmit={handleAuthSubmit} className="relative bg-white w-full max-w-sm rounded-[32px] p-8 shadow-2xl">
            <h2 className="text-2xl font-black mb-2">Create Account</h2>
            <p className="text-slate-500 text-sm mb-8">Sign in to pay and track your token numbers.</p>
            <div className="space-y-4">
              <input 
                required type="text" placeholder="Full Name" 
                className="w-full p-4 bg-slate-50 rounded-2xl border-none outline-none focus:ring-2 focus:ring-indigo-600"
                value={authForm.name} onChange={e => setAuthForm({...authForm, name: e.target.value})}
              />
              <input 
                required type="tel" placeholder="Mobile Number" 
                className="w-full p-4 bg-slate-50 rounded-2xl border-none outline-none focus:ring-2 focus:ring-indigo-600"
                value={authForm.phone} onChange={e => setAuthForm({...authForm, phone: e.target.value})}
              />
            </div>
            <button type="submit" className="w-full mt-8 bg-indigo-600 text-white py-4 rounded-2xl font-bold shadow-xl shadow-indigo-200">
              Continue to Payment
            </button>
          </form>
        </div>
      )}

      {/* Cart & Payment Drawer */}
      {showCart && (
        <div className="fixed inset-0 z-[100] flex justify-end">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setShowCart(false)} />
          <div className="relative w-full max-w-md bg-white h-full shadow-2xl flex flex-col animate-in slide-in-from-right duration-300 rounded-l-[40px]">
            <div className="p-8 flex justify-between items-center">
              <h2 className="text-2xl font-black">Checkout</h2>
              <button onClick={() => setShowCart(false)} className="text-slate-300">✕</button>
            </div>
            
            <div className="flex-1 overflow-y-auto px-8 space-y-6">
               <div className="flex gap-2 p-1 bg-slate-100 rounded-2xl">
                 <button onClick={() => setOrderType('DINE_IN')} className={`flex-1 py-3 rounded-xl text-xs font-bold transition-all ${orderType === 'DINE_IN' ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-400'}`}>Dine-in</button>
                 <button onClick={() => setOrderType('TAKEAWAY')} className={`flex-1 py-3 rounded-xl text-xs font-bold transition-all ${orderType === 'TAKEAWAY' ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-400'}`}>Takeaway</button>
               </div>

               <div className="space-y-4">
                 <h4 className="text-xs font-black uppercase text-slate-400">Your Items</h4>
                 {cart.map(item => (
                   <div key={item.itemId} className="flex justify-between items-center bg-slate-50 p-3 rounded-2xl">
                     <div>
                       <h5 className="font-bold text-sm">{item.name}</h5>
                       <span className="text-[10px] text-indigo-600 font-bold">₹{item.price * item.quantity * 80}</span>
                     </div>
                     <div className="flex items-center gap-3">
                       <button onClick={() => updateCartQuantity(item.itemId, -1)} className="w-8 h-8 rounded-full bg-white shadow-sm flex items-center justify-center font-bold">-</button>
                       <span className="text-sm font-bold">{item.quantity}</span>
                       <button onClick={() => updateCartQuantity(item.itemId, 1)} className="w-8 h-8 rounded-full bg-white shadow-sm flex items-center justify-center font-bold">+</button>
                     </div>
                   </div>
                 ))}
               </div>

               <div className="space-y-4">
                 <h4 className="text-xs font-black uppercase text-slate-400">Payment Mode</h4>
                 <div className="grid grid-cols-2 gap-4">
                    <button onClick={() => setPaymentMode('UPI')} className={`p-4 rounded-2xl border-2 transition-all flex flex-col items-center gap-2 ${paymentMode === 'UPI' ? 'border-indigo-600 bg-indigo-50' : 'border-slate-100 opacity-60'}`}>
                      <span className="text-xl">📱</span>
                      <span className="text-[10px] font-bold uppercase">UPI Payment</span>
                    </button>
                    <button onClick={() => setPaymentMode('NET_BANKING')} className={`p-4 rounded-2xl border-2 transition-all flex flex-col items-center gap-2 ${paymentMode === 'NET_BANKING' ? 'border-indigo-600 bg-indigo-50' : 'border-slate-100 opacity-60'}`}>
                      <span className="text-xl">🏦</span>
                      <span className="text-[10px] font-bold uppercase">Net Banking</span>
                    </button>
                 </div>
               </div>
            </div>

            <div className="p-8 bg-slate-50 border-t rounded-tl-[40px]">
               <div className="flex justify-between text-2xl font-black mb-6">
                 <span>Total</span>
                 <span className="text-indigo-600">₹{cartTotal * 1.05 * 80}</span>
               </div>
               <button 
                 disabled={isPaying || cart.length === 0}
                 onClick={handlePayment}
                 className="w-full bg-indigo-600 text-white py-5 rounded-3xl font-black text-lg shadow-2xl shadow-indigo-200 transition-all active:scale-95 disabled:opacity-50"
               >
                 {isPaying ? 'Processing...' : 'Pay & Order'}
               </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomerView;
