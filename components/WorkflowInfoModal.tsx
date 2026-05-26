"use client"
import { useState } from "react"

const STAGES = [
  {
    name: "Submitted",
    who: "Requester",
    role: "requester" as const,
    description: "Any team member submits a marketing proposal with a structured creative brief covering objectives, audience, assets, and success criteria.",
    branches: null,
  },
  {
    name: "Under Review",
    who: "Rachel",
    role: "rachel" as const,
    description: "Rachel reviews commercial viability — is this the right initiative at the right time, with the right budget?",
    branches: [
      { outcome: "Approved",    arrow: "✓", next: "Scope Locked",                style: "text-green-700" },
      { outcome: "Not viable",  arrow: "✕", next: "Declined — job closed",        style: "text-red-600" },
    ],
  },
  {
    name: "Scope Locked",
    who: "Rachel",
    role: "rachel" as const,
    description: "Rachel assigns a job number, confirms the scope, and assigns the job to a designer.",
    branches: null,
  },
  {
    name: "In Design",
    who: "Designer",
    role: "designer" as const,
    description: "The assigned designer creates the creative work based on the approved brief. Once complete, they submit it for internal review.",
    branches: null,
  },
  {
    name: "Peer Review",
    who: "Rachel",
    role: "rachel" as const,
    description: "Rachel and the marketing team review the design for brand alignment, messaging accuracy, and strategic fit.",
    branches: [
      { outcome: "Approved",         arrow: "✓", next: "Ready for Production",              style: "text-green-700" },
      { outcome: "Revisions needed", arrow: "↩", next: "Changes Required → Designer revises", style: "text-amber-700" },
    ],
  },
  {
    name: "In QA",
    who: "Rachel",
    role: "rachel" as const,
    description: "Final quality assurance — proofing, spec checks, and print or digital readiness before the job is approved for production.",
    branches: [
      { outcome: "Passes QA",   arrow: "✓", next: "Approved",                           style: "text-green-700" },
      { outcome: "Issues found", arrow: "↩", next: "Changes Required → Designer fixes",  style: "text-amber-700" },
    ],
  },
  {
    name: "Approved",
    who: "Rachel",
    role: "rachel" as const,
    description: "Rachel gives final sign-off for the job to move into production — printing, publishing, or digital deployment.",
    branches: null,
  },
  {
    name: "In Production",
    who: "Rachel",
    role: "rachel" as const,
    description: "The job is being printed, published, or produced. Rachel confirms when production is complete.",
    branches: null,
  },
  {
    name: "Released",
    who: "Everyone",
    role: "released" as const,
    description: "The job is live in market. All done.",
    branches: null,
  },
]

const ROLE_CFG = {
  requester: { badge: "bg-blue-100 text-blue-700 border-blue-200",    dot: "bg-blue-400",    connector: "bg-blue-200"    },
  rachel:    { badge: "bg-green-100 text-green-700 border-green-200", dot: "bg-green-400",   connector: "bg-green-200"   },
  designer:  { badge: "bg-violet-100 text-violet-700 border-violet-200", dot: "bg-violet-400", connector: "bg-violet-200" },
  released:  { badge: "bg-gray-100 text-gray-600 border-gray-200",    dot: "bg-gray-400",    connector: "bg-gray-200"    },
}

export default function WorkflowInfoModal() {
  const [open, setOpen] = useState(false)

  return (
    <>
      {/* Trigger button */}
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium text-gray-500 border border-gray-200 bg-white hover:bg-gray-50 hover:text-gray-700 transition-colors"
        title="View sign-off workflow"
      >
        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
        </svg>
        Sign-off guide
      </button>

      {/* Modal overlay */}
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-gray-900/50 backdrop-blur-sm"
            onClick={() => setOpen(false)}
          />

          {/* Panel */}
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] flex flex-col overflow-hidden">

            {/* Teal header */}
            <div className="bg-green-400 px-6 py-4 flex items-center justify-between flex-shrink-0">
              <div>
                <div className="text-xs font-bold text-white/70 uppercase tracking-widest mb-0.5">How it works</div>
                <h2 className="text-base font-bold text-white">Sign-off Workflow Guide</h2>
              </div>
              <button
                onClick={() => setOpen(false)}
                className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white transition-colors"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Legend */}
            <div className="px-6 py-3 bg-gray-50 border-b border-gray-100 flex items-center gap-4 flex-shrink-0">
              <span className="text-xs text-gray-400 font-medium">Sign-off by:</span>
              {[
                { label: "Rachel",    role: "rachel"   },
                { label: "Designer",  role: "designer" },
                { label: "Requester", role: "requester"},
              ].map(({ label, role }) => (
                <span key={role} className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${ROLE_CFG[role as keyof typeof ROLE_CFG].badge}`}>
                  {label}
                </span>
              ))}
            </div>

            {/* Steps — scrollable */}
            <div className="overflow-y-auto flex-1 px-6 py-4">
              <div className="space-y-0">
                {STAGES.map((stage, i) => {
                  const cfg = ROLE_CFG[stage.role]
                  const isLast = i === STAGES.length - 1
                  return (
                    <div key={stage.name} className="flex gap-4">
                      {/* Timeline column */}
                      <div className="flex flex-col items-center flex-shrink-0 w-6">
                        <div className={`w-3 h-3 rounded-full flex-shrink-0 mt-1 ring-2 ring-white ${cfg.dot}`} />
                        {!isLast && <div className={`w-0.5 flex-1 mt-1 mb-0 min-h-[24px] ${cfg.connector}`} />}
                      </div>

                      {/* Content */}
                      <div className={`pb-5 flex-1 ${isLast ? "" : ""}`}>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-xs font-bold text-gray-800 uppercase tracking-wide">{stage.name}</span>
                          <span className={`text-xs font-semibold px-1.5 py-0.5 rounded-full border ${cfg.badge}`}>
                            {stage.who}
                          </span>
                          {stage.role === "released" && (
                            <span className="text-xs text-green-600 font-bold">✓ Complete</span>
                          )}
                        </div>
                        <p className="text-xs text-gray-500 leading-relaxed">{stage.description}</p>
                        {stage.branches && (
                          <div className="mt-2 space-y-1">
                            {stage.branches.map(b => (
                              <div key={b.outcome} className="flex items-start gap-1.5 text-xs">
                                <span className={`font-bold flex-shrink-0 mt-0.5 ${b.style}`}>{b.arrow}</span>
                                <span className="text-gray-400">
                                  <span className={`font-semibold ${b.style}`}>{b.outcome}</span>
                                  {" → "}
                                  {b.next}
                                </span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Footer */}
            <div className="border-t border-gray-100 px-6 py-3 flex items-center justify-between bg-gray-50 flex-shrink-0">
              <p className="text-xs text-gray-400">Requesters can track progress on their jobs in the dashboard.</p>
              <button
                onClick={() => setOpen(false)}
                className="text-xs font-semibold text-white bg-green-600 hover:bg-green-700 px-4 py-2 rounded-xl transition-colors"
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
