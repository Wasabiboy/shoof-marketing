import { auth } from "@/auth"
import { db } from "@/lib/db"
import { jobs, proposals, jobAssets, jobHistory } from "@/lib/db/schema"
import { eq } from "drizzle-orm"
import { notFound } from "next/navigation"
import StatusBadge from "@/components/StatusBadge"
import JobActions from "@/components/JobActions"
import WorkflowDiagram from "@/components/WorkflowDiagramWrapper"
import WorkflowInfoModal from "@/components/WorkflowInfoModal"

export default async function JobDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const session = await auth()
  const user = session!.user as { id?: string; role?: string; name?: string }

  const [job] = await db.select().from(jobs).where(eq(jobs.id, id)).limit(1)
  if (!job) notFound()

  const [proposal] = await db.select().from(proposals).where(eq(proposals.jobId, id)).limit(1)
  const assets = await db.select().from(jobAssets).where(eq(jobAssets.jobId, id))
  const history = await db.select().from(jobHistory).where(eq(jobHistory.jobId, id))

  return (
    <div className="max-w-7xl mx-auto space-y-6">

      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-3 mb-1">
            {job.jobNumber && (
              <span className="text-xs font-mono bg-gray-100 text-gray-600 px-2 py-0.5 rounded">{job.jobNumber}</span>
            )}
            <StatusBadge status={job.status} />
            <span className="text-xs text-gray-400">{job.priority} priority</span>
          </div>
          <h1 className="text-xl font-semibold text-gray-900">{job.proposalTitle}</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            {job.brand} · {job.market} · Submitted {new Date(job.createdAt).toLocaleDateString("en-NZ")}
          </p>
        </div>
        <JobActions job={job} role={user.role ?? "REQUESTER"} userId={user.id!} />
      </div>

      {job.declineReason && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4">
          <p className="text-sm font-medium text-red-700">Declined</p>
          <p className="text-sm text-red-600 mt-1">{job.declineReason}</p>
        </div>
      )}

      {/* Two-column layout: brief left, workflow right */}
      <div className="grid grid-cols-5 gap-6 items-start">

        {/* Left: brief details (3/5) */}
        <div className="col-span-3 space-y-5">

          {/* Key dates */}
          <div className="grid grid-cols-3 gap-3 text-sm">
            <Stat label="Date Required" value={job.dateRequired ?? "—"} />
            <Stat label="Launch Date"   value={job.launchDate  ?? "—"} />
            <Stat label="Budget"        value={job.budgetBand  ?? "—"} />
          </div>

          {/* Proposal brief */}
          {proposal && (
            <div className="bg-white border border-gray-100 rounded-xl p-6 space-y-5">
              <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">Proposal Brief</h2>
              {proposal.campaignObjective && <Field label="Campaign Objective">{proposal.campaignObjective}</Field>}
              {proposal.objectiveType     && <Field label="Objective Type">{proposal.objectiveType}</Field>}
              {proposal.problemStatement  && <Field label="Problem Statement">{proposal.problemStatement}</Field>}
              {proposal.rootCause         && <Field label="Root Cause">{proposal.rootCause}</Field>}
              {proposal.audience          && <Field label="Target Audience">{proposal.audience}</Field>}
              {proposal.activity          && <Field label="Activity / Execution">{proposal.activity}</Field>}
              {proposal.products          && <Field label="Products">{proposal.products}</Field>}
              {proposal.delivery          && <Field label="Delivery">{proposal.delivery}</Field>}
              {proposal.successCriteria   && <Field label="Success Criteria">{proposal.successCriteria}</Field>}
              {proposal.successMeasure    && <Field label="Measurement">{proposal.successMeasure}</Field>}

              {assets.length > 0 && (
                <div>
                  <div className="text-xs text-gray-400 uppercase tracking-wide mb-2">Asset Types</div>
                  <div className="flex flex-wrap gap-1.5">
                    {assets.map(a => (
                      <span key={a.id} className="bg-blue-50 text-blue-700 text-xs px-2 py-1 rounded-full">{a.assetType}</span>
                    ))}
                  </div>
                </div>
              )}

              {proposal.assetDetails && <Field label="Asset Details">{proposal.assetDetails}</Field>}
              {proposal.links && (
                <Field label="Supporting Links">
                  <a href={proposal.links} target="_blank" rel="noopener noreferrer" className="text-green-600 hover:underline">{proposal.links}</a>
                </Field>
              )}
              {proposal.notes && <Field label="Notes">{proposal.notes}</Field>}
            </div>
          )}

          {/* Activity history */}
          <div className="bg-white border border-gray-100 rounded-xl p-6">
            <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wide mb-4">Activity</h2>
            {history.length === 0 ? (
              <p className="text-sm text-gray-400">No history yet.</p>
            ) : (
              <div className="space-y-3">
                {history.map(h => (
                  <div key={h.id} className="flex items-start gap-3">
                    <div className="w-2 h-2 rounded-full bg-green-400 mt-1.5 flex-shrink-0" />
                    <div>
                      <div className="text-sm text-gray-700">
                        {h.fromStatus
                          ? <><span className="font-medium">{h.fromStatus}</span> → <span className="font-medium">{h.toStatus}</span></>
                          : <span className="font-medium">{h.toStatus}</span>}
                      </div>
                      {h.comment && <div className="text-xs text-gray-500 mt-0.5">{h.comment}</div>}
                      <div className="text-xs text-gray-400 mt-0.5">{new Date(h.createdAt).toLocaleString("en-NZ")}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right: workflow diagram (2/5) */}
        <div className="col-span-2 sticky top-6">
          <div className="bg-white border border-gray-100 rounded-2xl p-4">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">Workflow Position</h2>
              <WorkflowInfoModal />
            </div>
            <WorkflowDiagram currentStatus={job.status} />
          </div>
        </div>

      </div>
    </div>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-white border border-gray-100 rounded-xl p-4">
      <div className="text-xs text-gray-400 uppercase tracking-wide mb-1">{label}</div>
      <div className="text-sm font-medium text-gray-900">{value}</div>
    </div>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="text-xs text-gray-400 uppercase tracking-wide mb-1">{label}</div>
      <div className="text-sm text-gray-800 whitespace-pre-wrap">{children}</div>
    </div>
  )
}
