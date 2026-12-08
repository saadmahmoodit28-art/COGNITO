import { auth } from "@/auth";
import { NextResponse } from "next/server";
import { redirect } from "next/navigation";

export async function requireApiUser() {
  const session = await auth();
  if (!session?.user?.id) {
    return {
      userId: null,
      response: NextResponse.json({ error: "Authentication required" }, { status: 401 }),
    };
  }
  return { userId: session.user.id, session, response: null };
}

export async function requirePageUser() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login");
  }
  return session;
}
