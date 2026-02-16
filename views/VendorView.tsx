
import React, { useMemo, useState } from 'react';
import { useApp } from '../AppContext';
import { OrderStatus, MenuItem, VendorProfile } from '../types';
import { Container, Badge, Card } from '../components/Layout';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

type VendorTab = 'ORDERS' | 'MENU' | 'PROFILE' | 'ANALYTICS';

const VendorView: React.FC = () => {
  const { orders, updateOrderStatus, menu, updateMenuItem, vendorProfile, updateVendorProfile } = useApp();
  const [activeTab, setActiveTab] = useState<VendorTab>('ORDERS');
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  
  // Profile Form State
  const [pForm, setPForm] = useState<VendorProfile>(vendorProfile || { hotelName: '', address: '', contactEmail: '' });

  const activeOrders = useMemo(() => 
    orders.filter(o => o.status !== OrderStatus.PAID && o.status !== OrderStatus.SERVED), 
  [orders]);

  const stats = useMemo(() => {
    const revenue = orders.reduce((acc, o) => acc + o.total, 0);
    const count = orders.length;
    return { revenue, count };
  }, [orders]);

  const handleUpdateItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingItem) {
      updateMenuItem(editingItem);
      setEditingItem(null);
    }
  };

  const handleProfileSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateVendorProfile(pForm);
    alert("Hotel Profile Updated!");
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-12">
      <div className="bg-white border-b border-slate-200 sticky top-14 z-30">
        <Container className="flex gap-6 overflow-x-auto no-scrollbar">
          {(['ORDERS', 'MENU', 'PROFILE', 'ANALYTICS'] as VendorTab[]).map(tab => (
            <button 
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`py-4 text-xs font-black uppercase tracking-widest border-b-2 transition-all whitespace-nowrap ${activeTab === tab ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-400'}`}
            >
              {tab === 'ORDERS' ? `Live Orders (${activeOrders.length})` : tab}
            </button>
          ))}
        </Container>
      </div>

      <Container className="mt-8">
        {activeTab === 'ORDERS' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {activeOrders.map(order => (
              <Card key={order.id} className="p-6 relative border-none shadow-xl shadow-slate-200">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <span className="text-4xl font-black text-indigo-600 tracking-tighter">#{order.tokenNumber}</span>
                    <p className="text-[10px] font-bold text-slate-400 mt-1 uppercase">{order.orderType}</p>
                  </div>
                  <Badge color="blue">{order.status}</Badge>
                </div>
                <div className="space-y-1 mb-6 border-y border-slate-50 py-4">
                  {order.items.map(item => (
                    <div key={item.id} className="flex justify-between text-xs">
                      <span className="text-slate-700 font-bold">{item.quantity}x {item.name}</span>
                    </div>
                  ))}
                </div>
                <div className="flex gap-2">
                  <button onClick={() => updateOrderStatus(order.id, OrderStatus.PREPARING)} className="flex-1 py-2.5 bg-yellow-500 text-white rounded-xl text-[10px] font-black uppercase">Start</button>
                  <button onClick={() => updateOrderStatus(order.id, OrderStatus.READY)} className="flex-1 py-2.5 bg-green-600 text-white rounded-xl text-[10px] font-black uppercase">Ready</button>
                  <button onClick={() => updateOrderStatus(order.id, OrderStatus.SERVED)} className="flex-1 py-2.5 bg-slate-800 text-white rounded-xl text-[10px] font-black uppercase">Deliver</button>
                </div>
              </Card>
            ))}
            {activeOrders.length === 0 && (
              <div className="col-span-full py-24 text-center text-slate-300">
                <div className="text-4xl mb-4 opacity-20">🛋️</div>
                <p className="font-bold">No orders yet. Relax or check your menu.</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'MENU' && (
          <div className="space-y-8">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-black">Digital Menu</h2>
              <button className="bg-indigo-600 text-white px-6 py-2 rounded-xl text-sm font-bold">+ New Item</button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {menu.map(item => (
                <div key={item.id} className="bg-white p-4 rounded-3xl border border-slate-100 flex gap-4 items-center shadow-sm">
                  <img src={item.image} className="w-20 h-20 rounded-2xl object-cover" />
                  <div className="flex-1">
                    <h4 className="font-bold text-slate-800">{item.name}</h4>
                    <div className="flex gap-2 items-center mt-1">
                      <span className="text-xs font-bold text-indigo-600">₹{item.price * 80}</span>
                      {item.discountPercentage > 0 && <span className="text-[10px] bg-red-100 text-red-600 px-2 py-0.5 rounded-full font-bold">{item.discountPercentage}% OFF</span>}
                    </div>
                  </div>
                  <button onClick={() => setEditingItem(item)} className="p-3 bg-slate-50 text-indigo-600 rounded-2xl font-bold text-xs">Edit</button>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'PROFILE' && (
          <Card className="max-w-xl mx-auto p-8 shadow-2xl shadow-slate-200">
            <h2 className="text-2xl font-black mb-6">Hotel Details</h2>
            <form onSubmit={handleProfileSave} className="space-y-6">
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Hotel Name</label>
                <input required type="text" value={pForm.hotelName} onChange={e => setPForm({...pForm, hotelName: e.target.value})} className="w-full p-4 bg-slate-50 rounded-2xl border-none outline-none focus:ring-2 focus:ring-indigo-600" />
              </div>
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Detailed Address</label>
                <textarea rows={3} value={pForm.address} onChange={e => setPForm({...pForm, address: e.target.value})} className="w-full p-4 bg-slate-50 rounded-2xl border-none outline-none focus:ring-2 focus:ring-indigo-600" />
              </div>
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Email for Notifications</label>
                <input required type="email" value={pForm.contactEmail} onChange={e => setPForm({...pForm, contactEmail: e.target.value})} className="w-full p-4 bg-slate-50 rounded-2xl border-none outline-none focus:ring-2 focus:ring-indigo-600" />
              </div>
              <button type="submit" className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-black shadow-xl shadow-indigo-100">Update Profile</button>
            </form>
          </Card>
        )}
      </Container>

      {/* Edit Item Modal */}
      {editingItem && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-6">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-md" onClick={() => setEditingItem(null)} />
          <form onSubmit={handleUpdateItem} className="relative bg-white w-full max-w-sm rounded-[32px] p-8 shadow-2xl space-y-4">
            <h2 className="text-xl font-black mb-4">Edit {editingItem.name}</h2>
            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase">Base Price (USD)</label>
              <input type="number" step="0.01" value={editingItem.price} onChange={e => setEditingItem({...editingItem, price: parseFloat(e.target.value)})} className="w-full p-3 bg-slate-50 rounded-xl mt-1 outline-none" />
            </div>
            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase">Discount (%)</label>
              <input type="number" value={editingItem.discountPercentage} onChange={e => setEditingItem({...editingItem, discountPercentage: parseInt(e.target.value)})} className="w-full p-3 bg-slate-50 rounded-xl mt-1 outline-none" />
            </div>
            <div className="flex items-center justify-between p-2 bg-slate-50 rounded-xl">
               <span className="text-[10px] font-bold text-slate-500 uppercase">In Stock</span>
               <input type="checkbox" checked={editingItem.available} onChange={e => setEditingItem({...editingItem, available: e.target.checked})} className="w-5 h-5 accent-indigo-600" />
            </div>
            <button type="submit" className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-bold mt-4 shadow-lg">Save Changes</button>
          </form>
        </div>
      )}
    </div>
  );
};

export default VendorView;
