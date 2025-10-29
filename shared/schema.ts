import { sql } from 'drizzle-orm';
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  date,
  text,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

// Session storage table - Required for Replit Auth
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User roles enum
export const userRoles = ["admin", "leader"] as const;
export type UserRole = typeof userRoles[number];

// Users table - Local authentication with username/password
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: varchar("username", { length: 100 }).notNull().unique(),
  password: varchar("password", { length: 255 }).notNull(), // Hashed password
  email: varchar("email"),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  role: varchar("role", { length: 20 }).notNull().default("leader"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const usersRelations = relations(users, ({ many }) => ({
  operatorsAsLeader: many(operators),
}));

export const insertUserSchema = createInsertSchema(users, {
  username: z.string().min(3, "Usuário deve ter no mínimo 3 caracteres"),
  password: z.string().min(4, "Senha deve ter no mínimo 4 caracteres"),
}).omit({ id: true, createdAt: true, updatedAt: true });

export type InsertUser = z.infer<typeof insertUserSchema>;
export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;

// Attendance status enum
export const attendanceStatuses = [
  "present",
  "home_office",
  "unjustified_absence",
  "medical_leave",
  "compensated_absence",
  "terminated",
  "leave_of_absence",
  "vacation",
  "dispensation",
] as const;

export type AttendanceStatus = typeof attendanceStatuses[number];

// Status display names in Portuguese
export const statusDisplayNames: Record<AttendanceStatus, string> = {
  present: "Presente",
  home_office: "Home Office",
  unjustified_absence: "Falta Injustificada",
  medical_leave: "Atestado",
  compensated_absence: "Falta Compensação",
  terminated: "Demitido",
  leave_of_absence: "Afastado",
  vacation: "Férias",
  dispensation: "Dispensa",
};

// Operators table
export const operators = pgTable("operators", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name", { length: 255 }).notNull(),
  code: varchar("code", { length: 50 }).notNull().unique(),
  leaderId: varchar("leader_id").references(() => users.id),
  operation: varchar("operation", { length: 100 }).notNull(),
  shift: varchar("shift", { length: 50 }).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const operatorsRelations = relations(operators, ({ one, many }) => ({
  leader: one(users, {
    fields: [operators.leaderId],
    references: [users.id],
  }),
  attendanceRecords: many(attendanceRecords),
}));

export const insertOperatorSchema = createInsertSchema(operators).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertOperator = z.infer<typeof insertOperatorSchema>;
export type Operator = typeof operators.$inferSelect;

// Attendance records table
export const attendanceRecords = pgTable(
  "attendance_records",
  {
    id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
    operatorId: varchar("operator_id").notNull().references(() => operators.id, { onDelete: "cascade" }),
    date: date("date").notNull(),
    status: varchar("status", { length: 50 }).notNull(),
    notes: text("notes"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => [
    index("idx_attendance_operator_date").on(table.operatorId, table.date),
    index("idx_attendance_date").on(table.date),
  ],
);

export const attendanceRecordsRelations = relations(attendanceRecords, ({ one }) => ({
  operator: one(operators, {
    fields: [attendanceRecords.operatorId],
    references: [operators.id],
  }),
}));

export const insertAttendanceRecordSchema = createInsertSchema(attendanceRecords).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertAttendanceRecord = z.infer<typeof insertAttendanceRecordSchema>;
export type AttendanceRecord = typeof attendanceRecords.$inferSelect;

// Update user role schema
export const updateUserRoleSchema = z.object({
  userId: z.string(),
  role: z.enum(userRoles),
});

export type UpdateUserRole = z.infer<typeof updateUserRoleSchema>;
