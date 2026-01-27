"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { useLanguage } from "@/lib/language-context"
import { useAuth } from "@/lib/auth-context"
import {
  LayoutDashboard,
  FileText,
  Receipt,
  CreditCard,
  Wallet,
  ClipboardList,
  Settings,
  LogOut,
  Zap,
  Globe,
  ChevronLeft,
  ChevronRight,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { useState } from "react"

const navItems = [
  { key: "nav.dashboard", href: "/dashboard", icon: LayoutDashboard },
  { key: "nav.quotations", href: "/dashboard/quotations", icon: FileText },
  { key: "nav.invoices", href: "/dashboard/invoices", icon: Receipt },
  { key: "nav.payments", href: "/dashboard/payments", icon: CreditCard },
  { key: "nav.expenses", href: "/dashboard/expenses", icon: Wallet },
  { key: "nav.serviceRequest", href: "/request", icon: ClipboardList },
]

export function Sidebar() {
  const pathname = usePathname()
  const { t, language, setLanguage, dir } = useLanguage()
  const { logout, user } = useAuth()
  const [collapsed, setCollapsed] = useState(false)

  return (
    <aside
      className={cn(
        "fixed inset-y-0 z-50 flex flex-col bg-sidebar text-sidebar-foreground border-sidebar-border transition-all duration-300",
        dir === "rtl" ? "right-0 border-l" : "left-0 border-r",
        collapsed ? "w-16" : "w-64"
      )}
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-6 border-b border-sidebar-border">
        <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-primary">
          <Zap className="w-6 h-6 text-primary-foreground" />
        </div>
        {!collapsed && (
          <div className="flex flex-col">
            <span className="text-lg font-semibold tracking-tight">Spark Flow</span>
            <span className="text-xs text-sidebar-foreground/60">Accounting</span>
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const isActive = pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href))
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                isActive
                  ? "bg-sidebar-accent text-sidebar-accent-foreground"
                  : "text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"
              )}
            >
              <item.icon className="w-5 h-5 shrink-0" />
              {!collapsed && <span>{t(item.key)}</span>}
            </Link>
          )
        })}
      </nav>

      {/* Bottom Actions */}
      <div className="px-3 py-4 space-y-2 border-t border-sidebar-border">
        {/* Language Toggle */}
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setLanguage(language === "en" ? "ar" : "en")}
          className={cn(
            "w-full justify-start gap-3 text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent/50",
            collapsed && "justify-center px-0"
          )}
        >
          <Globe className="w-5 h-5 shrink-0" />
          {!collapsed && <span>{language === "en" ? "العربية" : "English"}</span>}
        </Button>

        {/* Settings */}
        <Link
          href="/dashboard/settings"
          className={cn(
            "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground",
            collapsed && "justify-center"
          )}
        >
          <Settings className="w-5 h-5 shrink-0" />
          {!collapsed && <span>{t("nav.settings")}</span>}
        </Link>

        {/* Collapse Toggle */}
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setCollapsed(!collapsed)}
          className={cn(
            "w-full justify-start gap-3 text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent/50",
            collapsed && "justify-center px-0"
          )}
        >
          {collapsed ? (
            dir === "rtl" ? <ChevronLeft className="w-5 h-5" /> : <ChevronRight className="w-5 h-5" />
          ) : (
            dir === "rtl" ? <ChevronRight className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />
          )}
          {!collapsed && <span>{dir === "rtl" ? "طي القائمة" : "Collapse"}</span>}
        </Button>

        {/* User Info & Logout */}
        <div className="pt-2 border-t border-sidebar-border mt-2">
          {!collapsed && user && (
            <div className="px-3 py-2 mb-2">
              <p className="text-xs text-sidebar-foreground/60">{language === "ar" ? "مسجل كـ" : "Logged in as"}</p>
              <p className="text-sm font-medium text-sidebar-foreground truncate">{user.name}</p>
            </div>
          )}
          <Button
            variant="ghost"
            size="sm"
            onClick={logout}
            className={cn(
              "w-full justify-start gap-3 text-destructive/80 hover:text-destructive hover:bg-destructive/10",
              collapsed && "justify-center px-0"
            )}
          >
            <LogOut className="w-5 h-5 shrink-0" />
            {!collapsed && <span>{t("nav.logout")}</span>}
          </Button>
        </div>
      </div>
    </aside>
  )
}
