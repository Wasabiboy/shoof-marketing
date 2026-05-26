"use client"
import Link from "next/link"
import { signOut } from "next-auth/react"
import { usePathname } from "next/navigation"

type NavBarProps = {
  userName: string
  role: string
}

const ROLE_LABELS: Record<string, string> = {
  REQUESTER: "Requester",
  REVIEWER:  "Reviewer",
  DESIGNER:  "Designer",
  MANAGER:   "Manager",
}

const ROLE_COLOURS: Record<string, string> = {
  REQUESTER: "bg-blue-100 text-blue-700",
  REVIEWER:  "bg-amber-100 text-amber-700",
  DESIGNER:  "bg-purple-100 text-purple-700",
  MANAGER:   "bg-green-100 text-green-700",
}

const AVATAR_COLOURS = ["bg-green-600", "bg-blue-600", "bg-violet-600", "bg-amber-600", "bg-rose-600"]

function avatarBg(name: string) {
  return AVATAR_COLOURS[name.charCodeAt(0) % AVATAR_COLOURS.length]
}

function initials(name: string) {
  return name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase()
}

export default function NavBar({ userName, role }: NavBarProps) {
  const pathname = usePathname()

  const links = [
    { href: "/dashboard", label: "Dashboard" },
    ...(role === "REVIEWER" || role === "MANAGER" ? [{ href: "/pipeline", label: "Pipeline" }] : []),
    ...(role !== "DESIGNER" ? [{ href: "/proposals/new", label: "New Request" }] : []),
  ]

  return (
    <nav className="bg-white border-b border-gray-100 px-6 h-14 flex items-center justify-between flex-shrink-0">
      {/* Left: logo + navigation */}
      <div className="flex items-center gap-8 h-full">
        <Link href="/dashboard" className="flex items-center gap-2.5 group flex-shrink-0">
          <div className="w-8 h-8 bg-green-600 rounded-lg flex items-center justify-center group-hover:bg-green-700 transition-colors">
            <span className="text-white font-bold text-sm leading-none">S</span>
          </div>
          <div className="leading-none">
            <div className="text-sm font-semibold text-gray-900 tracking-tight">Shoof Marketing</div>
            <div className="text-xs text-gray-400 mt-0.5">Job Management</div>
          </div>
        </Link>

        <div className="flex items-center h-full">
          {links.map(l => (
            <Link
              key={l.href}
              href={l.href}
              className={`h-full px-4 flex items-center text-sm font-medium border-b-2 transition-colors ${
                pathname === l.href || (l.href !== "/dashboard" && pathname.startsWith(l.href))
                  ? "border-green-600 text-green-700"
                  : "border-transparent text-gray-500 hover:text-gray-800 hover:border-gray-200"
              }`}
            >
              {l.label}
            </Link>
          ))}
        </div>
      </div>

      {/* Right: user info + sign out */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2.5">
          <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0 ${avatarBg(userName)}`}>
            {initials(userName)}
          </div>
          <div className="leading-none">
            <div className="text-sm font-medium text-gray-800">{userName}</div>
            <span className={`text-xs px-1.5 py-0.5 rounded-full font-medium mt-0.5 inline-block ${ROLE_COLOURS[role] ?? "bg-gray-100 text-gray-600"}`}>
              {ROLE_LABELS[role] ?? role}
            </span>
          </div>
        </div>
        <div className="w-px h-5 bg-gray-200 mx-1" />
        <button
          onClick={() => signOut({ callbackUrl: "/login" })}
          className="text-sm text-gray-400 hover:text-gray-700 transition-colors"
        >
          Sign out
        </button>
      </div>
    </nav>
  )
}
