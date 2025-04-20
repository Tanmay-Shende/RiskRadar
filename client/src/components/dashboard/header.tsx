import React from 'react';
import { Search, Bell, HelpCircle, Clock, LogOut, AlertTriangle, ShieldCheck, Bot } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuLabel, 
  DropdownMenuSeparator, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { AppMode } from '../../App';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { useChatAssistant } from '@/components/chatbot/chat-context';

interface HeaderProps {
  toggleSidebar: () => void;
  onLogout?: () => void;
  appMode?: AppMode;
}

export default function Header({ toggleSidebar, onLogout, appMode = 'test' }: HeaderProps) {
  const { isChatEnabled, toggleChatEnabled } = useChatAssistant();

  return (
    <header className="bg-white border-b border-gray-200 shadow-sm z-20">
      <div className="flex justify-between items-center py-3 px-4 md:px-6">
        <div className="flex items-center">
          <button
            className="mr-3 md:mr-4 text-gray-500 hover:text-gray-700 lg:hidden"
            onClick={toggleSidebar}
            aria-label="Toggle sidebar"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
          <div className="relative w-40 sm:w-56 md:w-64 lg:w-72">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-500">
              <Search className="h-4 w-4" />
            </span>
            <input
              type="text"
              className="w-full py-2 pl-10 pr-4 text-sm text-gray-900 bg-gray-100 border-none rounded-md focus:ring-2 focus:ring-primary-500"
              placeholder="Search transactions..."
            />
          </div>
        </div>

        <div className="flex items-center space-x-1 sm:space-x-2 md:space-x-4">
          {/* Environment Mode Toggle */}
          <div className="hidden md:flex items-center mr-2 space-x-2">
            <div className="flex items-center">
              <Badge 
                variant={appMode === 'test' ? "default" : "outline"}
                className={appMode === 'test' ? "bg-blue-500" : ""}
              >
                <ShieldCheck className="h-3 w-3 mr-1" /> Test
              </Badge>
              
              <Switch 
                checked={appMode === 'live'}
                onCheckedChange={(checked: boolean) => {
                  const newMode = checked ? 'live' : 'test';
                  localStorage.setItem('appMode', newMode);
                  window.location.reload(); // Refresh to apply new mode
                }}
                className="mx-1"
              />
              
              <Badge 
                variant={appMode === 'live' ? "default" : "outline"}
                className={appMode === 'live' ? "bg-red-500" : ""}
              >
                <AlertTriangle className="h-3 w-3 mr-1" /> Live
              </Badge>
            </div>
          </div>

          <div className="relative">
            <button className="relative p-1 text-gray-500 rounded-full hover:bg-gray-100 hover:text-gray-600">
              <Bell className="h-5 w-5" />
              <span className="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full"></span>
            </button>
          </div>

          <div className="relative hidden sm:block">
            <button className="relative p-1 text-gray-500 rounded-full hover:bg-gray-100 hover:text-gray-600">
              <HelpCircle className="h-5 w-5" />
            </button>
          </div>
          
          {/* RiskGuard Assistant Toggle */}
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <button 
                  className={`relative p-1 rounded-full hover:bg-gray-100 hover:text-gray-600 ${
                    isChatEnabled ? 'text-blue-600 bg-blue-50' : 'text-gray-500'
                  }`}
                  onClick={toggleChatEnabled}
                >
                  <Bot className="h-5 w-5" />
                </button>
              </TooltipTrigger>
              <TooltipContent>
                <p>{isChatEnabled ? 'Disable' : 'Enable'} RiskGuard Assistant</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>

          <div className="border-l border-gray-200 h-8 mx-1 hidden md:block"></div>

          <div className="hidden md:flex items-center">
            <span className="mr-2 text-xs font-medium text-gray-500 flex items-center">
              <Clock className="h-3 w-3 mr-1" />
              Last scan: 2 min ago
            </span>
            <Button size="sm">
              Scan Now
            </Button>
          </div>
          
          <div className="md:hidden">
            <Button size="sm" className="px-2 sm:px-3">
              Scan
            </Button>
          </div>
          
          {/* User Profile Dropdown */}
          <div className="ml-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="flex items-center focus:outline-none">
                  <Avatar className="h-8 w-8 cursor-pointer">
                    <AvatarImage 
                      src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=facearea&facepad=2&w=300&h=300&q=80" 
                      alt="Sarah Johnson" 
                    />
                    <AvatarFallback>SJ</AvatarFallback>
                  </Avatar>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>
                  <div className="flex flex-col">
                    <span>Sarah Johnson</span>
                    <span className="text-xs text-muted-foreground">sarah.johnson@example.com</span>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                
                {/* Mode Toggle */}
                <DropdownMenuItem className="cursor-default flex-col items-start">
                  <div className="text-sm font-medium mb-1">Environment Mode</div>
                  <div className="flex items-center w-full justify-between">
                    <div className={`flex items-center ${appMode === 'live' ? 'text-gray-500' : 'text-blue-600 font-medium'}`}>
                      <ShieldCheck className="h-4 w-4 mr-1" /> Test
                    </div>
                    
                    <Switch 
                      checked={appMode === 'live'}
                      onCheckedChange={(checked: boolean) => {
                        const newMode = checked ? 'live' : 'test';
                        localStorage.setItem('appMode', newMode);
                        window.location.reload();
                      }}
                      className="mx-2"
                    />
                    
                    <div className={`flex items-center ${appMode === 'live' ? 'text-red-600 font-medium' : 'text-gray-500'}`}>
                      <AlertTriangle className="h-4 w-4 mr-1" /> Live
                    </div>
                  </div>
                </DropdownMenuItem>
                
                <DropdownMenuSeparator />
                
                {/* Chatbot Assistant Toggle */}
                <DropdownMenuItem className="cursor-default flex-col items-start">
                  <div className="text-sm font-medium mb-1">RiskGuard Assistant</div>
                  <div className="flex items-center w-full justify-between">
                    <div className="flex items-center text-gray-700">
                      <Bot className="h-4 w-4 mr-1" /> 
                      {isChatEnabled ? 'Enabled' : 'Disabled'}
                    </div>
                    
                    <Switch 
                      checked={isChatEnabled}
                      onCheckedChange={toggleChatEnabled}
                      className="mx-2"
                    />
                  </div>
                </DropdownMenuItem>
                
                <DropdownMenuSeparator />
                
                <DropdownMenuItem 
                  className="cursor-pointer" 
                  onClick={onLogout}
                >
                  <LogOut className="h-4 w-4 mr-2" />
                  <span>Log out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
    </header>
  );
}
