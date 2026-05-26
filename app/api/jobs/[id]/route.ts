import { NextResponse } from "next/server"
import { auth } from "@/auth"
import { db } from "@/lib/db"
import { jobs, proposals, jobAssets, jobHistory } from "@/lib/db/schema"
import { eq } from "drizzle-orm"

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const session = await auth()
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const [job] = await db.select().from(jobs).where(eq(jobs.id, id)).limit(1)
  if (!job) return NextResponse.json({ error: "Not found" }, { status: 404 })

  const [proposal] = await db.select().from(proposals).where(eq(proposals.jobId, id)).limit(1)
  const assets     = await db.select().from(jobAssets).where(eq(jobAssets.jobId, id))
  const history    = await db.select().from(jobHistory).where(eq(jobHistory.jobId, id))

  return NextResponse.json({ job, proposal, assets, history })
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const session = await auth()
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const role = (session.user as { role?: string }).role
  if (role === "REQUESTER") return NextResponse.json({ error: "Forbidden" }, { status: 403 })

  const body = await req.json()
  const [current] = await db.select().from(jobs).where(eq(jobs.id, id)).limit(1)
  if (!current) return NextResponse.json({ error: "Not found" }, { status: 404 })

  const updates: Partial<typeof current> = { updatedAt: new Date() }
  if (body.status)           updates.status           = body.status
  if (body.jobNumber)        updates.jobNumber        = body.jobNumber
  if (body.assignedDesigner) updates.assignedDesigner = body.assignedDesigner
  if (body.declineReason)    updates.declineReason    = body.declineReason

  await db.update(jobs).set(updates).where(eq(jobs.id, id))

  await db.insert(jobHistory).values({
    jobId:      id,
    userId:     (session.user as { id?: string }).id!,
    fromStatus: current.status,
    toStatus:   body.status || current.status,
    comment:    body.comment || null,
  })

  return NextResponse.json({ ok: true })
}
