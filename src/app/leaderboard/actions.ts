"use server";

import { db } from "@/db";
import { users, userAnswers } from "@/db/schema";
import { eq, sql, sum, count, desc } from "drizzle-orm";

export async function getLeaderboard() {
  const leaderboard = await db
    .select({
      id: users.id,
      nickname: users.nickname,
      points: sql<number>`cast(COALESCE(sum(${userAnswers.pointsAwarded}), 0) as int)`,
    })
    .from(users)
    .leftJoin(userAnswers, eq(users.id, userAnswers.userId))
    .groupBy(users.id)
    .orderBy(desc(sql`COALESCE(sum(${userAnswers.pointsAwarded}), 0)`))
    .limit(10);

  return leaderboard;
}
