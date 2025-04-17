import React, { useState } from 'react';
import { useLocation } from 'wouter';
import { Shield, AlertTriangle, Globe } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';

export default function LoginPage() {
  const [, setLocation] = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLiveMode, setIsLiveMode] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Store the authentication state and mode in localStorage
    localStorage.setItem('isAuthenticated', 'true');
    localStorage.setItem('appMode', isLiveMode ? 'live' : 'test');
    
    // Navigate to dashboard
    setLocation('/');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <div className="mx-auto h-16 w-16 rounded-full bg-primary-100 flex items-center justify-center">
            <Shield className="h-8 w-8 text-primary-600" />
          </div>
          <h2 className="mt-6 text-3xl font-extrabold text-gray-900">RiskGuard</h2>
          <p className="mt-2 text-sm text-gray-600">Fraud Prevention & Transaction Monitoring</p>
        </div>
        
        <Card>
          <CardHeader>
            <CardTitle>Sign in to your account</CardTitle>
            <CardDescription>
              Access your risk management dashboard
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input 
                  id="email" 
                  type="email" 
                  placeholder="admin@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input 
                  id="password" 
                  type="password" 
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
              
              <Separator className="my-4" />
              
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <div className="text-sm font-medium">Environment Mode</div>
                  <div className="flex items-center space-x-2">
                    <Badge variant={isLiveMode ? "outline" : "default"} className={!isLiveMode ? "bg-blue-500" : ""}>
                      Test Mode
                    </Badge>
                    <Switch 
                      checked={isLiveMode}
                      onCheckedChange={setIsLiveMode}
                    />
                    <Badge variant={isLiveMode ? "default" : "outline"} className={isLiveMode ? "bg-red-500" : ""}>
                      Live Mode
                    </Badge>
                  </div>
                </div>
              </div>
              
              {isLiveMode && (
                <div className="bg-red-50 px-4 py-3 border border-red-200 rounded-md flex items-start space-x-3">
                  <AlertTriangle className="h-5 w-5 text-red-500 mt-0.5" />
                  <div className="text-sm text-red-700">
                    <strong>Warning:</strong> You are logging into Live Mode. Changes made here will affect real transactions.
                  </div>
                </div>
              )}
              
              {!isLiveMode && (
                <div className="bg-blue-50 px-4 py-3 border border-blue-200 rounded-md flex items-start space-x-3">
                  <Globe className="h-5 w-5 text-blue-500 mt-0.5" />
                  <div className="text-sm text-blue-700">
                    <strong>Test Mode:</strong> Safe environment for testing. No real transactions will be affected.
                  </div>
                </div>
              )}
              
              <Button type="submit" className="w-full">
                Sign in
              </Button>
            </form>
          </CardContent>
          <CardFooter className="flex justify-center">
            <p className="text-xs text-gray-500">
              This is a prototype application. Any credentials will work for login.
            </p>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}