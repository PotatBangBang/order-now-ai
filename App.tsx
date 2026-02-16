
import React, { useState } from 'react';
import { AppProvider } from './AppContext';
import CustomerView from './views/CustomerView';
import VendorView from './views/VendorView';
import { Container } from './components/Layout';

enum Role {
  LANDING = 'LANDING',
  CUSTOMER = 'CUSTOMER',
  VENDOR = 'VENDOR'
}

const App: React.FC = () => {
  const [role, setRole] = useState<Role>(Role.LANDING);

  if (role === Role.LANDING) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center p-6">
        <div className="max-w-md w-full text-center">
          <div className="mb-8 flex justify-center">
            <div className="w-20 h-20 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-2xl shadow-indigo-500/20 text-4xl">
              🚀
            </div>
          </div>
          <h1 className="text-4xl font-extrabold mb-4 tracking-tight">OrderNow 2.0</h1>
          <p className="text-slate-400 mb-12">Select your role to explore the platform. In a real scenario, customers would arrive via QR scan.</p>
          
          <div className="space-y-4">
            <button 
              onClick={() => setRole(Role.CUSTOMER)}
              className="w-full group relative p-6 bg-white/5 border border-white/10 rounded-2xl text-left hover:bg-white/10 transition-all active:scale-95"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-blue-500/20 rounded-xl flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">
                  📱
                </div>
                <div>
                  <h3 className="font-bold text-lg">Customer View</h3>
                  <p className="text-sm text-slate-500">Scan QR, browse menu, and order.</p>
                </div>
              </div>
            </button>

            <button 
              onClick={() => setRole(Role.VENDOR)}
              className="w-full group relative p-6 bg-white/5 border border-white/10 rounded-2xl text-left hover:bg-white/10 transition-all active:scale-95"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-purple-500/20 rounded-xl flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">
                  🏢
                </div>
                <div>
                  <h3 className="font-bold text-lg">Vendor Dashboard</h3>
                  <p className="text-sm text-slate-500">Manage orders, kitchen, and analytics.</p>
                </div>
              </div>
            </button>
          </div>

          <div className="mt-12 text-xs text-slate-600">
            Powered by OrderNow OS • Smart Restaurant Solutions
          </div>
        </div>
      </div>
    );
  }

  return (
    <AppProvider>
      <div className="min-h-screen bg-slate-50">
        {/* Simple Navigation for Demo */}
        <div className="bg-white border-b border-slate-200 sticky top-0 z-40">
          <Container className="h-14 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="font-bold text-indigo-600">OrderNow</span>
              <span className="px-2 py-0.5 bg-slate-100 text-[10px] rounded font-bold uppercase tracking-wider text-slate-500">
                {role} MODE
              </span>
            </div>
            <button 
              onClick={() => setRole(Role.LANDING)}
              className="text-xs font-bold text-slate-400 hover:text-indigo-600 transition-colors"
            >
              Switch Role
            </button>
          </Container>
        </div>

        {role === Role.CUSTOMER ? <CustomerView /> : <VendorView />}
      </div>
    </AppProvider>
  );
};

export default App;
