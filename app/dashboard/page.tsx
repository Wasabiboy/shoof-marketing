import { auth } from "@/auth"
import { db } from "@/lib/db"
import { jobs } from "@/lib/db/schema"
import { eq, desc } from "drizzle-orm"
import Link from "next/link"
import DashboardTour from "@/components/DashboardTour"
import WorkflowInfoModal from "@/components/WorkflowInfoModal"

// ─── Stat card ───────────────────────────────────────────────────────────────

function StatCard({ label, value, accent }: { label: string; value: number; accent: string }) {
  return (
    <div className={`bg-white border border-gray-100 rounded-xl px-5 py-3.5 flex items-center gap-4 flex-shrink-0 ${accent}`}>
      <div className="text-2xl font-bold text-gray-900 tabular-nums">{value}</div>
      <div className="text-xs text-gray-500 font-medium leading-tight">{label}</div>
    </div>
  )
}

// ─── Column definition ───────────────────────────────────────────────────────

const COLUMNS = [
  { key: "SUBMITTED",            label: "Submitted",             accent: "border-t-blue-400",    count_bg: "bg-blue-100 text-blue-700" },
  { key: "UNDER_REVIEW",         label: "Under Review",          accent: "border-t-yellow-400",  count_bg: "bg-yellow-100 text-yellow-700" },
  { key: "SCOPE_LOCKED",         label: "Scope Locked",          accent: "border-t-purple-400",  count_bg: "bg-purple-100 text-purple-700" },
  { key: "IN_DESIGN",            label: "In Design",             accent: "border-t-indigo-400",  count_bg: "bg-indigo-100 text-indigo-700" },
  { key: "PEER_REVIEW",          label: "Peer Review",           accent: "border-t-orange-400",  count_bg: "bg-orange-100 text-orange-700" },
  { key: "CHANGES_REQUIRED",     label: "Changes Required",      accent: "border-t-amber-400",   count_bg: "bg-amber-100 text-amber-700" },
  { key: "READY_FOR_PRODUCTION", label: "Ready for Production",  accent: "border-t-teal-400",    count_bg: "bg-teal-100 text-teal-700" },
  { key: "IN_QA",                label: "In QA",                 accent: "border-t-cyan-400",    count_bg: "bg-cyan-100 text-cyan-700" },
  { key: "APPROVED",             label: "Approved",              accent: "border-t-green-400",   count_bg: "bg-green-100 text-green-700" },
  { key: "IN_PRODUCTION",        label: "In Production",         accent: "border-t-emerald-500", count_bg: "bg-emerald-100 text-emerald-700" },
  { key: "RELEASED",             label: "Released",              accent: "border-t-gray-400",    count_bg: "bg-gray-100 text-gray-600" },
  { key: "DECLINED",             label: "Declined",              accent: "border-t-red-400",     count_bg: "bg-red-100 text-red-700" },
]

const PRIORITY_COLOUR: Record<string, string> = {
  Urgent:   "bg-red-500",
  High:     "bg-amber-400",
  Standard: "bg-gray-300",
}

const BRAND_COLOUR: Record<string, string> = {
  Shoof:       "bg-green-50 text-green-700",
  Tailwell:    "bg-blue-50 text-blue-700",
  "Kiwi Calf": "bg-orange-50 text-orange-700",
  Other:       "bg-gray-100 text-gray-600",
}

// Brand filter button config: active (filled) vs inactive (outlined)
const BRAND_FILTER_CFG: Record<string, { active: string; inactive: string; dot: string }> = {
  Shoof: {
    active:   "bg-green-600  text-white  border-green-600  border-l-green-400",
    inactive: "bg-white text-green-800 border-gray-100 border-l-green-400 hover:bg-green-50 hover:text-green-900",
    dot:      "bg-green-400",
  },
  Tailwell: {
    active:   "bg-blue-600   text-white  border-blue-600   border-l-blue-400",
    inactive: "bg-white text-blue-800  border-gray-100 border-l-blue-400  hover:bg-blue-50  hover:text-blue-900",
    dot:      "bg-blue-400",
  },
  "Kiwi Calf": {
    active:   "bg-orange-500 text-white  border-orange-500 border-l-orange-300",
    inactive: "bg-white text-orange-800 border-gray-100 border-l-orange-400 hover:bg-orange-50 hover:text-orange-900",
    dot:      "bg-orange-400",
  },
  Other: {
    active:   "bg-gray-600   text-white  border-gray-600   border-l-gray-400",
    inactive: "bg-white text-gray-700  border-gray-100 border-l-gray-400  hover:bg-gray-50  hover:text-gray-900",
    dot:      "bg-gray-400",
  },
}

// ─── Page ────────────────────────────────────────────────────────────────────

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ brand?: string }>
}) {
  const { brand: brandFilter } = await searchParams

  const session = await auth()
  const user = session!.user as { id?: string; name?: string; role?: string }
  const role = user.role ?? "REQUESTER"

  let allRows
  if (role === "REQUESTER") {
    allRows = await db.select().from(jobs).where(eq(jobs.createdBy, user.id!)).orderBy(desc(jobs.createdAt))
  } else if (role === "DESIGNER") {
    allRows = await db.select().from(jobs).where(eq(jobs.assignedDesigner, user.id!)).orderBy(desc(jobs.createdAt))
  } else {
    allRows = await db.select().from(jobs).orderBy(desc(jobs.createdAt))
  }

  // Derive unique brands present in the data (sorted for consistency)
  const brands = [...new Set(allRows.map(j => j.brand))].sort()

  // Apply brand filter
  const rows = brandFilter ? allRows.filter(j => j.brand === brandFilter) : allRows

  // Group by status
  const byStatus: Record<string, typeof rows> = {}
  for (const col of COLUMNS) byStatus[col.key] = []
  for (const job of rows) {
    if (byStatus[job.status]) byStatus[job.status].push(job)
  }

  // ID of the first job card for the tour
  const firstJobId = COLUMNS.reduce<string | null>((found, col) => {
    if (found) return found
    const first = (byStatus[col.key] ?? [])[0]
    return first ? first.id : null
  }, null)

  const activeCount  = rows.filter(j => !["RELEASED", "DECLINED"].includes(j.status)).length
  const awaitingCount = rows.filter(j => ["SUBMITTED", "UNDER_REVIEW"].includes(j.status)).length
  const inDesignCount = rows.filter(j => j.status === "IN_DESIGN").length
  const urgentCount  = rows.filter(j => j.priority === "Urgent" && !["RELEASED", "DECLINED"].includes(j.status)).length
  const changesCount = rows.filter(j => j.status === "CHANGES_REQUIRED").length

  return (
    <div className="flex flex-col h-full">

      {/* Header */}
      <div className="flex items-center justify-between mb-4 flex-shrink-0">
        <div>
          <h1 className="text-xl font-semibold text-gray-900">
            {role === "REVIEWER" || role === "MANAGER" ? "All Jobs" : "My Jobs"}
          </h1>
          <p className="text-sm text-gray-500 mt-0.5">
            {rows.length} jobs · {activeCount} active
            {brandFilter && <span className="ml-1 text-gray-400">· filtered by {brandFilter}</span>}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <WorkflowInfoModal />
          <DashboardTour />
          {(role === "REVIEWER" || role === "MANAGER") && (
            <Link id="tour-pipeline" href="/pipeline" className="border border-gray-200 text-gray-600 px-4 py-2 rounded-xl text-sm hover:bg-gray-50 transition-colors">
              Pipeline view
            </Link>
          )}
          {role !== "DESIGNER" && (
            <Link id="tour-new-request" href="/proposals/new" className="bg-green-600 text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-green-700 transition-colors">
              + New Request
            </Link>
          )}
        </div>
      </div>

      {/* Brand filters */}
      {brands.length > 1 && (
        <div id="tour-brand-filter" className="flex items-center gap-2 mb-4 flex-shrink-0 flex-wrap">
          <span className="text-xs font-medium text-gray-400 uppercase tracking-wide mr-1">Brand</span>

          {/* All brands */}
          <Link
            href="/dashboard"
            className={`flex items-center gap-2.5 px-4 py-2 rounded-xl text-sm font-medium border-l-4 border shadow-sm transition-all ${
              !brandFilter
                ? "bg-gray-800 text-white border-gray-800 border-l-gray-500"
                : "bg-white text-gray-600 border-gray-100 border-l-gray-300 hover:bg-gray-50 hover:text-gray-900"
            }`}
          >
            <span className={`w-2 h-2 rounded-full flex-shrink-0 ${!brandFilter ? "bg-white/50" : "bg-gray-300"}`} />
            All brands
            <span className={`text-xs font-bold px-1.5 py-0.5 rounded-full ${!brandFilter ? "bg-white/20 text-white" : "bg-gray-100 text-gray-500"}`}>
              {allRows.length}
            </span>
          </Link>

          {brands.map(b => {
            const isActive = brandFilter === b
            const cfg = BRAND_FILTER_CFG[b] ?? BRAND_FILTER_CFG["Other"]
            return (
              <Link
                key={b}
                href={`/dashboard?brand=${encodeURIComponent(b)}`}
                className={`flex items-center gap-2.5 px-4 py-2 rounded-xl text-sm font-medium border-l-4 border shadow-sm transition-all ${
                  isActive ? cfg.active : cfg.inactive
                }`}
              >
                <span className={`w-2 h-2 rounded-full flex-shrink-0 ${isActive ? "bg-white/60" : cfg.dot}`} />
                {b}
                <span className={`text-xs font-bold px-1.5 py-0.5 rounded-full ${isActive ? "bg-white/25 text-white" : "bg-gray-100 text-gray-500"}`}>
                  {allRows.filter(j => j.brand === b).length}
                </span>
              </Link>
            )
          })}
        </div>
      )}

      {/* Stats row */}
      {rows.length > 0 && (
        <div id="tour-stats" className="flex gap-3 mb-5 flex-shrink-0 overflow-x-auto pb-1">
          <StatCard label="Total jobs"      value={rows.length}   accent="" />
          <StatCard label="Active"          value={activeCount}   accent="border-l-4 border-l-green-400" />
          <StatCard label="Awaiting review" value={awaitingCount} accent="border-l-4 border-l-amber-400" />
          <StatCard label="In design"       value={inDesignCount} accent="border-l-4 border-l-indigo-400" />
          {changesCount > 0 && <StatCard label="Changes required" value={changesCount} accent="border-l-4 border-l-orange-400" />}
          {urgentCount  > 0 && <StatCard label="Urgent"           value={urgentCount}  accent="border-l-4 border-l-red-400" />}
        </div>
      )}

      {rows.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center text-gray-400 py-20">
          <div className="text-5xl mb-3">📋</div>
          <div className="text-sm">
            {brandFilter ? `No ${brandFilter} jobs found.` : "No jobs yet."}
          </div>
          {brandFilter ? (
            <Link href="/dashboard" className="text-green-600 text-sm font-medium mt-2 hover:underline">
              Clear filter
            </Link>
          ) : role !== "DESIGNER" && (
            <Link href="/proposals/new" className="text-green-600 text-sm font-medium mt-2 hover:underline">
              Submit your first request →
            </Link>
          )}
        </div>
      ) : (
        /* Kanban board — horizontally scrollable */
        <div id="tour-kanban" className="flex gap-4 overflow-x-auto pb-4 flex-1 items-start kanban-scroll">
          {COLUMNS.map(col => {
            const colJobs = byStatus[col.key] ?? []
            return (
              <div
                key={col.key}
                className={`flex-shrink-0 w-56 bg-white rounded-2xl border-t-4 border border-gray-100 ${col.accent} shadow-sm flex flex-col`}
              >
                {/* Column header */}
                <div className="flex items-center justify-between px-3 py-3 border-b border-gray-50">
                  <span className="text-xs font-semibold text-gray-700 uppercase tracking-wide leading-tight">
                    {col.label}
                  </span>
                  <span className={`text-xs font-bold px-1.5 py-0.5 rounded-full ${col.count_bg}`}>
                    {colJobs.length}
                  </span>
                </div>

                {/* Cards */}
                <div className="flex flex-col gap-2 p-2 flex-1">
                  {colJobs.length === 0 ? (
                    <div className="text-center py-6 text-xs text-gray-300 italic">Empty</div>
                  ) : (
                    colJobs.map(job => (
                      <Link
                        key={job.id}
                        id={job.id === firstJobId ? "tour-first-card" : undefined}
                        href={`/jobs/${job.id}`}
                        className="block bg-gray-50 hover:bg-white border border-gray-100 hover:border-gray-200 hover:shadow-sm rounded-xl p-3 transition-all group"
                      >
                        {/* Priority dot + brand pill */}
                        <div className="flex items-center gap-1.5 mb-2">
                          <span className={`w-2 h-2 rounded-full flex-shrink-0 ${PRIORITY_COLOUR[job.priority] ?? "bg-gray-300"}`} />
                          <span className={`text-xs px-1.5 py-0.5 rounded-full font-medium ${BRAND_COLOUR[job.brand] ?? "bg-gray-100 text-gray-500"}`}>
                            {job.brand}
                          </span>
                        </div>

                        {/* Title */}
                        <div className="text-xs font-semibold text-gray-800 group-hover:text-green-700 transition-colors leading-tight mb-1.5 line-clamp-2">
                          {job.proposalTitle}
                        </div>

                        {/* Market */}
                        <div className="text-xs text-gray-400 mb-2">{job.market}</div>

                        {/* Job number + due date */}
                        <div className="flex items-center justify-between">
                          {job.jobNumber
                            ? <span className="text-xs font-mono text-gray-400">{job.jobNumber}</span>
                            : <span />}
                          {job.dateRequired && (
                            <span className={`text-xs font-medium ${
                              isOverdue(job.dateRequired) ? "text-red-500" : "text-gray-400"
                            }`}>
                              {formatDate(job.dateRequired)}
                            </span>
                          )}
                        </div>

                        {/* Decline reason snippet */}
                        {job.declineReason && (
                          <div className="mt-2 text-xs text-red-400 italic line-clamp-1">{job.declineReason}</div>
                        )}
                      </Link>
                    ))
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function isOverdue(dateStr: string) {
  return new Date(dateStr) < new Date()
}

function formatDate(dateStr: string) {
  const d = new Date(dateStr)
  return d.toLocaleDateString("en-NZ", { day: "numeric", month: "short" })
}
