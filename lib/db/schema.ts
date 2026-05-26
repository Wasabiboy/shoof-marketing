import { pgTable, uuid, text, timestamp, date } from "drizzle-orm/pg-core"

export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),
  email: text("email").notNull().unique(),
  name: text("name").notNull(),
  passwordHash: text("password_hash").notNull(),
  role: text("role").notNull().default("REQUESTER"), // REQUESTER | REVIEWER | DESIGNER | MANAGER
  department: text("department"),
  market: text("market"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
})

export const jobs = pgTable("jobs", {
  id: uuid("id").defaultRandom().primaryKey(),
  jobNumber: text("job_number"),
  status: text("status").notNull().default("SUBMITTED"),
  // SUBMITTED | UNDER_REVIEW | DECLINED | SCOPE_LOCKED | IN_DESIGN | PEER_REVIEW | CHANGES_REQUIRED | READY_FOR_PRODUCTION | IN_QA | APPROVED | IN_PRODUCTION | RELEASED
  priority: text("priority").notNull(),
  brand: text("brand").notNull(),
  category: text("category"),
  market: text("market"),
  proposalType: text("proposal_type"),
  proposalTitle: text("proposal_title").notNull(),
  createdBy: uuid("created_by").notNull().references(() => users.id),
  assignedDesigner: uuid("assigned_designer").references(() => users.id),
  dateRequired: date("date_required"),
  launchDate: date("launch_date"),
  budgetBand: text("budget_band"),
  approver: text("approver"),
  declineReason: text("decline_reason"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
})

export const proposals = pgTable("proposals", {
  id: uuid("id").defaultRandom().primaryKey(),
  jobId: uuid("job_id").notNull().references(() => jobs.id),
  campaignObjective: text("campaign_objective"),
  objectiveType: text("objective_type"),
  problemStatement: text("problem_statement"),
  why1: text("why1"),
  why2: text("why2"),
  why3: text("why3"),
  why4: text("why4"),
  why5: text("why5"),
  rootCause: text("root_cause"),
  audience: text("audience"),
  activity: text("activity"),
  products: text("products"),
  enablers: text("enablers"),
  delivery: text("delivery"),
  successCriteria: text("success_criteria"),
  assetDetails: text("asset_details"),
  successMeasure: text("success_measure"),
  links: text("links"),
  notes: text("notes"),
})

export const jobAssets = pgTable("job_assets", {
  id: uuid("id").defaultRandom().primaryKey(),
  jobId: uuid("job_id").notNull().references(() => jobs.id),
  assetType: text("asset_type").notNull(),
})

export const jobHistory = pgTable("job_history", {
  id: uuid("id").defaultRandom().primaryKey(),
  jobId: uuid("job_id").notNull().references(() => jobs.id),
  userId: uuid("user_id").references(() => users.id),
  fromStatus: text("from_status"),
  toStatus: text("to_status").notNull(),
  comment: text("comment"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
})
