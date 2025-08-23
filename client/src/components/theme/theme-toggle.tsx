import React from 'react';
import { Button } from '@/components/ui/button';
import { Palette } from 'lucide-react';
import { useTheme } from './theme-context';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="sm" className="h-8 w-8 px-0">
          <Palette className="h-4 w-4" />
          <span className="sr-only">Toggle theme</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem 
          onClick={() => setTheme('default')}
          className={theme === 'default' ? 'bg-muted' : ''}
        >
          <span className="flex items-center">
            <span className="h-3 w-3 rounded-full bg-blue-600 mr-2"></span>
            Default
            {theme === 'default' && <span className="ml-1 text-xs text-green-600"> ✓</span>}
          </span>
        </DropdownMenuItem>
        <DropdownMenuItem 
          onClick={() => setTheme('modern')}
          className={theme === 'modern' ? 'bg-muted' : ''}
        >
          <span className="flex items-center">
            <span className="h-3 w-3 rounded-full bg-[#1a1f71] mr-2"></span>
            Modern
            {theme === 'modern' && <span className="ml-1 text-xs text-green-600"> ✓</span>}
          </span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}