"use client"
import { ReactFlow, Background, Controls, Handle, Position, type NodeProps, type Node, type Edge } from "@xyflow/react"
import "@xyflow/react/dist/style.css"
import { useMemo } from "react"

// ─── Workflow definition ────────────────────────────────────────────────────

const MAIN_FLOW = [
  "SUBMITTED",
  "UNDER_REVIEW",
  "SCOPE_LOCKED",
  "IN_DESIGN",
  "PEER_REVIEW",
  "READY_FOR_PRODUCTION",
  "IN_QA",
  "APPROVED",
  "IN_PRODUCTION",
  "RELEASED",
] as const

const STATUS_META: Record<string, { label: string; icon: string; sub: string }> = {
  SUBMITTED:              { label: "Submitted",             icon: "📝", sub: "Proposal received" },
  UNDER_REVIEW:           { label: "Under Review",          icon: "👁",  sub: "Rachel reviewing viability" },
  DECLINED:               { label: "Declined",              icon: "✕",  sub: "Not commercially viable" },
  SCOPE_LOCKED:           { label: "Scope Locked",          icon: "🔒", sub: "Job number assigned" },
  IN_DESIGN:              { label: "In Design",             icon: "🎨", sub: "Creative draft in progress" },
  PEER_REVIEW:            { label: "Peer Review",           icon: "👥", sub: "Internal marketing review" },
  CHANGES_REQUIRED:       { label: "Changes Required",      icon: "↩",  sub: "Revisions requested" },
  READY_FOR_PRODUCTION:   { label: "Ready for Production",  icon: "✅", sub: "Approved for print/publish" },
  IN_QA:                  { label: "In QA",                 icon: "🔍", sub: "Quality assurance check" },
  APPROVED:               { label: "Approved",              icon: "👍", sub: "Final approval given" },
  IN_PRODUCTION:          { label: "In Production",         icon: "🖨",  sub: "Being printed / published" },
  RELEASED:               { label: "Released",              icon: "🚀", sub: "Live in market" },
}

// ─── Status classification ──────────────────────────────────────────────────

type NodeStatus = "current" | "completed" | "future" | "branch-active" | "branch-inactive"

function classify(nodeId: string, currentStatus: string): NodeStatus {
  if (nodeId === currentStatus) {
    if (nodeId === "DECLINED" || nodeId === "CHANGES_REQUIRED") return "branch-active"
    return "current"
  }
  if (nodeId === "DECLINED" || nodeId === "CHANGES_REQUIRED") return "branch-inactive"

  const currentIdx = MAIN_FLOW.indexOf(currentStatus as typeof MAIN_FLOW[number])
  const nodeIdx    = MAIN_FLOW.indexOf(nodeId as typeof MAIN_FLOW[number])

  if (currentIdx === -1) {
    // Current is a branch status — determine completed up-to point
    const anchor = currentStatus === "DECLINED" ? "UNDER_REVIEW" : "PEER_REVIEW"
    const anchorIdx = MAIN_FLOW.indexOf(anchor as typeof MAIN_FLOW[number])
    return nodeIdx <= anchorIdx ? "completed" : "future"
  }

  return nodeIdx < currentIdx ? "completed" : "future"
}

// ─── Custom node component ──────────────────────────────────────────────────

type WFNodeData = {
  label: string
  icon: string
  sub: string
  nodeStatus: NodeStatus
}

const THEME: Record<NodeStatus, string> = {
  current:        "bg-green-600 text-white border-green-600 shadow-lg shadow-green-200/60 ring-4 ring-green-200",
  completed:      "bg-white text-green-700 border-green-300",
  future:         "bg-white text-gray-400 border-gray-200",
  "branch-active":   "bg-red-50 text-red-700 border-red-400 ring-4 ring-red-100",
  "branch-inactive": "bg-gray-50 text-gray-400 border-gray-200",
}

function WFNode({ data }: NodeProps) {
  const d = data as WFNodeData
  return (
    <div className={`flex items-center gap-3 px-4 py-3 rounded-2xl border-2 w-56 transition-all ${THEME[d.nodeStatus]}`}>
      <Handle type="target" position={Position.Top}    style={{ opacity: 0, pointerEvents: "none" }} />
      <span className="text-xl flex-shrink-0">{d.icon}</span>
      <div className="min-w-0">
        <div className="text-sm font-semibold leading-tight truncate">{d.label}</div>
        <div className="text-xs opacity-60 mt-0.5 leading-tight">{d.sub}</div>
      </div>
      <div className="ml-auto flex-shrink-0">
        {d.nodeStatus === "completed"     && <span className="text-green-500 text-base font-bold">✓</span>}
        {d.nodeStatus === "current"       && <span className="w-2 h-2 rounded-full bg-white inline-block animate-pulse" />}
        {d.nodeStatus === "branch-active" && <span className="text-red-500 text-base font-bold">!</span>}
      </div>
      <Handle type="source" position={Position.Bottom} style={{ opacity: 0, pointerEvents: "none" }} />
    </div>
  )
}

const NODE_TYPES = { wf: WFNode }

// ─── Build nodes & edges from current status ────────────────────────────────

const GAP = 130
const MX  = 60   // main column x
const BX  = 360  // branch column x

function buildGraph(currentStatus: string): { nodes: Node[]; edges: Edge[] } {
  // Main flow nodes
  const mainNodes: Node[] = MAIN_FLOW.map((id, i) => ({
    id,
    type: "wf",
    position: { x: MX, y: i * GAP },
    data: { ...STATUS_META[id], nodeStatus: classify(id, currentStatus) },
  }))

  // Branch nodes
  const branchNodes: Node[] = [
    {
      id: "DECLINED",
      type: "wf",
      position: { x: BX, y: 1 * GAP }, // same row as UNDER_REVIEW
      data: { ...STATUS_META["DECLINED"], nodeStatus: classify("DECLINED", currentStatus) },
    },
    {
      id: "CHANGES_REQUIRED",
      type: "wf",
      position: { x: BX, y: 4.5 * GAP }, // between PEER_REVIEW and READY_FOR_PRODUCTION
      data: { ...STATUS_META["CHANGES_REQUIRED"], nodeStatus: classify("CHANGES_REQUIRED", currentStatus) },
    },
  ]

  // Edges
  const mainEdges: Edge[] = [
    { id: "e-sub-rev",  source: "SUBMITTED",            target: "UNDER_REVIEW",         type: "smoothstep", style: { stroke: "#86efac" }, label: "" },
    { id: "e-rev-scop", source: "UNDER_REVIEW",         target: "SCOPE_LOCKED",         type: "smoothstep", style: { stroke: "#86efac" }, label: "Approved" },
    { id: "e-scop-des", source: "SCOPE_LOCKED",         target: "IN_DESIGN",            type: "smoothstep", style: { stroke: "#86efac" } },
    { id: "e-des-peer", source: "IN_DESIGN",            target: "PEER_REVIEW",          type: "smoothstep", style: { stroke: "#86efac" } },
    { id: "e-peer-rdy", source: "PEER_REVIEW",          target: "READY_FOR_PRODUCTION", type: "smoothstep", style: { stroke: "#86efac" }, label: "Approved" },
    { id: "e-rdy-qa",   source: "READY_FOR_PRODUCTION", target: "IN_QA",                type: "smoothstep", style: { stroke: "#86efac" } },
    { id: "e-qa-appr",  source: "IN_QA",               target: "APPROVED",             type: "smoothstep", style: { stroke: "#86efac" } },
    { id: "e-appr-prod",source: "APPROVED",             target: "IN_PRODUCTION",        type: "smoothstep", style: { stroke: "#86efac" } },
    { id: "e-prod-rel", source: "IN_PRODUCTION",        target: "RELEASED",             type: "smoothstep", style: { stroke: "#86efac" } },
  ]

  const branchEdges: Edge[] = [
    {
      id: "e-rev-dec",
      source: "UNDER_REVIEW", target: "DECLINED",
      type: "smoothstep",
      style: { stroke: "#fca5a5" },
      label: "Declined",
      labelStyle: { fontSize: 11, fill: "#ef4444" },
    },
    {
      id: "e-peer-chg",
      source: "PEER_REVIEW", target: "CHANGES_REQUIRED",
      type: "smoothstep",
      style: { stroke: "#fbbf24", strokeDasharray: "5 4" },
      label: "Revisions",
      labelStyle: { fontSize: 11, fill: "#d97706" },
    },
    {
      id: "e-qa-chg",
      source: "IN_QA", target: "CHANGES_REQUIRED",
      type: "smoothstep",
      style: { stroke: "#fbbf24", strokeDasharray: "5 4" },
    },
    {
      id: "e-chg-des",
      source: "CHANGES_REQUIRED", target: "IN_DESIGN",
      type: "smoothstep",
      style: { stroke: "#fbbf24", strokeDasharray: "5 4" },
      label: "Loop back",
      labelStyle: { fontSize: 11, fill: "#d97706" },
    },
  ]

  return { nodes: [...mainNodes, ...branchNodes], edges: [...mainEdges, ...branchEdges] }
}

// ─── Public component ───────────────────────────────────────────────────────

export default function WorkflowDiagram({ currentStatus }: { currentStatus: string }) {
  const { nodes, edges } = useMemo(() => buildGraph(currentStatus), [currentStatus])

  return (
    <div className="h-[820px] w-full rounded-2xl border border-gray-100 overflow-hidden bg-gray-50">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={NODE_TYPES}
        fitView
        fitViewOptions={{ padding: 0.15 }}
        nodesDraggable={false}
        nodesConnectable={false}
        panOnScroll
        zoomOnScroll
        zoomOnPinch
        minZoom={0.3}
        maxZoom={1.5}
      >
        <Background color="#e5e7eb" gap={20} size={1} />
        <Controls
          showInteractive={false}
          style={{ bottom: 12, right: 12, left: "auto", top: "auto" }}
        />
      </ReactFlow>
    </div>
  )
}
