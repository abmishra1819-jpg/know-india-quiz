import { pgTable, serial, text, integer, timestamp, jsonb, boolean } from "drizzle-orm/pg-core";

// Mirror tables for Know India Quiz 2027 (the live app persists to localStorage
// per the event spec; these tables provide the server-side record store).
export const participants = pgTable("participants", {
  id: serial("id").primaryKey(),
  regId: text("reg_id").notNull().unique(),
  fullName: text("full_name").notNull(),
  school: text("school").notNull(),
  classCategory: text("class_category").notNull(),
  city: text("city").notNull(),
  state: text("state").notNull(),
  email: text("email").notNull(),
  phone: text("phone").notNull(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  status: text("status").notNull().default("Not Started"),
  assignedQuestionIds: jsonb("assigned_question_ids"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const questions = pgTable("questions", {
  id: text("id").primaryKey(),
  category: text("category").notNull(),
  question: text("question").notNull(),
  options: jsonb("options").notNull(),
  correctIndex: integer("correct_index").notNull(),
});

export const attempts = pgTable("attempts", {
  id: serial("id").primaryKey(),
  participantId: text("participant_id").notNull(),
  regId: text("reg_id").notNull(),
  participantName: text("participant_name").notNull(),
  answers: jsonb("answers").notNull(),
  score: integer("score").notNull(),
  total: integer("total").notNull(),
  timeTakenSec: integer("time_taken_sec").notNull(),
  tabSwitchWarnings: integer("tab_switch_warnings").notNull().default(0),
  autoSubmitted: boolean("auto_submitted").notNull().default(false),
  submittedAt: timestamp("submitted_at").defaultNow(),
});
