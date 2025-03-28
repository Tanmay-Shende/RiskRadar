import React from 'react';
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle 
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { formatDistanceToNow } from 'date-fns';
import { AlertTriangle, MapPin, User, Database, ShieldAlert } from 'lucide-react';

interface Alert {
  id: number;
  title: string;
  description: string;
  type: 'fraud' | 'location' | 'user' | 'system';
  severity: 'high' | 'medium' | 'low';
  createdAt: string;
  status: 'new' | 'in_progress' | 'resolved';
}

interface AlertsListProps {
  alerts: Alert[];
  loading?: boolean;
}

export default function AlertsList({ alerts, loading = false }: AlertsListProps) {
  const getAlertIcon = (type: Alert['type']) => {
    switch (type) {
      case 'fraud':
        return <AlertTriangle className="text-red-600" size={20} />;
      case 'location':
        return <MapPin className="text-orange-600" size={20} />;
      case 'user':
        return <User className="text-blue-600" size={20} />;
      case 'system':
        return <Database className="text-purple-600" size={20} />;
      default:
        return <ShieldAlert className="text-yellow-600" size={20} />;
    }
  };

  const getIconClassName = (type: Alert['type']) => {
    switch (type) {
      case 'fraud':
        return 'bg-red-100 text-red-600';
      case 'location':
        return 'bg-orange-100 text-orange-600';
      case 'user':
        return 'bg-blue-100 text-blue-600';
      case 'system':
        return 'bg-purple-100 text-purple-600';
      default:
        return 'bg-yellow-100 text-yellow-600';
    }
  };

  const formatTime = (dateString: string) => {
    try {
      return formatDistanceToNow(new Date(dateString), { addSuffix: true });
    } catch (e) {
      return "Unknown time";
    }
  };

  return (
    <Card>
      <CardHeader className="border-b border-gray-100 p-5 flex flex-row items-center justify-between">
        <CardTitle className="text-base font-medium">Recent Alerts</CardTitle>
        <Button variant="link" className="text-primary-600 p-0 h-auto text-sm">
          View All
        </Button>
      </CardHeader>
      <CardContent className="p-0">
        {loading ? (
          <div className="p-4">
            <div className="animate-pulse space-y-4">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="flex items-start space-x-4">
                  <div className="h-8 w-8 rounded-full bg-gray-200"></div>
                  <div className="flex-1">
                    <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                    <div className="h-3 bg-gray-200 rounded w-1/2 mt-2"></div>
                    <div className="h-3 bg-gray-200 rounded w-1/4 mt-2"></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {alerts.map((alert) => (
              <div key={alert.id} className="p-4 hover:bg-gray-50 cursor-pointer">
                <div className="flex items-start">
                  <div className={`flex-shrink-0 w-8 h-8 rounded-full ${getIconClassName(alert.type)} flex items-center justify-center mr-3`}>
                    {getAlertIcon(alert.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900">
                      {alert.title}
                    </p>
                    <p className="text-xs text-gray-500">
                      {alert.description}
                    </p>
                    <div className="mt-1 flex items-center text-xs text-gray-500">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      {formatTime(alert.createdAt)}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
