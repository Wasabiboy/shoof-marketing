"use client"
import { useState } from "react"
import { useRouter } from "next/navigation"

type Job = {
  id: string
  status: string
  jobNumber: string | null
}

const NEXT_STATUS: Record<string, { label: string; next: string }[]> = {
  SUBMITTED: [
    { label: "Approve & Lock Scope", next: "SCOPE_LOCKED" },
    { label: "Decline", next: "DECLINED" },
  ],
  SCOPE_LOCKED: [{ label: "Assign to Design", next: "IN_DESIGN" }],
  IN_DESIGN: [{ label: "Submit for Peer Review", next: "PEER_REVIEW" }],
  PEER_REVIEW: [
    { label: "Request Changes", next: "CHANGES_REQUIRED" },
    { label: "Ready for Production", next: "READY_FOR_PRODUCTION" },
  ],
  CHANGES_REQUIRED: [{ label: "Back to Design", next: "IN_DESIGN" }],
  READY_FOR_PRODUCTION: [{ label: "Send to QA", next: "IN_QA" }],
  IN_QA: [
    { label: "Approve", next: "APPROVED" },
    { label: "Request Changes", next: "CHANGES_REQUIRED" },
  ],
  APPROVED: [{ label: "Start Production", next: "IN_PRODUCTION" }],
  IN_PRODUCTION: [{ label: "Release", next: "RELEASED" }],
}

export default function JobActions({ job, role, userId }: { job: Job; role: string; userId: string }) {
  const router = useRouter()
  const [jobNumber, setJobNumber] = useState(job.jobNumber ?? "")
  const [comment, setComment] = useState("")
  const [declineReason, setDeclineReason] = useState("")
  const [loading, setLoading] = useState(false)
  const [showDecline, setShowDecline] = useState(false)

  if (role === "REQUESTER") return null

  const actions = NEXT_STATUS[job.status] ?? []

  async function doAction(nextStatus: string) {
    if (nextStatus === "DECLINED") { setShowDecline(true); return }
    setLoading(true)
    const body: Record<string, string> = { status: nextStatus, comment }
    if (nextStatus === "SCOPE_LOCKED" && jobNumber) body.jobNumber = jobNumber
    await fetch(`/api/jobs/${job.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) })
    setLoading(false)
    setComment("")
    router.refresh()
  }

  async function doDecline() {
    setLoading(true)
    await fetch(`/api/jobs/${job.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "DECLINED", declineReason, comment: declineReason }),
    })
    setLoading(false)
    setShowDecline(false)
    router.refresh()
  }

  if (showDecline) return (
    <div className="bg-red-50 border border-red-200 rounded-xl p-4 w-80">
      <p className="text-sm font-medium text-red-700 mb-2">Decline reason</p>
      <textarea
        value={declineReason}
        onChange={e => setDeclineReason(e.target.value)}
        className="w-full border border-red-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-400 mb-3"
        rows={3}
        placeholder="Provide a reason for the requester…"
      />
      <div className="flex gap-2">
        <button onClick={() => setShowDecline(false)} className="flex-1 border border-gray-200 rounded-lg py-1.5 text-sm hover:bg-gray-50">Cancel</button>
        <button onClick={doDecline} disabled={!declineReason || loading} className="flex-1 bg-red-600 text-white rounded-lg py-1.5 text-sm hover:bg-red-700 disabled:opacity-50">Decline</button>
      </div>
    </div>
  )

  if (actions.length === 0 || job.status === "RELEASED" || job.status === "DECLINED") return null

  return (
    <div className="bg-white border border-gray-100 rounded-xl p-4 w-72 space-y-3">
      {job.status === "SUBMITTED" && (
        <div>
          <label className="text-xs text-gray-500 mb-1 block">Job Number</label>
          <input
            value={jobNumber}
            onChange={e => setJobNumber(e.target.value)}
            className="w-full border border-gray-200 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
            placeholder="e.g. SHF-2026-0042"
          />
        </div>
      )}
      <div>
        <label className="text-xs text-gray-500 mb-1 block">Comment (optional)</label>
        <textarea
          value={comment}
          onChange={e => setComment(e.target.value)}
          rows={2}
          className="w-full border border-gray-200 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 resize-none"
          placeholder="Add a note…"
        />
      </div>
      <div className="flex flex-col gap-2">
        {actions.map(a => (
          <button
            key={a.next}
            onClick={() => doAction(a.next)}
            disabled={loading}
            className={`w-full py-2 text-sm rounded-lg font-medium transition-colors disabled:opacity-50 ${
              a.next === "DECLINED"
                ? "border border-red-200 text-red-600 hover:bg-red-50"
                : "bg-green-600 text-white hover:bg-green-700"
            }`}
          >
            {a.label}
          </button>
        ))}
      </div>
    </div>
  )
}
