"use client"

import React from "react"

import { LanguageProvider, useLanguage } from "@/lib/language-context"
import { cn } from "@/lib/utils"

function RequestContent({ children }: { children: React.ReactNode }) {
  const { dir } = useLanguage()
  
  return (
    <div className={cn("min-h-screen bg-background", dir === "rtl" && "rtl")} dir={dir}>
      {children}
    </div>
  )
}

export default function RequestLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <LanguageProvider>
      <RequestContent>{children}</RequestContent>
    </LanguageProvider>
  )
}
