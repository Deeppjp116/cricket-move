import { pgTable, serial, text, timestamp, boolean, integer, jsonb } from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  email: text("email").unique().notNull(),
  nickname: text("nickname").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const teams = pgTable("teams", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  players: jsonb("players").default('[]').notNull(), // Array of { name: string, role: string }
});

export const matches = pgTable("matches", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  startTime: timestamp("start_time").notNull(),
  status: text("status").notNull().default("scheduled"), // scheduled, live, completed
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const broadcasts = pgTable("broadcasts", {
  id: serial("id").primaryKey(),
  matchId: integer("match_id").references(() => matches.id).notNull(),
  type: text("type").notNull(), // 'message' or 'quiz'
  content: text("content").notNull(),
  timer: integer("timer"), // in seconds
  weight: integer("weight"), // for quizzes
  options: jsonb("options").default('[]'), // array of strings for quiz options
  correctAnswer: text("correct_answer"),
  resolvedWeights: jsonb("resolved_weights").default('{}'), // Store points for each option
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const userAnswers = pgTable("user_answers", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  broadcastId: integer("broadcast_id").references(() => broadcasts.id).notNull(),
  answer: text("answer").notNull(),
  isCorrect: boolean("is_correct"),
  pointsAwarded: integer("points_awarded").default(0), // Points awarded after resolution
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
