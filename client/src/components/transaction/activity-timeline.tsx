import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatDistanceToNow, format } from 'date-fns';
import {
  LogIn,
  CreditCard,
  RefreshCw,
  AlertTriangle,
  XCircle,
  Send,
  Map
} from 'lucide-react';

interface TimelineEvent {
  id: string;
  title: string;
  description: string;
  time: string;
  icon: 'login' | 'payment' | 'transaction' | 'risk' | 'block' | 'notification' | 'location';
  status?: 'success' | 'warning' | 'error' | 'info';
}

interface ActivityTimelineProps {
  events: TimelineEvent[];
  loading?: boolean;
}

export default function ActivityTimeline({ events, loading = false }: ActivityTimelineProps) {
  const getEventIcon = (type: string) => {
    switch (type) {
      case 'login':
        return <LogIn />;
      case 'payment':
        return <CreditCard />;
      case 'transaction':
        return <RefreshCw />;
      case 'risk':
        return <AlertTriangle />;
      case 'block':
        return <XCircle />;
      case 'notification':
        return <Send />;
      case 'location':
        return <Map />;
      default:
        return <RefreshCw />;
    }
  };

  const getIconColorClass = (status?: string) => {
    switch (status) {
      case 'success':
        return 'bg-primary-500';
      case 'warning':
        return 'bg-amber-500';
      case 'error':
        return 'bg-red-500';
      case 'info':
        return 'bg-blue-500';
      default:
        return 'bg-gray-300';
    }
  };

  const formatTime = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return {
        relative: formatDistanceToNow(date, { addSuffix: true }),
        absolute: format(date, 'MMM d, yyyy - h:mm a')
      };
    } catch (e) {
      return {
        relative: "Unknown time",
        absolute: dateString
      };
    }
  };

  if (loading) {
    return (
      <Card>
        <CardHeader className="border-b border-gray-100 p-5">
          <CardTitle className="text-base font-medium">Activity Timeline</CardTitle>
        </CardHeader>
        <CardContent className="p-5">
          <div className="animate-pulse">
            <div className="relative">
              <div className="absolute h-full w-0.5 bg-gray-200 left-5"></div>
              
              <div className="space-y-6">
                {[1, 2, 3, 4, 5].map((i) => (
                  <div key={i} className="flex items-start ml-0.5">
                    <div className="flex-shrink-0 w-10 h-10 rounded-full bg-gray-200 z-10"></div>
                    <div className="ml-4 flex-1">
                      <div className="h-4 bg-gray-200 rounded w-1/2 mb-2"></div>
                      <div className="h-3 bg-gray-200 rounded w-1/3 mb-1"></div>
                      <div className="h-3 bg-gray-200 rounded w-2/3"></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="border-b border-gray-100 p-5">
        <CardTitle className="text-base font-medium">Activity Timeline</CardTitle>
      </CardHeader>
      <CardContent className="p-5">
        <div className="relative">
          {/* Timeline line */}
          <div className="absolute h-full w-0.5 bg-gray-200 left-5"></div>
          
          {/* Timeline events */}
          <div className="space-y-6">
            {events.map((event) => (
              <div key={event.id} className="flex items-start ml-0.5">
                <div className={`flex-shrink-0 w-10 h-10 rounded-full ${getIconColorClass(event.status)} flex items-center justify-center text-white z-10`}>
                  {getEventIcon(event.icon)}
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium">{event.title}</p>
                  <p className="text-xs text-gray-500">{formatTime(event.time).absolute}</p>
                  <p className="text-xs text-gray-700 mt-1">{event.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
