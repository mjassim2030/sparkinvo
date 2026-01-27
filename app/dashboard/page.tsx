"use client"

import { useEffect, useMemo, useState } from "react"
import { useLanguage } from "@/lib/language-context"
import { useAuth } from "@/lib/auth-context"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  DollarSign,
  Clock,
  CheckCircle,
  TrendingDown,
  FileText,
  Receipt,
  Wallet,
  BarChart3,
  ArrowUpRight,
  ArrowDownRight,
} from "lucide-react"
import Link from "next/link"
import type { Expense, Invoice, Quotation } from "@/lib/data-store"
import { formatCurrency } from "@/lib/data-store"
import { subscribeExpenses, subscribeInvoices, subscribeQuotations } from "@/lib/firestore-store"

export default function DashboardPage() {
  const { t, language, dir } = useLanguage()
  const { user } = useAuth()
  const [invoices, setInvoices] = useState<Invoice[]>([])
  const [quotations, setQuotations] = useState<Quotation[]>([])
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [dataError, setDataError] = useState<string | null>(null)

  useEffect(() => {
    if (!user) return
    let unsubscribeInvoices: (() => void) | undefined
    let unsubscribeQuotations: (() => void) | undefined
    let unsubscribeExpenses: (() => void) | undefined

    try {
      unsubscribeInvoices = subscribeInvoices(user.id, setInvoices, (error) => setDataError(error.message))
      unsubscribeQuotations = subscribeQuotations(user.id, setQuotations, (error) => setDataError(error.message))
      unsubscribeExpenses = subscribeExpenses(user.id, setExpenses, (error) => setDataError(error.message))
    } catch (error) {
      setDataError((error as Error).message)
    }

    return () => {
      unsubscribeInvoices?.()
      unsubscribeQuotations?.()
      unsubscribeExpenses?.()
    }
  }, [user])

  // Calculate stats
  const totalRevenue = invoices.reduce((sum, inv) => {
    if (inv.status === "cancelled" || inv.status === "draft") return sum
    if (inv.status === "paid") return sum + inv.total
    return sum + (inv.amountPaid || 0)
  }, 0)

  const pendingInvoices = invoices.filter((inv) => ["pending", "overdue", "partially_paid"].includes(inv.status))
  const pendingAmount = pendingInvoices.reduce((sum, inv) => sum + (inv.balance ?? inv.total), 0)

  const paidInvoices = invoices.filter((inv) => inv.status === "paid")

  const totalExpenses = expenses.reduce((sum, exp) => sum + exp.amount, 0)

  const stats = [
    {
      title: t("dashboard.totalRevenue"),
      value: formatCurrency(totalRevenue, language),
      icon: DollarSign,
      trend: "+12.5%",
      trendUp: true,
      color: "text-emerald-500",
      bgColor: "bg-emerald-500/10",
    },
    {
      title: t("dashboard.pendingInvoices"),
      value: formatCurrency(pendingAmount, language),
      subtitle: `${pendingInvoices.length} ${language === "ar" ? "فواتير" : "invoices"}`,
      icon: Clock,
      color: "text-amber-500",
      bgColor: "bg-amber-500/10",
    },
    {
      title: t("dashboard.paidInvoices"),
      value: paidInvoices.length.toString(),
      icon: CheckCircle,
      trend: "+8.2%",
      trendUp: true,
      color: "text-primary",
      bgColor: "bg-primary/10",
    },
    {
      title: t("dashboard.totalExpenses"),
      value: formatCurrency(totalExpenses, language),
      icon: TrendingDown,
      trend: "-3.1%",
      trendUp: false,
      color: "text-rose-500",
      bgColor: "bg-rose-500/10",
    },
  ]

  const quickActions = [
    { title: t("dashboard.createQuotation"), href: "/dashboard/quotations/new", icon: FileText },
    { title: t("dashboard.createInvoice"), href: "/dashboard/invoices/new", icon: Receipt },
    { title: t("dashboard.addExpense"), href: "/dashboard/expenses/new", icon: Wallet },
    { title: t("dashboard.viewReports"), href: "/dashboard/reports", icon: BarChart3 },
  ]

  const recentQuotations = useMemo(() => quotations.slice(0, 3), [quotations])
  const recentInvoices = useMemo(() => invoices.slice(0, 4), [invoices])

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          {t("dashboard.title")}
        </h1>
        <p className="text-muted-foreground mt-1">
          {t("dashboard.welcome")}, <span className="font-medium text-foreground">{user?.name || "User"}</span>
        </p>
      </div>
      {dataError && (
        <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
          {dataError}
        </div>
      )}

      {/* Stats Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.title} className="relative overflow-hidden">
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">{stat.title}</p>
                  <p className="text-2xl font-bold tracking-tight">{stat.value}</p>
                  {stat.subtitle && (
                    <p className="text-xs text-muted-foreground">{stat.subtitle}</p>
                  )}
                  {stat.trend && (
                    <div className="flex items-center gap-1">
                      {stat.trendUp ? (
                        <ArrowUpRight className="w-4 h-4 text-emerald-500" />
                      ) : (
                        <ArrowDownRight className="w-4 h-4 text-rose-500" />
                      )}
                      <span className={stat.trendUp ? "text-emerald-500 text-sm" : "text-rose-500 text-sm"}>
                        {stat.trend}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {language === "ar" ? "من الشهر الماضي" : "from last month"}
                      </span>
                    </div>
                  )}
                </div>
                <div className={`p-3 rounded-xl ${stat.bgColor}`}>
                  <stat.icon className={`w-6 h-6 ${stat.color}`} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Quick Actions */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="text-lg">{t("dashboard.quickActions")}</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3">
            {quickActions.map((action) => (
              <Link key={action.href} href={action.href}>
                <Button
                  variant="outline"
                  className="w-full justify-start gap-3 h-12 hover:bg-primary hover:text-primary-foreground transition-colors bg-transparent"
                >
                  <action.icon className="w-5 h-5" />
                  {action.title}
                </Button>
              </Link>
            ))}
          </CardContent>
        </Card>

        {/* Recent Quotations */}
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg">{t("quotations.title")}</CardTitle>
            <Link href="/dashboard/quotations">
              <Button variant="ghost" size="sm" className="gap-1">
                {t("common.view")} {language === "ar" ? "الكل" : "all"}
                <ArrowUpRight className="w-4 h-4" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentQuotations.map((quotation) => (
                <div
                  key={quotation.id}
                  className="flex items-center justify-between p-4 rounded-lg bg-muted/50 hover:bg-muted transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                      <FileText className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium">{quotation.number}</p>
                      <p className="text-sm text-muted-foreground">{quotation.client.name}</p>
                    </div>
                  </div>
                  <div className={`text-${dir === "rtl" ? "left" : "right"}`}>
                    <p className="font-semibold">{formatCurrency(quotation.total, language)}</p>
                    <Badge
                      variant={
                        quotation.status === "accepted"
                          ? "default"
                          : quotation.status === "sent"
                            ? "secondary"
                            : "outline"
                      }
                      className="mt-1"
                    >
                      {t(`quotations.${quotation.status}`)}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Invoices */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg">{t("invoices.title")}</CardTitle>
          <Link href="/dashboard/invoices">
            <Button variant="ghost" size="sm" className="gap-1">
              {t("common.view")} {language === "ar" ? "الكل" : "all"}
              <ArrowUpRight className="w-4 h-4" />
            </Button>
          </Link>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className={`pb-3 text-${dir === "rtl" ? "right" : "left"} text-sm font-medium text-muted-foreground`}>
                    {t("invoices.invoiceNumber")}
                  </th>
                  <th className={`pb-3 text-${dir === "rtl" ? "right" : "left"} text-sm font-medium text-muted-foreground`}>
                    {t("invoices.client")}
                  </th>
                  <th className={`pb-3 text-${dir === "rtl" ? "right" : "left"} text-sm font-medium text-muted-foreground`}>
                    {t("invoices.dueDate")}
                  </th>
                  <th className={`pb-3 text-${dir === "rtl" ? "right" : "left"} text-sm font-medium text-muted-foreground`}>
                    {t("invoices.amount")}
                  </th>
                  <th className={`pb-3 text-${dir === "rtl" ? "right" : "left"} text-sm font-medium text-muted-foreground`}>
                    {t("invoices.status")}
                  </th>
                </tr>
              </thead>
              <tbody>
                {recentInvoices.map((invoice) => (
                  <tr key={invoice.id} className="border-b border-border last:border-0 hover:bg-muted/50">
                    <td className="py-4 font-medium">{invoice.number}</td>
                    <td className="py-4 text-muted-foreground">{invoice.client.name}</td>
                    <td className="py-4 text-muted-foreground">{invoice.dueDate}</td>
                    <td className="py-4 font-semibold">{formatCurrency(invoice.total, language)}</td>
                    <td className="py-4">
                      <Badge
                        variant={
                          invoice.status === "paid"
                            ? "default"
                            : invoice.status === "pending"
                              ? "secondary"
                              : invoice.status === "overdue"
                                ? "destructive"
                                : "outline"
                        }
                      >
                        {t(`invoices.${invoice.status}`)}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
