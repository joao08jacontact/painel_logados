import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import bcrypt from "bcrypt";
import type { User } from "@shared/schema";
import type { IStorage } from "./storage";

export function setupLocalAuth(storage: IStorage) {
  // Configure passport-local strategy
  passport.use(
    new LocalStrategy(
      {
        usernameField: "username",
        passwordField: "password",
      },
      async (username, password, done) => {
        try {
          const user = await storage.getUserByUsername(username);
          
          if (!user) {
            return done(null, false, { message: "Usuário ou senha incorretos" });
          }

          const isValidPassword = await bcrypt.compare(password, user.password);
          
          if (!isValidPassword) {
            return done(null, false, { message: "Usuário ou senha incorretos" });
          }

          return done(null, user);
        } catch (error) {
          return done(error);
        }
      }
    )
  );

  // Serialize user to session
  passport.serializeUser((user: Express.User, done) => {
    done(null, (user as User).id);
  });

  // Deserialize user from session
  passport.deserializeUser(async (id: string, done) => {
    try {
      const user = await storage.getUser(id);
      done(null, user);
    } catch (error) {
      done(error);
    }
  });
}

// Helper function to hash passwords
export async function hashPassword(password: string): Promise<string> {
  const saltRounds = 10;
  return await bcrypt.hash(password, saltRounds);
}

// Helper function to create default admin user
export async function ensureAdminUser(storage: IStorage): Promise<void> {
  try {
    // Check if admin user exists
    const adminUser = await storage.getUserByUsername("admin");
    
    if (!adminUser) {
      console.log("Creating default admin user...");
      const hashedPassword = await hashPassword("admin");
      
      await storage.createUser({
        username: "admin",
        password: hashedPassword,
        firstName: "Administrador",
        lastName: "Sistema",
        email: "admin@sistema.com",
        role: "admin",
      });
      
      console.log("✅ Default admin user created (username: admin, password: admin)");
    }
  } catch (error) {
    console.error("Error ensuring admin user:", error);
  }
}
