import { 
  users, type User, type InsertUser,
  transactions, type Transaction, type InsertTransaction,
  riskRules, type RiskRule, type InsertRiskRule,
  alerts, type Alert, type InsertAlert,
  workflows, type Workflow, type InsertWorkflow
} from "@shared/schema";

export interface IStorage {
  // User operations
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Transaction operations
  getTransaction(id: number): Promise<Transaction | undefined>;
  getTransactionByExternalId(transactionId: string): Promise<Transaction | undefined>;
  createTransaction(transaction: InsertTransaction): Promise<Transaction>;
  updateTransactionStatus(id: number, status: string): Promise<Transaction | undefined>;
  getUserTransactions(userId: number): Promise<Transaction[]>;
  getFlaggedTransactions(limit?: number): Promise<Transaction[]>;
  
  // Risk rules operations
  getRiskRule(id: number): Promise<RiskRule | undefined>;
  getRiskRuleByRuleId(ruleId: string): Promise<RiskRule | undefined>;
  getRiskRules(): Promise<RiskRule[]>;
  createRiskRule(rule: InsertRiskRule): Promise<RiskRule>;
  updateRiskRule(id: number, rule: Partial<InsertRiskRule>): Promise<RiskRule | undefined>;
  deleteRiskRule(id: number): Promise<boolean>;
  
  // Alerts operations
  getAlert(id: number): Promise<Alert | undefined>;
  getAlerts(limit?: number): Promise<Alert[]>;
  createAlert(alert: InsertAlert): Promise<Alert>;
  updateAlertStatus(id: number, status: string): Promise<Alert | undefined>;
  
  // Workflow operations
  getWorkflow(id: number): Promise<Workflow | undefined>;
  getWorkflows(): Promise<Workflow[]>;
  createWorkflow(workflow: InsertWorkflow): Promise<Workflow>;
  updateWorkflow(id: number, workflow: Partial<InsertWorkflow>): Promise<Workflow | undefined>;
  deleteWorkflow(id: number): Promise<boolean>;
}

export class MemStorage implements IStorage {
  private users: Map<number, User>;
  private transactions: Map<number, Transaction>;
  private riskRules: Map<number, RiskRule>;
  private alerts: Map<number, Alert>;
  private workflows: Map<number, Workflow>;
  
  private currentUserId: number = 1;
  private currentTransactionId: number = 1;
  private currentRiskRuleId: number = 1;
  private currentAlertId: number = 1;
  private currentWorkflowId: number = 1;

  constructor() {
    this.users = new Map();
    this.transactions = new Map();
    this.riskRules = new Map();
    this.alerts = new Map();
    this.workflows = new Map();
    
    // Initialize with sample data
    this.initializeData();
  }

  private initializeData() {
    // Add sample users
    const users: InsertUser[] = [
      {
        username: "emilychen",
        password: "password123",
        email: "emilychen@gmail.com",
        fullName: "Emily Chen",
        role: "user",
        location: "San Francisco, CA, USA",
        status: "limited",
        riskScore: 74,
        avatarUrl: "https://images.unsplash.com/photo-1494790108377-be9c29b29330"
      },
      {
        username: "michaeljohnson",
        password: "password123",
        email: "michael@example.com",
        fullName: "Michael Johnson",
        role: "user",
        location: "New York, NY, USA",
        status: "active",
        riskScore: 45,
        avatarUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e"
      },
      {
        username: "jamesrodriguez",
        password: "password123",
        email: "james@example.com",
        fullName: "James Rodriguez",
        role: "user",
        location: "Miami, FL, USA",
        status: "active",
        riskScore: 68,
        avatarUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d"
      },
      {
        username: "sarathompson",
        password: "password123",
        email: "sara@example.com",
        fullName: "Sara Thompson",
        role: "user",
        location: "Chicago, IL, USA",
        status: "active",
        riskScore: 32,
        avatarUrl: "https://images.unsplash.com/photo-1534751516642-a1af1ef26a56"
      }
    ];

    users.forEach(user => this.createUser(user));

    // Add risk rules
    const riskRules: InsertRiskRule[] = [
      {
        ruleId: "#142",
        name: "high_risk_location",
        description: "Transaction location is in high-risk country",
        category: "location",
        riskScoreImpact: 30,
        status: true,
        action: "add_risk_score",
        conditions: JSON.parse('{"type":"OR","conditions":[{"field":"country","operator":"in","value":["Nigeria","Venezuela","North Korea"]}]}')
      },
      {
        ruleId: "#201",
        name: "ip_fraud_association",
        description: "IP address linked to known fraud attempts",
        category: "device",
        riskScoreImpact: 50,
        status: true,
        action: "block_transaction",
        conditions: JSON.parse('{"type":"OR","conditions":[{"field":"ip_address","operator":"in_database","value":"fraud_ip_database"},{"field":"ip_address","operator":"used_in","value":{"transaction_status":"flagged","within_days":30}}]}')
      },
      {
        ruleId: "#098",
        name: "amount_threshold_exceeded",
        description: "Transaction amount exceeds user's typical range",
        category: "transaction",
        riskScoreImpact: 25,
        status: true,
        action: "flag_for_review",
        conditions: JSON.parse('{"type":"AND","conditions":[{"field":"amount","operator":">","value":1000},{"field":"user_history.avg_transaction","operator":"*","value":2}]}')
      },
      {
        ruleId: "#156",
        name: "multiple_payment_attempts",
        description: "User tried multiple payment methods in short time",
        category: "velocity",
        riskScoreImpact: 15,
        status: true,
        action: "add_risk_score",
        conditions: JSON.parse('{"type":"AND","conditions":[{"field":"payment_attempts_count","operator":">","value":3},{"field":"time_window","operator":"<","value":"1h"}]}')
      },
      {
        ruleId: "#112",
        name: "new_account_high_value",
        description: "New account with high-value transaction",
        category: "user_profile",
        riskScoreImpact: 20,
        status: false,
        action: "flag_for_review",
        conditions: JSON.parse('{"type":"AND","conditions":[{"field":"account_age_days","operator":"<","value":30},{"field":"transaction.amount","operator":">","value":1000}]}')
      }
    ];

    riskRules.forEach(rule => this.createRiskRule(rule));

    // Add transactions
    const transactions: InsertTransaction[] = [
      {
        transactionId: "TX8429731",
        userId: 1,
        amount: 4500.00,
        currency: "USD",
        status: "blocked",
        riskScore: 87,
        ipAddress: "185.43.56.12",
        location: "Lagos, Nigeria",
        device: "Chrome 106 - macOS",
        paymentMethod: "Visa ending in 4821",
        notes: "Transaction was flagged due to suspicious IP address, unusual location, and multiple risk factors. Attempted verification with user but no response received. Transaction automatically blocked per security policy #2483."
      },
      {
        transactionId: "TX8429730",
        userId: 2,
        amount: 2780.50,
        currency: "USD",
        status: "under_review",
        riskScore: 68,
        ipAddress: "92.188.61.85",
        location: "Berlin, Germany",
        device: "Firefox 110 - Windows",
        paymentMethod: "Mastercard ending in 9276",
        notes: ""
      },
      {
        transactionId: "TX8429729", 
        userId: 3,
        amount: 12000.00,
        currency: "USD",
        status: "blocked",
        riskScore: 90,
        ipAddress: "204.15.243.6",
        location: "Moscow, Russia",
        device: "Safari 15 - iOS",
        paymentMethod: "Amex ending in 4032",
        notes: "Unusually large transaction from a new device and location"
      },
      {
        transactionId: "TX8429728",
        userId: 4,
        amount: 850.25,
        currency: "USD",
        status: "approved",
        riskScore: 45,
        ipAddress: "157.32.45.231",
        location: "Chicago, IL, USA",
        device: "Chrome 105 - Android",
        paymentMethod: "PayPal",
        notes: ""
      },
      {
        transactionId: "TX8429684",
        userId: 1,
        amount: 980.00,
        currency: "USD",
        status: "approved",
        riskScore: 35,
        ipAddress: "104.28.42.6",
        location: "San Francisco, CA, USA",
        device: "Chrome 106 - macOS",
        paymentMethod: "Visa ending in 4821",
        notes: ""
      },
      {
        transactionId: "TX8429432",
        userId: 1,
        amount: 1250.00,
        currency: "USD",
        status: "approved",
        riskScore: 42,
        ipAddress: "104.28.42.6",
        location: "San Francisco, CA, USA",
        device: "Chrome 106 - macOS",
        paymentMethod: "Visa ending in 4821",
        notes: ""
      },
      {
        transactionId: "TX8429311",
        userId: 1,
        amount: 3200.00,
        currency: "USD",
        status: "manual_review",
        riskScore: 68,
        ipAddress: "104.28.42.6",
        location: "San Francisco, CA, USA",
        device: "Chrome 106 - macOS",
        paymentMethod: "Visa ending in 4821",
        notes: "Transaction amount exceeds typical pattern."
      }
    ];

    transactions.forEach(tx => this.createTransaction(tx));

    // Add alerts
    const alerts: InsertAlert[] = [
      {
        title: "Multiple high-value transactions from same IP",
        description: "5 transactions totaling $25,000 from IP 185.43.56.12",
        type: "fraud",
        severity: "high",
        status: "new",
        relatedUserId: 1,
        relatedTransactionId: 1
      },
      {
        title: "Location anomaly detected",
        description: "User ID #3892 logged in from Russia, previous login from USA",
        type: "location",
        severity: "medium",
        status: "new",
        relatedUserId: 3,
        relatedTransactionId: 3
      },
      {
        title: "New high-risk user registered",
        description: "User provided information matched against fraud database",
        type: "user",
        severity: "medium",
        status: "new",
        relatedUserId: 1
      },
      {
        title: "AI model detected unusual spending pattern",
        description: "Account ID #7821 shows behaviors consistent with money laundering",
        type: "system",
        severity: "high",
        status: "new",
        relatedUserId: 2
      },
      {
        title: "Multiple failed login attempts",
        description: "12 failed attempts for account johndoe@example.com",
        type: "user",
        severity: "medium",
        status: "new"
      }
    ];

    alerts.forEach(alert => this.createAlert(alert));
  }

  // User operations
  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username
    );
  }

  async createUser(user: InsertUser): Promise<User> {
    const id = this.currentUserId++;
    const newUser: User = { ...user, id };
    this.users.set(id, newUser);
    return newUser;
  }

  // Transaction operations
  async getTransaction(id: number): Promise<Transaction | undefined> {
    return this.transactions.get(id);
  }

  async getTransactionByExternalId(transactionId: string): Promise<Transaction | undefined> {
    return Array.from(this.transactions.values()).find(
      (tx) => tx.transactionId === transactionId
    );
  }

  async createTransaction(transaction: InsertTransaction): Promise<Transaction> {
    const id = this.currentTransactionId++;
    const newTransaction: Transaction = { ...transaction, id };
    this.transactions.set(id, newTransaction);
    return newTransaction;
  }

  async updateTransactionStatus(id: number, status: string): Promise<Transaction | undefined> {
    const transaction = this.transactions.get(id);
    if (!transaction) return undefined;
    
    const updatedTransaction = { ...transaction, status };
    this.transactions.set(id, updatedTransaction);
    return updatedTransaction;
  }

  async getUserTransactions(userId: number): Promise<Transaction[]> {
    return Array.from(this.transactions.values())
      .filter(tx => tx.userId === userId)
      .sort((a, b) => (new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
  }

  async getFlaggedTransactions(limit?: number): Promise<Transaction[]> {
    const results = Array.from(this.transactions.values())
      .filter(tx => ["blocked", "under_review", "manual_review"].includes(tx.status))
      .sort((a, b) => (new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
    
    return limit ? results.slice(0, limit) : results;
  }

  // Risk rules operations
  async getRiskRule(id: number): Promise<RiskRule | undefined> {
    return this.riskRules.get(id);
  }

  async getRiskRuleByRuleId(ruleId: string): Promise<RiskRule | undefined> {
    return Array.from(this.riskRules.values()).find(
      (rule) => rule.ruleId === ruleId
    );
  }

  async getRiskRules(): Promise<RiskRule[]> {
    return Array.from(this.riskRules.values());
  }

  async createRiskRule(rule: InsertRiskRule): Promise<RiskRule> {
    const id = this.currentRiskRuleId++;
    const newRule: RiskRule = { ...rule, id };
    this.riskRules.set(id, newRule);
    return newRule;
  }

  async updateRiskRule(id: number, rule: Partial<InsertRiskRule>): Promise<RiskRule | undefined> {
    const existingRule = this.riskRules.get(id);
    if (!existingRule) return undefined;
    
    const updatedRule = { ...existingRule, ...rule };
    this.riskRules.set(id, updatedRule);
    return updatedRule;
  }

  async deleteRiskRule(id: number): Promise<boolean> {
    return this.riskRules.delete(id);
  }

  // Alerts operations
  async getAlert(id: number): Promise<Alert | undefined> {
    return this.alerts.get(id);
  }

  async getAlerts(limit?: number): Promise<Alert[]> {
    const results = Array.from(this.alerts.values())
      .sort((a, b) => (new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
    
    return limit ? results.slice(0, limit) : results;
  }

  async createAlert(alert: InsertAlert): Promise<Alert> {
    const id = this.currentAlertId++;
    const newAlert: Alert = { ...alert, id };
    this.alerts.set(id, newAlert);
    return newAlert;
  }

  async updateAlertStatus(id: number, status: string): Promise<Alert | undefined> {
    const alert = this.alerts.get(id);
    if (!alert) return undefined;
    
    const updatedAlert = { ...alert, status };
    this.alerts.set(id, updatedAlert);
    return updatedAlert;
  }

  // Workflow operations
  async getWorkflow(id: number): Promise<Workflow | undefined> {
    return this.workflows.get(id);
  }

  async getWorkflows(): Promise<Workflow[]> {
    return Array.from(this.workflows.values());
  }

  async createWorkflow(workflow: InsertWorkflow): Promise<Workflow> {
    const id = this.currentWorkflowId++;
    const now = new Date();
    const newWorkflow: Workflow = { 
      ...workflow, 
      id, 
      createdAt: workflow.createdAt || now,
      updatedAt: workflow.updatedAt || now
    };
    this.workflows.set(id, newWorkflow);
    return newWorkflow;
  }

  async updateWorkflow(id: number, workflow: Partial<InsertWorkflow>): Promise<Workflow | undefined> {
    const existingWorkflow = this.workflows.get(id);
    if (!existingWorkflow) return undefined;
    
    const updatedWorkflow: Workflow = { 
      ...existingWorkflow, 
      ...workflow,
      updatedAt: new Date() 
    };
    this.workflows.set(id, updatedWorkflow);
    return updatedWorkflow;
  }

  async deleteWorkflow(id: number): Promise<boolean> {
    if (!this.workflows.has(id)) return false;
    return this.workflows.delete(id);
  }
}

export const storage = new MemStorage();
