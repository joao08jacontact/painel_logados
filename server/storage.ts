// Database storage implementation - Referenced from javascript_database and javascript_log_in_with_replit blueprints
import {
  users,
  operators,
  attendanceRecords,
  type User,
  type UpsertUser,
  type Operator,
  type InsertOperator,
  type AttendanceRecord,
  type InsertAttendanceRecord,
  type UpdateUserRole,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, gte, lte, sql, count } from "drizzle-orm";

export interface IStorage {
  // User operations - Local authentication
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: Omit<UpsertUser, "id">): Promise<User>;
  upsertUser(user: UpsertUser): Promise<User>;
  getUserCount(): Promise<number>;
  getAllUsers(): Promise<User[]>;
  updateUserRole(data: UpdateUserRole): Promise<User>;
  
  // Operator operations
  getOperators(leaderId?: string): Promise<Operator[]>;
  getOperatorById(id: string): Promise<Operator | undefined>;
  createOperator(operator: InsertOperator): Promise<Operator>;
  createOperatorsBulk(operators: InsertOperator[]): Promise<Operator[]>;
  updateOperator(id: string, data: Partial<InsertOperator>): Promise<Operator>;
  deleteOperator(id: string): Promise<void>;
  
  // Attendance operations
  getAttendanceRecords(
    startDate: string,
    endDate: string,
    operatorId?: string
  ): Promise<AttendanceRecord[]>;
  upsertAttendanceRecord(record: InsertAttendanceRecord): Promise<AttendanceRecord>;
  getAttendanceByOperatorAndDate(
    operatorId: string,
    date: string
  ): Promise<AttendanceRecord | undefined>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(userData: Omit<UpsertUser, "id">): Promise<User> {
    const [user] = await db.insert(users).values(userData).returning();
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async getUserCount(): Promise<number> {
    const result = await db.select({ count: count() }).from(users);
    return result[0]?.count || 0;
  }

  async getAllUsers(): Promise<User[]> {
    return await db.select().from(users);
  }

  async updateUserRole(data: UpdateUserRole): Promise<User> {
    const [user] = await db
      .update(users)
      .set({ role: data.role, updatedAt: new Date() })
      .where(eq(users.id, data.userId))
      .returning();
    return user;
  }

  // Operator operations
  async getOperators(leaderId?: string): Promise<Operator[]> {
    if (leaderId) {
      return await db
        .select()
        .from(operators)
        .where(eq(operators.leaderId, leaderId));
    }
    return await db.select().from(operators);
  }

  async getOperatorById(id: string): Promise<Operator | undefined> {
    const [operator] = await db
      .select()
      .from(operators)
      .where(eq(operators.id, id));
    return operator;
  }

  async createOperator(operatorData: InsertOperator): Promise<Operator> {
    const [operator] = await db
      .insert(operators)
      .values(operatorData)
      .returning();
    return operator;
  }

  async createOperatorsBulk(operatorsList: InsertOperator[]): Promise<Operator[]> {
    if (operatorsList.length === 0) return [];
    return await db.insert(operators).values(operatorsList).returning();
  }

  async updateOperator(id: string, data: Partial<InsertOperator>): Promise<Operator> {
    const [operator] = await db
      .update(operators)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(operators.id, id))
      .returning();
    return operator;
  }

  async deleteOperator(id: string): Promise<void> {
    await db.delete(operators).where(eq(operators.id, id));
  }

  // Attendance operations
  async getAttendanceRecords(
    startDate: string,
    endDate: string,
    operatorId?: string
  ): Promise<AttendanceRecord[]> {
    if (operatorId) {
      return await db
        .select()
        .from(attendanceRecords)
        .where(
          and(
            eq(attendanceRecords.operatorId, operatorId),
            gte(attendanceRecords.date, startDate),
            lte(attendanceRecords.date, endDate)
          )
        );
    }

    return await db
      .select()
      .from(attendanceRecords)
      .where(
        and(
          gte(attendanceRecords.date, startDate),
          lte(attendanceRecords.date, endDate)
        )
      );
  }

  async upsertAttendanceRecord(
    recordData: InsertAttendanceRecord
  ): Promise<AttendanceRecord> {
    const [record] = await db
      .insert(attendanceRecords)
      .values(recordData)
      .onConflictDoUpdate({
        target: [attendanceRecords.operatorId, attendanceRecords.date],
        set: {
          status: recordData.status,
          notes: recordData.notes,
          updatedAt: new Date(),
        },
      })
      .returning();
    return record;
  }

  async getAttendanceByOperatorAndDate(
    operatorId: string,
    date: string
  ): Promise<AttendanceRecord | undefined> {
    const [record] = await db
      .select()
      .from(attendanceRecords)
      .where(
        and(
          eq(attendanceRecords.operatorId, operatorId),
          eq(attendanceRecords.date, date)
        )
      );
    return record;
  }
}

export const storage = new DatabaseStorage();
