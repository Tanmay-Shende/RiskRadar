import React from 'react';
import { Search, Bell, HelpCircle, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface HeaderProps {
  toggleSidebar: () => void;
}

export default function Header({ toggleSidebar }: HeaderProps) {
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
        </div>
      </div>
    </header>
  );
}
