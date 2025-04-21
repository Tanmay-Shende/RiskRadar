import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  TrendingUp, 
  MapPin, 
  Shield, 
  AlertCircle, 
  Clock, 
  CreditCard,
  ArrowUpCircle,
  Zap,
  CheckCircle,
  BarChart2,
  Sparkles,
  ChevronDown,
  ChevronRight
} from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";

interface AIInsightsProps {
  loading?: boolean;
  timePeriod: 'day' | 'week' | 'month';
}

export default function AIInsights({ loading = false, timePeriod }: AIInsightsProps) {
  const [isOpen, setIsOpen] = useState(false);
  const insights = [
    {
      icon: <TrendingUp className="h-4 w-4 text-red-500" />,
      title: `Fraud attempts are up 23% in the last ${timePeriod}`,
      description: 'This is a concerning trend that requires immediate attention to strengthen prevention measures.',
      iconBg: 'bg-red-100'
    },
    {
      icon: <MapPin className="h-4 w-4 text-blue-500" />,
      title: '35% of fraud comes from location-based risks',
      description: 'Unusual login locations and IP addresses are your highest risk signals.',
      iconBg: 'bg-blue-100'
    },
    {
      icon: <Shield className="h-4 w-4 text-green-500" />,
      title: 'Your detection rate is excellent at 92%',
      description: 'Your system is performing above the industry average of 85% for fraud detection.',
      iconBg: 'bg-green-100'
    },
    {
      icon: <AlertCircle className="h-4 w-4 text-yellow-500" />,
      title: '7% false positive rate needs attention',
      description: 'Consider reviewing your rules to reduce legitimate transactions being flagged.',
      iconBg: 'bg-yellow-100'
    },
    {
      icon: <Clock className="h-4 w-4 text-purple-500" />,
      title: 'Most fraud attempts occur between 1-3 AM',
      description: 'There\'s a clear spike in fraudulent activity during early morning hours.',
      iconBg: 'bg-purple-100'
    },
    {
      icon: <CreditCard className="h-4 w-4 text-red-500" />,
      title: 'Account takeover is your top fraud type at 35%',
      description: 'Focus on strengthening account security and implementing better authentication.',
      iconBg: 'bg-red-100'
    },
    {
      icon: <ArrowUpCircle className="h-4 w-4 text-blue-500" />,
      title: 'Prevented $71,000 in fraud losses this month',
      description: 'Your risk system has successfully protected significant revenue.',
      iconBg: 'bg-blue-100'
    },
    {
      icon: <Zap className="h-4 w-4 text-orange-500" />,
      title: 'IP Address rules are underperforming',
      description: 'These rules have the lowest efficiency at 58%, contributing to many false positives.',
      iconBg: 'bg-orange-100'
    },
    {
      icon: <CheckCircle className="h-4 w-4 text-green-500" />,
      title: 'Transaction Amount rules performing exceptionally well',
      description: 'These rules have 95% efficiency and have caught numerous high-value fraud attempts.',
      iconBg: 'bg-green-100'
    },
    {
      icon: <BarChart2 className="h-4 w-4 text-indigo-500" />,
      title: 'Risk score trending higher in this quarter',
      description: 'Average risk score has increased from 65 to 82, indicating more high-risk activity.',
      iconBg: 'bg-indigo-100'
    }
  ];
  
  return (
    <Card className="col-span-full mb-6">
      <Collapsible
        open={isOpen}
        onOpenChange={setIsOpen}
        className="w-full"
      >
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CollapsibleTrigger asChild>
            <div className="flex items-center w-full justify-between cursor-pointer">
              <CardTitle className="text-lg font-medium flex items-center">
                <Sparkles className="mr-2 h-5 w-5 text-blue-500" />
                AI Insights
              </CardTitle>
              <Button variant="ghost" size="sm" className="p-0 h-8 w-8">
                {isOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
              </Button>
            </div>
          </CollapsibleTrigger>
        </CardHeader>
        <CollapsibleContent>
          <CardContent>
            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                {Array(5).fill(0).map((_, i) => (
                  <div key={i} className="rounded-lg border p-4">
                    <div className="flex gap-3">
                      <Skeleton className="h-8 w-8 rounded-full" />
                      <div className="space-y-2 flex-1">
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-3 w-4/5" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                {insights.map((insight, i) => (
                  <div key={i} className="rounded-lg border p-4">
                    <div className="flex gap-3">
                      <div className={`flex h-8 w-8 items-center justify-center rounded-full ${insight.iconBg}`}>
                        {insight.icon}
                      </div>
                      <div>
                        <h3 className="font-medium text-sm">{insight.title}</h3>
                        <p className="text-xs text-muted-foreground">
                          {insight.description}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </CollapsibleContent>
      </Collapsible>
    </Card>
  );
}