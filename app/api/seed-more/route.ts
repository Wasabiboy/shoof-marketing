import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import { jobs, proposals, jobAssets, jobHistory, users } from "@/lib/db/schema"
import { eq } from "drizzle-orm"

export async function POST(req: Request) {
  const { secret } = await req.json()
  if (secret !== "shoof-seed-2026") return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const [rachel]   = await db.select().from(users).where(eq(users.email, "rachel@shoof.co.nz")).limit(1)
  const [designer] = await db.select().from(users).where(eq(users.email, "designer@shoof.co.nz")).limit(1)
  const [market]   = await db.select().from(users).where(eq(users.email, "market@shoof.co.nz")).limit(1)

  const extra = [
    // ── Second SUBMITTED ───────────────────────────────────────────────────
    {
      job: { status: "SUBMITTED", priority: "Standard", brand: "Shoof", category: "Dairy", market: "Australia",
        proposalType: "Digital", proposalTitle: "AU Website Banner — Winter Dairy Range",
        createdBy: market.id, dateRequired: "2026-07-30", budgetBand: "Under $500", approver: "Sarah Mitchell" },
      proposal: {
        campaignObjective: "Refresh the Australian website homepage banner to promote the winter dairy range for the July–August season.",
        objectiveType: "Drive seasonal demand",
        audience: "Australian dairy farmers visiting shoof.com.au",
        activity: "Design 3 homepage banner variants for A/B testing. Feature top 3 winter dairy SKUs.",
        assetDetails: "Homepage banner – 1440×480px – 3 variants – JPG\nMobile banner – 768×300px – 3 variants – JPG",
        successMeasure: "CTR uplift vs current banner. 5% increase in winter dairy category pageviews.",
      },
      assets: ["Website Banner"],
      history: [{ toStatus: "SUBMITTED", userId: market.id }],
    },

    // ── Second UNDER_REVIEW ────────────────────────────────────────────────
    {
      job: { status: "UNDER_REVIEW", priority: "High", brand: "Kiwi Calf", category: "Calving", market: "New Zealand",
        proposalType: "Campaign", proposalTitle: "Kiwi Calf — Vet Clinic Brochure Stand",
        createdBy: market.id, dateRequired: "2026-07-10", budgetBand: "$500–$2,000", approver: "Tracy" },
      proposal: {
        campaignObjective: "Place branded brochure stands stocked with Kiwi Calf product sheets in 30 NZ vet clinics before calving season.",
        objectiveType: "Support a dealer / retailer initiative",
        audience: "Farmers visiting vet clinics in NZ dairy regions — Waikato, BOP, Northland.",
        activity: "Design and print A5 product sheets x 5 SKUs. Supply 30 branded acrylic brochure stands.",
        assetDetails: "A5 product sheet – 5 designs – CMYK – 300 copies each\nStand header card – A4 – CMYK",
        successMeasure: "30 stands placed. 10% increase in Kiwi Calf reorders from vet-adjacent stockists.",
      },
      assets: ["Flyer", "Off Location Display"],
      history: [
        { toStatus: "SUBMITTED", userId: market.id },
        { fromStatus: "SUBMITTED", toStatus: "UNDER_REVIEW", comment: "Reviewing channel viability with vet clinic contacts", userId: rachel.id },
      ],
    },

    // ── Second IN_DESIGN ───────────────────────────────────────────────────
    {
      job: { jobNumber: "SHF-2026-0040", status: "IN_DESIGN", priority: "Standard", brand: "Shoof", category: "Sheep & Beef",
        market: "New Zealand", proposalType: "Print", proposalTitle: "Drenching Range — Technical Wall Chart",
        createdBy: market.id, assignedDesigner: designer.id,
        dateRequired: "2026-07-25", budgetBand: "$500–$2,000", approver: "Wade Thompson" },
      proposal: {
        campaignObjective: "Give rural retailers a high-quality wall chart that helps customers choose the right drenching product for their situation.",
        objectiveType: "Educate customers on correct product use",
        audience: "Store staff and farmers at rural merchant counters.",
        activity: "A1 wall chart with decision tree: animal type × treatment type → recommended Shoof product.",
        assetDetails: "A1 wall chart – 594×841mm – CMYK – laminated – 200 copies",
        successMeasure: "Chart displayed in 80% of target stores. Sales rep feedback on customer engagement.",
      },
      assets: ["Poster"],
      history: [
        { toStatus: "SUBMITTED", userId: market.id },
        { fromStatus: "SUBMITTED", toStatus: "UNDER_REVIEW", userId: rachel.id },
        { fromStatus: "UNDER_REVIEW", toStatus: "SCOPE_LOCKED", comment: "Approved — SHF-2026-0040.", userId: rachel.id },
        { fromStatus: "SCOPE_LOCKED", toStatus: "IN_DESIGN", userId: rachel.id },
      ],
    },

    // ── Third IN_DESIGN ────────────────────────────────────────────────────
    {
      job: { jobNumber: "SHF-2026-0041", status: "IN_DESIGN", priority: "Urgent", brand: "Tailwell",
        category: "Hoofcare", market: "Australia", proposalType: "Artwork / Creative",
        proposalTitle: "Tailwell AU — Distributor Pitch Deck",
        createdBy: market.id, assignedDesigner: designer.id,
        dateRequired: "2026-06-20", budgetBand: "$500–$2,000", approver: "Tracy" },
      proposal: {
        campaignObjective: "Equip the AU sales team with a professional pitch deck to onboard two new Tailwell distributors in Queensland.",
        objectiveType: "Support a dealer / retailer initiative",
        audience: "Prospective Tailwell distributors in QLD — rural merchandise chains and independent ag suppliers.",
        activity: "15-slide PowerPoint pitch deck covering brand story, clinical evidence, margin structure, and support package.",
        assetDetails: "PowerPoint deck – 16:9 – 15 slides – editable PPTX\nPDF version for email send",
        successMeasure: "Deck used in minimum 4 distributor meetings. 2 new distribution agreements signed by August.",
      },
      assets: ["Sales Deal Sheet"],
      history: [
        { toStatus: "SUBMITTED", userId: market.id },
        { fromStatus: "SUBMITTED", toStatus: "UNDER_REVIEW", userId: rachel.id },
        { fromStatus: "UNDER_REVIEW", toStatus: "SCOPE_LOCKED", comment: "Approved — SHF-2026-0041. Urgent for QLD trip.", userId: rachel.id },
        { fromStatus: "SCOPE_LOCKED", toStatus: "IN_DESIGN", userId: rachel.id },
      ],
    },

    // ── Second PEER_REVIEW ─────────────────────────────────────────────────
    {
      job: { jobNumber: "SHF-2026-0035", status: "PEER_REVIEW", priority: "High", brand: "Shoof",
        category: "Animal Health", market: "New Zealand", proposalType: "Artwork / Creative",
        proposalTitle: "Fieldays 2026 — Shoof Stand Signage Pack",
        createdBy: market.id, assignedDesigner: designer.id,
        dateRequired: "2026-06-25", launchDate: "2026-07-02", budgetBand: "$2,000–$5,000", approver: "Tracy" },
      proposal: {
        campaignObjective: "Create a cohesive, premium stand signage package for Shoof at Fieldays 2026 that communicates brand leadership and product depth.",
        objectiveType: "Build awareness of SHOOF brand",
        audience: "Fieldays attendees — farmers, rural professionals, agri-business owners across NZ.",
        activity: "Full signage pack: 2× backdrop banners, 4× product feature panels, counter wrap, directional signs.",
        assetDetails: "Backdrop banner – 3000×2500mm – 2× – CMYK\nProduct panel – 800×1200mm – 4× – CMYK\nCounter wrap – custom size to spec – CMYK\nDirectional signs – 600×200mm – 4× – CMYK",
        successMeasure: "Stand receives positive feedback in post-event survey. Brand recall increase among Fieldays attendees.",
      },
      assets: ["Pull-up Banner", "Trade Show"],
      history: [
        { toStatus: "SUBMITTED", userId: market.id },
        { fromStatus: "SUBMITTED", toStatus: "UNDER_REVIEW", userId: rachel.id },
        { fromStatus: "UNDER_REVIEW", toStatus: "SCOPE_LOCKED", comment: "Approved — SHF-2026-0035.", userId: rachel.id },
        { fromStatus: "SCOPE_LOCKED", toStatus: "IN_DESIGN", userId: rachel.id },
        { fromStatus: "IN_DESIGN", toStatus: "PEER_REVIEW", comment: "Full pack ready for review.", userId: designer.id },
      ],
    },

    // ── Second CHANGES_REQUIRED ────────────────────────────────────────────
    {
      job: { jobNumber: "SHF-2026-0033", status: "CHANGES_REQUIRED", priority: "Standard", brand: "Kiwi Calf",
        category: "Calving", market: "New Zealand", proposalType: "Digital",
        proposalTitle: "Kiwi Calf — Instagram Reel Series (3× videos)",
        createdBy: market.id, assignedDesigner: designer.id,
        dateRequired: "2026-06-18", budgetBand: "$500–$2,000", approver: "Rachel Bainbridge" },
      proposal: {
        campaignObjective: "Build Kiwi Calf brand awareness with a 3-part Instagram Reel series showing correct calf feeding technique using our products.",
        objectiveType: "Educate customers on correct product use",
        audience: "Young farmers and lifestyle block owners on Instagram. Primarily 25–45, NZ-based.",
        activity: "3× 30-second Instagram Reels with on-farm footage, captions, and branded end card. Posted weekly in June.",
        assetDetails: "Instagram Reel – 1080×1920px – 30 sec each – 3 videos – MP4\nBranded end card – 1080×1920px – PNG",
        successMeasure: "10,000+ views per reel. 200+ profile visits. 50+ saves across the series.",
      },
      assets: ["Video", "Social Post"],
      history: [
        { toStatus: "SUBMITTED", userId: market.id },
        { fromStatus: "SUBMITTED", toStatus: "UNDER_REVIEW", userId: rachel.id },
        { fromStatus: "UNDER_REVIEW", toStatus: "SCOPE_LOCKED", comment: "Approved — SHF-2026-0033.", userId: rachel.id },
        { fromStatus: "SCOPE_LOCKED", toStatus: "IN_DESIGN", userId: rachel.id },
        { fromStatus: "IN_DESIGN", toStatus: "PEER_REVIEW", comment: "3 reels cut and ready.", userId: designer.id },
        { fromStatus: "PEER_REVIEW", toStatus: "CHANGES_REQUIRED", comment: "Reel 2 needs new intro — cut first 5 seconds. All three need louder audio. End card logo needs to be larger.", userId: rachel.id },
      ],
    },

    // ── Second RELEASED ────────────────────────────────────────────────────
    {
      job: { jobNumber: "SHF-2026-0015", status: "RELEASED", priority: "Standard", brand: "Shoof",
        category: "Dairy", market: "New Zealand", proposalType: "Print",
        proposalTitle: "Q1 Dairy Promo — Deal Sheet Bundle",
        createdBy: market.id, assignedDesigner: designer.id,
        dateRequired: "2026-04-01", budgetBand: "$500–$2,000", approver: "Rachel Bainbridge" },
      proposal: {
        campaignObjective: "Support Q1 dairy promotions with a printed deal sheet bundle for sales reps to leave with key accounts.",
        objectiveType: "Support a promotion or price activity",
        audience: "Dairy farmers and rural merchant buyers — top 100 Shoof dairy accounts.",
        activity: "Pack of 3 A5 deal sheets, one per promoted product. Bundled in branded envelope.",
        assetDetails: "A5 deal sheet – 3× designs – CMYK – 500 copies each",
        successMeasure: "All 500 packs delivered to reps by April 1. Promo products sell through by end of Q1.",
      },
      assets: ["Sales Deal Sheet", "Flyer"],
      history: [
        { toStatus: "SUBMITTED", userId: market.id },
        { fromStatus: "SUBMITTED", toStatus: "UNDER_REVIEW", userId: rachel.id },
        { fromStatus: "UNDER_REVIEW", toStatus: "SCOPE_LOCKED", comment: "Approved — SHF-2026-0015.", userId: rachel.id },
        { fromStatus: "SCOPE_LOCKED", toStatus: "IN_DESIGN", userId: rachel.id },
        { fromStatus: "IN_DESIGN", toStatus: "PEER_REVIEW", userId: designer.id },
        { fromStatus: "PEER_REVIEW", toStatus: "READY_FOR_PRODUCTION", userId: rachel.id },
        { fromStatus: "READY_FOR_PRODUCTION", toStatus: "IN_QA", userId: rachel.id },
        { fromStatus: "IN_QA", toStatus: "APPROVED", userId: rachel.id },
        { fromStatus: "APPROVED", toStatus: "IN_PRODUCTION", userId: rachel.id },
        { fromStatus: "IN_PRODUCTION", toStatus: "RELEASED", comment: "Q1 deal sheets distributed to all reps.", userId: rachel.id },
      ],
    },
  ]

  const created = []
  for (const s of extra) {
    const [job] = await db.insert(jobs).values({
      jobNumber: s.job.jobNumber,
      status: s.job.status,
      priority: s.job.priority,
      brand: s.job.brand,
      category: s.job.category,
      market: s.job.market,
      proposalType: s.job.proposalType,
      proposalTitle: s.job.proposalTitle,
      createdBy: s.job.createdBy,
      assignedDesigner: (s.job as any).assignedDesigner,
      dateRequired: (s.job as any).dateRequired,
      launchDate: (s.job as any).launchDate,
      budgetBand: (s.job as any).budgetBand,
      approver: (s.job as any).approver,
    }).returning()

    await db.insert(proposals).values({ jobId: job.id, ...s.proposal })
    if (s.assets.length) {
      await db.insert(jobAssets).values(s.assets.map(t => ({ jobId: job.id, assetType: t })))
    }
    for (const h of s.history) {
      await db.insert(jobHistory).values({
        jobId: job.id, userId: h.userId,
        fromStatus: (h as any).fromStatus, toStatus: h.toStatus, comment: (h as any).comment,
      })
    }
    created.push({ title: s.job.proposalTitle, status: s.job.status })
  }

  return NextResponse.json({ ok: true, created })
}
