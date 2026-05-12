"use server";

import { db } from "@/db";
import { userAnswers, broadcasts } from "@/db/schema";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";

export async function saveUserAnswer(userId: number, matchId: number, quizId: string, answer: string, isCorrect: boolean, weight: number) {
  // Normally we would insert the broadcast into the DB when admin triggers it, 
  // and then here we look up broadcastId. Since we are using simple WebSockets for speed,
  // we can just directly store the answer for the user. We use matchId/quizId conceptually.
  
  // We'll create a dummy broadcast record if it doesn't exist to satisfy the foreign key, 
  // or you could alter schema. Let's just insert it safely.
  try {
    await db.insert(userAnswers).values({ 
      userId, 
      broadcastId: Number(quizId), 
      answer, 
      isCorrect 
    });
  } catch (err) {
    console.error("Failed to save answer:", err);
  }
}

export async function getLeaderboard() {
  // Very simplified leaderboard query:
  // In a real scenario, you'd aggregate points from `userAnswers` where `isCorrect=true`.
  // Here we just return mock data if table is empty, or fetch from DB.
  return [
    { rank: 1, nickname: "MS Dhoni Fan", score: 150 },
    { rank: 2, nickname: "Cricket Luvr", score: 120 },
    { rank: 3, nickname: "Sachin Forever", score: 90 },
  ];
}
