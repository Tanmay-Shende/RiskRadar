import { pgTable, text, serial, integer, boolean, timestamp, numeric, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Base user table
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  email: text("email").notNull(),
  fullName: text("full_name").notNull(),
  role: text("role").default("user").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  avatarUrl: text("avatar_url"),
  location: text("location"),
  status: text("status").default("active").notNull(),
  riskScore: integer("risk_score").default(0),
});

// Transaction table
export const transactions = pgTable("transactions", {
  id: serial("id").primaryKey(),
  transactionId: text("transaction_id").notNull().unique(), // External reference ID (TX8429731)
  userId: integer("user_id").notNull(),
  amount: numeric("amount").notNull(),
  currency: text("currency").default("USD").notNull(),
  status: text("status").notNull(), // "approved", "blocked", "under_review"
  riskScore: integer("risk_score").default(0),
  ipAddress: text("ip_address"),
  location: text("location"),
  device: text("device"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  paymentMethod: text("payment_method"),
  notes: text("notes"),
});

// Risk Rules table
export const riskRules = pgTable("risk_rules", {
  id: serial("id").primaryKey(),
  ruleId: text("rule_id").notNull().unique(), // Like "#142"
  name: text("name").notNull(),
  description: text("description"),
  category: text("category").notNull(), // "location", "transaction", "user_profile", "device", "velocity"
  riskScoreImpact: integer("risk_score_impact").default(0).notNull(),
  status: boolean("status").default(true).notNull(), // true = active, false = disabled
  action: text("action").default("add_risk_score").notNull(), // "add_risk_score", "flag_for_review", "block_transaction"
  conditions: jsonb("conditions").notNull(), // The rule conditions in JSON
});

// Alerts table
export const alerts = pgTable("alerts", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  type: text("type").notNull(), // "fraud", "location", "user", "system"
  severity: text("severity").notNull(), // "high", "medium", "low" 
  createdAt: timestamp("created_at").defaultNow().notNull(),
  status: text("status").default("new").notNull(), // "new", "in_progress", "resolved"
  relatedUserId: integer("related_user_id"),
  relatedTransactionId: integer("related_transaction_id"),
});

// Workflows table
export const workflows = pgTable("workflows", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description"),
  status: text("status").default("draft").notNull(), // "draft", "active", "testing"
  version: integer("version").default(1).notNull(),
  nodes: jsonb("nodes").default("[]").notNull(),
  connections: jsonb("connections").default("[]").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
  userId: integer("user_id"), // Optional link to the user who created it
});

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({ id: true });
export const insertTransactionSchema = createInsertSchema(transactions).omit({ id: true });
export const insertRiskRuleSchema = createInsertSchema(riskRules).omit({ id: true });
export const insertAlertSchema = createInsertSchema(alerts).omit({ id: true });
export const insertWorkflowSchema = createInsertSchema(workflows).omit({ id: true });

// Insert types
export type InsertUser = z.infer<typeof insertUserSchema>;
export type InsertTransaction = z.infer<typeof insertTransactionSchema>;
export type InsertRiskRule = z.infer<typeof insertRiskRuleSchema>;
export type InsertAlert = z.infer<typeof insertAlertSchema>;
export type InsertWorkflow = z.infer<typeof insertWorkflowSchema>;

// Select types
export type User = typeof users.$inferSelect;
export type Transaction = typeof transactions.$inferSelect;
export type RiskRule = typeof riskRules.$inferSelect;
export type Alert = typeof alerts.$inferSelect;
export type Workflow = typeof workflows.$inferSelect;
