import React from 'react';
import { Link, useLocation } from 'wouter';
import { 
  LayoutDashboard, 
  BarChartHorizontal, 
  AlertTriangle, 
  FolderMinus, 
  GitBranch, 
  LineChart, 
  FileBarChart, 
  Settings,
  ShieldCheck,
  LogOut,
  Bell,
  Network,
  Workflow as WorkflowIcon
} from 'lucide-react';
import { UserAvatar } from '@/components/ui/avatar';

interface SidebarProps {
  open: boolean;
  toggleSidebar: () => void;
  onLogout?: () => void;
}

interface NavItem {
  icon: React.ReactNode;
  label: string;
  href: string;
  badge?: number | string;
}

export default function Sidebar({ open, toggleSidebar, onLogout }: SidebarProps) {
  const [location] = useLocation();

  // 1. Main category
  const mainItems: NavItem[] = [
    { icon: <LayoutDashboard className="mr-3 h-5 w-5" />, label: 'Dashboard', href: '/' },
    { icon: <BarChartHorizontal className="mr-3 h-5 w-5" />, label: 'Transactions', href: '/transactions' },
  ];
  
  // 2. Manage category
  const manageItems: NavItem[] = [
    { icon: <Bell className="mr-3 h-5 w-5" />, label: 'Alerts', href: '/alerts', badge: 24 },
    { icon: <FolderMinus className="mr-3 h-5 w-5" />, label: 'Cases', href: '/cases' },
  ];
  
  // Analytics and Settings use same NavItem interface
  
  // 3. Risk Configuration category
  const riskConfigItems: NavItem[] = [
    { icon: <WorkflowIcon className="mr-3 h-5 w-5" />, label: 'Risk Workflow', href: '/workflow' },
    { icon: <GitBranch className="mr-3 h-5 w-5" />, label: 'Rules Engine', href: '/rules' },
    { icon: <Network className="mr-3 h-5 w-5" />, label: 'Risk Graph', href: '/risk-graph' },
    { icon: <ShieldCheck className="mr-3 h-5 w-5" />, label: 'Auto Risk Protect', href: '/auto-risk' },
    { icon: <ShieldCheck className="mr-3 h-5 w-5" />, label: 'Full Auto Risk', href: '/full-auto-risk', badge: 'NEW' },
  ];
  
  // 4. Analytics category
  const analyticsItems = [
    { icon: <LineChart className="mr-3 h-5 w-5" />, label: 'Analytics', href: '/analytics' },
    { icon: <FileBarChart className="mr-3 h-5 w-5" />, label: 'Reports', href: '/reports' },
  ];
  
  // Settings (separate category)
  const settingsItems = [
    { icon: <Settings className="mr-3 h-5 w-5" />, label: 'Settings', href: '/settings' },
  ];

  // Determine if a nav link is active
  const isActive = (href: string) => {
    if (href === '/') {
      return location === href;
    }
    return location.startsWith(href);
  };

  // Classes for different states of nav links
  const navLinkClasses = (href: string) => {
    return `flex items-center px-4 py-2.5 text-sm font-medium rounded-md ${
      isActive(href)
      ? 'text-white bg-blue-600 shadow-md border-l-4 border-blue-800'
      : 'text-gray-700 hover:text-gray-900 hover:bg-gray-100'
    }`;
  };

  const sidebarClasses = `
    fixed inset-y-0 left-0 lg:relative bg-white border-r border-gray-200 
    ${open ? 'w-64 translate-x-0' : 'w-64 -translate-x-full lg:translate-x-0 lg:w-64'} 
    transition-all duration-300 z-30 shadow-sm
  `;

  return (
    <div className={sidebarClasses}>
      <div className="flex flex-col h-full">
        {/* Logo and Toggle */}
        <div className="flex items-center justify-between p-4 border-b border-gray-100">
          <div className="flex items-center">
            <div className="w-8 h-8 bg-primary-600 rounded-md flex items-center justify-center text-white mr-2">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <span className="font-semibold text-lg">RiskShield</span>
          </div>
          <button 
            onClick={toggleSidebar} 
            className="text-gray-500 hover:text-gray-700 lg:hidden"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M3 5a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 5a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 5a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" />
            </svg>
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 py-4 overflow-y-auto">
          {/* 1. Main Category */}
          <div className="px-4 mb-2 text-xs font-semibold text-blue-700 uppercase tracking-wider">
            Main
          </div>
          <ul className="space-y-1 mb-6">
            {mainItems.map((item: { icon: React.ReactNode; label: string; href: string; badge?: number }) => (
              <li key={item.href}>
                <Link href={item.href} onClick={() => window.innerWidth < 1024 ? toggleSidebar() : null}>
                  <div className={navLinkClasses(item.href)}>
                    {item.icon}
                    {item.label}
                    {item.badge && (
                      <span className="ml-auto bg-red-500 text-white text-xs px-1.5 py-0.5 rounded-full">
                        {item.badge}
                      </span>
                    )}
                  </div>
                </Link>
              </li>
            ))}
          </ul>

          {/* 2. Manage Category */}
          <div className="px-4 mb-2 text-xs font-semibold text-blue-700 uppercase tracking-wider">
            Manage
          </div>
          <ul className="space-y-1 mb-6">
            {manageItems.map((item: { icon: React.ReactNode; label: string; href: string; badge?: number }) => (
              <li key={item.href}>
                <Link href={item.href} onClick={() => window.innerWidth < 1024 ? toggleSidebar() : null}>
                  <div className={navLinkClasses(item.href)}>
                    {item.icon}
                    {item.label}
                    {item.badge && (
                      <span className="ml-auto bg-red-500 text-white text-xs px-1.5 py-0.5 rounded-full">
                        {item.badge}
                      </span>
                    )}
                  </div>
                </Link>
              </li>
            ))}
          </ul>

          {/* 3. Risk Configuration Category */}
          <div className="px-4 mb-2 text-xs font-semibold text-blue-700 uppercase tracking-wider">
            Risk Configuration
          </div>
          <ul className="space-y-1 mb-6">
            {riskConfigItems.map((item: { icon: React.ReactNode; label: string; href: string; badge?: number | string }) => (
              <li key={item.href}>
                <Link href={item.href} onClick={() => window.innerWidth < 1024 ? toggleSidebar() : null}>
                  <div className={navLinkClasses(item.href)}>
                    {item.icon}
                    {item.label}
                    {item.badge && (
                      <span className="ml-auto bg-red-500 text-white text-xs px-1.5 py-0.5 rounded-full">
                        {item.badge}
                      </span>
                    )}
                  </div>
                </Link>
              </li>
            ))}
          </ul>

          {/* 4. Analytics Category */}
          <div className="px-4 mb-2 text-xs font-semibold text-blue-700 uppercase tracking-wider">
            Analytics
          </div>
          <ul className="space-y-1 mb-6">
            {analyticsItems.map((item: { icon: React.ReactNode; label: string; href: string; badge?: number }) => (
              <li key={item.href}>
                <Link href={item.href} onClick={() => window.innerWidth < 1024 ? toggleSidebar() : null}>
                  <div className={navLinkClasses(item.href)}>
                    {item.icon}
                    {item.label}
                    {item.badge && (
                      <span className="ml-auto bg-red-500 text-white text-xs px-1.5 py-0.5 rounded-full">
                        {item.badge}
                      </span>
                    )}
                  </div>
                </Link>
              </li>
            ))}
          </ul>

          {/* Settings Category */}
          <div className="px-4 mb-2 text-xs font-semibold text-blue-700 uppercase tracking-wider">
            Settings
          </div>
          <ul className="space-y-1">
            {settingsItems.map((item: { icon: React.ReactNode; label: string; href: string; badge?: number }) => (
              <li key={item.href}>
                <Link href={item.href} onClick={() => window.innerWidth < 1024 ? toggleSidebar() : null}>
                  <div className={navLinkClasses(item.href)}>
                    {item.icon}
                    {item.label}
                    {item.badge && (
                      <span className="ml-auto bg-red-500 text-white text-xs px-1.5 py-0.5 rounded-full">
                        {item.badge}
                      </span>
                    )}
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* User Section */}
        <div className="p-4 border-t border-gray-100">
          <div className="flex items-center">
            <UserAvatar 
              user={{ 
                fullName: "Sarah Johnson", 
                avatarUrl: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=facearea&facepad=2&w=300&h=300&q=80" 
              }} 
              className="mr-3"
            />
            <div>
              <p className="text-sm font-medium">Sarah Johnson</p>
              <p className="text-xs text-gray-500">Risk Analyst</p>
            </div>
            <div className="ml-auto">
              <button 
                className="text-gray-500 hover:text-gray-700"
                onClick={onLogout}
                aria-label="Log out"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
