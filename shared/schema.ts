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

// Strategy Cohorts table - Define transaction groups
export const strategyCohorts = pgTable("strategy_cohorts", {
  id: serial("id").primaryKey(),
  cohortId: text("cohort_id").notNull().unique(),
  name: text("name").notNull(),
  description: text("description"),
  isDefault: boolean("is_default").default(false),
  isActive: boolean("is_active").default(true), // active (screens + action) vs passive (screens only)
  priority: integer("priority").default(0),
  version: integer("version").default(1),
  status: text("status").default("active").notNull(), // "active", "archived", "draft"
  conditions: jsonb("conditions").notNull(), // Cohort definition conditions
  tags: text("tags").array().default([]), // Tags for organization
  parentCohortId: text("parent_cohort_id"), // For nested cohorts
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
  userId: integer("user_id").notNull(),
});

// Strategy Models table - ML/Statistical models
export const strategyModels = pgTable("strategy_models", {
  id: serial("id").primaryKey(),
  modelId: text("model_id").notNull().unique(),
  name: text("name").notNull(),
  description: text("description"),
  type: text("type").notNull(), // "ml", "rule_based", "hybrid", "statistical"
  version: text("version").notNull(),
  isDefault: boolean("is_default").default(false),
  status: text("status").default("active").notNull(),
  configuration: jsonb("configuration").notNull(),
  performance: jsonb("performance"), // Accuracy, precision, recall metrics
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Enhanced Risk Rules table with advanced capabilities
export const strategyRules = pgTable("strategy_rules", {
  id: serial("id").primaryKey(),
  ruleId: text("rule_id").notNull().unique(),
  name: text("name").notNull(),
  description: text("description"),
  category: text("category").notNull(), // "transaction", "velocity", "identity", "device", "location", "behavioral"
  businessType: text("business_type").default("fraud").notNull(), // "fraud", "business"
  tags: text("tags").array().default([]),
  priority: integer("priority").default(0),
  version: integer("version").default(1),
  status: text("status").default("active").notNull(), // "active", "archived", "draft", "expired"
  conditions: jsonb("conditions").notNull(), // Complex nested conditions with operators
  actions: jsonb("actions").notNull(), // Accept, Reject, Review, Monitor + custom actions
  executionPhase: text("execution_phase").default("pre_auth").notNull(), // "pre_auth", "post_auth", "settlement"
  implementationDate: timestamp("implementation_date"),
  expirationDate: timestamp("expiration_date"),
  cohortIds: text("cohort_ids").array().default([]), // Assigned cohorts
  customLists: text("custom_lists").array().default([]), // Referenced lists
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
  userId: integer("user_id").notNull(),
});

// Custom Lists table - Positive, negative, review lists
export const customLists = pgTable("custom_lists", {
  id: serial("id").primaryKey(),
  listId: text("list_id").notNull().unique(),
  name: text("name").notNull(),
  type: text("type").notNull(), // "positive", "negative", "review", "temporary_positive", "custom"
  description: text("description"),
  entries: jsonb("entries").notNull(), // List entries with metadata
  encryptedFields: text("encrypted_fields").array().default([]),
  status: text("status").default("active").notNull(),
  expirationDate: timestamp("expiration_date"),
  auditLog: jsonb("audit_log").default([]).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
  userId: integer("user_id").notNull(),
});

// Velocity Controls table
export const velocityControls = pgTable("velocity_controls", {
  id: serial("id").primaryKey(),
  controlId: text("control_id").notNull().unique(),
  name: text("name").notNull(),
  description: text("description"),
  countType: text("count_type").notNull(), // "transactions", "amount", "attempts", "combinations"
  timeWindows: jsonb("time_windows").notNull(), // Multiple time ranges
  thresholds: jsonb("thresholds").notNull(), // Different threshold levels
  morphingDetection: boolean("morphing_detection").default(false),
  fields: text("fields").array().notNull(), // Fields to monitor
  status: text("status").default("active").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  userId: integer("user_id").notNull(),
});

// Strategy Objectives table - Business objectives and tolerances
export const strategyObjectives = pgTable("strategy_objectives", {
  id: serial("id").primaryKey(),
  objectiveId: text("objective_id").notNull().unique(),
  cohortId: text("cohort_id"), // null = applies to all cohorts
  name: text("name").notNull(),
  type: text("type").notNull(), // "fraud_catch_rate", "review_rate", "false_positive_rate", "revenue_protection"
  targetValue: numeric("target_value").notNull(),
  tolerance: numeric("tolerance").default("0"),
  priority: integer("priority").default(0),
  isTemporary: boolean("is_temporary").default(false),
  startDate: timestamp("start_date"),
  endDate: timestamp("end_date"),
  analysisFrequency: text("analysis_frequency").default("24h").notNull(), // "1h", "6h", "24h", "weekly"
  status: text("status").default("active").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  userId: integer("user_id").notNull(),
});

// Strategy Inheritance table - Hierarchy and cascading
export const strategyInheritance = pgTable("strategy_inheritance", {
  id: serial("id").primaryKey(),
  parentStrategyId: text("parent_strategy_id").notNull(),
  childStrategyId: text("child_strategy_id").notNull(),
  inheritanceType: text("inheritance_type").notNull(), // "forced", "optional", "overridable"
  components: text("components").array().notNull(), // "cohorts", "rules", "models", "objectives"
  status: text("status").default("active").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Strategy Audit Log table
export const strategyAuditLog = pgTable("strategy_audit_log", {
  id: serial("id").primaryKey(),
  entityType: text("entity_type").notNull(), // "cohort", "rule", "model", "list", "objective"
  entityId: text("entity_id").notNull(),
  action: text("action").notNull(), // "created", "updated", "deleted", "activated", "deactivated"
  changes: jsonb("changes").notNull(),
  userId: integer("user_id").notNull(),
  timestamp: timestamp("timestamp").defaultNow().notNull(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
});

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({ id: true });
export const insertTransactionSchema = createInsertSchema(transactions).omit({ id: true });
export const insertRiskRuleSchema = createInsertSchema(riskRules).omit({ id: true });
export const insertAlertSchema = createInsertSchema(alerts).omit({ id: true });
export const insertWorkflowSchema = createInsertSchema(workflows).omit({ id: true });
export const insertStrategyCohortSchema = createInsertSchema(strategyCohorts).omit({ id: true });
export const insertStrategyModelSchema = createInsertSchema(strategyModels).omit({ id: true });
export const insertStrategyRuleSchema = createInsertSchema(strategyRules).omit({ id: true });
export const insertCustomListSchema = createInsertSchema(customLists).omit({ id: true });
export const insertVelocityControlSchema = createInsertSchema(velocityControls).omit({ id: true });
export const insertStrategyObjectiveSchema = createInsertSchema(strategyObjectives).omit({ id: true });
export const insertStrategyInheritanceSchema = createInsertSchema(strategyInheritance).omit({ id: true });
export const insertStrategyAuditLogSchema = createInsertSchema(strategyAuditLog).omit({ id: true });

// Insert types
export type InsertUser = z.infer<typeof insertUserSchema>;
export type InsertTransaction = z.infer<typeof insertTransactionSchema>;
export type InsertRiskRule = z.infer<typeof insertRiskRuleSchema>;
export type InsertAlert = z.infer<typeof insertAlertSchema>;
export type InsertWorkflow = z.infer<typeof insertWorkflowSchema>;
export type InsertStrategyCohort = z.infer<typeof insertStrategyCohortSchema>;
export type InsertStrategyModel = z.infer<typeof insertStrategyModelSchema>;
export type InsertStrategyRule = z.infer<typeof insertStrategyRuleSchema>;
export type InsertCustomList = z.infer<typeof insertCustomListSchema>;
export type InsertVelocityControl = z.infer<typeof insertVelocityControlSchema>;
export type InsertStrategyObjective = z.infer<typeof insertStrategyObjectiveSchema>;
export type InsertStrategyInheritance = z.infer<typeof insertStrategyInheritanceSchema>;
export type InsertStrategyAuditLog = z.infer<typeof insertStrategyAuditLogSchema>;

// Select types
export type User = typeof users.$inferSelect;
export type Transaction = typeof transactions.$inferSelect;
export type RiskRule = typeof riskRules.$inferSelect;
export type Alert = typeof alerts.$inferSelect;
export type Workflow = typeof workflows.$inferSelect;
export type StrategyCohort = typeof strategyCohorts.$inferSelect;
export type StrategyModel = typeof strategyModels.$inferSelect;
export type StrategyRule = typeof strategyRules.$inferSelect;
export type CustomList = typeof customLists.$inferSelect;
export type VelocityControl = typeof velocityControls.$inferSelect;
export type StrategyObjective = typeof strategyObjectives.$inferSelect;
export type StrategyInheritance = typeof strategyInheritance.$inferSelect;
export type StrategyAuditLog = typeof strategyAuditLog.$inferSelect;
