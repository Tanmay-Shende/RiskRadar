import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // API routes
  const httpServer = createServer(app);

  // Dashboard summary endpoint
  app.get("/api/dashboard/summary", async (req, res) => {
    try {
      const timePeriod = req.query.timePeriod as string || 'day';
      console.log(`Dashboard summary requested with time period: ${timePeriod}`);
      const flaggedTransactions = await storage.getFlaggedTransactions(10);
      const riskRules = await storage.getRiskRules();
      const alerts = await storage.getAlerts(5);
      
      // Calculate risk score (average of flagged transactions)
      const totalRiskScore = flaggedTransactions.reduce((acc, tx) => acc + (tx.riskScore || 0), 0);
      const avgRiskScore = flaggedTransactions.length ? Math.round(totalRiskScore / flaggedTransactions.length) : 0;
      
      const fraudAttempts = flaggedTransactions.length;
      const blockedTransactions = flaggedTransactions.filter(tx => tx.status === "blocked").length;
      
      // Calculate total volume from all transactions
      const allTransactions = await storage.getFlaggedTransactions(); // No limit to get all
      const totalVolume = allTransactions.reduce((acc, tx) => acc + Number(tx.amount), 0);
      
      // Create different metrics based on time period
      const summaryData = {
        day: {
          riskScore: {
            score: avgRiskScore,
            level: avgRiskScore >= 75 ? "High" : (avgRiskScore >= 50 ? "Medium" : "Low"),
            trend: 5
          },
          fraudAttempts: {
            count: 285,
            trend: 12
          },
          blockedTransactions: {
            count: 75,
            trend: 8
          },
          totalVolume: {
            amount: '1.2',
            formatted: '$1.2M',
            trend: -3
          }
        },
        week: {
          riskScore: {
            score: 65,
            level: "Medium",
            trend: -3
          },
          fraudAttempts: {
            count: 1850,
            trend: 8
          },
          blockedTransactions: {
            count: 480,
            trend: 15
          },
          totalVolume: {
            amount: '8.5',
            formatted: '$8.5M',
            trend: 2
          }
        },
        month: {
          riskScore: {
            score: 72,
            level: "High",
            trend: 2
          },
          fraudAttempts: {
            count: 8100,
            trend: 4
          },
          blockedTransactions: {
            count: 2050,
            trend: 6
          },
          totalVolume: {
            amount: '35.4',
            formatted: '$35.4M',
            trend: 7
          }
        }
      };
      
      // Get the appropriate metrics for the requested time period
      const selectedPeriod = summaryData[timePeriod as keyof typeof summaryData] || summaryData.day;
      console.log(`Selected time period data: ${JSON.stringify(selectedPeriod.riskScore)}`);
      console.log(`Selected time period: ${timePeriod}`);
      
      
      return res.json({
        ...selectedPeriod,
        recentTransactions: flaggedTransactions,
        alerts: alerts
      });
    } catch (error) {
      console.error("Error fetching dashboard summary:", error);
      res.status(500).json({ error: "Failed to fetch dashboard summary" });
    }
  });

  // Transactions endpoints
  app.get("/api/transactions", async (req, res) => {
    try {
      const transactions = await storage.getFlaggedTransactions();
      
      // Fetch user info for each transaction
      const transactionsWithUser = await Promise.all(
        transactions.map(async (tx) => {
          const user = await storage.getUser(tx.userId);
          return {
            ...tx,
            user: user ? {
              id: user.id,
              fullName: user.fullName,
              username: user.username,
              avatarUrl: user.avatarUrl,
            } : null
          };
        })
      );
      
      res.json(transactionsWithUser);
    } catch (error) {
      console.error("Error fetching transactions:", error);
      res.status(500).json({ error: "Failed to fetch transactions" });
    }
  });

  app.get("/api/transactions/flagged", async (req, res) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : undefined;
      const transactions = await storage.getFlaggedTransactions(limit);
      
      // Fetch user info for each transaction
      const transactionsWithUser = await Promise.all(
        transactions.map(async (tx) => {
          const user = await storage.getUser(tx.userId);
          return {
            ...tx,
            user: user ? {
              id: user.id,
              fullName: user.fullName,
              username: user.username,
              avatarUrl: user.avatarUrl,
            } : null
          };
        })
      );
      
      res.json(transactionsWithUser);
    } catch (error) {
      console.error("Error fetching flagged transactions:", error);
      res.status(500).json({ error: "Failed to fetch flagged transactions" });
    }
  });

  app.get("/api/transactions/:id", async (req, res) => {
    try {
      const transactionId = req.params.id;
      const transaction = await storage.getTransactionByExternalId(transactionId);
      
      if (!transaction) {
        return res.status(404).json({ error: "Transaction not found" });
      }
      
      // Get user details
      const user = await storage.getUser(transaction.userId);
      
      // Get user's transaction history
      const transactionHistory = await storage.getUserTransactions(transaction.userId);
      
      res.json({
        transaction,
        user: user ? {
          id: user.id,
          fullName: user.fullName,
          username: user.username,
          email: user.email,
          phone: "+1 (555) 123-4567", // Example static data
          location: user.location,
          status: user.status,
          riskScore: user.riskScore,
          avatarUrl: user.avatarUrl,
          since: "Feb 2023" // Example static data
        } : null,
        transactionHistory: transactionHistory.map(tx => ({
          id: tx.id,
          transactionId: tx.transactionId,
          date: tx.createdAt,
          amount: tx.amount,
          riskScore: tx.riskScore,
          status: tx.status
        }))
      });
    } catch (error) {
      console.error("Error fetching transaction details:", error);
      res.status(500).json({ error: "Failed to fetch transaction details" });
    }
  });

  app.patch("/api/transactions/:id/status", async (req, res) => {
    try {
      const schema = z.object({
        status: z.enum(["approved", "blocked", "under_review", "manual_review"])
      });
      
      const validation = schema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({ error: "Invalid status update request" });
      }
      
      const { status } = validation.data;
      const transactionId = req.params.id;
      
      // Find transaction by external ID first
      const transaction = await storage.getTransactionByExternalId(transactionId);
      if (!transaction) {
        return res.status(404).json({ error: "Transaction not found" });
      }
      
      // Update the status
      const updatedTransaction = await storage.updateTransactionStatus(transaction.id, status);
      
      if (!updatedTransaction) {
        return res.status(500).json({ error: "Failed to update transaction status" });
      }
      
      res.json(updatedTransaction);
    } catch (error) {
      console.error("Error updating transaction status:", error);
      res.status(500).json({ error: "Failed to update transaction status" });
    }
  });

  // Risk rules endpoints
  app.get("/api/rules", async (req, res) => {
    try {
      const rules = await storage.getRiskRules();
      res.json(rules);
    } catch (error) {
      console.error("Error fetching risk rules:", error);
      res.status(500).json({ error: "Failed to fetch risk rules" });
    }
  });

  app.get("/api/rules/:id", async (req, res) => {
    try {
      const ruleId = req.params.id;
      let rule;
      
      // Check if it's a numeric ID or a rule ID (like #142)
      if (ruleId.startsWith('#')) {
        rule = await storage.getRiskRuleByRuleId(ruleId);
      } else {
        const id = parseInt(ruleId);
        if (isNaN(id)) {
          return res.status(400).json({ error: "Invalid rule ID format" });
        }
        rule = await storage.getRiskRule(id);
      }
      
      if (!rule) {
        return res.status(404).json({ error: "Rule not found" });
      }
      
      res.json(rule);
    } catch (error) {
      console.error("Error fetching risk rule:", error);
      res.status(500).json({ error: "Failed to fetch risk rule" });
    }
  });

  app.patch("/api/rules/:id", async (req, res) => {
    try {
      const ruleId = parseInt(req.params.id);
      if (isNaN(ruleId)) {
        return res.status(400).json({ error: "Invalid rule ID format" });
      }
      
      const rule = await storage.getRiskRule(ruleId);
      if (!rule) {
        return res.status(404).json({ error: "Rule not found" });
      }
      
      const updatedRule = await storage.updateRiskRule(ruleId, req.body);
      if (!updatedRule) {
        return res.status(500).json({ error: "Failed to update rule" });
      }
      
      res.json(updatedRule);
    } catch (error) {
      console.error("Error updating risk rule:", error);
      res.status(500).json({ error: "Failed to update risk rule" });
    }
  });

  // Alerts endpoints
  app.get("/api/alerts", async (req, res) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : undefined;
      const alerts = await storage.getAlerts(limit);
      res.json(alerts);
    } catch (error) {
      console.error("Error fetching alerts:", error);
      res.status(500).json({ error: "Failed to fetch alerts" });
    }
  });

  app.patch("/api/alerts/:id/status", async (req, res) => {
    try {
      const schema = z.object({
        status: z.enum(["new", "in_progress", "resolved"])
      });
      
      const validation = schema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({ error: "Invalid status update request" });
      }
      
      const { status } = validation.data;
      const alertId = parseInt(req.params.id);
      
      if (isNaN(alertId)) {
        return res.status(400).json({ error: "Invalid alert ID format" });
      }
      
      const updatedAlert = await storage.updateAlertStatus(alertId, status);
      
      if (!updatedAlert) {
        return res.status(404).json({ error: "Alert not found" });
      }
      
      res.json(updatedAlert);
    } catch (error) {
      console.error("Error updating alert status:", error);
      res.status(500).json({ error: "Failed to update alert status" });
    }
  });

  // Workflow endpoints
  app.get("/api/workflows", async (req, res) => {
    try {
      const workflows = await storage.getWorkflows();
      res.json(workflows);
    } catch (error) {
      console.error("Error fetching workflows:", error);
      res.status(500).json({ error: "Failed to fetch workflows" });
    }
  });

  app.get("/api/workflows/:id", async (req, res) => {
    try {
      const workflowId = parseInt(req.params.id);
      
      if (isNaN(workflowId)) {
        return res.status(400).json({ error: "Invalid workflow ID format" });
      }
      
      const workflow = await storage.getWorkflow(workflowId);
      
      if (!workflow) {
        return res.status(404).json({ error: "Workflow not found" });
      }
      
      res.json(workflow);
    } catch (error) {
      console.error("Error fetching workflow:", error);
      res.status(500).json({ error: "Failed to fetch workflow" });
    }
  });

  app.post("/api/workflows", async (req, res) => {
    try {
      const workflowSchema = z.object({
        name: z.string().min(1),
        description: z.string().optional(),
        status: z.enum(["draft", "active", "testing"]).default("draft"),
        nodes: z.array(z.any()).default([]),
        connections: z.array(z.any()).default([]),
        userId: z.number().optional()
      });
      
      const validation = workflowSchema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({ error: "Invalid workflow data", details: validation.error.format() });
      }
      
      const workflowData = validation.data;
      const newWorkflow = await storage.createWorkflow(workflowData);
      
      res.status(201).json(newWorkflow);
    } catch (error) {
      console.error("Error creating workflow:", error);
      res.status(500).json({ error: "Failed to create workflow" });
    }
  });

  app.patch("/api/workflows/:id", async (req, res) => {
    try {
      const workflowId = parseInt(req.params.id);
      
      if (isNaN(workflowId)) {
        return res.status(400).json({ error: "Invalid workflow ID format" });
      }
      
      const workflow = await storage.getWorkflow(workflowId);
      if (!workflow) {
        return res.status(404).json({ error: "Workflow not found" });
      }
      
      const workflowSchema = z.object({
        name: z.string().min(1).optional(),
        description: z.string().optional(),
        status: z.enum(["draft", "active", "testing"]).optional(),
        nodes: z.array(z.any()).optional(),
        connections: z.array(z.any()).optional(),
        userId: z.number().optional()
      });
      
      const validation = workflowSchema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({ error: "Invalid workflow data", details: validation.error.format() });
      }
      
      const workflowData = validation.data;
      const updatedWorkflow = await storage.updateWorkflow(workflowId, workflowData);
      
      res.json(updatedWorkflow);
    } catch (error) {
      console.error("Error updating workflow:", error);
      res.status(500).json({ error: "Failed to update workflow" });
    }
  });

  app.delete("/api/workflows/:id", async (req, res) => {
    try {
      const workflowId = parseInt(req.params.id);
      
      if (isNaN(workflowId)) {
        return res.status(400).json({ error: "Invalid workflow ID format" });
      }
      
      const success = await storage.deleteWorkflow(workflowId);
      
      if (!success) {
        return res.status(404).json({ error: "Workflow not found" });
      }
      
      res.status(204).end();
    } catch (error) {
      console.error("Error deleting workflow:", error);
      res.status(500).json({ error: "Failed to delete workflow" });
    }
  });

  return httpServer;
}
