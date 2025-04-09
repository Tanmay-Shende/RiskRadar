// Mock NLP Rule Converter
// This is a mock implementation of an NLP service that would convert natural language descriptions into rule conditions

type RuleCondition = {
  field: string;
  operator: string;
  value: string | number | boolean;
};

type RuleObject = {
  type: 'AND' | 'OR';
  conditions: RuleCondition[];
  action?: string;
};

/**
 * Converts a natural language description into a structured rule object.
 * This is a mock function that simulates NLP processing.
 */
export function convertDescriptionToRule(description: string): RuleObject | null {
  // If the description is too short, return null
  if (!description || description.length < 10) {
    return null;
  }

  const description_lower = description.toLowerCase();
  
  // Extract key terms to determine fields and conditions
  const amountMatch = description_lower.match(/(?:amount|transaction|payment)(?:.*?)(?:greater than|more than|higher than|above|exceeds|over)\s*(\d+)/i);
  const countryMatch = description_lower.match(/(?:country|location|region)(?:.*?)(?:is|from|in)\s*([a-z\s]+)/i);
  const ipMatch = description_lower.match(/(?:ip address|ip)(?:.*?)(?:is|from|in)\s*([a-z0-9\s\.]+)/i);
  const deviceMatch = description_lower.match(/(?:device|browser|mobile|fingerprint)(?:.*?)(?:is|matches|equals)\s*([a-z0-9\s]+)/i);
  const userMatch = description_lower.match(/(?:user|account|customer)(?:.*?)(?:is|has been|was|with)\s*([a-z0-9\s]+)/i);
  const velocityMatch = description_lower.match(/(?:multiple|repeated|many|several|frequent)(?:.*?)(?:within|in|over|during)\s*([a-z0-9\s]+)/i);
  
  // Determine appropriate action based on keywords
  let action = 'add_risk_score';
  if (description_lower.includes('decline') || description_lower.includes('reject') || description_lower.includes('block')) {
    action = 'block_transaction';
  } else if (description_lower.includes('review') || description_lower.includes('check') || description_lower.includes('verify') || description_lower.includes('investigate')) {
    action = 'flag_for_review';
  } else if (description_lower.includes('verification') || description_lower.includes('authenticate') || description_lower.includes('confirm identity')) {
    action = 'request_verification';
  }
  
  // Build conditions array
  const conditions: RuleCondition[] = [];
  
  if (amountMatch && amountMatch[1]) {
    conditions.push({
      field: 'transaction_amount',
      operator: 'greater_than',
      value: parseFloat(amountMatch[1])
    });
  }
  
  if (countryMatch && countryMatch[1]) {
    conditions.push({
      field: 'country',
      operator: 'equals',
      value: countryMatch[1].trim()
    });
  }
  
  if (ipMatch && ipMatch[1]) {
    conditions.push({
      field: 'ip_address',
      operator: 'equals',
      value: ipMatch[1].trim()
    });
  }
  
  if (deviceMatch && deviceMatch[1]) {
    conditions.push({
      field: 'device_id',
      operator: 'equals',
      value: deviceMatch[1].trim()
    });
  }
  
  if (userMatch && userMatch[1]) {
    conditions.push({
      field: 'user_status',
      operator: 'equals',
      value: userMatch[1].trim()
    });
  }
  
  if (velocityMatch && velocityMatch[1]) {
    conditions.push({
      field: 'transaction_frequency',
      operator: 'greater_than',
      value: 5  // Default threshold
    });
  }
  
  // Add a default condition if none were extracted
  if (conditions.length === 0) {
    // Try to extract any numbers as a transaction amount
    const numberMatch = description_lower.match(/(\d+)/);
    if (numberMatch && numberMatch[1]) {
      conditions.push({
        field: 'transaction_amount',
        operator: 'greater_than',
        value: parseFloat(numberMatch[1])
      });
    } else {
      // Fallback to a generic high-risk condition
      conditions.push({
        field: 'risk_score',
        operator: 'greater_than',
        value: 80
      });
    }
  }
  
  return {
    type: 'AND',  // Default to AND logic
    conditions,
    action
  };
}