"use client"
import { useState } from "react"
import { signIn } from "next-auth/react"
import { useRouter } from "next/navigation"
import Image from "next/image"

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail]       = useState("")
  const [password, setPassword] = useState("")
  const [error, setError]       = useState("")
  const [loading, setLoading]   = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError("")
    const res = await signIn("credentials", { email, password, redirect: false })
    setLoading(false)
    if (res?.error) setError("Invalid email or password")
    else router.push("/dashboard")
  }

  return (
    <div className="min-h-screen flex">

      {/* Left: branded panel */}
      <div className="hidden lg:flex flex-col justify-between w-[420px] flex-shrink-0 bg-green-800 p-10 text-white">
        <div>
          <div className="mb-14">
            <Image
              src="https://shoofdirect.co.nz/media/logo/websites/3/Shoof_Master_Logo_Stone_and_Green_1.webp"
              alt="Shoof"
              width={120}
              height={72}
              className="object-contain brightness-0 invert"
              priority
            />
            <div className="text-green-200 text-sm mt-3 font-medium tracking-wide uppercase">Marketing · Job Management</div>
          </div>
          <h2 className="text-3xl font-bold leading-snug mb-4">
            Marketing requests,<br />organised.
          </h2>
          <p className="text-green-200 text-sm leading-relaxed">
            Submit, track and approve marketing jobs from proposal through to production — all in one place.
          </p>
        </div>

        <div className="space-y-4">
          {[
            { icon: "📋", text: "Submit proposals with structured creative briefs" },
            { icon: "🔍", text: "Rachel reviews commercial viability before work starts" },
            { icon: "🎨", text: "Design, peer review and production pipeline" },
            { icon: "🚀", text: "Track every job from idea to release" },
          ].map(f => (
            <div key={f.text} className="flex items-start gap-3">
              <span className="text-base flex-shrink-0 mt-0.5">{f.icon}</span>
              <span className="text-sm text-green-100 leading-snug">{f.text}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Right: form panel */}
      <div className="flex-1 flex flex-col items-center justify-center bg-gray-50 p-8">
        <div className="w-full max-w-sm">

          {/* Mobile logo */}
          <div className="mb-8 lg:hidden">
            <Image
              src="https://shoofdirect.co.nz/media/logo/websites/3/Shoof_Master_Logo_Stone_and_Green_1.webp"
              alt="Shoof"
              width={90}
              height={54}
              className="object-contain"
              priority
            />
          </div>

          <div className="mb-8">
            <h1 className="text-2xl font-bold text-gray-900">Sign in</h1>
            <p className="text-sm text-gray-500 mt-1">Access your marketing workspace</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Email address</label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                autoComplete="email"
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition"
                placeholder="you@shoof.co.nz"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Password</label>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
                autoComplete="current-password"
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition"
                placeholder="••••••••"
              />
            </div>
            {error && (
              <div className="bg-red-50 border border-red-100 rounded-xl px-4 py-3">
                <p className="text-red-600 text-sm">{error}</p>
              </div>
            )}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-green-600 text-white rounded-xl py-2.5 text-sm font-semibold hover:bg-green-700 disabled:opacity-50 transition-colors"
            >
              {loading ? "Signing in…" : "Sign in"}
            </button>
          </form>

          <p className="text-xs text-center text-gray-400 mt-10">
            Shoof New Zealand · Internal use only
          </p>
        </div>
      </div>
    </div>
  )
}
