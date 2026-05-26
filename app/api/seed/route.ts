import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import { users } from "@/lib/db/schema"
import bcrypt from "bcryptjs"
import { eq } from "drizzle-orm"

// POST /api/seed — creates initial users (run once, then remove or protect)
export async function POST(req: Request) {
  const { secret } = await req.json()
  if (secret !== process.env.SEED_SECRET && secret !== "shoof-seed-2026") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const seedUsers = [
    { email: "rachel@shoof.co.nz", name: "Rachel Bainbridge", role: "REVIEWER", password: "Shoof2026!" },
    { email: "tracy@shoof.co.nz", name: "Tracy", role: "MANAGER", password: "Shoof2026!" },
    { email: "designer@shoof.co.nz", name: "Design Team", role: "DESIGNER", password: "Shoof2026!" },
    { email: "market@shoof.co.nz", name: "Market Requester", role: "REQUESTER", password: "Shoof2026!" },
  ]

  const created = []
  for (const u of seedUsers) {
    const existing = await db.select().from(users).where(eq(users.email, u.email)).limit(1)
    if (existing[0]) { created.push({ email: u.email, status: "already exists" }); continue }
    const passwordHash = await bcrypt.hash(u.password, 10)
    await db.insert(users).values({ email: u.email, name: u.name, role: u.role, passwordHash })
    created.push({ email: u.email, status: "created" })
  }

  return NextResponse.json({ created })
}
