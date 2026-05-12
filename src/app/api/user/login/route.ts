import { NextResponse } from "next/server";
import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { signToken } from "@/lib/auth";
import { env } from "@/lib/env";

export async function POST(request: Request) {
  try {
    const { email, nickname } = await request.json();

    if (!email || !nickname) {
      return NextResponse.json({ error: "Email and nickname are required" }, { status: 400 });
    }

    // Check if user exists
    const existingUser = await db.select().from(users).where(eq(users.email, email)).limit(1);
    
    let userId;

    if (existingUser.length > 0) {
      userId = existingUser[0].id;
    } else {
      // Create new user
      const insertedUser = await db.insert(users).values({ email, nickname }).returning({ id: users.id });
      userId = insertedUser[0].id;
    }

    // Create session token
    const token = await signToken({ role: "user", id: userId, email, nickname });

    const response = NextResponse.json({ 
      success: true,
      user: { id: userId, email, nickname } 
    });
    
    response.cookies.set({
      name: "user_token",
      value: token,
      httpOnly: true,
      secure: env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/",
      maxAge: 60 * 60 * 24 * 30, // 30 days
    });

    return response;
  } catch (error) {
    console.error("Login Error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
