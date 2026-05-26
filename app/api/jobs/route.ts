import { NextResponse } from "next/server"
import { auth } from "@/auth"
import { db } from "@/lib/db"
import { jobs, users } from "@/lib/db/schema"
import { eq, desc } from "drizzle-orm"

export async function GET() {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const role = (session.user as { role?: string }).role
  const userId = (session.user as { id?: string }).id!

  let rows
  if (role === "REQUESTER") {
    rows = await db.select().from(jobs).where(eq(jobs.createdBy, userId)).orderBy(desc(jobs.createdAt))
  } else if (role === "DESIGNER") {
    rows = await db.select().from(jobs).where(eq(jobs.assignedDesigner, userId)).orderBy(desc(jobs.createdAt))
  } else {
    rows = await db.select().from(jobs).orderBy(desc(jobs.createdAt))
  }

  return NextResponse.json(rows)
}
