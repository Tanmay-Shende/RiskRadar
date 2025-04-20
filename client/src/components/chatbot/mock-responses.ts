// This file contains mock responses for the chatbot's prototype version
// These will be replaced with actual API calls to Anthropic/Claude later

interface MockResponse {
  keywords: string[];
  response: string;
}

export const mockResponses: MockResponse[] = [
  {
    keywords: ['hello', 'hi', 'hey', 'greetings'],
    response: "Hello! I'm RiskGuard, your risk management assistant. How can I help you today?"
  },
  {
    keywords: ['risk score', 'how is risk score calculated', 'calculate risk'],
    response: "Risk scores are calculated using a combination of factors including transaction patterns, location data, device information, and user history. The algorithm weighs each factor based on historical fraud data. Higher scores indicate higher risk levels, with scores above 80 requiring manual review."
  },
  {
    keywords: ['fraud alert', 'alert', 'notification'],
    response: "Fraud alerts are generated when our system detects suspicious activities. You can view and manage all alerts from the Alerts section. Each alert includes details about the triggering event, risk level, and recommended actions."
  },
  {
    keywords: ['rule', 'create rule', 'rules engine', 'add rule', 'rule creation'],
    response: "To create a new rule, navigate to the Rules Engine section and click on 'New Rule'. You can define conditions using our user-friendly interface or write them in natural language. Rules can be tested against historical data before deployment."
  },
  {
    keywords: ['transaction', 'transaction view', 'view transactions'],
    response: "You can view all transactions in the Transactions section. Filter options allow you to narrow down by date range, risk level, status, and more. Click on any transaction to see detailed information including user data, location, and risk signals."
  },
  {
    keywords: ['case', 'investigation', 'create case'],
    response: "Cases help you organize investigations. To create a new case, go to the Cases section and click 'New Case'. You can add related transactions, assign team members, and track progress. AI insights are provided to assist your investigation."
  },
  {
    keywords: ['dashboard', 'summary', 'overview'],
    response: "The dashboard provides a high-level overview of your risk management status. It displays key metrics like overall risk score, fraud attempts, blocked transactions, and transaction volume. You can customize it to focus on metrics that matter most to your business."
  },
  {
    keywords: ['risk graph', 'entity relationship', 'network analysis'],
    response: "The Risk Graph visualizes relationships between users, transactions, devices, and other entities. It helps identify networks of fraudulent activity that might not be apparent when looking at individual transactions. Hover over nodes to see entity details and click to expand relationships."
  },
  {
    keywords: ['workflow', 'risk workflow', 'automated response'],
    response: "Risk Workflows allow you to automate responses to specific risk scenarios. For example, you can create a workflow that requests additional verification when a high-value transaction comes from a new device, or automatically declines transactions from known high-risk regions."
  },
  {
    keywords: ['analytics', 'reports', 'stats', 'statistics'],
    response: "The Analytics section provides detailed insights into your fraud patterns and risk trends. You can view reports on transaction volume, fraud rates, geographic distribution, and more. Custom reports can be generated based on specific criteria and exported for further analysis."
  },
  {
    keywords: ['settings', 'preferences', 'configuration'],
    response: "In the Settings section, you can configure your notification preferences, API keys, team member access, and system-wide thresholds for risk scores. It's recommended to review these settings periodically to ensure they align with your risk management strategy."
  },
  {
    keywords: ['test mode', 'live mode', 'toggle mode', 'switch mode'],
    response: "You can switch between Test Mode and Live Mode using the toggle in the top navigation bar. Test Mode allows you to simulate scenarios and test rule configurations without affecting real transactions. Live Mode applies your rules to actual transactions in real-time."
  },
  {
    keywords: ['help', 'guide', 'tutorial', 'instructions'],
    response: "For detailed guidance, hover over any section of the interface to see tooltips explaining functionality. We also offer comprehensive documentation accessible from the Help menu in the top-right corner. If you need further assistance, please contact our support team."
  },
  {
    keywords: ['thank', 'thanks', 'thank you', 'appreciate'],
    response: "You're welcome! If you have any other questions, feel free to ask. I'm here to help make risk management easier and more effective for you."
  }
];

export function getResponseForQuery(query: string): string {
  const lowercaseQuery = query.toLowerCase();
  
  // Check if any response keywords match the query
  for (const mockResponse of mockResponses) {
    if (mockResponse.keywords.some(keyword => lowercaseQuery.includes(keyword))) {
      return mockResponse.response;
    }
  }
  
  // Default response if no keywords match
  return "I'm not sure I understand your question. As a risk management assistant, I can help with questions about risk scores, fraud alerts, transaction monitoring, case management, and other risk-related topics. Could you please rephrase your question?";
}