import React, { useState } from 'react';
import { useLocation } from 'wouter';
import Sidebar from './sidebar';
import Header from './header';
import { AppMode } from '../../App';
import { AlertTriangle } from 'lucide-react';

interface DashboardLayoutProps {
  children: React.ReactNode;
  appMode?: AppMode;
}

export default function DashboardLayout({ children, appMode = 'test' }: DashboardLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [, setLocation] = useLocation();
  
  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };
  
  const handleLogout = () => {
    localStorage.removeItem('isAuthenticated');
    setLocation('/login');
  };
  
  return (
    <div className="flex h-screen overflow-hidden">
      {/* Overlay for mobile sidebar */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-20 lg:hidden"
          onClick={toggleSidebar}
          aria-hidden="true"
        />
      )}
      
      {/* Sidebar */}
      <Sidebar open={sidebarOpen} toggleSidebar={toggleSidebar} onLogout={handleLogout} />
      
      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header toggleSidebar={toggleSidebar} onLogout={handleLogout} appMode={appMode} />
        
        {/* Environment Banner for Live Mode */}
        {appMode === 'live' && (
          <div className="bg-red-500 text-white text-center py-1 px-4 flex items-center justify-center">
            <AlertTriangle className="h-4 w-4 mr-2" />
            <span className="text-sm font-medium">Live Mode - Changes will affect real transactions</span>
          </div>
        )}
        
        {/* Main content area */}
        <main className="flex-1 overflow-y-auto bg-gray-50 px-3 py-4 md:px-4 md:py-5 lg:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
