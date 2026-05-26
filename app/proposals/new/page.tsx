"use client"
import { useState } from "react"
import { useRouter } from "next/navigation"

const BRANDS = ["Shoof", "Tailwell", "Kiwi Calf", "Other"]
const CATEGORIES = ["Hoofcare", "Calving", "Dairy", "Sheep & Beef", "Animal Health", "Other"]
const MARKETS = ["New Zealand", "Australia", "UK", "Export", "Other"]
const ASSET_TYPES = ["Poster", "Flyer", "Sales Deal Sheet", "Social Post", "Video", "Website Banner", "Email (EDM)", "Off Location Display", "Catalogue", "Pull-up Banner", "Trade Show", "Other"]
const OBJECTIVE_TYPES = [
  "Increase sell-through of a specific product", "Launch a new product", "Support a promotion or price activity",
  "Drive seasonal demand", "Clear excess or slow-moving stock", "Grow a category",
  "Increase basket size", "Introduce a new system or solution", "Support a dealer / retailer initiative",
  "Improve in-store visibility", "Support field days or events", "Enable sales team with tools",
  "Educate customers on correct product use", "Promote best practice on farm",
  "Shift behaviour", "Build awareness of SHOOF brand", "Strengthen brand positioning", "Support supplier / partner brand",
]
const BUDGETS = ["Under $500", "$500–$2,000", "$2,000–$5,000", "$5,000–$10,000", "$10,000+"]
const DEPARTMENTS = ["Sales", "Marketing", "Product", "Operations", "Export", "Other"]

export default function NewProposalPage() {
  const router = useRouter()
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState("")
  const [selectedAssets, setSelectedAssets] = useState<string[]>([])
  const [priority, setPriority] = useState("")

  function toggleAsset(t: string) {
    setSelectedAssets(prev => prev.includes(t) ? prev.filter(x => x !== t) : [...prev, t])
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!priority) { setError("Please select a priority."); return }
    if (selectedAssets.length === 0) { setError("Please select at least one asset type."); return }
    setSubmitting(true)
    setError("")
    const fd = new FormData(e.currentTarget)
    const body = {
      proposalTitle: fd.get("proposalTitle"),
      brand: fd.get("brand"),
      category: fd.get("category"),
      market: fd.get("market"),
      proposalType: fd.get("proposalType"),
      department: fd.get("department"),
      campaignObjective: fd.get("campaignObjective"),
      objectiveType: fd.get("objectiveType"),
      problemStatement: fd.get("problemStatement"),
      why1: fd.get("why1"), why2: fd.get("why2"), why3: fd.get("why3"),
      why4: fd.get("why4"), why5: fd.get("why5"), rootCause: fd.get("rootCause"),
      audience: fd.get("audience"),
      activity: fd.get("activity"),
      products: fd.get("products"),
      enablers: fd.get("enablers"),
      delivery: fd.get("delivery"),
      successCriteria: fd.get("successCriteria"),
      assetDetails: fd.get("assetDetails"),
      successMeasure: fd.get("successMeasure"),
      priority,
      dateRequired: fd.get("dateRequired"),
      launchDate: fd.get("launchDate"),
      budgetBand: fd.get("budgetBand"),
      approver: fd.get("approver"),
      links: fd.get("links"),
      notes: fd.get("notes"),
      assetTypes: selectedAssets,
    }
    const res = await fetch("/api/proposals", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) })
    setSubmitting(false)
    if (res.ok) setSubmitted(true)
    else setError("Submission failed. Please try again.")
  }

  if (submitted) return (
    <div className="max-w-2xl mx-auto text-center py-20">
      <div className="text-5xl mb-4">✅</div>
      <h2 className="text-xl font-semibold text-gray-900 mb-2">Proposal submitted</h2>
      <p className="text-gray-500 text-sm mb-6">Rachel will review your request and assign a job number if approved.</p>
      <div className="flex gap-3 justify-center">
        <button onClick={() => setSubmitted(false)} className="border border-gray-200 rounded-lg px-4 py-2 text-sm hover:bg-gray-50">Submit another</button>
        <button onClick={() => router.push("/dashboard")} className="bg-green-600 text-white rounded-lg px-4 py-2 text-sm hover:bg-green-700">Back to dashboard</button>
      </div>
    </div>
  )

  const Section = ({ title, tag }: { title: string; tag?: string }) => (
    <div className="flex items-center gap-2 mt-8 mb-4 pb-2 border-b border-gray-100">
      <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">{title}</h2>
      {tag && <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">{tag}</span>}
    </div>
  )

  const Field = ({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) => (
    <div className="flex flex-col gap-1.5">
      <label className="text-sm font-medium text-gray-700">{label}{required && <span className="text-green-600 ml-0.5">*</span>}</label>
      {children}
    </div>
  )

  const inputCls = "border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 w-full"
  const textareaCls = `${inputCls} min-h-[80px] resize-y`

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-6">
        <h1 className="text-xl font-semibold text-gray-900">New Marketing Proposal</h1>
        <p className="text-sm text-gray-500 mt-1">All requests go to Rachel for commercial viability review before a job number is assigned.</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-gray-100 p-6 space-y-4">
        <Section title="Request Details" />
        <div className="grid grid-cols-2 gap-4">
          <Field label="Proposal Title" required>
            <input name="proposalTitle" required className={inputCls} placeholder="Short title for this proposal" />
          </Field>
          <Field label="Proposal Type" required>
            <select name="proposalType" required className={inputCls}>
              <option value="">Select…</option>
              <option>Artwork / Creative</option>
              <option>Event Support</option>
              <option>Campaign</option>
              <option>Digital</option>
              <option>Print</option>
              <option>Other</option>
            </select>
          </Field>
          <Field label="Brand" required>
            <select name="brand" required className={inputCls}>
              <option value="">Select…</option>
              {BRANDS.map(b => <option key={b}>{b}</option>)}
            </select>
          </Field>
          <Field label="Category">
            <select name="category" className={inputCls}>
              <option value="">Select…</option>
              {CATEGORIES.map(c => <option key={c}>{c}</option>)}
            </select>
          </Field>
          <Field label="Market / Region" required>
            <select name="market" required className={inputCls}>
              <option value="">Select…</option>
              {MARKETS.map(m => <option key={m}>{m}</option>)}
            </select>
          </Field>
          <Field label="Department">
            <select name="department" className={inputCls}>
              <option value="">Select…</option>
              {DEPARTMENTS.map(d => <option key={d}>{d}</option>)}
            </select>
          </Field>
        </div>

        <Section title="Campaign Objective" tag="Required" />
        <Field label="State the campaign objective in one sentence" required>
          <textarea name="campaignObjective" required className={textareaCls} maxLength={300} placeholder="e.g. Enable farmers to confidently trial and adopt Tailwell…" />
        </Field>
        <Field label="Primary objective type" required>
          <select name="objectiveType" required className={inputCls}>
            <option value="">Select…</option>
            {OBJECTIVE_TYPES.map(o => <option key={o}>{o}</option>)}
          </select>
        </Field>

        <Section title="Problem Statement" />
        <Field label="Describe the problem or opportunity">
          <textarea name="problemStatement" className={textareaCls} maxLength={800} placeholder="What problem are we solving?" />
        </Field>
        <details className="border border-gray-100 rounded-lg p-3">
          <summary className="text-sm font-medium text-gray-600 cursor-pointer">5 Whys Root Cause Analysis (optional)</summary>
          <div className="mt-3 space-y-3">
            {[1,2,3,4,5].map(n => (
              <Field key={n} label={`Why ${n}`}>
                <input name={`why${n}`} className={inputCls} placeholder={`Why ${n}…`} />
              </Field>
            ))}
            <Field label="Root cause (restate in one sentence)">
              <input name="rootCause" className={inputCls} placeholder="So the real problem is…" />
            </Field>
          </div>
        </details>

        <Section title="Proposal Brief" />
        <div className="grid grid-cols-2 gap-4">
          <Field label="Target audience">
            <textarea name="audience" className={textareaCls} placeholder="Who is this for?" />
          </Field>
          <Field label="Activity / execution">
            <textarea name="activity" className={textareaCls} placeholder="Describe the campaign or activity…" />
          </Field>
          <Field label="Products featured">
            <textarea name="products" className={textareaCls} placeholder="Key products or ranges…" />
          </Field>
          <Field label="Marketing enablers needed">
            <textarea name="enablers" className={textareaCls} placeholder="e.g. Flyers, samples, discount codes…" />
          </Field>
          <Field label="Delivery / how executed">
            <textarea name="delivery" className={textareaCls} placeholder="How will this be delivered?" />
          </Field>
          <Field label="Success criteria">
            <textarea name="successCriteria" className={textareaCls} placeholder="What does success look like?" />
          </Field>
        </div>

        <Section title="Asset Types" tag="Multi-select" />
        <Field label="Select all asset types required" required>
          <div className="grid grid-cols-3 gap-2">
            {ASSET_TYPES.map(t => (
              <label key={t} className={`flex items-center gap-2 border rounded-lg px-3 py-2 cursor-pointer text-sm transition-colors ${selectedAssets.includes(t) ? "border-green-500 bg-green-50 text-green-700" : "border-gray-200 hover:border-gray-300"}`}>
                <input type="checkbox" className="hidden" checked={selectedAssets.includes(t)} onChange={() => toggleAsset(t)} />
                <span className={`w-4 h-4 rounded flex items-center justify-center text-xs border ${selectedAssets.includes(t) ? "bg-green-600 border-green-600 text-white" : "border-gray-300"}`}>
                  {selectedAssets.includes(t) ? "✓" : ""}
                </span>
                {t}
              </label>
            ))}
          </div>
        </Field>
        <Field label="Asset details — size, format & channel" required>
          <textarea name="assetDetails" required className={textareaCls} maxLength={800} placeholder="List each asset with size, format, channel. One per line." />
        </Field>

        <Section title="Measurement" />
        <Field label="How will success be measured?" required>
          <textarea name="successMeasure" required className={textareaCls} maxLength={500} placeholder="e.g. 10% increase in sell-through, 500 flyers distributed at field day…" />
        </Field>

        <Section title="Priority & Timeline" />
        <div className="grid grid-cols-2 gap-4">
          <Field label="Priority" required>
            <div className="flex gap-2">
              {["Urgent", "High", "Standard"].map(p => (
                <button key={p} type="button" onClick={() => setPriority(p)}
                  className={`flex-1 py-2 text-sm rounded-lg border transition-colors ${
                    priority === p
                      ? p === "Urgent" ? "border-red-400 bg-red-50 text-red-600 font-medium"
                      : p === "High" ? "border-amber-400 bg-amber-50 text-amber-700 font-medium"
                      : "border-green-400 bg-green-50 text-green-700 font-medium"
                      : "border-gray-200 text-gray-500 hover:border-gray-300"
                  }`}>
                  {p}
                </button>
              ))}
            </div>
          </Field>
          <Field label="Estimated Budget">
            <select name="budgetBand" className={inputCls}>
              <option value="">Select…</option>
              {BUDGETS.map(b => <option key={b}>{b}</option>)}
            </select>
          </Field>
          <Field label="Date Required" required>
            <input name="dateRequired" type="date" required className={inputCls} />
          </Field>
          <Field label="In-Market / Launch Date">
            <input name="launchDate" type="date" className={inputCls} />
          </Field>
        </div>

        <Section title="Approvals & Notes" />
        <div className="grid grid-cols-2 gap-4">
          <Field label="Approved by (line manager)" required>
            <input name="approver" required className={inputCls} placeholder="Name of approver" />
          </Field>
          <Field label="Supporting links / files">
            <input name="links" className={inputCls} placeholder="Google Drive or Dropbox link" />
          </Field>
          <div className="col-span-2">
            <Field label="Additional notes">
              <textarea name="notes" className={textareaCls} maxLength={400} placeholder="Anything else the team should know?" />
            </Field>
          </div>
        </div>

        {error && <p className="text-red-500 text-sm">{error}</p>}

        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={() => router.back()} className="border border-gray-200 rounded-lg px-4 py-2 text-sm hover:bg-gray-50">
            Cancel
          </button>
          <button type="submit" disabled={submitting} className="bg-green-600 text-white rounded-lg px-6 py-2 text-sm font-medium hover:bg-green-700 disabled:opacity-50 transition-colors">
            {submitting ? "Submitting…" : "Submit Proposal"}
          </button>
        </div>
      </form>
    </div>
  )
}
