"use client"
import { driver } from "driver.js"
import "driver.js/dist/driver.css"

const STEPS = [
  {
    popover: {
      title: "Welcome to Shoof Marketing",
      description: "This is your job management hub for all marketing requests — from proposal through to production. Let's take a quick tour.",
    },
  },
  {
    element: "#tour-navbar",
    popover: {
      title: "Navigation",
      description: "Switch between Dashboard, Pipeline view, and submitting new requests. Your name and role are always shown on the right, along with a sign out link.",
      side: "bottom" as const,
      align: "start" as const,
    },
  },
  {
    element: "#tour-new-request",
    popover: {
      title: "Submit a New Request",
      description: "Click here to submit a new marketing proposal. You'll fill in a structured creative brief covering campaign objectives, audience, deliverables, asset types, and success criteria.",
      side: "bottom" as const,
      align: "end" as const,
    },
  },
  {
    element: "#tour-pipeline",
    popover: {
      title: "Pipeline View",
      description: "Reviewers and Managers can switch to a vertical stage-by-stage view of all jobs — useful for spotting bottlenecks and reviewing what's waiting at each stage.",
      side: "bottom" as const,
      align: "end" as const,
    },
  },
  {
    element: "#tour-brand-filter",
    popover: {
      title: "Brand Filter",
      description: "Filter the board by brand — Shoof, Tailwell, or Kiwi Calf. Each button shows a count of jobs for that brand. The stats and board update to show only that brand's work.",
      side: "bottom" as const,
      align: "start" as const,
    },
  },
  {
    element: "#tour-stats",
    popover: {
      title: "At a Glance",
      description: "Live stats for the current view — total jobs, how many are active, awaiting Rachel's review, in design, or flagged as urgent. These update when you apply a brand filter.",
      side: "bottom" as const,
      align: "start" as const,
    },
  },
  {
    element: "#tour-kanban",
    popover: {
      title: "Kanban Board",
      description: "Each column is a stage in the workflow — from Submitted all the way through to Released. Cards show priority (coloured dot), brand, title, market, and due date. Scroll right to see all stages.",
      side: "top" as const,
      align: "start" as const,
    },
  },
  {
    element: "#tour-first-card",
    popover: {
      title: "Job Cards",
      description: "Click any card to open the full job detail — view the creative brief, activity history, and take actions like approving, assigning a designer, requesting changes, or declining.",
      side: "right" as const,
      align: "start" as const,
    },
  },
]

export default function DashboardTour() {
  function startTour() {
    const steps = STEPS.filter(s => !s.element || document.querySelector(s.element))

    const driverObj = driver({
      showProgress: true,
      steps,
      nextBtnText: "Next →",
      prevBtnText: "← Back",
      doneBtnText: "Done",
      overlayColor: "#0f172a",
      overlayOpacity: 0.55,
      smoothScroll: true,
      allowClose: true,
    })

    driverObj.drive()
  }

  return (
    <button
      onClick={startTour}
      className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium text-gray-500 border border-gray-200 bg-white hover:bg-gray-50 hover:text-gray-700 transition-colors"
      title="Take a guided tour of the dashboard"
    >
      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
        <circle cx="12" cy="12" r="10" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 16v-4m0-4h.01" />
      </svg>
      Tour
    </button>
  )
}
