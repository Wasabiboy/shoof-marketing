import { auth } from "@/auth"
import { redirect } from "next/navigation"
import NavBar from "@/components/NavBar"

export default async function PipelineLayout({ children }: { children: React.ReactNode }) {
  const session = await auth()
  if (!session?.user) redirect("/login")
  const user = session.user as { name?: string; role?: string }
  return (
    <div className="min-h-screen flex flex-col">
      <NavBar userName={user.name ?? "User"} role={user.role ?? "REQUESTER"} />
      <main className="flex-1 p-6 max-w-7xl mx-auto w-full">{children}</main>
    </div>
  )
}
