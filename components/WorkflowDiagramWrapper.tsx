"use client"
import dynamic from "next/dynamic"

const WorkflowDiagram = dynamic(() => import("./WorkflowDiagram"), {
  ssr: false,
  loading: () => (
    <div className="h-[820px] w-full rounded-2xl border border-gray-100 bg-gray-50 flex items-center justify-center">
      <span className="text-sm text-gray-400">Loading workflow…</span>
    </div>
  ),
})

export default WorkflowDiagram
