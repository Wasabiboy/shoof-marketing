import { auth } from "@/auth"
import { redirect } from "next/navigation"
import { db } from "@/lib/db"
import { jobs } from "@/lib/db/schema"
import { desc } from "drizzle-orm"
import Link from "next/link"
import StatusBadge from "@/components/StatusBadge"

const STAGES = [
  { key: "SUBMITTED",            label: "Submitted",            color: "bg-blue-50 border-blue-200" },
  { key: "UNDER_REVIEW",         label: "Under Review",         color: "bg-yellow-50 border-yellow-200" },
  { key: "SCOPE_LOCKED",         label: "Scope Locked",         color: "bg-purple-50 border-purple-200" },
  { key: "IN_DESIGN",            label: "In Design",            color: "bg-indigo-50 border-indigo-200" },
  { key: "PEER_REVIEW",          label: "Peer Review",          color: "bg-orange-50 border-orange-200" },
  { key: "CHANGES_REQUIRED",     label: "Changes Required",     color: "bg-amber-50 border-amber-200" },
  { key: "READY_FOR_PRODUCTION", label: "Ready for Production", color: "bg-teal-50 border-teal-200" },
  { key: "IN_QA",                label: "In QA",                color: "bg-cyan-50 border-cyan-200" },
  { key: "APPROVED",             label: "Approved",             color: "bg-green-50 border-green-200" },
  { key: "IN_PRODUCTION",        label: "In Production",        color: "bg-emerald-50 border-emerald-200" },
  { key: "RELEASED",             label: "Released",             color: "bg-gray-50 border-gray-200" },
  { key: "DECLINED",             label: "Declined",             color: "bg-red-50 border-red-200" },
]

const PRIORITY_DOT: Record<string, string> = {
  Urgent:   "bg-red-500",
  High:     "bg-amber-400",
  Standard: "bg-gray-300",
}

export default async function PipelinePage() {
  const session = await auth()
  if (!session?.user) redirect("/login")
  const role = (session.user as { role?: string }).role
  if (role === "REQUESTER") redirect("/dashboard")

  const allJobs = await db.select().from(jobs).orderBy(desc(jobs.createdAt))
  const byStatus: Record<string, typeof allJobs> = {}
  for (const stage of STAGES) byStatus[stage.key] = []
  for (const job of allJobs) {
    if (byStatus[job.status]) byStatus[job.status].push(job)
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-gray-900">Pipeline</h1>
          <p className="text-sm text-gray-500 mt-0.5">All {allJobs.length} jobs across the workflow</p>
        </div>
        <Link href="/proposals/new" className="bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-green-700">
          + New Request
        </Link>
      </div>

      <div className="space-y-3">
        {STAGES.map(stage => {
          const stageJobs = byStatus[stage.key] ?? []
          return (
            <div key={stage.key} className={`rounded-2xl border ${stage.color} overflow-hidden`}>
              {/* Stage header */}
              <div className="flex items-center gap-3 px-5 py-3 border-b border-inherit">
                <span className="text-sm font-semibold text-gray-700">{stage.label}</span>
                <span className="text-xs bg-white border border-gray-200 text-gray-500 px-2 py-0.5 rounded-full font-medium">
                  {stageJobs.length}
                </span>
              </div>

              {/* Jobs in this stage */}
              {stageJobs.length === 0 ? (
                <div className="px-5 py-3 text-xs text-gray-400 italic">No jobs at this stage</div>
              ) : (
                <div className="px-5 py-3 flex flex-wrap gap-3">
                  {stageJobs.map(job => (
                    <Link
                      key={job.id}
                      href={`/jobs/${job.id}`}
                      className="bg-white border border-white/80 rounded-xl px-4 py-3 min-w-[220px] max-w-[280px] shadow-sm hover:shadow-md transition-shadow group"
                    >
                      <div className="flex items-start gap-2">
                        <span className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${PRIORITY_DOT[job.priority] ?? "bg-gray-300"}`} />
                        <div className="min-w-0">
                          <div className="text-sm font-medium text-gray-900 truncate group-hover:text-green-700 transition-colors">
                            {job.proposalTitle}
                          </div>
                          <div className="text-xs text-gray-400 mt-0.5">{job.brand} · {job.market}</div>
                          {job.jobNumber && (
                            <div className="text-xs font-mono text-gray-400 mt-1">{job.jobNumber}</div>
                          )}
                          {job.dateRequired && (
                            <div className="text-xs text-gray-400 mt-1">Due {job.dateRequired}</div>
                          )}
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
