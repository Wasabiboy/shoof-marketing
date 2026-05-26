import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import { jobs, proposals, jobAssets, jobHistory, users } from "@/lib/db/schema"
import { eq } from "drizzle-orm"

// POST /api/seed-proposals  — creates sample jobs across all workflow stages
export async function POST(req: Request) {
  const { secret } = await req.json()
  if (secret !== "shoof-seed-2026") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  // Resolve user IDs
  const [rachel]   = await db.select().from(users).where(eq(users.email, "rachel@shoof.co.nz")).limit(1)
  const [tracy]    = await db.select().from(users).where(eq(users.email, "tracy@shoof.co.nz")).limit(1)
  const [designer] = await db.select().from(users).where(eq(users.email, "designer@shoof.co.nz")).limit(1)
  const [market]   = await db.select().from(users).where(eq(users.email, "market@shoof.co.nz")).limit(1)

  if (!rachel || !market || !designer) {
    return NextResponse.json({ error: "Run /api/seed first to create users" }, { status: 400 })
  }

  const SAMPLES: Array<{
    job: Parameters<typeof db.insert>[0] extends typeof jobs ? never : {
      jobNumber?: string
      status: string
      priority: string
      brand: string
      category: string
      market: string
      proposalType: string
      proposalTitle: string
      createdBy: string
      assignedDesigner?: string
      dateRequired?: string
      launchDate?: string
      budgetBand?: string
      approver?: string
      declineReason?: string
    }
    proposal: {
      campaignObjective?: string
      objectiveType?: string
      problemStatement?: string
      why1?: string; why2?: string; why3?: string; why4?: string; why5?: string
      rootCause?: string
      audience?: string
      activity?: string
      products?: string
      enablers?: string
      delivery?: string
      successCriteria?: string
      assetDetails?: string
      successMeasure?: string
      links?: string
      notes?: string
    }
    assets: string[]
    history: { fromStatus?: string; toStatus: string; comment?: string; userId: string }[]
  }> = [
    // ── 1. SUBMITTED ────────────────────────────────────────────────────────
    {
      job: {
        status: "SUBMITTED",
        priority: "High",
        brand: "Shoof",
        category: "Sheep & Beef",
        market: "New Zealand",
        proposalType: "Artwork / Creative",
        proposalTitle: "Spring Lamb Season — Point of Sale Kit",
        createdBy: market.id,
        dateRequired: "2026-08-01",
        launchDate: "2026-08-15",
        budgetBand: "$2,000–$5,000",
        approver: "Wade Thompson",
      },
      proposal: {
        campaignObjective: "Drive awareness and sell-through of our lamb tagging and handling range heading into spring season.",
        objectiveType: "Drive seasonal demand",
        problemStatement: "Retailers report that customers often don't know Shoof supplies lamb-specific products. In-store visibility is low and staff aren't proactively recommending our range at the counter.",
        why1: "Sales of lamb handling products are flat in Q3",
        why2: "Because dealers aren't actively merchandising the range",
        why3: "Because there is no dedicated POS material to prompt them",
        why4: "Because marketing hasn't produced season-specific collateral",
        why5: "Because requests have historically come too late to produce in time",
        rootCause: "We have no proactive spring merchandising programme — retailers can't sell what they can't see.",
        audience: "Rural retail store managers and counter staff in NZ sheep farming regions.",
        activity: "Produce a spring lamb point-of-sale kit including counter cards, shelf strip, and A2 poster. Deploy via sales rep visits in July.",
        products: "Lamb tagger, tagging pliers, lamb marking paint, lamb feeding tubes",
        enablers: "Product samples for display, discount on first order placed with kit",
        delivery: "Sales reps to hand-deliver to top 40 dealers in Southland, Canterbury, and Wairarapa.",
        successCriteria: "80% of target dealers have kit in place by August 1. 15% uplift in Q3 lamb range sell-through vs prior year.",
        assetDetails: "A2 poster – 420×594mm – CMYK – for print\nA5 counter card – 148×210mm – CMYK – for print\nShelf strip – 500×80mm – CMYK – for print\nSocial post – 1080×1080px – RGB – Instagram/Facebook",
        successMeasure: "Dealer placement rate tracked by sales reps. Sell-through data from dealer ordering system.",
        notes: "Needs to be in print by July 18 at the latest for distribution.",
      },
      assets: ["Poster", "Flyer", "Social Post"],
      history: [
        { toStatus: "SUBMITTED", comment: "Proposal submitted", userId: market.id },
      ],
    },

    // ── 2. UNDER_REVIEW ─────────────────────────────────────────────────────
    {
      job: {
        status: "UNDER_REVIEW",
        priority: "Standard",
        brand: "Tailwell",
        category: "Hoofcare",
        market: "Australia",
        proposalType: "Digital",
        proposalTitle: "Tailwell AU — Facebook Lead Campaign",
        createdBy: market.id,
        dateRequired: "2026-07-15",
        budgetBand: "$5,000–$10,000",
        approver: "Sarah Mitchell",
      },
      proposal: {
        campaignObjective: "Generate qualified leads for Tailwell distributors in Victoria and NSW via targeted Facebook advertising.",
        objectiveType: "Support a dealer / retailer initiative",
        problemStatement: "AU distributor onboarded 6 months ago but lead flow is below target. Digital presence for Tailwell AU is minimal.",
        audience: "Dairy farmers in Victoria and NSW aged 35–60 who own herds of 150+ cows.",
        activity: "Run 4-week Facebook lead-gen campaign with carousel ads showing Tailwell in use on Australian dairy farms.",
        products: "Tailwell hoof trimming blocks",
        delivery: "Facebook Ads Manager targeting dairy farming regions. Leads fed to distributor CRM.",
        successCriteria: "200+ qualified leads at under $25 CPL. 20 demo requests booked.",
        assetDetails: "Facebook carousel – 1080×1080px per frame – 5 frames – RGB\nFacebook story ad – 1080×1920px – RGB\nLead form copy",
        successMeasure: "CPL, lead volume, and demo conversion rate tracked weekly in Ads Manager.",
      },
      assets: ["Social Post", "Video"],
      history: [
        { toStatus: "SUBMITTED",    comment: "Proposal submitted",         userId: market.id },
        { fromStatus: "SUBMITTED",  toStatus: "UNDER_REVIEW", comment: "Reviewing strategic fit with AU rollout plan", userId: rachel.id },
      ],
    },

    // ── 3. DECLINED ─────────────────────────────────────────────────────────
    {
      job: {
        status: "DECLINED",
        priority: "Standard",
        brand: "Shoof",
        category: "Animal Health",
        market: "New Zealand",
        proposalType: "Print",
        proposalTitle: "General Brand Awareness — Magazine DPS",
        createdBy: market.id,
        dateRequired: "2026-06-30",
        budgetBand: "$5,000–$10,000",
        approver: "James Oconnor",
        declineReason: "Budget not available in Q2. Magazine audience skews consumer — doesn't align with our trade-first strategy this year. Revisit for Q4 if rural media spend is approved.",
      },
      proposal: {
        campaignObjective: "Increase general brand recognition for Shoof among rural New Zealanders through a double-page spread in NZ Farmer magazine.",
        objectiveType: "Build awareness of SHOOF brand",
        problemStatement: "Brand recall surveys show Shoof recognition is lower than competitors in the South Island market.",
        audience: "General rural audience — farmers, lifestyle block owners, rural professionals.",
        activity: "Full-colour double-page spread in NZ Farmer magazine August edition.",
        products: "Shoof brand — full range",
        assetDetails: "DPS – 420×297mm spread – CMYK – print-ready PDF",
        successMeasure: "Brand recall lift measured in post-campaign survey. 60,000 estimated readers.",
      },
      assets: ["Poster"],
      history: [
        { toStatus: "SUBMITTED",   comment: "Proposal submitted",        userId: market.id },
        { fromStatus: "SUBMITTED", toStatus: "UNDER_REVIEW", comment: "Under review",               userId: rachel.id },
        { fromStatus: "UNDER_REVIEW", toStatus: "DECLINED",  comment: "Budget not available in Q2. Magazine audience skews consumer — doesn't align with our trade-first strategy this year. Revisit for Q4 if rural media spend is approved.", userId: rachel.id },
      ],
    },

    // ── 4. SCOPE_LOCKED ─────────────────────────────────────────────────────
    {
      job: {
        jobNumber: "SHF-2026-0039",
        status: "SCOPE_LOCKED",
        priority: "High",
        brand: "Kiwi Calf",
        category: "Calving",
        market: "New Zealand",
        proposalType: "Artwork / Creative",
        proposalTitle: "Kiwi Calf — Calving Season Flyer Pack",
        createdBy: market.id,
        assignedDesigner: designer.id,
        dateRequired: "2026-07-20",
        launchDate: "2026-08-01",
        budgetBand: "$500–$2,000",
        approver: "Rachel Bainbridge",
      },
      proposal: {
        campaignObjective: "Equip sales reps with a high-impact flyer pack to distribute at calving season field days.",
        objectiveType: "Support field days or events",
        audience: "Dairy farmers attending calving field days across Waikato and BOP.",
        activity: "Single-sided A4 flyer featuring top 5 Kiwi Calf calving season products. 500 copies per field day, 4 events.",
        products: "Kiwi Calf colostrum supplement, calf feeding teats, calf jackets, navel dip",
        delivery: "Printed and couriered to each event location. Sales reps hand to attendees.",
        assetDetails: "A4 flyer – 210×297mm – CMYK – 2000 copies print run\nDigital PDF version for email follow-up",
        successMeasure: "All 2000 copies distributed across 4 events. 10% increase in Kiwi Calf sell-through in Waikato.",
      },
      assets: ["Flyer"],
      history: [
        { toStatus: "SUBMITTED",      comment: "Proposal submitted",                        userId: market.id },
        { fromStatus: "SUBMITTED",    toStatus: "UNDER_REVIEW",  comment: "Reviewing",     userId: rachel.id },
        { fromStatus: "UNDER_REVIEW", toStatus: "SCOPE_LOCKED",  comment: "Approved. Job SHF-2026-0039 assigned. Brief confirmed — A4 flyer, 2000 copies, 4 field days.", userId: rachel.id },
      ],
    },

    // ── 5. IN_DESIGN ────────────────────────────────────────────────────────
    {
      job: {
        jobNumber: "SHF-2026-0038",
        status: "IN_DESIGN",
        priority: "Urgent",
        brand: "Tailwell",
        category: "Hoofcare",
        market: "New Zealand",
        proposalType: "Artwork / Creative",
        proposalTitle: "Tailwell — Farmer Testimonial Pull-up Banners",
        createdBy: market.id,
        assignedDesigner: designer.id,
        dateRequired: "2026-06-28",
        launchDate: "2026-07-02",
        budgetBand: "$500–$2,000",
        approver: "Tracy",
      },
      proposal: {
        campaignObjective: "Deploy real-farm testimonial content at the Fieldays 2026 stand to convert sceptical farmers at point of interaction.",
        objectiveType: "Educate customers on correct product use",
        audience: "Dairy farmers visiting the Shoof stand at Fieldays — particularly those who have heard of Tailwell but haven't purchased.",
        activity: "3× pull-up banners featuring farmer testimonials with on-farm photography. To be displayed at Fieldays stand for 4 days.",
        products: "Tailwell hoof trimming blocks",
        delivery: "Printed by Snap Print Wellington, picked up by trade show team.",
        assetDetails: "Pull-up banner – 850×2000mm – CMYK – 3 banners – print-ready PDF",
        successMeasure: "Staff report increased enquiry rate at stand. 30 Tailwell demo sign-ups during Fieldays.",
        notes: "Photos from Waikato farm visit (March 2026) to be used — check the shared Drive folder.",
      },
      assets: ["Pull-up Banner"],
      history: [
        { toStatus: "SUBMITTED",      comment: "Proposal submitted",         userId: market.id },
        { fromStatus: "SUBMITTED",    toStatus: "UNDER_REVIEW",  comment: "Reviewing", userId: rachel.id },
        { fromStatus: "UNDER_REVIEW", toStatus: "SCOPE_LOCKED",  comment: "Approved — job SHF-2026-0038 assigned. URGENT — Fieldays deadline.", userId: rachel.id },
        { fromStatus: "SCOPE_LOCKED", toStatus: "IN_DESIGN",     comment: "Brief handed to design team.", userId: rachel.id },
      ],
    },

    // ── 6. PEER_REVIEW ──────────────────────────────────────────────────────
    {
      job: {
        jobNumber: "SHF-2026-0036",
        status: "PEER_REVIEW",
        priority: "Standard",
        brand: "Shoof",
        category: "Dairy",
        market: "New Zealand",
        proposalType: "Digital",
        proposalTitle: "Winter Dairy EDM — July Promotion",
        createdBy: market.id,
        assignedDesigner: designer.id,
        dateRequired: "2026-06-25",
        launchDate: "2026-07-01",
        budgetBand: "Under $500",
        approver: "Rachel Bainbridge",
      },
      proposal: {
        campaignObjective: "Drive sales of our winter dairy range through a targeted email campaign to the Shoof subscriber database.",
        objectiveType: "Support a promotion or price activity",
        audience: "Existing Shoof customers subscribed to the dairy newsletter — approx 4,200 contacts.",
        activity: "HTML email featuring 3 winter products on promotion with a 10% off code valid for July.",
        products: "Teat dip, liner cleaner, milking machine grease",
        delivery: "Mailchimp send on July 1 at 6am. Follow-up resend to non-opens at July 4.",
        assetDetails: "EDM header – 600px wide – JPEG – Mailchimp\nProduct tiles – 600×300px each – 3 tiles – JPEG\nCTA button graphic – 200×50px – PNG",
        successMeasure: "Open rate >25%, click rate >4%, 50+ orders attributed to promo code in July.",
      },
      assets: ["Email (EDM)"],
      history: [
        { toStatus: "SUBMITTED",      comment: "Proposal submitted",       userId: market.id },
        { fromStatus: "SUBMITTED",    toStatus: "UNDER_REVIEW", comment: "Reviewing", userId: rachel.id },
        { fromStatus: "UNDER_REVIEW", toStatus: "SCOPE_LOCKED",  comment: "Approved — SHF-2026-0036.", userId: rachel.id },
        { fromStatus: "SCOPE_LOCKED", toStatus: "IN_DESIGN",     comment: "Assigned to design.", userId: rachel.id },
        { fromStatus: "IN_DESIGN",    toStatus: "PEER_REVIEW",   comment: "First draft ready for internal review.", userId: designer.id },
      ],
    },

    // ── 7. CHANGES_REQUIRED ─────────────────────────────────────────────────
    {
      job: {
        jobNumber: "SHF-2026-0034",
        status: "CHANGES_REQUIRED",
        priority: "High",
        brand: "Shoof",
        category: "Sheep & Beef",
        market: "New Zealand",
        proposalType: "Print",
        proposalTitle: "Sheep Handling Range — Dealer Sales Sheet",
        createdBy: market.id,
        assignedDesigner: designer.id,
        dateRequired: "2026-06-20",
        budgetBand: "$500–$2,000",
        approver: "Wade Thompson",
      },
      proposal: {
        campaignObjective: "Give sales reps a professional leave-behind to present the full sheep handling range to rural merchants.",
        objectiveType: "Enable sales team with tools",
        audience: "Rural merchant buyers and category managers — primarily FMG, Farmlands, and independents.",
        activity: "2-sided A4 sales sheet covering the full sheep handling range with key features and RRP.",
        products: "Shepherd crooks, drafting wands, sheep scales, drenching guns, EID readers",
        delivery: "Printed 500 copies. Distributed by sales reps on merchant calls.",
        assetDetails: "A4 sales sheet – 210×297mm – double-sided – CMYK – 500 copies",
        successMeasure: "All reps have stock within 2 weeks of print. 3 new range listings in independents within 60 days.",
      },
      assets: ["Sales Deal Sheet"],
      history: [
        { toStatus: "SUBMITTED",          comment: "Proposal submitted",        userId: market.id },
        { fromStatus: "SUBMITTED",        toStatus: "UNDER_REVIEW",  comment: "Reviewing",    userId: rachel.id },
        { fromStatus: "UNDER_REVIEW",     toStatus: "SCOPE_LOCKED",  comment: "Approved — SHF-2026-0034.", userId: rachel.id },
        { fromStatus: "SCOPE_LOCKED",     toStatus: "IN_DESIGN",     comment: "Assigned to design.", userId: rachel.id },
        { fromStatus: "IN_DESIGN",        toStatus: "PEER_REVIEW",   comment: "Draft ready.", userId: designer.id },
        { fromStatus: "PEER_REVIEW",      toStatus: "CHANGES_REQUIRED", comment: "Pricing needs updating — use March 2026 RRP list. Also need to add the new EID reader (SH-4821) launched in April. Brand reviewer flagged font inconsistency on back page.", userId: rachel.id },
      ],
    },

    // ── 8. READY_FOR_PRODUCTION ─────────────────────────────────────────────
    {
      job: {
        jobNumber: "SHF-2026-0031",
        status: "READY_FOR_PRODUCTION",
        priority: "Standard",
        brand: "Kiwi Calf",
        category: "Calving",
        market: "Australia",
        proposalType: "Print",
        proposalTitle: "Kiwi Calf AU — Colostrum Range Poster",
        createdBy: market.id,
        assignedDesigner: designer.id,
        dateRequired: "2026-06-15",
        budgetBand: "$500–$2,000",
        approver: "Sarah Mitchell",
      },
      proposal: {
        campaignObjective: "Increase visibility of the Kiwi Calf colostrum range at Australian rural stockist stores ahead of the calving season.",
        objectiveType: "Improve in-store visibility",
        audience: "Australian dairy farmers shopping at rural stockists in Victoria and SA.",
        activity: "A2 point-of-sale poster for in-store display. 200 copies distributed to top AU stockists.",
        products: "Kiwi Calf colostrum powder, colostrum sachets",
        assetDetails: "A2 poster – 420×594mm – CMYK – 200 copies",
        successMeasure: "Placed in 80% of target stores within 3 weeks. Stockist reorder rate up 10% in calving season.",
      },
      assets: ["Poster"],
      history: [
        { toStatus: "SUBMITTED",          comment: "Submitted",             userId: market.id },
        { fromStatus: "SUBMITTED",        toStatus: "UNDER_REVIEW",         userId: rachel.id },
        { fromStatus: "UNDER_REVIEW",     toStatus: "SCOPE_LOCKED",  comment: "Approved — SHF-2026-0031.", userId: rachel.id },
        { fromStatus: "SCOPE_LOCKED",     toStatus: "IN_DESIGN",            userId: rachel.id },
        { fromStatus: "IN_DESIGN",        toStatus: "PEER_REVIEW",   comment: "Draft v1 complete.", userId: designer.id },
        { fromStatus: "PEER_REVIEW",      toStatus: "READY_FOR_PRODUCTION", comment: "Approved by peer review. Print files supplied.", userId: rachel.id },
      ],
    },

    // ── 9. IN_QA ────────────────────────────────────────────────────────────
    {
      job: {
        jobNumber: "SHF-2026-0028",
        status: "IN_QA",
        priority: "High",
        brand: "Tailwell",
        category: "Hoofcare",
        market: "New Zealand",
        proposalType: "Campaign",
        proposalTitle: "Tailwell — Vet Endorsement Brochure",
        createdBy: market.id,
        assignedDesigner: designer.id,
        dateRequired: "2026-06-10",
        budgetBand: "$2,000–$5,000",
        approver: "Tracy",
      },
      proposal: {
        campaignObjective: "Build credibility for Tailwell with a professionally designed brochure featuring veterinary endorsement and clinical evidence.",
        objectiveType: "Shift behaviour (e.g. early intervention, correct treatment)",
        audience: "Large-scale dairy farmers (500+ cows) and their farm vets. Distributed via vet clinics.",
        activity: "6-page DL brochure featuring vet testimonials, clinical trial results, and correct usage guide.",
        products: "Tailwell hoof trimming blocks, Tailwell spray",
        assetDetails: "DL brochure – 99×210mm folded, 6pp – CMYK – 1000 copies",
        successMeasure: "1000 copies distributed through vet clinic network within 8 weeks. 20% increase in Tailwell enquiries from vet referrals.",
      },
      assets: ["Flyer", "Catalogue"],
      history: [
        { toStatus: "SUBMITTED",              comment: "Submitted",       userId: market.id },
        { fromStatus: "SUBMITTED",            toStatus: "UNDER_REVIEW",   userId: rachel.id },
        { fromStatus: "UNDER_REVIEW",         toStatus: "SCOPE_LOCKED",  comment: "Approved — SHF-2026-0028.", userId: rachel.id },
        { fromStatus: "SCOPE_LOCKED",         toStatus: "IN_DESIGN",      userId: rachel.id },
        { fromStatus: "IN_DESIGN",            toStatus: "PEER_REVIEW",   comment: "Draft v1 ready.", userId: designer.id },
        { fromStatus: "PEER_REVIEW",          toStatus: "READY_FOR_PRODUCTION", comment: "Approved.", userId: rachel.id },
        { fromStatus: "READY_FOR_PRODUCTION", toStatus: "IN_QA",         comment: "Print proof received from supplier — checking against brand guide and copy.", userId: rachel.id },
      ],
    },

    // ── 10. IN_PRODUCTION ───────────────────────────────────────────────────
    {
      job: {
        jobNumber: "SHF-2026-0022",
        status: "IN_PRODUCTION",
        priority: "Standard",
        brand: "Shoof",
        category: "Dairy",
        market: "New Zealand",
        proposalType: "Print",
        proposalTitle: "2026 Shoof Product Catalogue — NZ Edition",
        createdBy: market.id,
        assignedDesigner: designer.id,
        dateRequired: "2026-05-30",
        launchDate: "2026-06-15",
        budgetBand: "$10,000+",
        approver: "Tracy",
      },
      proposal: {
        campaignObjective: "Produce the annual Shoof product catalogue for distribution to all NZ dealers and at field events throughout the season.",
        objectiveType: "Enable sales team with tools",
        audience: "Rural merchants, dealers, and field sales reps across New Zealand.",
        activity: "64-page full-colour product catalogue covering all Shoof, Tailwell, and Kiwi Calf ranges. 5,000 copies.",
        products: "Full Shoof range — all categories",
        delivery: "Printed by PMP Print Auckland. Palletised delivery to Shoof warehouse. Reps collect.",
        assetDetails: "Catalogue – A4 – 64pp – CMYK – saddle-stitched – 5000 copies",
        successMeasure: "All reps stocked by June 15. Dealer feedback survey >8/10 on catalogue quality.",
      },
      assets: ["Catalogue"],
      history: [
        { toStatus: "SUBMITTED",              comment: "Annual catalogue request",  userId: market.id },
        { fromStatus: "SUBMITTED",            toStatus: "UNDER_REVIEW",             userId: rachel.id },
        { fromStatus: "UNDER_REVIEW",         toStatus: "SCOPE_LOCKED",  comment: "Approved — SHF-2026-0022. Major job.", userId: rachel.id },
        { fromStatus: "SCOPE_LOCKED",         toStatus: "IN_DESIGN",                userId: rachel.id },
        { fromStatus: "IN_DESIGN",            toStatus: "PEER_REVIEW",   comment: "Full draft ready for review.", userId: designer.id },
        { fromStatus: "PEER_REVIEW",          toStatus: "CHANGES_REQUIRED", comment: "Page 12 pricing incorrect, 3 product images low-res.", userId: rachel.id },
        { fromStatus: "CHANGES_REQUIRED",     toStatus: "IN_DESIGN",     comment: "Corrections noted — updating.", userId: designer.id },
        { fromStatus: "IN_DESIGN",            toStatus: "PEER_REVIEW",   comment: "v2 ready.", userId: designer.id },
        { fromStatus: "PEER_REVIEW",          toStatus: "READY_FOR_PRODUCTION", comment: "Approved. Files supplied to PMP.", userId: rachel.id },
        { fromStatus: "READY_FOR_PRODUCTION", toStatus: "IN_QA",         comment: "Proof approved.", userId: rachel.id },
        { fromStatus: "IN_QA",               toStatus: "APPROVED",       comment: "QA passed.", userId: rachel.id },
        { fromStatus: "APPROVED",            toStatus: "IN_PRODUCTION",  comment: "On press at PMP. ETA June 10.", userId: rachel.id },
      ],
    },

    // ── 11. RELEASED ────────────────────────────────────────────────────────
    {
      job: {
        jobNumber: "SHF-2026-0018",
        status: "RELEASED",
        priority: "Standard",
        brand: "Tailwell",
        category: "Hoofcare",
        market: "New Zealand",
        proposalType: "Digital",
        proposalTitle: "Tailwell — Trade Show Social Media Pack",
        createdBy: market.id,
        assignedDesigner: designer.id,
        dateRequired: "2026-05-15",
        budgetBand: "Under $500",
        approver: "Rachel Bainbridge",
      },
      proposal: {
        campaignObjective: "Support the Tailwell presence at Dairy Expo 2026 with a pre-event and live-event social media content pack.",
        objectiveType: "Support field days or events",
        audience: "Dairy farming community following Shoof on Facebook and Instagram — approx 8,400 followers.",
        activity: "Social media pack: 3× pre-event teaser posts, 2× live-event stories, 1× post-event roundup.",
        products: "Tailwell hoof trimming blocks",
        assetDetails: "Feed posts – 1080×1080px – 3× – PNG\nStory frames – 1080×1920px – 2× – PNG\nRoundup post – 1080×1350px – 1× – PNG",
        successMeasure: "Reach >5,000 per post. 100+ engagements on event day posts. 20 profile visits to Tailwell landing page.",
      },
      assets: ["Social Post", "Trade Show"],
      history: [
        { toStatus: "SUBMITTED",              userId: market.id },
        { fromStatus: "SUBMITTED",            toStatus: "UNDER_REVIEW",             userId: rachel.id },
        { fromStatus: "UNDER_REVIEW",         toStatus: "SCOPE_LOCKED",  comment: "Approved — SHF-2026-0018.", userId: rachel.id },
        { fromStatus: "SCOPE_LOCKED",         toStatus: "IN_DESIGN",                userId: rachel.id },
        { fromStatus: "IN_DESIGN",            toStatus: "PEER_REVIEW",   comment: "All 6 assets ready.", userId: designer.id },
        { fromStatus: "PEER_REVIEW",          toStatus: "READY_FOR_PRODUCTION", comment: "Approved.", userId: rachel.id },
        { fromStatus: "READY_FOR_PRODUCTION", toStatus: "IN_QA",                    userId: rachel.id },
        { fromStatus: "IN_QA",               toStatus: "APPROVED",                  userId: rachel.id },
        { fromStatus: "APPROVED",            toStatus: "IN_PRODUCTION",              userId: rachel.id },
        { fromStatus: "IN_PRODUCTION",       toStatus: "RELEASED",       comment: "All assets published. Expo posts live.", userId: rachel.id },
      ],
    },
  ]

  const created: { title: string; status: string }[] = []

  for (const s of SAMPLES) {
    const [job] = await db.insert(jobs).values({
      jobNumber:        s.job.jobNumber,
      status:           s.job.status,
      priority:         s.job.priority,
      brand:            s.job.brand,
      category:         s.job.category,
      market:           s.job.market,
      proposalType:     s.job.proposalType,
      proposalTitle:    s.job.proposalTitle,
      createdBy:        s.job.createdBy,
      assignedDesigner: s.job.assignedDesigner,
      dateRequired:     s.job.dateRequired,
      launchDate:       s.job.launchDate,
      budgetBand:       s.job.budgetBand,
      approver:         s.job.approver,
      declineReason:    s.job.declineReason,
    }).returning()

    await db.insert(proposals).values({ jobId: job.id, ...s.proposal })

    if (s.assets.length) {
      await db.insert(jobAssets).values(s.assets.map(t => ({ jobId: job.id, assetType: t })))
    }

    for (const h of s.history) {
      await db.insert(jobHistory).values({
        jobId:      job.id,
        userId:     h.userId,
        fromStatus: h.fromStatus,
        toStatus:   h.toStatus,
        comment:    h.comment,
      })
    }

    created.push({ title: s.job.proposalTitle, status: s.job.status })
  }

  return NextResponse.json({ ok: true, created })
}
