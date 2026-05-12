import { config } from "dotenv";
config();

import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "../src/db/schema";

const sql = neon(process.env.DATABASE_URL!);
const db = drizzle(sql, { schema });

async function seed() {
  console.log("🌱 Seeding database...");

  try {
    // 0. Clear existing data to avoid duplicates
    console.log("Clearing existing data...");
    await db.delete(schema.userAnswers);
    await db.delete(schema.broadcasts);
    await db.delete(schema.matches);
    await db.delete(schema.teams);
    await db.delete(schema.users);

    // 1. Seed Teams
    console.log("Inserting teams and players...");
    const insertedTeams = await db.insert(schema.teams).values([
      {
        name: "Mumbai Indians",
        players: [
          { name: "Rohit Sharma", role: "Batsman" },
          { name: "Suryakumar Yadav", role: "Batsman" },
          { name: "Hardik Pandya", role: "All-rounder" },
          { name: "Jasprit Bumrah", role: "Bowler" },
          { name: "Ishan Kishan", role: "Wicketkeeper" },
          { name: "Tim David", role: "Batsman" },
        ]
      },
      {
        name: "Chennai Super Kings",
        players: [
          { name: "MS Dhoni", role: "Wicketkeeper" },
          { name: "Ruturaj Gaikwad", role: "Batsman" },
          { name: "Ravindra Jadeja", role: "All-rounder" },
          { name: "Shivam Dube", role: "All-rounder" },
          { name: "Deepak Chahar", role: "Bowler" },
          { name: "Matheesha Pathirana", role: "Bowler" },
        ]
      },
      {
        name: "Royal Challengers Bengaluru",
        players: [
          { name: "Virat Kohli", role: "Batsman" },
          { name: "Faf du Plessis", role: "Batsman" },
          { name: "Glenn Maxwell", role: "All-rounder" },
          { name: "Mohammed Siraj", role: "Bowler" },
          { name: "Dinesh Karthik", role: "Wicketkeeper" },
          { name: "Cameron Green", role: "All-rounder" },
        ]
      },
      {
        name: "Kolkata Knight Riders",
        players: [
          { name: "Shreyas Iyer", role: "Batsman" },
          { name: "Andre Russell", role: "All-rounder" },
          { name: "Sunil Narine", role: "All-rounder" },
          { name: "Rinku Singh", role: "Batsman" },
          { name: "Mitchell Starc", role: "Bowler" },
          { name: "Phil Salt", role: "Wicketkeeper" },
        ]
      }
    ]).returning();
    console.log(`✅ Added ${insertedTeams.length} teams with full rosters`);

    // 2. Seed Users
    console.log("Inserting users...");
    const insertedUsers = await db.insert(schema.users).values([
      { email: "player1@example.com", nickname: "CricFan99" },
      { email: "player2@example.com", nickname: "DhoniLover" },
      { email: "player3@example.com", nickname: "HitmanRO" },
      { email: "player4@example.com", nickname: "KingKohli" },
      { email: "player5@example.com", nickname: "RussellMania" },
    ]).returning();
    console.log(`✅ Added ${insertedUsers.length} users`);

    // 3. Seed Matches (Schedule)
    console.log("Inserting match schedule...");
    const insertedMatches = await db.insert(schema.matches).values([
      {
        title: "MI vs CSK - Opening Match",
        startTime: new Date(Date.now() - 1000 * 60 * 60 * 2), // 2 hours ago
        status: "live"
      },
      {
        title: "RCB vs KKR - Match 2",
        startTime: new Date(Date.now() + 1000 * 60 * 60 * 24), // tomorrow
        status: "scheduled"
      },
      {
        title: "CSK vs RCB - Match 3",
        startTime: new Date(Date.now() + 1000 * 60 * 60 * 48), // 2 days from now
        status: "scheduled"
      },
      {
        title: "MI vs KKR - Match 4",
        startTime: new Date(Date.now() + 1000 * 60 * 60 * 72), // 3 days from now
        status: "scheduled"
      },
      {
        title: "MI vs RCB - Qualifier",
        startTime: new Date(Date.now() - 1000 * 60 * 60 * 48), // 2 days ago
        status: "completed"
      }
    ]).returning();
    console.log(`✅ Added ${insertedMatches.length} matches to the schedule`);

    console.log("🎉 Seeding complete!");
  } catch (err) {
    console.error("❌ Seeding failed:");
    console.error(err);
  } finally {
    process.exit(0);
  }
}

seed();
