"use client"

import React, { useEffect, useState } from "react"
import { useRouter } from "next/navigation"

import { LanguageProvider, useLanguage } from "@/lib/language-context"
import { AuthProvider, useAuth } from "@/lib/auth-context"
import { Sidebar } from "@/components/sidebar"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Menu, X } from "lucide-react"

function AuthenticatedContent({ children }: { children: React.ReactNode }) {
  const { dir } = useLanguage()
  const { isAuthenticated, isLoading } = useAuth()
  const router = useRouter()
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push("/login")
    }
  }, [isLoading, isAuthenticated, router])

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
          <p className="text-muted-foreground text-sm">Loading...</p>
        </div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return null
  }
  
  return (
    <div className={cn("min-h-screen bg-background", dir === "rtl" && "rtl")} dir={dir}>
      <Sidebar mobileOpen={mobileOpen} onMobileClose={() => setMobileOpen(false)} />
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-border bg-card/80 px-4 py-3 backdrop-blur sm:hidden">
        <div className="flex items-center gap-2">
          <img src="/logo.png" alt="Sparkinvo logo" className="h-7 w-7 object-contain" />
          <span className="text-sm font-semibold">Sparkinvo</span>
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </Button>
      </header>
      <main
        className={cn(
          "min-h-screen transition-all duration-300",
          dir === "rtl" ? "sm:mr-64" : "sm:ml-64"
        )}
      >
        <div className="p-4 sm:p-8">
          {children}
        </div>
      </main>
    </div>
  )
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <AuthProvider>
      <LanguageProvider>
        <AuthenticatedContent>{children}</AuthenticatedContent>
      </LanguageProvider>
    </AuthProvider>
  )
}
