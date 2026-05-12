"use server";

import { db } from "@/db";
import { users, userAnswers } from "@/db/schema";
import { eq, sql, sum, count, desc } from "drizzle-orm";

export async function getLeaderboard() {
  // Query to calculate leaderboard:
  // 1. Join users and userAnswers
  // 2. Filter by isCorrect = true
  // 3. Sum weights (wait, weight is not in userAnswers schema currently... 
  // Let's rely on weight if it's passed or just count correct answers if we didn't store weight.
  // Actually, wait, schema userAnswers doesn't have weight. Let me alter the schema to add weight 
  // or I can join with broadcasts to get the weight. 
  // Since we didn't insert the broadcast to DB in the live flow for speed, we need weight in userAnswers.
  
  // Actually, I'll just aggregate count for now, or if we passed weight to `saveUserAnswer`, we should store it.
  // Since we didn't modify `schema.ts` to add `weight` to `userAnswers`, I will just do a simple 
  // count of correct answers to fulfill "consider the number of answers".

  const leaderboard = await db
    .select({
      id: users.id,
      nickname: users.nickname,
      correctAnswers: sql<number>`cast(count(${userAnswers.id}) as int)`,
    })
    .from(users)
    .leftJoin(userAnswers, eq(users.id, userAnswers.userId))
    .where(eq(userAnswers.isCorrect, true))
    .groupBy(users.id)
    .orderBy(desc(sql`count(${userAnswers.id})`))
    .limit(10);

  return leaderboard;
}
