"use client"
import Link from "next/link"
import Image from "next/image"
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

const AVATAR_COLOURS = ["bg-green-700", "bg-blue-600", "bg-violet-600", "bg-amber-600", "bg-rose-600"]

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
    <nav id="tour-navbar" className="bg-green-400 px-5 h-13 flex items-center justify-between flex-shrink-0">
      {/* Left: logo + navigation */}
      <div className="flex items-center gap-6 h-full">
        <Link href="/dashboard" className="flex items-center gap-3 flex-shrink-0 py-2">
          <Image
            src="https://shoofdirect.co.nz/media/logo/websites/3/Shoof_Master_Logo_Stone_and_Green_1.webp"
            alt="Shoof"
            width={72}
            height={44}
            className="object-contain brightness-0 invert"
            priority
          />
          <div className="border-l border-white/30 pl-3 leading-none">
            <div className="text-xs font-bold text-white uppercase tracking-widest">Marketing</div>
            <div className="text-xs text-white/60 mt-0.5 tracking-wide">Job Management</div>
          </div>
        </Link>

        <div className="flex items-center h-full">
          {links.map(l => {
            const isActive = pathname === l.href || (l.href !== "/dashboard" && pathname.startsWith(l.href))
            return (
              <Link
                key={l.href}
                href={l.href}
                className={`h-full px-4 flex items-center text-xs font-bold uppercase tracking-widest transition-colors border-b-2 ${
                  isActive
                    ? "text-white border-white bg-black/10"
                    : "text-white/80 border-transparent hover:text-white hover:bg-black/10"
                }`}
              >
                {l.label}
              </Link>
            )
          })}
        </div>
      </div>

      {/* Right: user info + sign out */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2.5">
          <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0 ring-2 ring-white/30 ${avatarBg(userName)}`}>
            {initials(userName)}
          </div>
          <div className="leading-none">
            <div className="text-xs font-semibold text-white">{userName}</div>
            <span className="text-xs px-1.5 py-0.5 rounded-full font-medium mt-0.5 inline-block bg-white/20 text-white">
              {ROLE_LABELS[role] ?? role}
            </span>
          </div>
        </div>
        <div className="w-px h-5 bg-white/25 mx-1" />
        <button
          onClick={() => signOut({ callbackUrl: "/login" })}
          className="text-xs font-semibold uppercase tracking-widest text-white/70 hover:text-white transition-colors"
        >
          Sign out
        </button>
      </div>
    </nav>
  )
}
