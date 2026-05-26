const STATUS_STYLES: Record<string, string> = {
  SUBMITTED: "bg-blue-100 text-blue-700",
  UNDER_REVIEW: "bg-yellow-100 text-yellow-700",
  DECLINED: "bg-red-100 text-red-700",
  SCOPE_LOCKED: "bg-purple-100 text-purple-700",
  IN_DESIGN: "bg-indigo-100 text-indigo-700",
  PEER_REVIEW: "bg-orange-100 text-orange-700",
  CHANGES_REQUIRED: "bg-amber-100 text-amber-700",
  READY_FOR_PRODUCTION: "bg-teal-100 text-teal-700",
  IN_QA: "bg-cyan-100 text-cyan-700",
  APPROVED: "bg-green-100 text-green-700",
  IN_PRODUCTION: "bg-emerald-100 text-emerald-700",
  RELEASED: "bg-gray-100 text-gray-700",
}

const STATUS_LABELS: Record<string, string> = {
  SUBMITTED: "Submitted",
  UNDER_REVIEW: "Under Review",
  DECLINED: "Declined",
  SCOPE_LOCKED: "Scope Locked",
  IN_DESIGN: "In Design",
  PEER_REVIEW: "Peer Review",
  CHANGES_REQUIRED: "Changes Required",
  READY_FOR_PRODUCTION: "Ready for Production",
  IN_QA: "In QA",
  APPROVED: "Approved",
  IN_PRODUCTION: "In Production",
  RELEASED: "Released",
}

export default function StatusBadge({ status }: { status: string }) {
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${STATUS_STYLES[status] ?? "bg-gray-100 text-gray-600"}`}>
      {STATUS_LABELS[status] ?? status}
    </span>
  )
}
