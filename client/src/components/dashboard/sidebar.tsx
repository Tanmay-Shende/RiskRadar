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
  Workflow as WorkflowIcon,
  ChevronLeft,
  ChevronRight,
  Brain,
  BarChart3,
  Eye,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { Button } from '@/components/ui/button';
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

// Badge component that changes color based on badge type
const NavBadge = ({ badge }: { badge: string | number }) => {
  const isString = typeof badge === 'string';
  return (
    <span className={`ml-auto text-white text-xs px-1.5 py-0.5 rounded-full ${isString ? 'bg-blue-500' : 'bg-red-500'}`}>
      {badge}
    </span>
  );
};

export default function Sidebar({ open, toggleSidebar, onLogout }: SidebarProps) {
  const [location] = useLocation();
  const [collapsedSections, setCollapsedSections] = React.useState({
    manage: true,
    riskConfig: true,
    analytics: true,
    betaFeatures: false,
    settings: false
  });

  const toggleSection = (section: keyof typeof collapsedSections) => {
    setCollapsedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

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
  
  // 3. Risk Configuration category
  const riskConfigItems: NavItem[] = [
    { icon: <WorkflowIcon className="mr-3 h-5 w-5" />, label: 'Risk Workflow', href: '/workflow' },
    { icon: <GitBranch className="mr-3 h-5 w-5" />, label: 'Rules Engine', href: '/rules' },
    { icon: <Network className="mr-3 h-5 w-5" />, label: 'Risk Graph', href: '/risk-graph' },
    { icon: <ShieldCheck className="mr-3 h-5 w-5" />, label: 'Auto Risk Protect', href: '/auto-risk' },
  ];
  
  // 4. Analytics category
  const analyticsItems: NavItem[] = [
    { icon: <LineChart className="mr-3 h-5 w-5" />, label: 'Analytics', href: '/analytics' },
    { icon: <BarChartHorizontal className="mr-3 h-5 w-5" />, label: 'KPI Dashboard', href: '/kpi-dashboard' },
    { icon: <Brain className="mr-3 h-5 w-5" />, label: 'KPI Analytics', href: '/kpi-analytics' },
    { icon: <FileBarChart className="mr-3 h-5 w-5" />, label: 'Reports', href: '/reports' },
  ];
  
  // Beta Features category
  const betaItems: NavItem[] = [
    { icon: <Brain className="mr-3 h-5 w-5" />, label: 'Decision as a Service', href: '/decision-service', badge: 'BETA' },
    { icon: <Brain className="mr-3 h-4 w-4 ml-6" />, label: 'Strategy Creation', href: '/decision-strategies' },
    { icon: <Settings className="mr-3 h-4 w-4 ml-6" />, label: 'Manage Strategy', href: '/manage-strategy' },
    { icon: <WorkflowIcon className="mr-3 h-4 w-4 ml-6" />, label: 'Workflow Orchestration', href: '/workflow-orchestration' },
    { icon: <BarChart3 className="mr-3 h-4 w-4 ml-6" />, label: 'Analytics & Monitoring', href: '/decision-analytics' },
    { icon: <Eye className="mr-3 h-4 w-4 ml-6" />, label: 'Strategy Viewer', href: '/strategy-viewer' },
  ];

  // Settings (separate category)
  const settingsItems: NavItem[] = [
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

  // Update CSS variable for sidebar width to make it accessible to other components
  React.useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.style.setProperty('--sidebar-width', open ? '280px' : '80px');
    }
  }, [open]);

  const sidebarClasses = `
    fixed inset-y-0 left-0 lg:relative bg-white border-r border-gray-200 
    ${open ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'} 
    ${open ? 'w-[280px]' : 'w-64 lg:w-20'} 
    transition-all duration-300 z-30 shadow-sm
  `;

  // Determine if labels and section headers should be shown (always true if open, only on larger screens if collapsed)
  const showLabels = open;

  return (
    <div className="relative">
      {/* Sidebar collapse/expand button - only shown on desktop */}
      <Button 
        variant="outline"
        size="icon"
        onClick={toggleSidebar}
        className="absolute -right-4 top-20 hidden lg:flex h-8 w-8 rounded-full border border-gray-200 bg-white shadow-sm z-40"
        aria-label={open ? "Collapse sidebar" : "Expand sidebar"}
      >
        {open ? <ChevronLeft className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
      </Button>
      
      <div className={sidebarClasses}>
        <div className="flex flex-col h-full">
          {/* Logo and Toggle */}
          <div className="flex items-center justify-between p-4 border-b border-gray-100">
            <div className="flex items-center">
              <div className="w-8 h-8 bg-primary-600 rounded-md flex items-center justify-center text-white mr-2">
                <ShieldCheck className="h-5 w-5" />
              </div>
              {showLabels && <span className="font-semibold text-lg">RiskShield</span>}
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
          <nav className="sidebar-nav flex-1 py-4 overflow-y-scroll" style={{ 
            scrollbarWidth: 'thin',
            scrollbarColor: '#CBD5E1 #F8FAFC',
            minHeight: '400px'
          }}>
            {/* 1. Main Category */}
            {showLabels && (
              <div className="px-4 mb-2 text-xs font-semibold text-blue-700 uppercase tracking-wider">
                Main
              </div>
            )}
            <ul className="space-y-1 mb-6">
              {mainItems.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} onClick={() => window.innerWidth < 1024 ? toggleSidebar() : null}>
                    <div className={navLinkClasses(item.href)}>
                      {item.icon}
                      {showLabels && (
                        <>
                          {item.label}
                          {item.badge && <NavBadge badge={item.badge} />}
                        </>
                      )}
                    </div>
                  </Link>
                </li>
              ))}
            </ul>

            {/* 2. Manage Category */}
            {showLabels && (
              <div 
                className="px-4 mb-2 text-xs font-semibold text-blue-700 uppercase tracking-wider cursor-pointer flex items-center justify-between hover:text-blue-800 transition-colors"
                onClick={() => toggleSection('manage')}
              >
                <span>Manage</span>
                {collapsedSections.manage ? (
                  <ChevronRight className="w-3 h-3" />
                ) : (
                  <ChevronDown className="w-3 h-3" />
                )}
              </div>
            )}
            {!collapsedSections.manage && (
              <ul className="space-y-1 mb-6">
                {manageItems.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href} onClick={() => window.innerWidth < 1024 ? toggleSidebar() : null}>
                      <div className={navLinkClasses(item.href)}>
                        {item.icon}
                        {showLabels && (
                          <>
                            {item.label}
                            {item.badge && <NavBadge badge={item.badge} />}
                          </>
                        )}
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
            {collapsedSections.manage && <div className="mb-4" />}

            {/* 3. Risk Configuration Category */}
            {showLabels && (
              <div 
                className="px-4 mb-2 text-xs font-semibold text-blue-700 uppercase tracking-wider cursor-pointer flex items-center justify-between hover:text-blue-800 transition-colors"
                onClick={() => toggleSection('riskConfig')}
              >
                <span>Risk Configuration</span>
                {collapsedSections.riskConfig ? (
                  <ChevronRight className="w-3 h-3" />
                ) : (
                  <ChevronDown className="w-3 h-3" />
                )}
              </div>
            )}
            {!collapsedSections.riskConfig && (
              <ul className="space-y-1 mb-6">
                {riskConfigItems.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href} onClick={() => window.innerWidth < 1024 ? toggleSidebar() : null}>
                      <div className={navLinkClasses(item.href)}>
                        {item.icon}
                        {showLabels && (
                          <>
                            {item.label}
                            {item.badge && <NavBadge badge={item.badge} />}
                          </>
                        )}
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
            {collapsedSections.riskConfig && <div className="mb-4" />}

            {/* 4. Analytics Category */}
            {showLabels && (
              <div 
                className="px-4 mb-2 text-xs font-semibold text-blue-700 uppercase tracking-wider cursor-pointer flex items-center justify-between hover:text-blue-800 transition-colors"
                onClick={() => toggleSection('analytics')}
              >
                <span>Analytics</span>
                {collapsedSections.analytics ? (
                  <ChevronRight className="w-3 h-3" />
                ) : (
                  <ChevronDown className="w-3 h-3" />
                )}
              </div>
            )}
            {!collapsedSections.analytics && (
              <ul className="space-y-1 mb-6">
                {analyticsItems.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href} onClick={() => window.innerWidth < 1024 ? toggleSidebar() : null}>
                      <div className={navLinkClasses(item.href)}>
                        {item.icon}
                        {showLabels && (
                          <>
                            {item.label}
                            {item.badge && <NavBadge badge={item.badge} />}
                          </>
                        )}
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
            {collapsedSections.analytics && <div className="mb-4" />}

            {/* Beta Features Category */}
            {showLabels && (
              <div 
                className="px-4 mb-2 text-xs font-semibold text-purple-700 uppercase tracking-wider cursor-pointer flex items-center justify-between hover:text-purple-800 transition-colors"
                onClick={() => toggleSection('betaFeatures')}
              >
                <span>Beta Features</span>
                {collapsedSections.betaFeatures ? (
                  <ChevronRight className="w-3 h-3" />
                ) : (
                  <ChevronDown className="w-3 h-3" />
                )}
              </div>
            )}
            {!collapsedSections.betaFeatures && (
              <ul className="space-y-1 mb-6">
                {betaItems.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href} onClick={() => window.innerWidth < 1024 ? toggleSidebar() : null}>
                      <div className={navLinkClasses(item.href)}>
                        {item.icon}
                        {showLabels && (
                          <>
                            {item.label}
                            {item.badge && <NavBadge badge={item.badge} />}
                          </>
                        )}
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
            {collapsedSections.betaFeatures && <div className="mb-4" />}

            {/* Settings Category */}
            {showLabels && (
              <div 
                className="px-4 mb-2 text-xs font-semibold text-blue-700 uppercase tracking-wider cursor-pointer flex items-center justify-between hover:text-blue-800 transition-colors"
                onClick={() => toggleSection('settings')}
              >
                <span>Settings</span>
                {collapsedSections.settings ? (
                  <ChevronRight className="w-3 h-3" />
                ) : (
                  <ChevronDown className="w-3 h-3" />
                )}
              </div>
            )}
            {!collapsedSections.settings && (
              <ul className="space-y-1">
                {settingsItems.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href} onClick={() => window.innerWidth < 1024 ? toggleSidebar() : null}>
                      <div className={navLinkClasses(item.href)}>
                        {item.icon}
                        {showLabels && (
                          <>
                            {item.label}
                            {item.badge && <NavBadge badge={item.badge} />}
                          </>
                        )}
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
            {collapsedSections.settings && <div className="mb-2" />}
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
              {showLabels && (
                <div>
                  <p className="text-sm font-medium">Sarah Johnson</p>
                  <p className="text-xs text-gray-500">Risk Analyst</p>
                </div>
              )}
              <div className={`${showLabels ? 'ml-auto' : 'ml-0'}`}>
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
    </div>
  );
}
