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
      const flaggedTransactions = await storage.getFlaggedTransactions(10);
      const riskRules = await storage.getRiskRules();
      const alerts = await storage.getAlerts(5);
      
      // Calculate risk score (average of flagged transactions)
      const totalRiskScore = flaggedTransactions.reduce((acc, tx) => acc + tx.riskScore, 0);
      const avgRiskScore = flaggedTransactions.length ? Math.round(totalRiskScore / flaggedTransactions.length) : 0;
      
      const fraudAttempts = flaggedTransactions.length;
      const blockedTransactions = flaggedTransactions.filter(tx => tx.status === "blocked").length;
      
      // Calculate total volume from all transactions
      const allTransactions = await storage.getFlaggedTransactions(); // No limit to get all
      const totalVolume = allTransactions.reduce((acc, tx) => acc + Number(tx.amount), 0);
      
      return res.json({
        riskScore: {
          score: avgRiskScore,
          level: avgRiskScore >= 75 ? "High" : (avgRiskScore >= 50 ? "Medium" : "Low"),
          trend: 12 // Mocked trend percentage for demo
        },
        fraudAttempts: {
          count: fraudAttempts,
          trend: 8 // Mocked trend percentage for demo
        },
        blockedTransactions: {
          count: blockedTransactions,
          trend: -3 // Mocked trend percentage for demo
        },
        totalVolume: {
          amount: totalVolume.toFixed(2),
          formatted: `$${(totalVolume / 1000000).toFixed(1)}M`,
          trend: 6 // Mocked trend percentage for demo
        },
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

  return httpServer;
}
