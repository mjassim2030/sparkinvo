"use client"

import React, { useEffect } from "react"
import { useRouter } from "next/navigation"

import { LanguageProvider, useLanguage } from "@/lib/language-context"
import { AuthProvider, useAuth } from "@/lib/auth-context"
import { Sidebar } from "@/components/sidebar"
import { cn } from "@/lib/utils"

function AuthenticatedContent({ children }: { children: React.ReactNode }) {
  const { dir } = useLanguage()
  const { isAuthenticated, isLoading } = useAuth()
  const router = useRouter()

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
      <Sidebar />
      <main className={cn(
        "min-h-screen transition-all duration-300",
        dir === "rtl" ? "mr-64" : "ml-64"
      )}>
        <div className="p-8">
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
