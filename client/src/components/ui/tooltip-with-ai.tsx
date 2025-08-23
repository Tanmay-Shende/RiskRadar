import { useState } from 'react';
import { HelpCircle, Lightbulb, Brain, Info, AlertCircle, CheckCircle, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';

interface AIInsight {
  type: 'tip' | 'warning' | 'suggestion' | 'best-practice' | 'optimization';
  title: string;
  content: string;
  actionable?: boolean;
  confidence?: number;
}

interface ContextualHelpProps {
  context: string;
  title?: string;
  description?: string;
  aiInsights?: AIInsight[];
  examples?: string[];
  relatedTopics?: string[];
  size?: 'sm' | 'md' | 'lg';
  trigger?: 'hover' | 'click';
}

const getInsightIcon = (type: AIInsight['type']) => {
  switch (type) {
    case 'tip': return <Lightbulb className="w-4 h-4 text-yellow-600" />;
    case 'warning': return <AlertCircle className="w-4 h-4 text-orange-600" />;
    case 'suggestion': return <Brain className="w-4 h-4 text-blue-600" />;
    case 'best-practice': return <CheckCircle className="w-4 h-4 text-green-600" />;
    case 'optimization': return <Zap className="w-4 h-4 text-purple-600" />;
    default: return <Info className="w-4 h-4 text-gray-600" />;
  }
};

const getInsightColor = (type: AIInsight['type']) => {
  switch (type) {
    case 'tip': return 'bg-yellow-50 border-yellow-200 text-yellow-800';
    case 'warning': return 'bg-orange-50 border-orange-200 text-orange-800';
    case 'suggestion': return 'bg-blue-50 border-blue-200 text-blue-800';
    case 'best-practice': return 'bg-green-50 border-green-200 text-green-800';
    case 'optimization': return 'bg-purple-50 border-purple-200 text-purple-800';
    default: return 'bg-gray-50 border-gray-200 text-gray-800';
  }
};

// AI-powered contextual help data
const getContextualHelp = (context: string): ContextualHelpProps => {
  const helpData: Record<string, ContextualHelpProps> = {
    'rule-builder': {
      context: 'rule-builder',
      title: 'Rule Builder',
      description: 'Create fraud detection rules using natural language or visual components',
      aiInsights: [
        {
          type: 'tip',
          title: 'Start Simple',
          content: 'Begin with basic conditions like amount thresholds before adding complex logic',
          confidence: 95
        },
        {
          type: 'best-practice',
          title: 'Test Incrementally',
          content: 'Enable rules in test mode first to validate performance before production deployment',
          actionable: true,
          confidence: 92
        },
        {
          type: 'optimization',
          title: 'Performance Impact',
          content: 'Rules with fewer conditions execute faster. Consider combining similar rules for efficiency',
          confidence: 88
        }
      ],
      examples: [
        'amount > $500 AND device_score < 70',
        'country != billing_country AND account_age < 30 days',
        'velocity_1h > 5 transactions'
      ],
      relatedTopics: ['Playbook Management', 'Performance Optimization', 'Testing Strategies']
    },
    'playbook-performance': {
      context: 'playbook-performance',
      title: 'Playbook Performance',
      description: 'Monitor and analyze the effectiveness of your fraud detection playbooks',
      aiInsights: [
        {
          type: 'suggestion',
          title: 'Accuracy Threshold',
          content: 'Playbooks below 80% accuracy should be reviewed and optimized',
          confidence: 94
        },
        {
          type: 'warning',
          title: 'False Positive Rate',
          content: 'High false positive rates (>5%) can impact customer experience',
          actionable: true,
          confidence: 91
        },
        {
          type: 'optimization',
          title: 'Rule Consolidation',
          content: 'Similar rules can be merged to reduce complexity and improve maintenance',
          confidence: 85
        }
      ],
      examples: [
        'Excellent: >90% accuracy, <2% false positives',
        'Good: 80-90% accuracy, 2-4% false positives',
        'Needs Review: <80% accuracy, >5% false positives'
      ],
      relatedTopics: ['Rule Optimization', 'A/B Testing', 'Performance Metrics']
    },
    'workflow-orchestration': {
      context: 'workflow-orchestration',
      title: 'Transaction Workflow Orchestration',
      description: 'Design complex transaction screening workflows with advanced orchestration logic',
      aiInsights: [
        {
          type: 'best-practice',
          title: 'Parallel Processing',
          content: 'Run authentication and identity verification simultaneously to reduce latency by 40-60%',
          confidence: 96,
          actionable: true
        },
        {
          type: 'optimization',
          title: 'Timeout Management',
          content: 'Set realistic timeouts for each step. External APIs typically need 2-15 seconds',
          confidence: 92
        },
        {
          type: 'suggestion',
          title: 'Error Handling',
          content: 'Define fallback actions when third-party services are unavailable to maintain workflow continuity',
          confidence: 89,
          actionable: true
        }
      ],
      examples: [
        'Parallel auth + KYC with 10s timeout',
        'Loop through rules until BLOCK action',
        'Conditional issuer auth if risk_score < 70'
      ],
      relatedTopics: ['Third-Party Integration', 'Performance Tuning', 'Error Handling']
    },
    'orchestration-config': {
      context: 'orchestration-config',
      title: 'Advanced Orchestration Configuration',
      description: 'Configure sophisticated workflow execution patterns with parallel processing and conditional logic',
      aiInsights: [
        {
          type: 'tip',
          title: 'Failure Policies',
          content: 'Use "wait-all" for critical steps, "best-effort" for optional enrichment data',
          confidence: 94
        },
        {
          type: 'optimization',
          title: 'Resource Management',
          content: 'Limit concurrent API calls to prevent rate limiting and ensure stable performance',
          confidence: 91
        },
        {
          type: 'warning',
          title: 'Loop Safety',
          content: 'Always set max iterations to prevent infinite loops in rule execution',
          confidence: 98,
          actionable: true
        }
      ],
      examples: [
        'Set parallel timeout: 10s with fail-fast policy',
        'Configure rule loop: max 50 iterations, break on BLOCK',
        'Enable conditional execution based on risk thresholds'
      ],
      relatedTopics: ['Workflow Design', 'Performance Optimization', 'Safety Controls']
    },
    'third-party-services': {
      context: 'third-party-services',
      title: 'Third-Party Service Integration',
      description: 'Integrate external services for comprehensive fraud detection and identity verification',
      aiInsights: [
        {
          type: 'best-practice',
          title: 'Service Redundancy',
          content: 'Configure backup services for critical verifications to ensure 99.9% uptime',
          confidence: 95,
          actionable: true
        },
        {
          type: 'optimization',
          title: 'Caching Strategy',
          content: 'Cache stable data like credit scores for 24h, device info for 1h to reduce API costs',
          confidence: 93
        },
        {
          type: 'suggestion',
          title: 'Priority Levels',
          content: 'Set high priority for fraud detection services, medium for identity, low for enrichment',
          confidence: 87
        }
      ],
      examples: [
        'Jumio KYC: 15s timeout, 2 retries, high priority',
        'Experian Credit: 10s timeout, 24h cache, medium priority',
        'ThreatMetrix Device: 3s timeout, 1h cache, high priority'
      ],
      relatedTopics: ['API Management', 'Cost Optimization', 'Service Reliability']
    },
    'strategy-version': {
      context: 'strategy-version',
      title: 'Strategy Versioning',
      description: 'Manage different versions of your fraud detection strategy with full rollback capability',
      aiInsights: [
        {
          type: 'best-practice',
          title: 'Version Naming',
          content: 'Use semantic versioning (major.minor.patch) for clear change tracking',
          confidence: 96
        },
        {
          type: 'tip',
          title: 'Change Documentation',
          content: 'Always document the reason for changes to help future troubleshooting',
          actionable: true,
          confidence: 93
        },
        {
          type: 'warning',
          title: 'Production Deployment',
          content: 'Test all changes in staging environment before deploying to production',
          confidence: 98
        }
      ],
      examples: [
        'v2.1.0 - Added velocity monitoring rules',
        'v2.0.5 - Fixed high-value transaction thresholds',
        'v1.9.2 - Updated device fingerprinting logic'
      ],
      relatedTopics: ['Deployment Strategy', 'Testing Framework', 'Rollback Procedures']
    },
    'rule-conditions': {
      context: 'rule-conditions',
      title: 'Rule Conditions',
      description: 'Define logical conditions that determine when fraud rules should trigger',
      aiInsights: [
        {
          type: 'suggestion',
          title: 'Condition Ordering',
          content: 'Place the most selective conditions first to improve rule performance',
          confidence: 89
        },
        {
          type: 'tip',
          title: 'Field Validation',
          content: 'Always validate that required fields exist before using them in conditions',
          actionable: true,
          confidence: 95
        },
        {
          type: 'optimization',
          title: 'Boolean Logic',
          content: 'Use AND for restrictive rules, OR for broader coverage. Avoid complex nested logic',
          confidence: 87
        }
      ],
      examples: [
        'amount > 1000 AND country = "US"',
        'device_score < 50 OR ip_reputation < 30',
        'account_age < 7 AND transaction_count > 10'
      ],
      relatedTopics: ['Field Reference', 'Operators Guide', 'Performance Tuning']
    },
    'ai-assistance': {
      context: 'ai-assistance',
      title: 'AI-Powered Assistance',
      description: 'Get intelligent suggestions and automated rule generation based on fraud patterns',
      aiInsights: [
        {
          type: 'suggestion',
          title: 'Pattern Recognition',
          content: 'AI can identify emerging fraud patterns from your transaction data',
          confidence: 92
        },
        {
          type: 'optimization',
          title: 'Auto-Tuning',
          content: 'Enable automatic threshold adjustment based on performance feedback',
          actionable: true,
          confidence: 88
        },
        {
          type: 'best-practice',
          title: 'Human Oversight',
          content: 'Always review AI-generated rules before deploying to production',
          confidence: 99
        }
      ],
      examples: [
        'Auto-generated velocity rules based on user behavior',
        'Suggested thresholds from historical data analysis',
        'Risk score adjustments from ML model feedback'
      ],
      relatedTopics: ['Machine Learning', 'Auto-Optimization', 'Pattern Analysis']
    }
  };

  return helpData[context] || {
    context,
    title: 'Help',
    description: 'Contextual assistance for this feature',
    aiInsights: [],
    examples: [],
    relatedTopics: []
  };
};

export function ContextualHelpTooltip({ 
  context, 
  size = 'sm',
  trigger = 'hover',
  children 
}: { 
  context: string; 
  size?: 'sm' | 'md' | 'lg';
  trigger?: 'hover' | 'click';
  children?: React.ReactNode;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const helpData = getContextualHelp(context);

  const iconSize = size === 'sm' ? 'w-4 h-4' : size === 'md' ? 'w-5 h-5' : 'w-6 h-6';
  const iconColor = 'text-blue-500 hover:text-blue-700';

  const content = (
    <Card className="w-80 max-w-sm border-0 shadow-lg">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-sm">
          <Brain className="w-4 h-4 text-blue-600" />
          {helpData.title}
        </CardTitle>
        {helpData.description && (
          <p className="text-xs text-gray-600 mt-1">{helpData.description}</p>
        )}
      </CardHeader>
      <CardContent className="space-y-4">
        {/* AI Insights */}
        {helpData.aiInsights && helpData.aiInsights.length > 0 && (
          <div>
            <h4 className="text-xs font-semibold text-gray-800 mb-2 flex items-center gap-1">
              <Brain className="w-3 h-3" />
              AI Insights
            </h4>
            <div className="space-y-2">
              {helpData.aiInsights.map((insight, index) => (
                <div key={index} className={`p-2 rounded-lg border ${getInsightColor(insight.type)}`}>
                  <div className="flex items-start gap-2">
                    {getInsightIcon(insight.type)}
                    <div className="flex-1">
                      <div className="text-xs font-medium">{insight.title}</div>
                      <div className="text-xs mt-1">{insight.content}</div>
                      {insight.confidence && (
                        <div className="flex items-center gap-1 mt-1">
                          <div className="text-xs text-gray-600">Confidence:</div>
                          <Badge variant="outline" className="text-xs px-1 py-0">
                            {insight.confidence}%
                          </Badge>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Examples */}
        {helpData.examples && helpData.examples.length > 0 && (
          <div>
            <h4 className="text-xs font-semibold text-gray-800 mb-2">Examples</h4>
            <div className="space-y-1">
              {helpData.examples.map((example, index) => (
                <div key={index} className="text-xs font-mono bg-gray-100 p-2 rounded border">
                  {example}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Related Topics */}
        {helpData.relatedTopics && helpData.relatedTopics.length > 0 && (
          <div>
            <h4 className="text-xs font-semibold text-gray-800 mb-2">Related Topics</h4>
            <div className="flex flex-wrap gap-1">
              {helpData.relatedTopics.map((topic, index) => (
                <Badge key={index} variant="outline" className="text-xs cursor-pointer hover:bg-blue-50">
                  {topic}
                </Badge>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );

  if (trigger === 'click') {
    return (
      <Popover open={isOpen} onOpenChange={setIsOpen}>
        <PopoverTrigger asChild>
          {children || (
            <Button variant="ghost" size="sm" className={`p-1 h-auto ${iconColor}`}>
              <HelpCircle className={iconSize} />
            </Button>
          )}
        </PopoverTrigger>
        <PopoverContent className="p-0 w-auto border-0 shadow-none">
          {content}
        </PopoverContent>
      </Popover>
    );
  }

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          {children || (
            <Button variant="ghost" size="sm" className={`p-1 h-auto ${iconColor}`}>
              <HelpCircle className={iconSize} />
            </Button>
          )}
        </TooltipTrigger>
        <TooltipContent side="top" className="p-0 border-0 shadow-none max-w-none">
          {content}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

export default ContextualHelpTooltip;