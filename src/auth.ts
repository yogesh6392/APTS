import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { db } from "@/db";
import { users, studentProfiles, teacherProfiles } from "@/db/schema";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { z } from "zod";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

// Built-in Demo Accounts for immediate evaluation access
export const DEMO_ACCOUNTS = {
  "student@apts.edu": {
    id: "9001",
    email: "student@apts.edu",
    password: "Student@2026!",
    name: "Alex Patel (Demo Student)",
    role: "student",
  },
  "faculty@apts.edu": {
    id: "9002",
    email: "faculty@apts.edu",
    password: "Faculty@2026!",
    name: "Dr. Sarah Jenkins (Demo Faculty)",
    role: "teacher",
  },
  "admin@apts.edu": {
    id: "9003",
    email: "admin@apts.edu",
    password: "Admin@2026!",
    name: "System Administrator",
    role: "admin",
  },
};

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    Credentials({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const parsed = loginSchema.safeParse(credentials);
        if (!parsed.success) return null;

        const { email, password } = parsed.data;
        const cleanEmail = email.toLowerCase().trim();

        // 1. Direct match for Demo Accounts
        const demoUser = DEMO_ACCOUNTS[cleanEmail as keyof typeof DEMO_ACCOUNTS];
        if (demoUser && password === demoUser.password) {
          return {
            id: demoUser.id,
            email: demoUser.email,
            name: demoUser.name,
            role: demoUser.role,
          };
        }

        // 2. Query Postgres database
        try {
          if (process.env.DATABASE_URL) {
            const [user] = await db
              .select()
              .from(users)
              .where(eq(users.email, cleanEmail))
              .limit(1);

            if (user && user.isActive) {
              const passwordMatch = await bcrypt.compare(password, user.passwordHash);
              if (passwordMatch) {
                let name = user.email;
                if (user.role === "student") {
                  const [profile] = await db
                    .select({ fullName: studentProfiles.fullName })
                    .from(studentProfiles)
                    .where(eq(studentProfiles.userId, user.id))
                    .limit(1);
                  if (profile) name = profile.fullName;
                } else if (user.role === "teacher") {
                  const [profile] = await db
                    .select({ fullName: teacherProfiles.fullName })
                    .from(teacherProfiles)
                    .where(eq(teacherProfiles.userId, user.id))
                    .limit(1);
                  if (profile) name = profile.fullName;
                } else {
                  name = "Administrator";
                }

                return {
                  id: String(user.id),
                  email: user.email,
                  name,
                  role: user.role,
                };
              }
            }
          }
        } catch (dbErr) {
          console.warn("Database lookup failed, checked demo credentials:", dbErr);
        }

        return null;
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = (user as { role?: string }).role;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as string;
      }
      return session;
    },
  },
  pages: {
    signIn: "/login",
    error: "/login",
  },
  session: {
    strategy: "jwt",
    maxAge: 24 * 60 * 60, // 24 hours
  },
  secret: process.env.AUTH_SECRET || "apts-demo-secret-key-32-characters-minimum",
});
