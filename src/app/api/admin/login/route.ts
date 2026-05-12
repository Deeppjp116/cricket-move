import { NextResponse } from "next/server";
import { signToken } from "@/lib/auth";
import { env } from "@/lib/env";

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json();

    // In a real app, you might want to store admin credentials in the DB or env.
    // Since it's a simple admin login as requested, we can use a hardcoded admin 
    // or check against environment variables for the master admin.
    // For now, let's just use a simple mock check or require it to match an env variable.
    
    // Use environment variables for the master admin credentials
    const isValidAdmin = email === env.ADMIN_EMAIL && password === env.ADMIN_PASSWORD;

    if (!isValidAdmin) {
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
    }

    const token = await signToken({ role: "admin", email });

    const response = NextResponse.json({ success: true });
    
    response.cookies.set({
      name: "admin_token",
      value: token,
      httpOnly: true,
      secure: env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/",
      maxAge: 60 * 60 * 24, // 1 day
    });

    return response;
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
