import { NextResponse } from "next/server"
import { auth } from "@/auth"
import { db } from "@/lib/db"
import { jobs, proposals, jobAssets, jobHistory } from "@/lib/db/schema"

export async function POST(req: Request) {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const body = await req.json()

  const [job] = await db.insert(jobs).values({
    status: "SUBMITTED",
    priority: body.priority,
    brand: body.brand,
    category: body.category,
    market: body.market,
    proposalType: body.proposalType,
    proposalTitle: body.proposalTitle,
    createdBy: (session.user as { id?: string }).id!,
    dateRequired: body.dateRequired || null,
    launchDate: body.launchDate || null,
    budgetBand: body.budgetBand,
    approver: body.approver,
  }).returning()

  await db.insert(proposals).values({
    jobId: job.id,
    campaignObjective: body.campaignObjective,
    objectiveType: body.objectiveType,
    problemStatement: body.problemStatement,
    why1: body.why1, why2: body.why2, why3: body.why3,
    why4: body.why4, why5: body.why5, rootCause: body.rootCause,
    audience: body.audience,
    activity: body.activity,
    products: body.products,
    enablers: body.enablers,
    delivery: body.delivery,
    successCriteria: body.successCriteria,
    assetDetails: body.assetDetails,
    successMeasure: body.successMeasure,
    links: body.links,
    notes: body.notes,
  })

  if (body.assetTypes?.length) {
    await db.insert(jobAssets).values(
      body.assetTypes.map((t: string) => ({ jobId: job.id, assetType: t }))
    )
  }

  await db.insert(jobHistory).values({
    jobId: job.id,
    userId: (session.user as { id?: string }).id!,
    toStatus: "SUBMITTED",
    comment: "Proposal submitted",
  })

  return NextResponse.json({ jobId: job.id })
}
