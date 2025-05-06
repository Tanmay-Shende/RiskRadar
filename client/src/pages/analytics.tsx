import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue, SelectGroup, SelectLabel } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

// Types for rule visualization
interface RuleCondition {
  id: string;
  field: string;
  operator: string;
  value: string | number;
  description: string;
}

interface RuleOverlap {
  ruleId1: string;
  ruleId2: string;
  overlapScore: number; // 0-100
  overlapType: 'condition' | 'outcome' | 'both';
  overlapConditions: string[];
}

interface RuleDetail {
  id: string;
  name: string;
  category: 'location' | 'transaction' | 'user_behavior' | 'device' | 'velocity' | 'authentication';
  description: string;
  effectiveness: number;
  triggerCount: number;
  falsePositives: number;
  falsePositiveRate: number;
  businessImpact: number; // 0-100 score
  revenueImpact: number; // Dollar amount saved
  alertsGenerated: number;
  correlation: string;
  conditions: RuleCondition[];
  position: {
    x: number;
    y: number;
  };
  size: number;
  optimizationSuggestions: {
    title: string;
    description: string;
    impact: 'high' | 'medium' | 'low';
    color: string;
  }[];
  aiAnalysis: {
    summary: string;
    problemStatements: string[];
    recommendedActions: string[];
    potentialSavings: number;
  };
}
import { 
  BarChart, 
  Bar, 
  LineChart, 
  Line, 
  PieChart, 
  Pie, 
  Cell, 
  AreaChart, 
  Area,
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer 
} from 'recharts';
import { 
  Calendar,
  Download,
  Filter,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  ShieldAlert,
  Ban,
  Users,
  MapPin,
  CreditCard,
  HardDrive,
  RefreshCw,
  Sparkles,
  AlertCircle,
  Shield,
  Clock,
  ArrowUpCircle,
  Zap,
  CheckCircle,
  BarChart2
} from 'lucide-react';

export default function Analytics() {
  const [timeRange, setTimeRange] = useState('30d');
  const [selectedRuleCategory, setSelectedRuleCategory] = useState('all');
  const [colorBy, setColorBy] = useState('effectiveness');
  const [sizeBy, setSizeBy] = useState('size');
  const [visualizationMode, setVisualizationMode] = useState<'node' | 'overlap' | 'ai' | 'cluster' | 'matrix' | 'treemap'>('node');
  const [selectedRule, setSelectedRule] = useState<RuleDetail | null>(null);
  const [selectedOverlap, setSelectedOverlap] = useState<RuleOverlap | null>(null);
  const [showConditions, setShowConditions] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [effectivenessFilter, setEffectivenessFilter] = useState<[number, number]>([0, 100]);
  const [falsePositiveFilter, setFalsePositiveFilter] = useState<[number, number]>([0, 100]);
  const [pageIndex, setPageIndex] = useState(0);
  const [currentCluster, setCurrentCluster] = useState<string | null>(null);
  const rulesPerPage = 30;
  
  // Sample data - in a real app, this would come from an API
  const fraudTrendsData = [
    { name: 'Jan', fraudAttempts: 65, preventedLoss: 45000, avgRiskScore: 72 },
    { name: 'Feb', fraudAttempts: 59, preventedLoss: 42000, avgRiskScore: 68 },
    { name: 'Mar', fraudAttempts: 80, preventedLoss: 61000, avgRiskScore: 74 },
    { name: 'Apr', fraudAttempts: 81, preventedLoss: 47000, avgRiskScore: 69 },
    { name: 'May', fraudAttempts: 56, preventedLoss: 38000, avgRiskScore: 65 },
    { name: 'Jun', fraudAttempts: 55, preventedLoss: 39000, avgRiskScore: 62 },
    { name: 'Jul', fraudAttempts: 40, preventedLoss: 29000, avgRiskScore: 58 },
    { name: 'Aug', fraudAttempts: 45, preventedLoss: 32000, avgRiskScore: 60 },
    { name: 'Sep', fraudAttempts: 63, preventedLoss: 44000, avgRiskScore: 65 },
    { name: 'Oct', fraudAttempts: 85, preventedLoss: 68000, avgRiskScore: 78 },
    { name: 'Nov', fraudAttempts: 92, preventedLoss: 71000, avgRiskScore: 82 },
    { name: 'Dec', fraudAttempts: 75, preventedLoss: 55000, avgRiskScore: 72 },
  ];

  const fraudTypeData = [
    { name: 'Account Takeover', value: 35, color: '#ff4d4f' },
    { name: 'Payment Fraud', value: 25, color: '#faad14' },
    { name: 'Identity Theft', value: 20, color: '#1890ff' },
    { name: 'Synthetic Identity', value: 10, color: '#52c41a' },
    { name: 'Promo Abuse', value: 10, color: '#722ed1' },
  ];

  const riskFactorsData = [
    { name: 'High Risk Location', count: 157, status: 'high', change: 12 },
    { name: 'Unusual Login Time', count: 89, status: 'medium', change: -5 },
    { name: 'Device Switching', count: 112, status: 'high', change: 20 },
    { name: 'Failed Auth Attempts', count: 64, status: 'medium', change: 8 },
    { name: 'New Payment Method', count: 49, status: 'low', change: -10 },
  ];

  const regionalData = [
    { name: 'North America', value: 40, color: '#1677ff' },
    { name: 'Europe', value: 25, color: '#52c41a' },
    { name: 'Asia', value: 20, color: '#faad14' },
    { name: 'Africa', value: 10, color: '#722ed1' },
    { name: 'South America', value: 5, color: '#eb2f96' },
  ];

  const hourlyDistributionData = Array.from({ length: 24 }, (_, i) => {
    // Generate a realistic pattern with peaks during certain hours
    let value;
    if (i >= 9 && i <= 17) {
      // Business hours - higher fraud attempts
      value = 30 + Math.floor(Math.random() * 40);
    } else if (i >= 0 && i <= 5) {
      // Late night - medium fraud attempts
      value = 15 + Math.floor(Math.random() * 25);
    } else {
      // Other times - lower fraud attempts
      value = 5 + Math.floor(Math.random() * 15);
    }
    return { hour: `${i}:00`, value };
  });

  const rulePerformanceData = [
    { name: 'IP Location Risk', triggered: 128, falsePositives: 12, efficiency: 90 },
    { name: 'Velocity Check', triggered: 95, falsePositives: 8, efficiency: 92 },
    { name: 'Device Fingerprint', triggered: 82, falsePositives: 5, efficiency: 94 },
    { name: 'Amount Threshold', triggered: 76, falsePositives: 14, efficiency: 82 },
    { name: 'User Behavior', triggered: 62, falsePositives: 9, efficiency: 85 },
  ];
  
  // Sample data for KPI over time
  const kpiTimeData = [
    { name: "Jan", preventionRate: 89.8, falsePositive: 4.2 },
    { name: "Feb", preventionRate: 90.1, falsePositive: 3.9 },
    { name: "Mar", preventionRate: 90.7, falsePositive: 3.5 },
    { name: "Apr", preventionRate: 91.2, falsePositive: 3.3 },
    { name: "May", preventionRate: 91.9, falsePositive: 3.1 },
    { name: "Jun", preventionRate: 92.3, falsePositive: 2.9 },
    { name: "Jul", preventionRate: 92.8, falsePositive: 2.8 },
    { name: "Aug", preventionRate: 93.4, falsePositive: 2.7 },
    { name: "Sep", preventionRate: 93.9, falsePositive: 2.6 },
    { name: "Oct", preventionRate: 94.2, falsePositive: 2.4 },
  ];
  
  // Sample rules data for visualization with detailed rule conditions and AI analysis
  const rulesData: RuleDetail[] = [
    {
      id: 'rule-1',
      name: 'Location Risk Score',
      category: 'location',
      description: 'Flags transactions from high-risk countries based on fraud rate data',
      effectiveness: 94.3,
      triggerCount: 2451,
      falsePositives: 138,
      falsePositiveRate: 5.7,
      businessImpact: 87,
      revenueImpact: 142000,
      alertsGenerated: 243,
      correlation: 'High with Amount rules',
      position: { x: 50, y: 50 },
      size: 20,
      conditions: [
        { id: 'c1-1', field: 'country', operator: 'in', value: 'high_risk_countries', description: 'Country is in high-risk list' },
        { id: 'c1-2', field: 'ip_address', operator: 'match', value: 'suspicious_patterns', description: 'IP has suspicious patterns' },
        { id: 'c1-3', field: 'transaction_hour', operator: '>=', value: 22, description: 'Transaction time is late night' }
      ],
      optimizationSuggestions: [
        {
          title: 'Increase Threshold',
          description: 'Increasing the risk threshold by 5% could reduce false positives without affecting detection.',
          impact: 'medium',
          color: 'green'
        },
        {
          title: 'Combine with Velocity',
          description: 'Correlation analysis suggests combining with Velocity rules could improve effectiveness.',
          impact: 'high',
          color: 'blue'
        },
        {
          title: 'Refine Country Risk List',
          description: 'Some countries in your high-risk list have low fraud rates and could be re-evaluated.',
          impact: 'medium',
          color: 'amber'
        }
      ],
      aiAnalysis: {
        summary: "This rule is highly effective but shares duplicate conditions with IP Address Analysis rule",
        problemStatements: [
          "Time conditions overlap with 'User Login Pattern' rule",
          "Country risk evaluation duplicates work done in IP Address rule"
        ],
        recommendedActions: [
          "Merge the time-based components with User Login Pattern rule",
          "Create a unified location risk evaluation system"
        ],
        potentialSavings: 32400
      }
    },
    {
      id: 'rule-2',
      name: 'Transaction Amount Threshold',
      category: 'transaction',
      description: 'Flags high-value transactions above defined thresholds',
      effectiveness: 82.5,
      triggerCount: 1876,
      falsePositives: 328,
      falsePositiveRate: 17.5,
      businessImpact: 76,
      revenueImpact: 235000,
      alertsGenerated: 198,
      correlation: 'Medium with Device rules',
      position: { x: 25, y: 25 },
      size: 16,
      conditions: [
        { id: 'c2-1', field: 'amount', operator: '>', value: 5000, description: 'Amount exceeds $5000' },
        { id: 'c2-2', field: 'new_payee', operator: '==', value: true, description: 'Recipient is new' },
        { id: 'c2-3', field: 'transaction_hour', operator: '>=', value: 22, description: 'Transaction time is late night' }
      ],
      optimizationSuggestions: [
        {
          title: 'Adjust Thresholds by Region',
          description: 'Use different thresholds based on transaction location for better precision.',
          impact: 'high',
          color: 'blue'
        },
        {
          title: 'Add User History Context',
          description: 'Consider user purchase history to reduce false positives for trustworthy customers.',
          impact: 'high',
          color: 'green'
        }
      ],
      aiAnalysis: {
        summary: "High false positive rate due to fixed amount threshold regardless of customer segment",
        problemStatements: [
          "17.5% false positive rate is too high for a core rule",
          "Time condition overlaps with Location Risk Score rule",
          "Business customers regularly trigger false positives"
        ],
        recommendedActions: [
          "Implement segment-based thresholds (retail vs business)",
          "Remove time condition and rely on the Location Risk Score rule for that signal",
          "Create exemption process for trusted business customers"
        ],
        potentialSavings: 78500
      }
    },
    {
      id: 'rule-3',
      name: 'Velocity Check',
      category: 'velocity',
      description: 'Detects multiple transactions in a short time period',
      effectiveness: 91.6,
      triggerCount: 965,
      falsePositives: 81,
      falsePositiveRate: 8.4,
      businessImpact: 92,
      revenueImpact: 118000,
      alertsGenerated: 175,
      correlation: 'High with Authentication rules',
      position: { x: 75, y: 75 },
      size: 16,
      conditions: [
        { id: 'c3-1', field: 'tx_count_30min', operator: '>', value: 3, description: 'More than 3 transactions in 30 minutes' },
        { id: 'c3-2', field: 'amount_change', operator: '>', value: 200, description: 'Amount increases by >200%' },
        { id: 'c3-3', field: 'different_merchants', operator: '>=', value: 3, description: 'Three or more different merchants' }
      ],
      optimizationSuggestions: [
        {
          title: 'Personalize Time Windows',
          description: 'Adjust velocity windows based on user behavior patterns for fewer false positives.',
          impact: 'medium',
          color: 'green'
        }
      ],
      aiAnalysis: {
        summary: "Very effective rule with minimal overlap, but could be refined further",
        problemStatements: [
          "30-minute window is too short for some legitimate shopping patterns",
          "Different merchants condition often flags holiday shopping"
        ],
        recommendedActions: [
          "Extend time window during holiday shopping season",
          "Implement a more sophisticated merchant category check rather than just count"
        ],
        potentialSavings: 14200
      }
    },
    {
      id: 'rule-4',
      name: 'Device Fingerprinting',
      category: 'device',
      description: 'Evaluates device reputation and fingerprint characteristics',
      effectiveness: 88.3,
      triggerCount: 1241,
      falsePositives: 145,
      falsePositiveRate: 11.7,
      businessImpact: 85,
      revenueImpact: 93000,
      alertsGenerated: 152,
      correlation: 'Medium with Location rules',
      position: { x: 33, y: 66 },
      size: 14,
      conditions: [
        { id: 'c4-1', field: 'device_id', operator: 'not_in', value: 'known_devices', description: 'Unknown device' },
        { id: 'c4-2', field: 'browser_fingerprint', operator: 'matches', value: 'suspicious_patterns', description: 'Browser has suspicious characteristics' },
        { id: 'c4-3', field: 'device_age', operator: '<', value: 24, description: 'Device first seen <24 hours ago' }
      ],
      optimizationSuggestions: [
        {
          title: 'Enhance Device Attributes',
          description: 'Collect additional device attributes to improve identification accuracy.',
          impact: 'medium',
          color: 'blue'
        },
        {
          title: 'Reduce Browser False Positives',
          description: 'Current rule triggers too often on certain browser updates.',
          impact: 'medium',
          color: 'amber'
        }
      ],
      aiAnalysis: {
        summary: "Good rule that could benefit from machine learning rather than fixed rules",
        problemStatements: [
          "Browser fingerprinting creates false positives after browser updates",
          "Device age condition doesn't account for legitimate device upgrades"
        ],
        recommendedActions: [
          "Implement machine learning model instead of static rules",
          "Create device reputation scoring system based on behavioral patterns",
          "Introduce progressive authentication for new devices rather than binary blocking"
        ],
        potentialSavings: 42800
      }
    },
    {
      id: 'rule-5',
      name: 'IP Address Analysis',
      category: 'location',
      description: 'Analyzes IP geo-location and proxy/VPN detection',
      effectiveness: 78.9,
      triggerCount: 3452,
      falsePositives: 728,
      falsePositiveRate: 21.1,
      businessImpact: 68,
      revenueImpact: 156000,
      alertsGenerated: 289,
      correlation: 'High with Authentication rules',
      position: { x: 75, y: 33 },
      size: 14,
      conditions: [
        { id: 'c5-1', field: 'ip_country', operator: '!=', value: 'user_country', description: 'IP country differs from registered country' },
        { id: 'c5-2', field: 'ip_type', operator: 'in', value: 'proxy,vpn,tor', description: 'IP is proxy, VPN or Tor' },
        { id: 'c5-3', field: 'asn_risk', operator: '>', value: 75, description: 'ASN has high risk score' }
      ],
      optimizationSuggestions: [
        {
          title: 'Improve VPN Detection',
          description: 'Current VPN detection generates too many false positives for legitimate users.',
          impact: 'high',
          color: 'red'
        },
        {
          title: 'Whitelist Business Travel',
          description: 'Create exceptions for frequent business travelers to reduce false alerts.',
          impact: 'medium',
          color: 'amber'
        }
      ],
      aiAnalysis: {
        summary: "Highest false positive rate (21.1%) requires immediate attention",
        problemStatements: [
          "VPN detection causing significant legitimate transaction declines",
          "IP country condition fails to account for travel and remote work",
          "Rule duplicates location risk evaluation with Location Risk Score rule"
        ],
        recommendedActions: [
          "Merge with Location Risk Score rule for unified location risk assessment",
          "Implement travel notification system for customers",
          "Create legitimate VPN exception system",
          "Consider user behavioral patterns instead of pure IP characteristics"
        ],
        potentialSavings: 128500
      }
    },
    {
      id: 'rule-6',
      name: 'User Login Pattern',
      category: 'user_behavior',
      description: 'Detects unusual login time patterns for users',
      effectiveness: 82.1,
      triggerCount: 2104,
      falsePositives: 376,
      falsePositiveRate: 17.9,
      businessImpact: 72,
      revenueImpact: 98500,
      alertsGenerated: 201,
      correlation: 'High with Location rules',
      position: { x: 30, y: 40 },
      size: 15,
      conditions: [
        { id: 'c6-1', field: 'login_hour', operator: 'not_in', value: 'usual_hours', description: 'Login outside usual hours' },
        { id: 'c6-2', field: 'session_start', operator: '>', value: '23:00', description: 'Session started late night' },
        { id: 'c6-3', field: 'failed_attempts', operator: '>=', value: 2, description: 'Multiple failed attempts before success' }
      ],
      optimizationSuggestions: [
        {
          title: 'Personalize Time Windows',
          description: 'Build individual user activity profiles instead of global time rules.',
          impact: 'high',
          color: 'green'
        },
        {
          title: 'Merge Login Conditions',
          description: 'Combine redundant time-based evaluations into a single check.',
          impact: 'medium',
          color: 'blue'
        }
      ],
      aiAnalysis: {
        summary: "Rule has significant overlap with other time-based conditions across rules",
        problemStatements: [
          "Time conditions duplicate those in Location Risk Score rule",
          "Late night condition doesn't account for international users",
          "Failed attempts often due to password managers and autofill"
        ],
        recommendedActions: [
          "Implement user-specific behavioral profiles instead of fixed time windows",
          "Use machine learning to identify truly anomalous patterns",
          "Account for time zone differences in global user base"
        ],
        potentialSavings: 52800
      }
    },
    {
      id: 'rule-7',
      name: 'Payment Method Change',
      category: 'transaction',
      description: 'Flags transactions with recently changed payment methods',
      effectiveness: 67.4,
      triggerCount: 1845,
      falsePositives: 602,
      falsePositiveRate: 32.6,
      businessImpact: 55,
      revenueImpact: 74200,
      alertsGenerated: 143,
      correlation: 'Medium with Device rules',
      position: { x: 40, y: 70 },
      size: 13,
      conditions: [
        { id: 'c7-1', field: 'new_payment_method', operator: '==', value: true, description: 'Recently added payment method' },
        { id: 'c7-2', field: 'days_since_addition', operator: '<', value: 3, description: 'Payment method added <3 days ago' },
        { id: 'c7-3', field: 'transaction_amount', operator: '>', value: 1000, description: 'Transaction amount exceeds $1000' }
      ],
      optimizationSuggestions: [
        {
          title: 'Consider Customer History',
          description: 'Adjust thresholds based on customer account age and history.',
          impact: 'high',
          color: 'red'
        },
        {
          title: 'Combine with Transaction Amount Rule',
          description: 'Merge with amount threshold rule to reduce redundant evaluations.',
          impact: 'medium',
          color: 'blue'
        }
      ],
      aiAnalysis: {
        summary: "One of the least effective rules with high false positive rate (32.6%)",
        problemStatements: [
          "Fixed 3-day window catches many legitimate new cards",
          "Amount threshold duplicates Transaction Amount Threshold rule",
          "Doesn't account for users with multiple active payment methods"
        ],
        recommendedActions: [
          "Replace with risk scoring model based on multiple factors",
          "Remove amount condition and leverage Transaction Amount Threshold rule",
          "Consider customer tenure and history when evaluating new payment methods"
        ],
        potentialSavings: 93600
      }
    }
  ];
  
  // Define rule overlaps for visualization
  const ruleOverlaps: RuleOverlap[] = [
    { 
      ruleId1: 'rule-1', 
      ruleId2: 'rule-5', 
      overlapScore: 78, 
      overlapType: 'condition',
      overlapConditions: ['Location data evaluation', 'Country risk assessment']
    },
    { 
      ruleId1: 'rule-1', 
      ruleId2: 'rule-6', 
      overlapScore: 65, 
      overlapType: 'condition',
      overlapConditions: ['Time-based assessment', 'Late night activity']
    },
    { 
      ruleId1: 'rule-2', 
      ruleId2: 'rule-7', 
      overlapScore: 82, 
      overlapType: 'condition',
      overlapConditions: ['Amount threshold', 'New payee/payment method']
    },
    { 
      ruleId1: 'rule-3', 
      ruleId2: 'rule-4', 
      overlapScore: 45, 
      overlapType: 'outcome',
      overlapConditions: ['User behavior patterns']
    },
    { 
      ruleId1: 'rule-5', 
      ruleId2: 'rule-6', 
      overlapScore: 58, 
      overlapType: 'both',
      overlapConditions: ['Location-time correlation']
    },
    { 
      ruleId1: 'rule-4', 
      ruleId2: 'rule-7', 
      overlapScore: 52, 
      overlapType: 'outcome',
      overlapConditions: ['New account activity']
    }
  ];

  // Components for summary cards
  const SummaryCard = ({ title, value, subtext, icon, trend, trendDirection, color }: {
    title: string;
    value: string | number;
    subtext?: string;
    icon: React.ReactNode;
    trend?: number;
    trendDirection?: 'up' | 'down';
    color?: string;
  }) => {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-muted-foreground mb-1">{title}</p>
              <div className="flex items-baseline gap-2">
                <h3 className="text-2xl font-bold">{value}</h3>
                {trend !== undefined && (
                  <span className={`text-xs font-medium ${trendDirection === 'up' ? 'text-green-600' : 'text-red-600'}`}>
                    {trendDirection === 'up' ? '+' : ''}{trend}%
                  </span>
                )}
              </div>
              {subtext && <p className="text-xs text-muted-foreground mt-1">{subtext}</p>}
            </div>
            <div className={`p-2 rounded-full ${color || 'bg-primary-50'}`}>
              {icon}
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  const RiskFactorRow = ({ factor }: { factor: { name: string; count: number; status: string; change: number }}) => {
    const getStatusBadge = (status: string) => {
      switch (status) {
        case 'high':
          return <Badge className="bg-red-100 text-red-800 border-red-200 border">High</Badge>;
        case 'medium':
          return <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200 border">Medium</Badge>;
        case 'low':
          return <Badge className="bg-blue-100 text-blue-800 border-blue-200 border">Low</Badge>;
        default:
          return null;
      }
    };

    return (
      <div className="flex items-center justify-between py-3 border-b border-gray-100">
        <div className="flex items-center gap-3">
          <AlertTriangle className="h-4 w-4 text-gray-400" />
          <div>
            <div className="font-medium">{factor.name}</div>
            <div className="text-sm text-muted-foreground">Triggered {factor.count} times</div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {getStatusBadge(factor.status)}
          <span className={`text-xs font-medium ${factor.change > 0 ? 'text-red-600' : 'text-green-600'}`}>
            {factor.change > 0 ? '+' : ''}{factor.change}%
          </span>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Fraud Analytics</h1>
          <p className="text-gray-500 mt-1">
            Monitor fraud patterns, analyze risk factors, and track prevention effectiveness
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-[180px]">
              <Calendar className="mr-2 h-4 w-4" />
              <SelectValue placeholder="Select time range" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7d">Last 7 days</SelectItem>
              <SelectItem value="30d">Last 30 days</SelectItem>
              <SelectItem value="90d">Last 90 days</SelectItem>
              <SelectItem value="12m">Last 12 months</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" size="sm">
            <Download className="mr-1 h-4 w-4" />
            Export
          </Button>
          <Button variant="outline" size="sm">
            <RefreshCw className="mr-1 h-4 w-4" />
            Refresh
          </Button>
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <SummaryCard 
          title="Fraud Attempts" 
          value="892"
          subtext="Last 30 days" 
          icon={<AlertTriangle className="h-5 w-5 text-red-600" />} 
          trend={12} 
          trendDirection="up"
          color="bg-red-50"
        />
        <SummaryCard 
          title="Blocked Transactions" 
          value="354" 
          subtext="42% of attempts" 
          icon={<Ban className="h-5 w-5 text-green-600" />} 
          trend={8} 
          trendDirection="up"
          color="bg-green-50"
        />
        <SummaryCard 
          title="Prevented Loss" 
          value="$521,000" 
          subtext="Average $1,472 per incident" 
          icon={<ShieldAlert className="h-5 w-5 text-blue-600" />} 
          trend={15} 
          trendDirection="up"
          color="bg-blue-50"
        />
        <SummaryCard 
          title="Average Risk Score" 
          value="74" 
          subtext="High risk threshold" 
          icon={<TrendingUp className="h-5 w-5 text-yellow-600" />} 
          trend={3} 
          trendDirection="up"
          color="bg-yellow-50"
        />
      </div>

      {/* Main content tabs */}
      <Tabs defaultValue="ai-insights" className="space-y-6">
        <TabsList className="grid w-full grid-cols-7 lg:w-auto lg:inline-grid">
          <TabsTrigger value="ai-insights">AI Insights</TabsTrigger>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="risk-factors">Risk Factors</TabsTrigger>
          <TabsTrigger value="detection">Detection</TabsTrigger>
          <TabsTrigger value="performance">Rules Performance</TabsTrigger>
          <TabsTrigger value="kpi">Measurable KPIs</TabsTrigger>
          <TabsTrigger value="rule-viz">Rule Visualization</TabsTrigger>
        </TabsList>
        
        {/* AI Insights Tab */}
        <TabsContent value="ai-insights" className="space-y-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <div>
                <CardTitle className="text-lg font-medium">AI Insights</CardTitle>
                <CardDescription>
                  Top insights from your risk data, explained in simple terms
                </CardDescription>
              </div>
              <Sparkles className="h-5 w-5 text-blue-500" />
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="grid grid-cols-1 gap-4">
                  <div className="rounded-lg border p-4">
                    <div className="flex gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-red-100">
                        <TrendingUp className="h-4 w-4 text-red-500" />
                      </div>
                      <div>
                        <h3 className="font-medium">Fraud attempts are up 23% in the last month</h3>
                        <p className="text-sm text-muted-foreground">
                          October and November show a concerning increase in fraud attempts compared to previous months.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-lg border p-4">
                    <div className="flex gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100">
                        <MapPin className="h-4 w-4 text-blue-500" />
                      </div>
                      <div>
                        <h3 className="font-medium">35% of fraud comes from location-based risks</h3>
                        <p className="text-sm text-muted-foreground">
                          Location continues to be your highest risk factor, with unusual login locations triggering most alerts.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-lg border p-4">
                    <div className="flex gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-green-100">
                        <Shield className="h-4 w-4 text-green-500" />
                      </div>
                      <div>
                        <h3 className="font-medium">Your detection rate is excellent at 92%</h3>
                        <p className="text-sm text-muted-foreground">
                          Your system correctly identified most fraud attempts, which is above industry average of 85%.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-lg border p-4">
                    <div className="flex gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-yellow-100">
                        <AlertCircle className="h-4 w-4 text-yellow-500" />
                      </div>
                      <div>
                        <h3 className="font-medium">7% false positive rate needs attention</h3>
                        <p className="text-sm text-muted-foreground">
                          Your system is incorrectly flagging some legitimate transactions. Consider reviewing your rules.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-lg border p-4">
                    <div className="flex gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-purple-100">
                        <Clock className="h-4 w-4 text-purple-500" />
                      </div>
                      <div>
                        <h3 className="font-medium">Most fraud attempts occur between 1-3 AM</h3>
                        <p className="text-sm text-muted-foreground">
                          There's a clear spike in fraudulent activity during early morning hours when monitoring may be reduced.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-lg border p-4">
                    <div className="flex gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-red-100">
                        <CreditCard className="h-4 w-4 text-red-500" />
                      </div>
                      <div>
                        <h3 className="font-medium">Account takeover is your top fraud type at 35%</h3>
                        <p className="text-sm text-muted-foreground">
                          Focus on strengthening account security and implementing better authentication measures.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-lg border p-4">
                    <div className="flex gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100">
                        <ArrowUpCircle className="h-4 w-4 text-blue-500" />
                      </div>
                      <div>
                        <h3 className="font-medium">Prevented $71,000 in fraud losses in November</h3>
                        <p className="text-sm text-muted-foreground">
                          Your risk system has successfully protected significant revenue by blocking fraudulent transactions.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-lg border p-4">
                    <div className="flex gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-orange-100">
                        <Zap className="h-4 w-4 text-orange-500" />
                      </div>
                      <div>
                        <h3 className="font-medium">Use IP Address rules are underperforming</h3>
                        <p className="text-sm text-muted-foreground">
                          These rules have the lowest efficiency at 58%, contributing to many false positives.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-lg border p-4">
                    <div className="flex gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-green-100">
                        <CheckCircle className="h-4 w-4 text-green-500" />
                      </div>
                      <div>
                        <h3 className="font-medium">Transaction Amount rules performing exceptionally well</h3>
                        <p className="text-sm text-muted-foreground">
                          These rules have 95% efficiency and have caught numerous high-value fraud attempts.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-lg border p-4">
                    <div className="flex gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-100">
                        <BarChart2 className="h-4 w-4 text-indigo-500" />
                      </div>
                      <div>
                        <h3 className="font-medium">Risk score trending higher in Q4</h3>
                        <p className="text-sm text-muted-foreground">
                          Average risk score has increased from 65 to 82 in the last quarter, indicating more high-risk activity.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Fraud Trends Graph */}
            <Card className="col-span-1 lg:col-span-2">
              <CardHeader className="pb-2">
                <CardTitle className="text-lg font-medium">Fraud Trends Over Time</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap items-center gap-4 mb-6">
                  <div className="flex items-center gap-2">
                    <div className="h-3 w-3 rounded-full bg-blue-500"></div>
                    <span className="text-sm">Fraud Attempts</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="h-3 w-3 rounded-full bg-green-500"></div>
                    <span className="text-sm">Prevented Loss ($K)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="h-3 w-3 rounded-full bg-red-500"></div>
                    <span className="text-sm">Avg Risk Score</span>
                  </div>
                </div>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={fraudTrendsData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" />
                      <YAxis yAxisId="left" />
                      <YAxis yAxisId="right" orientation="right" />
                      <Tooltip />
                      <Legend />
                      <Line yAxisId="left" type="monotone" dataKey="fraudAttempts" stroke="#3b82f6" strokeWidth={2} />
                      <Line yAxisId="left" type="monotone" dataKey="preventedLoss" stroke="#22c55e" strokeWidth={2} />
                      <Line yAxisId="right" type="monotone" dataKey="avgRiskScore" stroke="#ef4444" strokeWidth={2} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* Fraud Type Distribution */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg font-medium">Fraud Type Distribution</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={fraudTypeData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      >
                        {fraudTypeData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="flex flex-wrap justify-center gap-2 mt-4">
                  {fraudTypeData.map((entry, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <div className="h-3 w-3 rounded-full" style={{ backgroundColor: entry.color }}></div>
                      <span className="text-xs">{entry.name}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Regional Distribution */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg font-medium">Regional Distribution</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={regionalData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      >
                        {regionalData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="flex flex-wrap justify-center gap-2 mt-4">
                  {regionalData.map((entry, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <div className="h-3 w-3 rounded-full" style={{ backgroundColor: entry.color }}></div>
                      <span className="text-xs">{entry.name}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Risk Factors Tab */}
        <TabsContent value="risk-factors" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card className="lg:col-span-2">
              <CardHeader className="pb-2">
                <CardTitle className="text-lg font-medium">Top Risk Factors</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-1">
                  {riskFactorsData.map((factor, index) => (
                    <RiskFactorRow factor={factor} key={index} />
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg font-medium">Risk Sources</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4 pt-4">
                  <div className="flex items-center">
                    <MapPin className="h-5 w-5 text-muted-foreground mr-2" />
                    <div className="space-y-1 flex-1">
                      <div className="flex justify-between">
                        <span className="text-sm font-medium">Location</span>
                        <span className="text-sm">35%</span>
                      </div>
                      <div className="h-2 bg-gray-200 rounded-full">
                        <div className="h-2 rounded-full bg-red-500" style={{ width: '35%' }}></div>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center">
                    <Users className="h-5 w-5 text-muted-foreground mr-2" />
                    <div className="space-y-1 flex-1">
                      <div className="flex justify-between">
                        <span className="text-sm font-medium">User Behavior</span>
                        <span className="text-sm">28%</span>
                      </div>
                      <div className="h-2 bg-gray-200 rounded-full">
                        <div className="h-2 rounded-full bg-yellow-500" style={{ width: '28%' }}></div>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center">
                    <CreditCard className="h-5 w-5 text-muted-foreground mr-2" />
                    <div className="space-y-1 flex-1">
                      <div className="flex justify-between">
                        <span className="text-sm font-medium">Payment Method</span>
                        <span className="text-sm">22%</span>
                      </div>
                      <div className="h-2 bg-gray-200 rounded-full">
                        <div className="h-2 rounded-full bg-blue-500" style={{ width: '22%' }}></div>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center">
                    <HardDrive className="h-5 w-5 text-muted-foreground mr-2" />
                    <div className="space-y-1 flex-1">
                      <div className="flex justify-between">
                        <span className="text-sm font-medium">Device</span>
                        <span className="text-sm">15%</span>
                      </div>
                      <div className="h-2 bg-gray-200 rounded-full">
                        <div className="h-2 rounded-full bg-green-500" style={{ width: '15%' }}></div>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Detection Tab */}
        <TabsContent value="detection" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="col-span-1 lg:col-span-2">
              <CardHeader className="pb-2">
                <CardTitle className="text-lg font-medium">Fraud Attempt Distribution by Hour</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={hourlyDistributionData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="hour" />
                      <YAxis />
                      <Tooltip />
                      <Area type="monotone" dataKey="value" stroke="#3b82f6" fill="#93c5fd" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg font-medium">Detection Metrics</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4 pt-4">
                  <div className="space-y-1">
                    <div className="flex justify-between">
                      <span className="text-sm font-medium">Detection Rate</span>
                      <span className="text-sm">92%</span>
                    </div>
                    <div className="h-2 bg-gray-200 rounded-full">
                      <div className="h-2 rounded-full bg-green-500" style={{ width: '92%' }}></div>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between">
                      <span className="text-sm font-medium">False Positive Rate</span>
                      <span className="text-sm">7%</span>
                    </div>
                    <div className="h-2 bg-gray-200 rounded-full">
                      <div className="h-2 rounded-full bg-yellow-500" style={{ width: '7%' }}></div>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between">
                      <span className="text-sm font-medium">False Negative Rate</span>
                      <span className="text-sm">3%</span>
                    </div>
                    <div className="h-2 bg-gray-200 rounded-full">
                      <div className="h-2 rounded-full bg-red-500" style={{ width: '3%' }}></div>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between">
                      <span className="text-sm font-medium">Rules Efficiency</span>
                      <span className="text-sm">86%</span>
                    </div>
                    <div className="h-2 bg-gray-200 rounded-full">
                      <div className="h-2 rounded-full bg-blue-500" style={{ width: '86%' }}></div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg font-medium">ML Model Performance</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-muted p-4 rounded-lg">
                    <div className="text-sm text-muted-foreground mb-1">Precision</div>
                    <div className="text-2xl font-bold">91.5%</div>
                  </div>
                  <div className="bg-muted p-4 rounded-lg">
                    <div className="text-sm text-muted-foreground mb-1">Recall</div>
                    <div className="text-2xl font-bold">89.2%</div>
                  </div>
                  <div className="bg-muted p-4 rounded-lg">
                    <div className="text-sm text-muted-foreground mb-1">F1 Score</div>
                    <div className="text-2xl font-bold">90.3%</div>
                  </div>
                  <div className="bg-muted p-4 rounded-lg">
                    <div className="text-sm text-muted-foreground mb-1">AUC</div>
                    <div className="text-2xl font-bold">0.95</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Rules Performance Tab */}
        <TabsContent value="performance" className="space-y-6">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg font-medium">Rule Efficiency</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={rulePerformanceData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="triggered" name="Times Triggered" fill="#3b82f6" />
                    <Bar dataKey="falsePositives" name="False Positives" fill="#ef4444" />
                    <Bar dataKey="efficiency" name="Efficiency %" fill="#22c55e" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg font-medium">Top Performing Rules</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {rulePerformanceData
                    .sort((a, b) => b.efficiency - a.efficiency)
                    .slice(0, 3)
                    .map((rule, index) => (
                      <div key={index} className="flex items-center justify-between border-b border-gray-100 pb-3">
                        <div>
                          <div className="font-medium">{rule.name}</div>
                          <div className="text-sm text-muted-foreground">
                            Triggered {rule.triggered} times
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-bold text-green-600">{rule.efficiency}%</div>
                          <div className="text-sm text-muted-foreground">Efficiency</div>
                        </div>
                      </div>
                    ))}
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg font-medium">Lowest Performing Rules</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {rulePerformanceData
                    .sort((a, b) => a.efficiency - b.efficiency)
                    .slice(0, 3)
                    .map((rule, index) => (
                      <div key={index} className="flex items-center justify-between border-b border-gray-100 pb-3">
                        <div>
                          <div className="font-medium">{rule.name}</div>
                          <div className="text-sm text-muted-foreground">
                            {rule.falsePositives} false positives
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-bold text-yellow-600">{rule.efficiency}%</div>
                          <div className="text-sm text-muted-foreground">Efficiency</div>
                        </div>
                      </div>
                    ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Measurable KPIs Tab */}
        <TabsContent value="kpi" className="space-y-6">
          <div className="grid grid-cols-1 gap-6">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg font-medium">Key Performance Indicators</CardTitle>
                <CardDescription>
                  Track and measure the effectiveness of your fraud prevention strategy
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                  <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg p-4 border border-blue-100">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="text-sm font-medium text-blue-800">Fraud Prevention Rate</h3>
                      <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100">Primary KPI</Badge>
                    </div>
                    <div className="text-3xl font-bold text-blue-700">94.2%</div>
                    <div className="mt-1 flex items-center text-xs">
                      <TrendingUp className="h-3 w-3 text-green-600 mr-1" />
                      <span className="text-green-600 font-medium">+2.1%</span>
                      <span className="text-gray-500 ml-1">vs last period</span>
                    </div>
                    <Progress className="h-2 mt-3" value={94.2} />
                    <p className="text-xs text-blue-700 mt-2">
                      Percentage of fraud attempts successfully prevented
                    </p>
                  </div>

                  <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-lg p-4 border border-green-100">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="text-sm font-medium text-green-800">Revenue Protection</h3>
                      <Badge className="bg-green-100 text-green-800 hover:bg-green-100">Business Impact</Badge>
                    </div>
                    <div className="text-3xl font-bold text-green-700">$283K</div>
                    <div className="mt-1 flex items-center text-xs">
                      <TrendingUp className="h-3 w-3 text-green-600 mr-1" />
                      <span className="text-green-600 font-medium">+15.6%</span>
                      <span className="text-gray-500 ml-1">vs last period</span>
                    </div>
                    <Progress className="h-2 mt-3" value={82} />
                    <p className="text-xs text-green-700 mt-2">
                      Total dollar value protected from fraud attempts
                    </p>
                  </div>

                  <div className="bg-gradient-to-br from-amber-50 to-yellow-50 rounded-lg p-4 border border-amber-100">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="text-sm font-medium text-amber-800">False Positive Rate</h3>
                      <Badge className="bg-amber-100 text-amber-800 hover:bg-amber-100">User Experience</Badge>
                    </div>
                    <div className="text-3xl font-bold text-amber-700">2.4%</div>
                    <div className="mt-1 flex items-center text-xs">
                      <TrendingDown className="h-3 w-3 text-green-600 mr-1" />
                      <span className="text-green-600 font-medium">-1.3%</span>
                      <span className="text-gray-500 ml-1">vs last period</span>
                    </div>
                    <Progress className="h-2 mt-3" value={24} color="amber" />
                    <p className="text-xs text-amber-700 mt-2">
                      Legitimate transactions incorrectly flagged as fraud
                    </p>
                  </div>
                </div>

                <div className="space-y-6">
                  <div>
                    <h3 className="text-sm font-medium mb-4">KPI Breakdown by Category</h3>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Category</TableHead>
                          <TableHead>Detection Rate</TableHead>
                          <TableHead>False Positives</TableHead>
                          <TableHead>Revenue Impact</TableHead>
                          <TableHead>Trend</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        <TableRow>
                          <TableCell className="font-medium">Location-based</TableCell>
                          <TableCell>
                            <div className="flex items-center">
                              <span className="font-medium">96.3%</span>
                              <Badge className="ml-2 bg-green-100 text-green-800 hover:bg-green-100">High</Badge>
                            </div>
                          </TableCell>
                          <TableCell>1.8%</TableCell>
                          <TableCell>$92K</TableCell>
                          <TableCell>
                            <TrendingUp className="h-4 w-4 text-green-600" />
                          </TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">Transaction Amount</TableCell>
                          <TableCell>
                            <div className="flex items-center">
                              <span className="font-medium">94.7%</span>
                              <Badge className="ml-2 bg-green-100 text-green-800 hover:bg-green-100">High</Badge>
                            </div>
                          </TableCell>
                          <TableCell>2.1%</TableCell>
                          <TableCell>$78K</TableCell>
                          <TableCell>
                            <TrendingUp className="h-4 w-4 text-green-600" />
                          </TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">User Behavior</TableCell>
                          <TableCell>
                            <div className="flex items-center">
                              <span className="font-medium">89.2%</span>
                              <Badge className="ml-2 bg-blue-100 text-blue-800 hover:bg-blue-100">Medium</Badge>
                            </div>
                          </TableCell>
                          <TableCell>3.6%</TableCell>
                          <TableCell>$54K</TableCell>
                          <TableCell>
                            <TrendingUp className="h-4 w-4 text-green-600" />
                          </TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">Device Fingerprint</TableCell>
                          <TableCell>
                            <div className="flex items-center">
                              <span className="font-medium">92.5%</span>
                              <Badge className="ml-2 bg-green-100 text-green-800 hover:bg-green-100">High</Badge>
                            </div>
                          </TableCell>
                          <TableCell>1.9%</TableCell>
                          <TableCell>$43K</TableCell>
                          <TableCell>
                            <TrendingUp className="h-4 w-4 text-green-600" />
                          </TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">IP Address</TableCell>
                          <TableCell>
                            <div className="flex items-center">
                              <span className="font-medium">76.8%</span>
                              <Badge className="ml-2 bg-amber-100 text-amber-800 hover:bg-amber-100">Low</Badge>
                            </div>
                          </TableCell>
                          <TableCell>7.2%</TableCell>
                          <TableCell>$16K</TableCell>
                          <TableCell>
                            <TrendingDown className="h-4 w-4 text-red-600" />
                          </TableCell>
                        </TableRow>
                      </TableBody>
                    </Table>
                  </div>

                  <div>
                    <h3 className="text-sm font-medium mb-4">KPI Targets and Progress</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <Card>
                        <CardHeader className="pb-2">
                          <CardTitle className="text-md font-medium">Fraud Prevention Targets</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-4">
                            <div className="space-y-1">
                              <div className="flex justify-between items-center">
                                <span className="text-sm">Q4 Target (95%)</span>
                                <span className="text-sm font-medium">94.2% Complete</span>
                              </div>
                              <Progress value={94.2 / 95 * 100} className="h-2" />
                            </div>
                            <div className="space-y-1">
                              <div className="flex justify-between items-center">
                                <span className="text-sm">Annual Target ($350K protected)</span>
                                <span className="text-sm font-medium">$283K (80.9%)</span>
                              </div>
                              <Progress value={80.9} className="h-2" />
                            </div>
                            <div className="space-y-1">
                              <div className="flex justify-between items-center">
                                <span className="text-sm">False Positive Target (&lt; 2%)</span>
                                <span className="text-sm font-medium">2.4% (83.3% to goal)</span>
                              </div>
                              <Progress value={83.3} className="h-2" />
                            </div>
                          </div>
                        </CardContent>
                      </Card>

                      <Card>
                        <CardHeader className="pb-2">
                          <CardTitle className="text-md font-medium">KPI Over Time</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="h-60">
                            <ResponsiveContainer width="100%" height="100%">
                              <LineChart data={kpiTimeData}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="name" />
                                <YAxis />
                                <Tooltip />
                                <Legend />
                                <Line type="monotone" dataKey="preventionRate" name="Prevention Rate" stroke="#3b82f6" strokeWidth={2} />
                                <Line type="monotone" dataKey="falsePositive" name="False Positive Rate" stroke="#ef4444" strokeWidth={2} />
                              </LineChart>
                            </ResponsiveContainer>
                          </div>
                        </CardContent>
                      </Card>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Rule Visualization Tab */}
        <TabsContent value="rule-viz" className="space-y-6">
          <div className="grid grid-cols-1 gap-6">
            <Card>
              <CardHeader>
                <div className="flex flex-col space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-lg font-medium">Rule Visualization for 500+ Rules</CardTitle>
                      <CardDescription>
                        Identify rule overlaps, inefficiencies, and optimization opportunities
                      </CardDescription>
                    </div>
                    <div className="flex items-center space-x-3">
                      <div className="relative">
                        <input
                          type="text"
                          placeholder="Search rules..."
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          className="w-64 h-9 px-3 py-2 text-sm rounded-md border border-input bg-background"
                        />
                        {searchQuery && (
                          <button 
                            className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-600"
                            onClick={() => setSearchQuery('')}
                          >
                            ✕
                          </button>
                        )}
                      </div>
                      
                      <div className="flex p-1 bg-gray-100 rounded-md">
                        <Button 
                          variant={visualizationMode === 'node' ? 'default' : 'ghost'} 
                          size="sm"
                          onClick={() => setVisualizationMode('node')}
                          className="text-xs"
                        >
                          Node View
                        </Button>
                        <Button 
                          variant={visualizationMode === 'overlap' ? 'default' : 'ghost'} 
                          size="sm"
                          onClick={() => setVisualizationMode('overlap')}
                          className="text-xs"
                        >
                          Overlap
                        </Button>
                        <Button 
                          variant={visualizationMode === 'cluster' ? 'default' : 'ghost'} 
                          size="sm"
                          onClick={() => setVisualizationMode('cluster')}
                          className="text-xs"
                        >
                          Clusters
                        </Button>
                        <Button 
                          variant={visualizationMode === 'treemap' ? 'default' : 'ghost'} 
                          size="sm"
                          onClick={() => setVisualizationMode('treemap')}
                          className="text-xs"
                        >
                          Treemap
                        </Button>
                        <Button 
                          variant={visualizationMode === 'matrix' ? 'default' : 'ghost'} 
                          size="sm"
                          onClick={() => setVisualizationMode('matrix')}
                          className="text-xs"
                        >
                          Matrix
                        </Button>
                        <Button 
                          variant={visualizationMode === 'ai' ? 'default' : 'ghost'} 
                          size="sm"
                          onClick={() => setVisualizationMode('ai')}
                          className="text-xs"
                        >
                          AI Analysis
                        </Button>
                      </div>

                      <Button variant="outline" size="sm" onClick={() => setShowConditions(!showConditions)}>
                        {showConditions ? 'Hide Conditions' : 'Show Conditions'}
                      </Button>
                    </div>
                  </div>
                  
                  {/* Common filters across visualization modes */}
                  <div className="flex items-center justify-between px-2 py-2 bg-gray-50 rounded-lg">
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-medium">Effectiveness:</span>
                        <div className="flex items-center gap-1">
                          <span className="text-xs">{effectivenessFilter[0]}%</span>
                          <div className="w-32 h-2 bg-gray-200 rounded-full relative">
                            <div 
                              className="absolute h-2 bg-green-500 rounded-full"
                              style={{
                                left: `${effectivenessFilter[0]}%`,
                                width: `${effectivenessFilter[1] - effectivenessFilter[0]}%`
                              }}
                            ></div>
                            <input 
                              type="range" 
                              min={0} 
                              max={100} 
                              value={effectivenessFilter[0]} 
                              onChange={(e) => setEffectivenessFilter([parseInt(e.target.value), effectivenessFilter[1]])}
                              className="absolute w-full h-2 opacity-0 cursor-pointer"
                            />
                          </div>
                          <span className="text-xs">{effectivenessFilter[1]}%</span>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-medium">False Positives:</span>
                        <div className="flex items-center gap-1">
                          <span className="text-xs">{falsePositiveFilter[0]}%</span>
                          <div className="w-32 h-2 bg-gray-200 rounded-full relative">
                            <div 
                              className="absolute h-2 bg-red-500 rounded-full"
                              style={{
                                left: `${falsePositiveFilter[0]}%`,
                                width: `${falsePositiveFilter[1] - falsePositiveFilter[0]}%`
                              }}
                            ></div>
                            <input 
                              type="range" 
                              min={0} 
                              max={100} 
                              value={falsePositiveFilter[0]} 
                              onChange={(e) => setFalsePositiveFilter([parseInt(e.target.value), falsePositiveFilter[1]])}
                              className="absolute w-full h-2 opacity-0 cursor-pointer"
                            />
                          </div>
                          <span className="text-xs">{falsePositiveFilter[1]}%</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-gray-500">Showing {rulesData.length} of 500 rules</span>
                      <Button variant="outline" size="sm" className="h-7 px-2">
                        <Filter className="h-3 w-3 mr-1" /> Filters
                      </Button>
                      <Button variant="ghost" size="sm" className="h-7 px-2 text-xs">
                        Reset
                      </Button>
                    </div>
                  </div>

                  {visualizationMode === 'node' && (
                    <div className="flex items-center justify-between">
                      <div className="flex flex-wrap gap-2">
                        <Badge 
                          variant="outline" 
                          className={`cursor-pointer ${selectedRuleCategory === 'all' ? 'bg-gray-100' : ''} hover:bg-gray-200`}
                          onClick={() => setSelectedRuleCategory('all')}
                        >
                          All Rules
                        </Badge>
                        <Badge 
                          variant="outline" 
                          className={`cursor-pointer ${selectedRuleCategory === 'location' ? 'bg-gray-100' : ''} hover:bg-gray-200`}
                          onClick={() => setSelectedRuleCategory('location')}
                        >
                          Location
                        </Badge>
                        <Badge 
                          variant="outline" 
                          className={`cursor-pointer ${selectedRuleCategory === 'transaction' ? 'bg-gray-100' : ''} hover:bg-gray-200`}
                          onClick={() => setSelectedRuleCategory('transaction')}
                        >
                          Transaction
                        </Badge>
                        <Badge 
                          variant="outline" 
                          className={`cursor-pointer ${selectedRuleCategory === 'user_behavior' ? 'bg-gray-100' : ''} hover:bg-gray-200`}
                          onClick={() => setSelectedRuleCategory('user_behavior')}
                        >
                          User Behavior
                        </Badge>
                        <Badge 
                          variant="outline" 
                          className={`cursor-pointer ${selectedRuleCategory === 'device' ? 'bg-gray-100' : ''} hover:bg-gray-200`}
                          onClick={() => setSelectedRuleCategory('device')}
                        >
                          Device
                        </Badge>
                        <Badge 
                          variant="outline" 
                          className={`cursor-pointer ${selectedRuleCategory === 'velocity' ? 'bg-gray-100' : ''} hover:bg-gray-200`}
                          onClick={() => setSelectedRuleCategory('velocity')}
                        >
                          Velocity
                        </Badge>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Select value={colorBy} onValueChange={setColorBy}>
                          <SelectTrigger className="w-[140px]">
                            <SelectValue placeholder="Color by" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectGroup>
                              <SelectLabel>Coloring</SelectLabel>
                              <SelectItem value="effectiveness">Effectiveness</SelectItem>
                              <SelectItem value="category">Category</SelectItem>
                              <SelectItem value="falsePositives">False Positives</SelectItem>
                            </SelectGroup>
                          </SelectContent>
                        </Select>
                        <Select value={sizeBy} onValueChange={setSizeBy}>
                          <SelectTrigger className="w-[140px]">
                            <SelectValue placeholder="Size by" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectGroup>
                              <SelectLabel>Node Size</SelectLabel>
                              <SelectItem value="size">Trigger Count</SelectItem>
                              <SelectItem value="impact">Business Impact</SelectItem>
                              <SelectItem value="alerts">Alerts Generated</SelectItem>
                            </SelectGroup>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  )}
                  
                  {visualizationMode === 'overlap' && (
                    <div className="flex items-center justify-between">
                      <div className="flex gap-2 items-center">
                        <p className="text-sm font-medium">Showing rule overlaps and redundancies</p>
                        <Badge className="bg-blue-100 text-blue-800">Condition Overlap</Badge>
                        <Badge className="bg-green-100 text-green-800">Outcome Overlap</Badge>
                        <Badge className="bg-purple-100 text-purple-800">Both</Badge>
                      </div>
                      <Select defaultValue="strength">
                        <SelectTrigger className="w-[180px]">
                          <SelectValue placeholder="Overlap threshold" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectGroup>
                            <SelectLabel>Overlap Threshold</SelectLabel>
                            <SelectItem value="all">Show All</SelectItem>
                            <SelectItem value="strong">Strong (75%+)</SelectItem>
                            <SelectItem value="medium">Medium (50%+)</SelectItem>
                            <SelectItem value="weak">Weak (25%+)</SelectItem>
                          </SelectGroup>
                        </SelectContent>
                      </Select>
                    </div>
                  )}
                  
                  {visualizationMode === 'ai' && (
                    <div className="flex items-center justify-between">
                      <div className="flex gap-2 items-center">
                        <p className="text-sm font-medium">AI-driven rule optimization recommendations</p>
                        <Badge className="bg-red-100 text-red-800">High Priority</Badge>
                        <Badge className="bg-amber-100 text-amber-800">Medium Priority</Badge>
                        <Badge className="bg-blue-100 text-blue-800">Low Priority</Badge>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-muted-foreground">Potential annual savings:</span>
                        <span className="font-bold">${
                          rulesData.reduce((sum, rule) => sum + (rule.aiAnalysis?.potentialSavings || 0), 0)
                          .toLocaleString()
                        }</span>
                      </div>
                    </div>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex gap-6">
                  <div className="w-3/4">
                    <div className="rounded-md border h-[600px] p-4 relative bg-gradient-to-br from-slate-50 to-gray-50">
                      {/* Rule visualization - Node Mode */}
                      {visualizationMode === 'node' && (
                        <div className="absolute inset-0 flex items-center justify-center">
                          <div className="relative w-full h-full">
                            {/* Interactive visualization based on selected filters */}
                            {rulesData
                              .filter(rule => selectedRuleCategory === 'all' || rule.category === selectedRuleCategory)
                              .map((rule) => {
                                // Calculate node color based on selected coloring
                                let bgColor = '';
                                if (colorBy === 'effectiveness') {
                                  if (rule.effectiveness > 90) bgColor = 'bg-green-500';
                                  else if (rule.effectiveness > 85) bgColor = 'bg-blue-500';
                                  else if (rule.effectiveness > 70) bgColor = 'bg-amber-500';
                                  else bgColor = 'bg-red-500';
                                } else if (colorBy === 'category') {
                                  if (rule.category === 'location') bgColor = 'bg-blue-500';
                                  else if (rule.category === 'transaction') bgColor = 'bg-green-500';
                                  else if (rule.category === 'velocity') bgColor = 'bg-purple-500';
                                  else if (rule.category === 'device') bgColor = 'bg-amber-500';
                                  else if (rule.category === 'user_behavior') bgColor = 'bg-pink-500';
                                  else bgColor = 'bg-gray-500';
                                } else if (colorBy === 'falsePositives') {
                                  if (rule.falsePositiveRate < 5) bgColor = 'bg-green-500';
                                  else if (rule.falsePositiveRate < 10) bgColor = 'bg-blue-500';
                                  else if (rule.falsePositiveRate < 15) bgColor = 'bg-amber-500';
                                  else bgColor = 'bg-red-500';
                                }
                                
                                // Calculate node size based on selected sizing
                                let nodeSize = rule.size;
                                if (sizeBy === 'impact') {
                                  nodeSize = (rule.businessImpact / 10);
                                } else if (sizeBy === 'alerts') {
                                  nodeSize = (rule.alertsGenerated / 20);
                                }
                                
                                return (
                                  <div 
                                    key={rule.id}
                                    className={`absolute rounded-full ${bgColor} opacity-80 flex items-center justify-center text-white font-medium cursor-pointer transition-all duration-300 hover:opacity-100 hover:shadow-lg`}
                                    style={{ 
                                      top: `${rule.position.y}%`, 
                                      left: `${rule.position.x}%`,
                                      width: `${nodeSize}rem`,
                                      height: `${nodeSize}rem`,
                                      transform: 'translate(-50%, -50%)'
                                    }}
                                    onClick={() => {
                                      setSelectedRule(rule);
                                      setSelectedOverlap(null);
                                    }}
                                  >
                                    {rule.name.split(' ')[0]}
                                    {showConditions && (
                                      <div className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 bg-white/90 backdrop-blur-sm p-1 rounded text-[9px] text-gray-700 whitespace-nowrap shadow-sm">
                                        {rule.conditions.length} conditions
                                      </div>
                                    )}
                                  </div>
                                );
                              })}
                            
                            {/* Node mode legend */}
                            <div className="absolute bottom-4 right-4 bg-white/80 backdrop-blur-sm p-3 rounded-md shadow-sm">
                              <div className="text-xs font-medium mb-2">Legend - {
                                colorBy === 'effectiveness' ? 'Effectiveness' :
                                colorBy === 'category' ? 'Rule Category' :
                                'False Positive Rate'
                              }</div>
                              <div className="space-y-1">
                                {colorBy === 'effectiveness' && (
                                  <>
                                    <div className="flex items-center gap-2">
                                      <div className="w-3 h-3 rounded-full bg-green-500"></div>
                                      <span className="text-xs">High Effectiveness (&gt;90%)</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                      <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                                      <span className="text-xs">Medium Effectiveness (70-90%)</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                      <div className="w-3 h-3 rounded-full bg-amber-500"></div>
                                      <span className="text-xs">Low Effectiveness (50-70%)</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                      <div className="w-3 h-3 rounded-full bg-red-500"></div>
                                      <span className="text-xs">Poor Effectiveness (&lt;50%)</span>
                                    </div>
                                  </>
                                )}
                                
                                {colorBy === 'category' && (
                                  <>
                                    <div className="flex items-center gap-2">
                                      <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                                      <span className="text-xs">Location Rules</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                      <div className="w-3 h-3 rounded-full bg-green-500"></div>
                                      <span className="text-xs">Transaction Rules</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                      <div className="w-3 h-3 rounded-full bg-purple-500"></div>
                                      <span className="text-xs">Velocity Rules</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                      <div className="w-3 h-3 rounded-full bg-amber-500"></div>
                                      <span className="text-xs">Device Rules</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                      <div className="w-3 h-3 rounded-full bg-pink-500"></div>
                                      <span className="text-xs">User Behavior Rules</span>
                                    </div>
                                  </>
                                )}
                                
                                {colorBy === 'falsePositives' && (
                                  <>
                                    <div className="flex items-center gap-2">
                                      <div className="w-3 h-3 rounded-full bg-green-500"></div>
                                      <span className="text-xs">Low False Positives (&lt;5%)</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                      <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                                      <span className="text-xs">Medium FP (5-10%)</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                      <div className="w-3 h-3 rounded-full bg-amber-500"></div>
                                      <span className="text-xs">High FP (10-15%)</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                      <div className="w-3 h-3 rounded-full bg-red-500"></div>
                                      <span className="text-xs">Very High FP (&gt;15%)</span>
                                    </div>
                                  </>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                      
                      {/* Rule visualization - Overlap Mode */}
                      {visualizationMode === 'overlap' && (
                        <div className="absolute inset-0 flex items-center justify-center">
                          <div className="relative w-full h-full">
                            {/* Rule nodes */}
                            {rulesData.map((rule) => {
                              // Calculate node color based on false positive rate
                              let bgColor;
                              if (rule.falsePositiveRate < 5) bgColor = 'bg-green-500';
                              else if (rule.falsePositiveRate < 10) bgColor = 'bg-blue-500';
                              else if (rule.falsePositiveRate < 15) bgColor = 'bg-amber-500';
                              else bgColor = 'bg-red-500';
                              
                              return (
                                <div 
                                  key={rule.id}
                                  className={`absolute rounded-full ${bgColor} opacity-80 flex items-center justify-center text-white font-medium cursor-pointer transition-all duration-300 hover:opacity-100 hover:shadow-lg`}
                                  style={{ 
                                    top: `${rule.position.y}%`, 
                                    left: `${rule.position.x}%`,
                                    width: `${rule.size * 0.8}rem`,
                                    height: `${rule.size * 0.8}rem`,
                                    transform: 'translate(-50%, -50%)'
                                  }}
                                  onClick={() => {
                                    setSelectedRule(rule);
                                    setSelectedOverlap(null);
                                  }}
                                >
                                  {rule.name.split(' ')[0]}
                                </div>
                              );
                            })}
                            
                            {/* Connection lines showing overlaps */}
                            <svg className="absolute inset-0 w-full h-full" style={{ zIndex: -1 }}>
                              {ruleOverlaps.map((overlap, index) => {
                                const rule1 = rulesData.find(r => r.id === overlap.ruleId1);
                                const rule2 = rulesData.find(r => r.id === overlap.ruleId2);
                                
                                if (!rule1 || !rule2) return null;
                                
                                // Determine stroke color based on overlap type
                                let strokeColor;
                                if (overlap.overlapType === 'condition') strokeColor = '#3b82f6';
                                else if (overlap.overlapType === 'outcome') strokeColor = '#22c55e';
                                else strokeColor = '#a855f7';
                                
                                // Determine stroke width based on overlap score
                                const strokeWidth = (overlap.overlapScore / 20);
                                
                                // Calculate positions
                                const x1 = `${rule1.position.x}%`;
                                const y1 = `${rule1.position.y}%`;
                                const x2 = `${rule2.position.x}%`;
                                const y2 = `${rule2.position.y}%`;
                                
                                return (
                                  <g key={`overlap-${index}`} onClick={() => setSelectedOverlap(overlap)}>
                                    <line 
                                      x1={x1} y1={y1} x2={x2} y2={y2}
                                      stroke={strokeColor}
                                      strokeWidth={strokeWidth}
                                      strokeOpacity="0.6"
                                      className="cursor-pointer hover:stroke-opacity-100 transition-all"
                                    />
                                    
                                    {/* Overlap label for strong overlaps */}
                                    {overlap.overlapScore > 70 && (
                                      <text
                                        x={`${(parseInt(rule1.position.x) + parseInt(rule2.position.x)) / 2}%`}
                                        y={`${(parseInt(rule1.position.y) + parseInt(rule2.position.y)) / 2}%`}
                                        dy="-10"
                                        textAnchor="middle"
                                        className="text-xs font-medium fill-gray-700 cursor-pointer"
                                      >
                                        {overlap.overlapScore}%
                                      </text>
                                    )}
                                  </g>
                                );
                              })}
                            </svg>
                            
                            {/* Overlap mode legend */}
                            <div className="absolute bottom-4 right-4 bg-white/80 backdrop-blur-sm p-3 rounded-md shadow-sm">
                              <div className="text-xs font-medium mb-2">Overlap Legend</div>
                              <div className="space-y-1">
                                <div className="flex items-center gap-2">
                                  <div className="w-8 h-[2px] bg-blue-500"></div>
                                  <span className="text-xs">Condition Overlap</span>
                                </div>
                                <div className="flex items-center gap-2">
                                  <div className="w-8 h-[2px] bg-green-500"></div>
                                  <span className="text-xs">Outcome Overlap</span>
                                </div>
                                <div className="flex items-center gap-2">
                                  <div className="w-8 h-[2px] bg-purple-500"></div>
                                  <span className="text-xs">Both Types</span>
                                </div>
                                <div className="flex items-center gap-2 mt-2">
                                  <div className="w-8 h-[4px] bg-gray-500"></div>
                                  <span className="text-xs">Thicker = Higher Overlap</span>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                      
                      {/* Rule visualization - Treemap mode (great for visualizing 500+ rules) */}
                      {visualizationMode === 'treemap' && (
                        <div className="absolute inset-0 flex items-center justify-center">
                          <div className="relative w-full h-full p-4">
                            <div className="absolute top-2 left-2 z-10 bg-white/90 backdrop-blur-sm px-3 py-2 rounded-md shadow-sm">
                              <h3 className="text-sm font-medium mb-1">Treemap Visualization of 500 Rules</h3>
                              <p className="text-xs text-gray-500">Size represents rule usage frequency; color represents effectiveness</p>
                            </div>
                            
                            {/* Interactive treemap */}
                            <div className="relative w-full h-full flex flex-wrap overflow-auto pt-12">
                              {/* Rule Category Groups */}
                              {['location', 'transaction', 'velocity', 'device', 'user_behavior', 'authentication'].map((category, categoryIndex) => {
                                const categoryRules = rulesData.filter(r => r.category === category);
                                const totalRules = categoryRules.length;
                                const scaleFactor = totalRules / 20; // Assume 500 total rules with even distribution
                                
                                return (
                                  <div 
                                    key={`category-${category}`} 
                                    className="relative m-1 p-1 bg-gray-50 border border-gray-200 overflow-hidden"
                                    style={{
                                      width: `${Math.min(98, 30 + (scaleFactor * 70))}%`,
                                      height: `${Math.min(48, 15 + (scaleFactor * 30))}%`,
                                    }}
                                  >
                                    <div className="font-medium text-sm mb-1 capitalize p-1 bg-white rounded-sm">
                                      {category.replace('_', ' ')} 
                                      <span className="text-xs font-normal text-gray-500 ml-1">({totalRules} rules)</span>
                                    </div>
                                    
                                    <div className="flex flex-wrap h-[calc(100%-26px)] overflow-auto">
                                      {categoryRules.map(rule => {
                                        // Determine color based on effectiveness and false positive rate
                                        let bgColor = '';
                                        if (rule.effectiveness > 90) bgColor = 'bg-green-500';
                                        else if (rule.effectiveness > 85) bgColor = 'bg-blue-500';
                                        else if (rule.effectiveness > 70) bgColor = 'bg-amber-500';
                                        else bgColor = 'bg-red-500';
                                        
                                        // Calculate size based on importance/usage
                                        const size = ((rule.triggerCount / 100) * 0.2) + 0.8; // Scale factor
                                        
                                        return (
                                          <div
                                            key={rule.id}
                                            className={`${bgColor} m-0.5 p-1 text-[7px] text-white font-medium opacity-80 cursor-pointer hover:opacity-100 hover:shadow-md transition-all duration-200 overflow-hidden text-ellipsis whitespace-nowrap`}
                                            style={{
                                              width: `${Math.max(3, 4 * size)}%`,
                                              height: `${Math.max(12, 28 * Math.sqrt(size))}px`,
                                            }}
                                            onClick={() => {
                                              setSelectedRule(rule);
                                              setSelectedOverlap(null);
                                            }}
                                            title={`${rule.name} (${rule.effectiveness.toFixed(1)}% effective)`}
                                          >
                                            {rule.name.length > 15 ? `${rule.name.substring(0, 15)}...` : rule.name}
                                          </div>
                                        );
                                      })}
                                      
                                      {/* Sample additional boxes to show 500 rules visualization */}
                                      {Array.from({ length: Math.max(0, Math.round(80 - categoryRules.length)) }).map((_, idx) => {
                                        const randomEffectiveness = 70 + Math.random() * 30;
                                        let bgColor = '';
                                        if (randomEffectiveness > 90) bgColor = 'bg-green-500';
                                        else if (randomEffectiveness > 85) bgColor = 'bg-blue-500';
                                        else if (randomEffectiveness > 75) bgColor = 'bg-amber-500';
                                        else bgColor = 'bg-red-500';
                                        
                                        const size = 0.5 + Math.random() * 0.8;
                                        
                                        return (
                                          <div
                                            key={`sample-${category}-${idx}`}
                                            className={`${bgColor} m-0.5 p-1 text-[7px] text-white font-medium opacity-40 hover:opacity-60 cursor-pointer transition-all duration-200`}
                                            style={{
                                              width: `${Math.max(3, 4 * size)}%`,
                                              height: `${Math.max(12, 28 * Math.sqrt(size))}px`,
                                            }}
                                            title={`Sample Rule (${randomEffectiveness.toFixed(1)}% effective)`}
                                          >
                                            {/* No text for sample items */}
                                          </div>
                                        );
                                      })}
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                            
                            {/* Treemap legend */}
                            <div className="absolute bottom-4 right-4 bg-white/90 backdrop-blur-sm p-3 rounded-md shadow-sm">
                              <div className="text-xs font-medium mb-2">Legend</div>
                              <div className="space-y-1">
                                <div className="flex items-center gap-2">
                                  <div className="w-3 h-3 bg-green-500"></div>
                                  <span className="text-xs">High Effectiveness (&gt;90%)</span>
                                </div>
                                <div className="flex items-center gap-2">
                                  <div className="w-3 h-3 bg-blue-500"></div>
                                  <span className="text-xs">Medium Effectiveness (85-90%)</span>
                                </div>
                                <div className="flex items-center gap-2">
                                  <div className="w-3 h-3 bg-amber-500"></div>
                                  <span className="text-xs">Low Effectiveness (70-85%)</span>
                                </div>
                                <div className="flex items-center gap-2">
                                  <div className="w-3 h-3 bg-red-500"></div>
                                  <span className="text-xs">Poor Effectiveness (&lt;70%)</span>
                                </div>
                                <div className="flex items-center gap-2 mt-2">
                                  <div className="flex items-center">
                                    <div className="h-3 w-6"></div>
                                    <span className="text-xs">Box Size = Usage Frequency</span>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                      
                      {/* Rule visualization - Matrix view (good for rule similarity) */}
                      {visualizationMode === 'matrix' && (
                        <div className="absolute inset-0 flex items-center justify-center">
                          <div className="relative w-full h-full">
                            <div className="absolute top-3 left-3 z-10 bg-white/90 backdrop-blur-sm px-3 py-2 rounded-md shadow-sm">
                              <h3 className="text-sm font-medium">Rule Similarity Matrix</h3>
                              <p className="text-xs text-gray-500">Darker cells indicate higher rule similarity</p>
                            </div>
                            
                            <div className="w-full h-full overflow-auto p-12">
                              {/* Matrix visualization */}
                              <div className="relative grid grid-cols-7 gap-1 mt-8 ml-8">
                                {/* Category labels on top */}
                                {['location', 'transaction', 'velocity', 'device', 'user_behavior', 'authentication', ''].map((category, idx) => 
                                  <div key={`col-${idx}`} className="text-xs font-medium rotate-45 origin-bottom-left absolute -top-6" style={{ left: `${idx * 4.2 + 0.5}rem` }}>
                                    {category.replace('_', ' ')}
                                  </div>
                                )}
                                
                                {/* Category labels on side */}
                                {['location', 'transaction', 'velocity', 'device', 'user_behavior', 'authentication'].map((category, idx) => 
                                  <div key={`row-${idx}`} className="text-xs font-medium absolute -left-28" style={{ top: `${idx * 4.2 + 0.5}rem` }}>
                                    {category.replace('_', ' ')}
                                  </div>
                                )}
                                
                                {/* Matrix cells */}
                                {Array.from({ length: 36 }).map((_, idx) => {
                                  const row = Math.floor(idx / 6);
                                  const col = idx % 6;
                                  const categories = ['location', 'transaction', 'velocity', 'device', 'user_behavior', 'authentication'];
                                  const rowCategory = categories[row];
                                  const colCategory = categories[col];
                                  
                                  // Color intensity by rule similarity
                                  const similarity = rowCategory === colCategory 
                                    ? 1.0 // Identical categories have high similarity
                                    : (
                                      // Simulate rule similarities between categories
                                      (rowCategory === 'location' && colCategory === 'device') || 
                                      (rowCategory === 'device' && colCategory === 'location') ||
                                      (rowCategory === 'transaction' && colCategory === 'velocity') ||
                                      (rowCategory === 'velocity' && colCategory === 'transaction')
                                    ) ? 0.6 : Math.random() * 0.4; // Other combinations have varying similarity
                                  
                                  const bgOpacity = Math.max(0.1, similarity);
                                  const similarityScore = Math.round(similarity * 100);
                                  
                                  return (
                                    <div 
                                      key={`cell-${idx}`}
                                      className={`h-16 w-16 flex items-center justify-center text-xs font-medium cursor-pointer border border-gray-100 hover:border-blue-300 transition-colors`}
                                      style={{
                                        backgroundColor: `rgba(37, 99, 235, ${bgOpacity})`,
                                        color: bgOpacity > 0.5 ? 'white' : 'black'
                                      }}
                                      onClick={() => {
                                        // Would show rules from these categories that overlap
                                      }}
                                    >
                                      <div className="text-center">
                                        <div className="text-sm">{similarityScore}%</div>
                                        <div className="text-[8px] mt-0.5">
                                          {similarity > 0.5 ? 'High' : similarity > 0.3 ? 'Medium' : 'Low'}
                                        </div>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                            
                            {/* Matrix legend */}
                            <div className="absolute bottom-4 right-4 bg-white/90 backdrop-blur-sm p-3 rounded-md shadow-sm">
                              <div className="text-xs font-medium mb-2">Color Intensity = Overlap</div>
                              <div className="flex items-center gap-2 mb-1">
                                <div className="h-4 w-16 bg-gradient-to-r from-blue-100 to-blue-600"></div>
                              </div>
                              <div className="flex justify-between text-[10px]">
                                <span>Low Similarity</span>
                                <span>High Similarity</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                      
                      {/* Rule visualization - Cluster view (for 500 rules) */}
                      {visualizationMode === 'cluster' && (
                        <div className="absolute inset-0 flex items-center justify-center">
                          <div className="relative w-full h-full">
                            <div className="absolute top-3 left-3 z-10 bg-white/90 backdrop-blur-sm px-3 py-2 rounded-md shadow-sm">
                              <h3 className="text-sm font-medium">Rule Clusters</h3>
                              <p className="text-xs text-gray-500">Rules are clustered by shared conditions and behavior</p>
                            </div>
                            
                            <div className="w-full h-full flex items-center justify-center">
                              {/* Cluster visualization */}
                              <div className="relative w-full h-full">
                                {/* Main clusters */}
                                <div 
                                  className="absolute rounded-full bg-blue-200 opacity-30"
                                  style={{ width: '25%', height: '25%', top: '25%', left: '25%' }}
                                ></div>
                                <div 
                                  className="absolute rounded-full bg-green-200 opacity-30"
                                  style={{ width: '30%', height: '30%', top: '40%', left: '40%' }}
                                ></div>
                                <div 
                                  className="absolute rounded-full bg-purple-200 opacity-30"
                                  style={{ width: '20%', height: '20%', top: '20%', left: '50%' }}
                                ></div>
                                <div 
                                  className="absolute rounded-full bg-amber-200 opacity-30"
                                  style={{ width: '15%', height: '15%', top: '55%', left: '20%' }}
                                ></div>
                                
                                {/* Rule dots */}
                                {Array.from({ length: 150 }).map((_, idx) => {
                                  // Determine cluster and position
                                  const cluster = Math.floor(Math.random() * 4); // 0-3
                                  let x, y, color;
                                  
                                  switch(cluster) {
                                    case 0: // Blue cluster
                                      x = 25 + Math.random() * 25;
                                      y = 25 + Math.random() * 25;
                                      color = 'bg-blue-500';
                                      break;
                                    case 1: // Green cluster
                                      x = 40 + Math.random() * 30;
                                      y = 40 + Math.random() * 30;
                                      color = 'bg-green-500';
                                      break;
                                    case 2: // Purple cluster
                                      x = 50 + Math.random() * 20;
                                      y = 20 + Math.random() * 20;
                                      color = 'bg-purple-500';
                                      break;
                                    case 3: // Amber cluster
                                      x = 20 + Math.random() * 15;
                                      y = 55 + Math.random() * 15;
                                      color = 'bg-amber-500';
                                      break;
                                  }
                                  
                                  return (
                                    <div
                                      key={`dot-${idx}`}
                                      className={`absolute rounded-full ${color} cursor-pointer hover:shadow-md transition-all duration-200`}
                                      style={{
                                        width: '6px',
                                        height: '6px',
                                        top: `${y}%`,
                                        left: `${x}%`,
                                      }}
                                      title={`Sample Rule ${idx+1}`}
                                    ></div>
                                  );
                                })}
                                
                                {/* Legend */}
                                <div className="absolute bottom-4 right-4 bg-white/90 backdrop-blur-sm p-3 rounded-md shadow-sm">
                                  <div className="text-xs font-medium mb-2">Rule Clusters</div>
                                  <div className="space-y-1">
                                    <div className="flex items-center gap-2">
                                      <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                                      <span className="text-xs">Location Rules</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                      <div className="w-3 h-3 rounded-full bg-green-500"></div>
                                      <span className="text-xs">Transaction Rules</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                      <div className="w-3 h-3 rounded-full bg-purple-500"></div>
                                      <span className="text-xs">User Behavior Rules</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                      <div className="w-3 h-3 rounded-full bg-amber-500"></div>
                                      <span className="text-xs">Device Rules</span>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                      
                      {/* Rule visualization - AI Analysis Mode */}
                      {visualizationMode === 'ai' && (
                        <div className="absolute inset-0 flex items-center justify-center">
                          <div className="relative w-full h-full">
                            {/* AI recommendation connections */}
                            <svg className="absolute inset-0 w-full h-full" style={{ zIndex: 0 }}>
                              {/* Connect nodes that can be optimized together */}
                              {ruleOverlaps.filter(o => o.overlapScore > 60).map((overlap, index) => {
                                const rule1 = rulesData.find(r => r.id === overlap.ruleId1);
                                const rule2 = rulesData.find(r => r.id === overlap.ruleId2);
                                
                                if (!rule1 || !rule2) return null;
                                
                                // Calculate positions
                                const x1 = `${rule1.position.x}%`;
                                const y1 = `${rule1.position.y}%`;
                                const x2 = `${rule2.position.x}%`;
                                const y2 = `${rule2.position.y}%`;
                                
                                return (
                                  <line
                                    key={`ai-overlap-${index}`}
                                    x1={x1} y1={y1} x2={x2} y2={y2}
                                    stroke="#a855f7"
                                    strokeWidth="2"
                                    strokeOpacity="0.2"
                                    strokeDasharray="4"
                                    className="cursor-pointer"
                                  />
                                );
                              })}
                            </svg>
                            
                            {/* Rule nodes with priority coloring */}
                            {rulesData.map((rule) => {
                              // Calculate node color based on optimization priority (using false positive rate and AI recommendation)
                              let bgColor, borderStyle;
                              
                              if (rule.falsePositiveRate > 15) {
                                bgColor = 'bg-red-500';
                                borderStyle = 'ring-4 ring-red-300 ring-opacity-80';
                              } else if (rule.falsePositiveRate > 10) {
                                bgColor = 'bg-amber-500';
                                borderStyle = 'ring-2 ring-amber-300 ring-opacity-60';
                              } else if (rule.aiAnalysis.potentialSavings > 50000) {
                                bgColor = 'bg-blue-500';
                                borderStyle = 'ring-2 ring-blue-300 ring-opacity-60';
                              } else {
                                bgColor = 'bg-green-500';
                                borderStyle = '';
                              }
                              
                              const savings = rule.aiAnalysis.potentialSavings;
                              
                              return (
                                <div 
                                  key={rule.id}
                                  className={`absolute rounded-full ${bgColor} ${borderStyle} opacity-80 flex flex-col items-center justify-center text-white font-medium cursor-pointer transition-all duration-300 hover:opacity-100 hover:shadow-lg`}
                                  style={{ 
                                    top: `${rule.position.y}%`, 
                                    left: `${rule.position.x}%`,
                                    width: `${rule.size * 0.9}rem`,
                                    height: `${rule.size * 0.9}rem`,
                                    transform: 'translate(-50%, -50%)'
                                  }}
                                  onClick={() => {
                                    setSelectedRule(rule);
                                    setSelectedOverlap(null);
                                  }}
                                >
                                  <div>{rule.name.split(' ')[0]}</div>
                                  {rule.falsePositiveRate > 10 && (
                                    <div className="text-[9px] font-normal">
                                      ${(savings/1000).toFixed(1)}k
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                            
                            {/* AI mode legend */}
                            <div className="absolute bottom-4 right-4 bg-white/90 backdrop-blur-sm p-3 rounded-md shadow-sm">
                              <div className="text-xs font-medium mb-2">AI Analysis Legend</div>
                              <div className="space-y-1">
                                <div className="flex items-center gap-2">
                                  <div className="w-3 h-3 rounded-full bg-red-500 ring-2 ring-red-300"></div>
                                  <span className="text-xs">Critical Issues (High FP &gt;15%)</span>
                                </div>
                                <div className="flex items-center gap-2">
                                  <div className="w-3 h-3 rounded-full bg-amber-500"></div>
                                  <span className="text-xs">Problems (FP &gt;10%)</span>
                                </div>
                                <div className="flex items-center gap-2">
                                  <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                                  <span className="text-xs">Optimization Opportunity</span>
                                </div>
                                <div className="flex items-center gap-2">
                                  <div className="w-3 h-3 rounded-full bg-green-500"></div>
                                  <span className="text-xs">Working Well</span>
                                </div>
                                <div className="flex items-center gap-2 mt-2">
                                  <div className="w-8 h-[2px] bg-purple-500 dashed"></div>
                                  <span className="text-xs">Recommended Merge</span>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                    
                    {/* View mode controls beneath visualization */}
                    <div className="mt-4 flex items-center justify-between">
                      <div className="text-sm text-muted-foreground">
                        {visualizationMode === 'node' && (
                          <span>Visualizing {rulesData.length} rules by {colorBy === 'effectiveness' ? 'effectiveness' : colorBy === 'category' ? 'category' : 'false positive rate'}</span>
                        )}
                        {visualizationMode === 'overlap' && (
                          <span>Showing {ruleOverlaps.length} overlapping rule pairs with potential consolidation opportunities</span>
                        )}
                        {visualizationMode === 'ai' && (
                          <span>AI analysis identified {rulesData.filter(r => r.falsePositiveRate > 15).length} critical issues and ${rulesData.reduce((sum, r) => sum + r.aiAnalysis.potentialSavings, 0).toLocaleString()} in potential savings</span>
                        )}
                      </div>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm">
                          <Download className="h-4 w-4 mr-1" /> Export
                        </Button>
                        <Button variant="default" size="sm">
                          <Sparkles className="h-4 w-4 mr-1" /> Auto-Optimize
                        </Button>
                      </div>
                    </div>
                  </div>
                  
                  {/* Details panel - shows either rule details or overlap details */}
                  <div className="w-1/4 space-y-6">
                    {selectedRule && !selectedOverlap && (
                      <>
                        {/* Rule information */}
                        <div className="border rounded-md p-4">
                          <div className="flex items-center justify-between mb-3">
                            <h3 className="text-sm font-medium">Rule Details</h3>
                            <Badge className={
                              selectedRule.effectiveness > 90 ? 'bg-green-100 text-green-800' :
                              selectedRule.effectiveness > 80 ? 'bg-blue-100 text-blue-800' :
                              selectedRule.effectiveness > 70 ? 'bg-amber-100 text-amber-800' :
                              'bg-red-100 text-red-800'
                            }>
                              {selectedRule.effectiveness.toFixed(1)}% Effective
                            </Badge>
                          </div>
                          <div className="space-y-3">
                            <div>
                              <label className="text-xs text-gray-500">Name</label>
                              <div className="text-sm font-medium">{selectedRule.name}</div>
                            </div>
                            <div>
                              <label className="text-xs text-gray-500">Category</label>
                              <div className="text-sm">{selectedRule.category.replace('_', ' ')}</div>
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                              <div>
                                <label className="text-xs text-gray-500">Trigger Count</label>
                                <div className="text-sm">{selectedRule.triggerCount.toLocaleString()}</div>
                              </div>
                              <div>
                                <label className="text-xs text-gray-500">False Positives</label>
                                <div className={`text-sm ${selectedRule.falsePositiveRate > 15 ? 'text-red-600 font-medium' : ''}`}>
                                  {selectedRule.falsePositives.toLocaleString()} ({selectedRule.falsePositiveRate.toFixed(1)}%)
                                </div>
                              </div>
                            </div>
                            
                            {/* Rule conditions */}
                            <div>
                              <label className="text-xs text-gray-500">Conditions ({selectedRule.conditions.length})</label>
                              <div className="mt-1 space-y-1">
                                {selectedRule.conditions.map((condition) => (
                                  <div key={condition.id} className="text-xs p-1 bg-gray-50 rounded border border-gray-100">
                                    {condition.description}
                                  </div>
                                ))}
                              </div>
                            </div>
                          </div>
                        </div>
                        
                        {/* AI analysis */}
                        <div className="border rounded-md p-4">
                          <h3 className="text-sm font-medium mb-3">AI Analysis</h3>
                          <div className="space-y-4 text-xs">
                            <div>
                              <p className="font-medium">{selectedRule.aiAnalysis.summary}</p>
                            </div>
                            
                            <div>
                              <label className="text-xs font-medium text-gray-500">Issues Identified:</label>
                              <ul className="mt-1 space-y-1 list-disc list-inside text-gray-700">
                                {selectedRule.aiAnalysis.problemStatements.map((problem, idx) => (
                                  <li key={idx}>{problem}</li>
                                ))}
                              </ul>
                            </div>
                            
                            <div>
                              <label className="text-xs font-medium text-gray-500">Recommended Actions:</label>
                              <ul className="mt-1 space-y-1 list-disc list-inside text-gray-700">
                                {selectedRule.aiAnalysis.recommendedActions.map((action, idx) => (
                                  <li key={idx}>{action}</li>
                                ))}
                              </ul>
                            </div>
                            
                            <div className="p-2 bg-blue-50 border border-blue-100 rounded text-center">
                              <p className="text-sm font-medium text-blue-800">
                                Potential Annual Savings: ${selectedRule.aiAnalysis.potentialSavings.toLocaleString()}
                              </p>
                            </div>
                          </div>
                        </div>
                      </>
                    )}
                    
                    {selectedOverlap && (
                      <div className="border rounded-md p-4">
                        <h3 className="text-sm font-medium mb-3">Rule Overlap Analysis</h3>
                        
                        {(() => {
                          const rule1 = rulesData.find(r => r.id === selectedOverlap.ruleId1);
                          const rule2 = rulesData.find(r => r.id === selectedOverlap.ruleId2);
                          
                          if (!rule1 || !rule2) return <p>Error finding rule details</p>;
                          
                          return (
                            <div className="space-y-4">
                              <div className="p-2 bg-gray-50 rounded">
                                <div className="flex justify-between">
                                  <span className="text-xs font-medium">{rule1.name}</span>
                                  <Badge className="text-[10px]">{rule1.category}</Badge>
                                </div>
                                <div className="text-xs mt-1 text-gray-500">Effectiveness: {rule1.effectiveness.toFixed(1)}%</div>
                              </div>
                              
                              <div className="flex items-center justify-center">
                                <Badge className={
                                  selectedOverlap.overlapType === 'condition' ? 'bg-blue-100 text-blue-800' :
                                  selectedOverlap.overlapType === 'outcome' ? 'bg-green-100 text-green-800' :
                                  'bg-purple-100 text-purple-800'
                                }>
                                  {selectedOverlap.overlapScore}% {
                                    selectedOverlap.overlapType === 'condition' ? 'Condition Overlap' :
                                    selectedOverlap.overlapType === 'outcome' ? 'Outcome Overlap' :
                                    'Condition & Outcome Overlap'
                                  }
                                </Badge>
                              </div>
                              
                              <div className="p-2 bg-gray-50 rounded">
                                <div className="flex justify-between">
                                  <span className="text-xs font-medium">{rule2.name}</span>
                                  <Badge className="text-[10px]">{rule2.category}</Badge>
                                </div>
                                <div className="text-xs mt-1 text-gray-500">Effectiveness: {rule2.effectiveness.toFixed(1)}%</div>
                              </div>
                              
                              <div>
                                <h4 className="text-xs font-medium text-gray-700 mb-1">Overlapping Conditions:</h4>
                                <div className="space-y-1">
                                  {selectedOverlap.overlapConditions.map((condition, idx) => (
                                    <div key={idx} className="text-xs p-1 bg-blue-50 rounded border border-blue-100">
                                      {condition}
                                    </div>
                                  ))}
                                </div>
                              </div>
                              
                              <div className="p-3 bg-yellow-50 border border-yellow-100 rounded">
                                <h4 className="text-xs font-medium text-yellow-800 mb-1">AI Recommendation:</h4>
                                <p className="text-xs text-yellow-700">
                                  These rules have significant overlap and should be consolidated. 
                                  Consider creating a unified rule that combines their unique components 
                                  while eliminating redundancy.
                                </p>
                              </div>
                              
                              <div className="flex justify-end">
                                <Button variant="outline" size="sm" className="text-xs" onClick={() => setSelectedOverlap(null)}>
                                  Close
                                </Button>
                              </div>
                            </div>
                          );
                        })()}
                      </div>
                    )}
                    
                    {!selectedRule && !selectedOverlap && (
                      <div className="border rounded-md p-4 flex flex-col items-center justify-center h-[300px] text-gray-400">
                        {visualizationMode === 'node' && (
                          <>
                            <AlertCircle className="h-10 w-10 mb-2" />
                            <p className="text-sm">Select a rule node from the visualization to view details</p>
                          </>
                        )}
                        {visualizationMode === 'overlap' && (
                          <>
                            <AlertCircle className="h-10 w-10 mb-2" />
                            <p className="text-sm">Select a connection line or rule node to view overlap details</p>
                          </>
                        )}
                        {visualizationMode === 'ai' && (
                          <>
                            <Sparkles className="h-10 w-10 mb-2" />
                            <p className="text-sm">Select a rule node to view AI optimization suggestions</p>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}