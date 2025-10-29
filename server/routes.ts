// API routes implementation
import type { Express } from "express";
import { createServer, type Server } from "http";
import session from "express-session";
import createMemoryStore from "memorystore";
import passport from "passport";
import { storage } from "./storage";
import { setupLocalAuth, ensureAdminUser } from "./localAuth";
import { isAuthenticated, isAdmin } from "./authMiddleware";
import {
  insertOperatorSchema,
  insertAttendanceRecordSchema,
  updateUserRoleSchema,
  type AttendanceStatus,
} from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Session configuration
  const MemoryStore = createMemoryStore(session);
  app.use(
    session({
      secret: process.env.SESSION_SECRET || "dev-secret-change-in-production",
      resave: false,
      saveUninitialized: false,
      store: new MemoryStore({
        checkPeriod: 86400000, // prune expired entries every 24h
      }),
      cookie: {
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
      },
    })
  );

  // Passport initialization
  app.use(passport.initialize());
  app.use(passport.session());

  // Setup local authentication strategy
  setupLocalAuth(storage);

  // Ensure default admin user exists
  await ensureAdminUser(storage);

  // ==================== AUTH ROUTES ====================
  
  // Login route
  app.post('/api/login', (req, res, next) => {
    passport.authenticate('local', (err: any, user: any, info: any) => {
      if (err) {
        return next(err);
      }
      if (!user) {
        return res.status(401).json({ message: info?.message || "Login failed" });
      }
      req.logIn(user, (err) => {
        if (err) {
          return next(err);
        }
        // Don't return password in response
        const { password, ...userWithoutPassword } = user;
        return res.json(userWithoutPassword);
      });
    })(req, res, next);
  });

  // Logout route
  app.post('/api/logout', (req, res) => {
    req.logout((err) => {
      if (err) {
        return res.status(500).json({ message: "Logout failed" });
      }
      res.json({ message: "Logged out successfully" });
    });
  });

  // Get current user
  app.get('/api/auth/user', isAuthenticated, async (req, res) => {
    try {
      const userId = req.user!.id;
      const user = await storage.getUser(userId);
      
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      
      // Don't return password
      const { password, ...userWithoutPassword } = user;
      res.json(userWithoutPassword);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // ==================== OPERATOR ROUTES ====================
  
  // Get all operators (filtered by leader if not admin)
  app.get('/api/operators', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const user = await storage.getUser(userId);
      
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      // Admins see all operators, leaders see only their team
      const leaderId = user.role === "admin" ? undefined : userId;
      const operators = await storage.getOperators(leaderId);
      
      res.json(operators);
    } catch (error) {
      console.error("Error fetching operators:", error);
      res.status(500).json({ message: "Failed to fetch operators" });
    }
  });

  // Get operator by ID
  app.get('/api/operators/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const user = await storage.getUser(userId);
      const operator = await storage.getOperatorById(req.params.id);

      if (!operator) {
        return res.status(404).json({ message: "Operator not found" });
      }

      // Leaders can only access their own operators
      if (user?.role === "leader" && operator.leaderId !== userId) {
        return res.status(403).json({ message: "Forbidden" });
      }

      res.json(operator);
    } catch (error) {
      console.error("Error fetching operator:", error);
      res.status(500).json({ message: "Failed to fetch operator" });
    }
  });

  // Create single operator
  app.post('/api/operators', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const user = await storage.getUser(userId);

      // Validate request body
      const validatedData = insertOperatorSchema.parse(req.body);

      // Leaders can only create operators for themselves
      if (user?.role === "leader") {
        validatedData.leaderId = userId;
      }

      const operator = await storage.createOperator(validatedData);
      res.status(201).json(operator);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Validation error", errors: error.errors });
      }
      console.error("Error creating operator:", error);
      res.status(500).json({ message: "Failed to create operator" });
    }
  });

  // Create multiple operators (bulk)
  app.post('/api/operators/bulk', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const user = await storage.getUser(userId);

      // Validate array of operators
      const operatorsData = z.array(insertOperatorSchema).parse(req.body);

      // Leaders can only create operators for themselves
      if (user?.role === "leader") {
        operatorsData.forEach((op) => {
          op.leaderId = userId;
        });
      }

      const operators = await storage.createOperatorsBulk(operatorsData);
      res.status(201).json(operators);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Validation error", errors: error.errors });
      }
      console.error("Error creating operators:", error);
      res.status(500).json({ message: "Failed to create operators" });
    }
  });

  // Update operator
  app.patch('/api/operators/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const user = await storage.getUser(userId);
      const operator = await storage.getOperatorById(req.params.id);

      if (!operator) {
        return res.status(404).json({ message: "Operator not found" });
      }

      // Leaders can only update their own operators
      if (user?.role === "leader" && operator.leaderId !== userId) {
        return res.status(403).json({ message: "Forbidden" });
      }

      // Partial validation
      const validatedData = insertOperatorSchema.partial().parse(req.body);
      
      const updated = await storage.updateOperator(req.params.id, validatedData);
      res.json(updated);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Validation error", errors: error.errors });
      }
      console.error("Error updating operator:", error);
      res.status(500).json({ message: "Failed to update operator" });
    }
  });

  // Delete operator
  app.delete('/api/operators/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const user = await storage.getUser(userId);
      const operator = await storage.getOperatorById(req.params.id);

      if (!operator) {
        return res.status(404).json({ message: "Operator not found" });
      }

      // Leaders can only delete their own operators
      if (user?.role === "leader" && operator.leaderId !== userId) {
        return res.status(403).json({ message: "Forbidden" });
      }

      await storage.deleteOperator(req.params.id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting operator:", error);
      res.status(500).json({ message: "Failed to delete operator" });
    }
  });

  // ==================== ATTENDANCE ROUTES ====================

  // Get attendance records for a date range
  app.get('/api/attendance', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const user = await storage.getUser(userId);
      
      const { startDate, endDate, operatorId } = req.query;

      if (!startDate || !endDate) {
        return res.status(400).json({ message: "startDate and endDate are required" });
      }

      // If leader, filter by their operators
      let records = await storage.getAttendanceRecords(
        startDate as string,
        endDate as string,
        operatorId as string | undefined
      );

      // Filter records for leaders to only show their operators
      if (user?.role === "leader") {
        const leaderOperators = await storage.getOperators(userId);
        const operatorIds = new Set(leaderOperators.map(op => op.id));
        records = records.filter(record => operatorIds.has(record.operatorId));
      }

      res.json(records);
    } catch (error) {
      console.error("Error fetching attendance:", error);
      res.status(500).json({ message: "Failed to fetch attendance records" });
    }
  });

  // Upsert attendance record (create or update)
  app.post('/api/attendance', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const user = await storage.getUser(userId);

      // Validate request body
      const validatedData = insertAttendanceRecordSchema.parse(req.body);

      // Check if operator exists and user has permission
      const operator = await storage.getOperatorById(validatedData.operatorId);
      
      if (!operator) {
        return res.status(404).json({ message: "Operator not found" });
      }

      // Leaders can only mark attendance for their own operators
      if (user?.role === "leader" && operator.leaderId !== userId) {
        return res.status(403).json({ message: "Forbidden" });
      }

      const record = await storage.upsertAttendanceRecord(validatedData);
      res.status(201).json(record);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Validation error", errors: error.errors });
      }
      console.error("Error upserting attendance:", error);
      res.status(500).json({ message: "Failed to save attendance record" });
    }
  });

  // ==================== ADMIN ROUTES ====================

  // Get all users (admin only)
  app.get('/api/admin/users', isAuthenticated, isAdmin, async (req, res) => {
    try {
      const users = await storage.getAllUsers();
      res.json(users);
    } catch (error) {
      console.error("Error fetching users:", error);
      res.status(500).json({ message: "Failed to fetch users" });
    }
  });

  // Update user role (admin only)
  app.patch('/api/admin/users/:userId/role', isAuthenticated, isAdmin, async (req, res) => {
    try {
      const validatedData = updateUserRoleSchema.parse({
        userId: req.params.userId,
        role: req.body.role,
      });

      const user = await storage.updateUserRole(validatedData);
      res.json(user);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Validation error", errors: error.errors });
      }
      console.error("Error updating user role:", error);
      res.status(500).json({ message: "Failed to update user role" });
    }
  });

  // ==================== METRICS ROUTES ====================

  // Get dashboard metrics
  app.get('/api/metrics', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const user = await storage.getUser(userId);
      
      const { startDate, endDate } = req.query;

      if (!startDate || !endDate) {
        return res.status(400).json({ message: "startDate and endDate are required" });
      }

      // Get operators based on role
      const leaderId = user?.role === "admin" ? undefined : userId;
      const operators = await storage.getOperators(leaderId);

      // Get attendance records
      let records = await storage.getAttendanceRecords(
        startDate as string,
        endDate as string
      );

      // Filter for leaders
      if (user?.role === "leader") {
        const operatorIds = new Set(operators.map(op => op.id));
        records = records.filter(record => operatorIds.has(record.operatorId));
      }

      // Calculate metrics
      const totalOperators = operators.length;
      
      const absences = records.filter(
        r => r.status === "unjustified_absence" || r.status === "medical_leave"
      ).length;

      const present = records.filter(
        r => r.status === "present" || 
             r.status === "home_office" || 
             r.status === "compensated_absence" ||
             r.status === "dispensation"
      ).length;

      const total = records.length || 1; // Avoid division by zero
      const presenceRate = Math.round((present / total) * 100);

      // Count operators with high absence rate (> 20%)
      const operatorAbsences = new Map<string, { absences: number; total: number }>();
      
      records.forEach(record => {
        if (!operatorAbsences.has(record.operatorId)) {
          operatorAbsences.set(record.operatorId, { absences: 0, total: 0 });
        }
        const stats = operatorAbsences.get(record.operatorId)!;
        stats.total++;
        if (record.status === "unjustified_absence" || record.status === "medical_leave") {
          stats.absences++;
        }
      });

      let activeAlerts = 0;
      operatorAbsences.forEach(stats => {
        const rate = (stats.absences / stats.total) * 100;
        if (rate > 20) activeAlerts++;
      });

      res.json({
        totalOperators,
        totalAbsences: absences,
        presenceRate,
        activeAlerts,
      });
    } catch (error) {
      console.error("Error calculating metrics:", error);
      res.status(500).json({ message: "Failed to calculate metrics" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
