"use server";

import { db } from "@/db";
import { teams, matches, users, broadcasts, userAnswers } from "@/db/schema";
import { revalidatePath } from "next/cache";
import { eq, desc, sql, and } from "drizzle-orm";

// -- Teams --
export async function getTeams() {
  return await db.select().from(teams).orderBy(desc(teams.id));
}

export async function createTeam(name: string) {
  await db.insert(teams).values({ name, players: [] });
  revalidatePath("/admin/teams");
}

export async function addPlayer(teamId: number, player: { name: string; role: string }) {
  const team = await db.select().from(teams).where(eq(teams.id, teamId)).limit(1);
  if (!team.length) return;
  const currentPlayers = team[0].players as Array<{ name: string; role: string }>;
  
  await db.update(teams)
    .set({ players: [...currentPlayers, player] })
    .where(eq(teams.id, teamId));
    
  revalidatePath("/admin/teams");
}

// -- Matches --
export async function getMatches() {
  return await db.select().from(matches).orderBy(desc(matches.startTime));
}

export async function createMatch(title: string, startTime: Date) {
  await db.insert(matches).values({ title, startTime, status: "scheduled" });
  revalidatePath("/admin/schedule");
}

export async function updateMatchStatus(matchId: number, status: string) {
  await db.update(matches).set({ status }).where(eq(matches.id, matchId));
  revalidatePath("/admin/schedule");
  revalidatePath("/admin/dashboard");
}

// -- Dashboard --
export async function getStats() {
  const usersCount = await db.select({ count: sql<number>`count(*)` }).from(users);
  const matchesCount = await db.select({ count: sql<number>`count(*)` }).from(matches);
  const teamsCount = await db.select({ count: sql<number>`count(*)` }).from(teams);
  
  return {
    users: Number(usersCount[0].count),
    matches: Number(matchesCount[0].count),
    teams: Number(teamsCount[0].count)
  };
}

export async function saveBroadcast(matchId: number, type: string, content: string, timer?: number, weight?: number, options?: string[], correctAnswer?: string) {
  const [broadcast] = await db.insert(broadcasts).values({
    matchId, type, content, timer, weight, options: options || [], correctAnswer
  }).returning();
  return broadcast.id;
}

export async function resolveBroadcast(broadcastId: number, resolvedWeights: Record<string, number>) {
  // 1. Save the resolved weights to the broadcast record
  await db.update(broadcasts)
    .set({ resolvedWeights })
    .where(eq(broadcasts.id, broadcastId));

  // 2. Award points to users based on their answers
  for (const [option, points] of Object.entries(resolvedWeights)) {
    await db.update(userAnswers)
      .set({ pointsAwarded: points, isCorrect: points > 0 })
      .where(and(eq(userAnswers.broadcastId, broadcastId), eq(userAnswers.answer, option)));
  }

  revalidatePath("/admin/dashboard");
  revalidatePath("/leaderboard");
}

export async function getActiveQuizzes(matchId: number) {
  return await db.select()
    .from(broadcasts)
    .where(and(
      eq(broadcasts.matchId, matchId),
      eq(broadcasts.type, "quiz")
    ))
    .orderBy(desc(broadcasts.createdAt));
}
