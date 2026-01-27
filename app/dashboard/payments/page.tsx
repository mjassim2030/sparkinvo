"use client"

import { useEffect, useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { useLanguage } from "@/lib/language-context"
import { useAuth } from "@/lib/auth-context"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import Link from "next/link"
import {
  Plus,
  Search,
  CreditCard,
  Banknote,
  Building2,
  FileCheck,
  TrendingUp,
  DollarSign,
  Calendar,
  MoreHorizontal,
  Edit,
  Trash2,
} from "lucide-react"
import {
  type Payment,
  type Invoice,
  formatCurrency,
  formatDate,
} from "@/lib/data-store"
import {
  createPayment,
  deletePayment,
  subscribeInvoices,
  subscribePayments,
  updateInvoice,
} from "@/lib/firestore-store"

export default function PaymentsPage() {
  const { t, language, dir } = useLanguage()
  const { user } = useAuth()
  const router = useRouter()
  const [payments, setPayments] = useState<Payment[]>([])
  const [invoices, setInvoices] = useState<Invoice[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [methodFilter, setMethodFilter] = useState<string>("all")
  const [recordDialogOpen, setRecordDialogOpen] = useState(false)
  const [deleteDialog, setDeleteDialog] = useState<{ open: boolean; payment: Payment | null }>({
    open: false,
    payment: null,
  })
  const [dataError, setDataError] = useState<string | null>(null)

  const [newPayment, setNewPayment] = useState({
    invoiceId: "",
    date: new Date().toISOString().split("T")[0],
    amount: "",
    method: "bank_transfer" as Payment["method"],
    reference: "",
    notes: "",
  })

  useEffect(() => {
    if (!user) return
    let unsubscribePayments: (() => void) | undefined
    let unsubscribeInvoices: (() => void) | undefined
    try {
      unsubscribePayments = subscribePayments(user.id, setPayments, (error) => setDataError(error.message))
      unsubscribeInvoices = subscribeInvoices(user.id, setInvoices, (error) => setDataError(error.message))
    } catch (error) {
      setDataError((error as Error).message)
    }
    return () => {
      unsubscribePayments?.()
      unsubscribeInvoices?.()
    }
  }, [user])

  const unpaidInvoices = useMemo(
    () => invoices.filter((inv) => ["pending", "overdue", "partially_paid"].includes(inv.status)),
    [invoices]
  )

  const filteredPayments = useMemo(
    () =>
      payments.filter((p) => {
        const matchesSearch =
          p.invoice.number.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.invoice.client.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.reference?.toLowerCase().includes(searchQuery.toLowerCase())
        const matchesMethod = methodFilter === "all" || p.method === methodFilter
        return matchesSearch && matchesMethod
      }),
    [payments, searchQuery, methodFilter]
  )

  const totalReceived = payments.reduce((sum, p) => sum + p.amount, 0)
  const totalPending = unpaidInvoices.reduce((sum, inv) => sum + (inv.balance ?? inv.total), 0)

  const handleRecordPayment = async () => {
    if (!user) return
    const selectedInvoice = invoices.find((inv) => inv.id === newPayment.invoiceId)
    if (!selectedInvoice) return

    const payment: Omit<Payment, "id"> = {
      invoiceId: newPayment.invoiceId,
      invoice: selectedInvoice,
      date: newPayment.date,
      amount: Number(newPayment.amount) || selectedInvoice.total,
      method: newPayment.method,
      reference: newPayment.reference || undefined,
      notes: newPayment.notes || undefined,
      createdAt: new Date().toISOString(),
    }

    await createPayment(user.id, payment)
    await updateInvoice(user.id, selectedInvoice.id, { status: "paid" })
    setRecordDialogOpen(false)
    setNewPayment({
      invoiceId: "",
      date: new Date().toISOString().split("T")[0],
      amount: "",
      method: "bank_transfer",
      reference: "",
      notes: "",
    })
  }

  const handleDelete = async (payment: Payment) => {
    if (!user) return

    // Reverse payment effect on invoice
    // Note: We need to fetch the invoice to get current balance if we want to be accurate, 
    // but we can assume 'invoices' state has it if subscribed.
    // However, invoices list might be filtered or not fully loaded if we weren't careful? 
    // We are subscribing to invoices in this page, so we have them.

    const invoice = invoices.find(i => i.id === payment.invoiceId)
    if (invoice) {
      const newPaid = (invoice.amountPaid || 0) - payment.amount
      const newBalance = invoice.total - newPaid

      let newStatus: Invoice["status"] = invoice.status
      if (newBalance >= invoice.total - 0.001) {
        newStatus = "pending" // Fully unpaid
      } else if (newBalance > 0.001) {
        newStatus = "partially_paid"
      }

      await updateInvoice(user.id, invoice.id, {
        amountPaid: newPaid,
        balance: newBalance,
        status: newStatus
      })
    }

    await deletePayment(user.id, payment.id)
    setDeleteDialog({ open: false, payment: null })
  }

  const getMethodIcon = (method: Payment["method"]) => {
    switch (method) {
      case "cash":
        return Banknote
      case "bank_transfer":
        return Building2
      case "credit_card":
        return CreditCard
      case "cheque":
        return FileCheck
      default:
        return DollarSign
    }
  }

  const methodOptions = [
    { value: "all", label: t("common.all") },
    { value: "cash", label: t("payments.cash") },
    { value: "bank_transfer", label: t("payments.bankTransfer") },
    { value: "credit_card", label: t("payments.creditCard") },
    { value: "cheque", label: t("payments.cheque") },
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{t("payments.title")}</h1>
          <p className="text-muted-foreground mt-1">
            {language === "ar"
              ? `${filteredPayments.length} دفعة مسجلة`
              : `${filteredPayments.length} payments recorded`}
          </p>
        </div>
        <Dialog open={recordDialogOpen} onOpenChange={setRecordDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="w-4 h-4" />
              {t("payments.recordPayment")}
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>{t("payments.recordPayment")}</DialogTitle>
              <DialogDescription>
                {language === "ar"
                  ? "سجل دفعة جديدة لفاتورة معلقة"
                  : "Record a new payment for a pending invoice"}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div>
                <Label>{t("payments.invoice")}</Label>
                <Select
                  value={newPayment.invoiceId}
                  onValueChange={(value) => {
                    const invoice = invoices.find((inv) => inv.id === value)
                    setNewPayment({
                      ...newPayment,
                      invoiceId: value,
                      amount: invoice?.total.toString() || "",
                    })
                  }}
                >
                  <SelectTrigger className="mt-1.5">
                    <SelectValue placeholder={language === "ar" ? "اختر فاتورة" : "Select an invoice"} />
                  </SelectTrigger>
                  <SelectContent>
                    {unpaidInvoices.map((invoice) => (
                      <SelectItem key={invoice.id} value={invoice.id}>
                        {invoice.number} - {invoice.client.name} ({formatCurrency(invoice.total, language)})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label>{t("payments.date")}</Label>
                  <Input
                    type="date"
                    value={newPayment.date}
                    onChange={(e) => setNewPayment({ ...newPayment, date: e.target.value })}
                    className="mt-1.5"
                  />
                </div>
                <div>
                  <Label>{t("payments.amount")} ({t("common.bhd")})</Label>
                  <Input
                    type="number"
                    step="0.001"
                    value={newPayment.amount}
                    onChange={(e) => setNewPayment({ ...newPayment, amount: e.target.value })}
                    className="mt-1.5"
                  />
                </div>
              </div>
              <div>
                <Label>{t("payments.method")}</Label>
                <Select
                  value={newPayment.method}
                  onValueChange={(value) => setNewPayment({ ...newPayment, method: value as Payment["method"] })}
                >
                  <SelectTrigger className="mt-1.5">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="cash">{t("payments.cash")}</SelectItem>
                    <SelectItem value="bank_transfer">{t("payments.bankTransfer")}</SelectItem>
                    <SelectItem value="credit_card">{t("payments.creditCard")}</SelectItem>
                    <SelectItem value="cheque">{t("payments.cheque")}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>{language === "ar" ? "رقم المرجع" : "Reference"} ({t("common.optional")})</Label>
                <Input
                  value={newPayment.reference}
                  onChange={(e) => setNewPayment({ ...newPayment, reference: e.target.value })}
                  placeholder={language === "ar" ? "رقم التحويل / الشيك" : "Transfer / Cheque number"}
                  className="mt-1.5"
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setRecordDialogOpen(false)}>
                {t("common.cancel")}
              </Button>
              <Button onClick={handleRecordPayment} disabled={!newPayment.invoiceId}>
                {t("common.save")}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Delete Dialog */}
      <Dialog open={deleteDialog.open} onOpenChange={(open) => setDeleteDialog({ open, payment: null })}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("common.confirm")}</DialogTitle>
            <DialogDescription>
              {language === "ar"
                ? "هل أنت متأكد من حذف هذه الدفعة؟"
                : "Are you sure you want to delete this payment?"}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setDeleteDialog({ open: false, payment: null })}>
              {t("common.cancel")}
            </Button>
            <Button variant="destructive" onClick={() => deleteDialog.payment && handleDelete(deleteDialog.payment)}>
              {t("common.delete")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      {dataError && (
        <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
          {dataError}
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2">
        <Card className="border-emerald-200 bg-emerald-50/50 dark:bg-emerald-950/20">
          <CardContent className="flex items-center justify-between p-6">
            <div>
              <p className="text-sm text-emerald-800 dark:text-emerald-200">
                {t("payments.received")}
              </p>
              <p className="text-2xl font-bold text-emerald-900 dark:text-emerald-100">
                {formatCurrency(totalReceived, language)}
              </p>
            </div>
            <div className="p-3 rounded-full bg-emerald-200/50 dark:bg-emerald-800/50">
              <TrendingUp className="w-6 h-6 text-emerald-700 dark:text-emerald-300" />
            </div>
          </CardContent>
        </Card>
        <Card className="border-amber-200 bg-amber-50/50 dark:bg-amber-950/20">
          <CardContent className="flex items-center justify-between p-6">
            <div>
              <p className="text-sm text-amber-800 dark:text-amber-200">
                {t("payments.pending")}
              </p>
              <p className="text-2xl font-bold text-amber-900 dark:text-amber-100">
                {formatCurrency(totalPending, language)}
              </p>
              <p className="text-xs text-amber-700 dark:text-amber-300 mt-1">
                {unpaidInvoices.length} {language === "ar" ? "فواتير" : "invoices"}
              </p>
            </div>
            <div className="p-3 rounded-full bg-amber-200/50 dark:bg-amber-800/50">
              <Calendar className="w-6 h-6 text-amber-700 dark:text-amber-300" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col gap-4 sm:flex-row">
            <div className="relative flex-1">
              <Search className={`absolute top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground ${dir === "rtl" ? "right-3" : "left-3"}`} />
              <Input
                placeholder={t("common.search")}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className={dir === "rtl" ? "pr-10" : "pl-10"}
              />
            </div>
            <Select value={methodFilter} onValueChange={setMethodFilter}>
              <SelectTrigger className="w-full sm:w-48">
                <SelectValue placeholder={t("payments.method")} />
              </SelectTrigger>
              <SelectContent>
                {methodOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Payments List */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border bg-muted/50">
                  <th className={`px-6 py-4 text-${dir === "rtl" ? "right" : "left"} text-sm font-medium text-muted-foreground`}>
                    {t("payments.invoice")}
                  </th>
                  <th className={`px-6 py-4 text-${dir === "rtl" ? "right" : "left"} text-sm font-medium text-muted-foreground`}>
                    {language === "ar" ? "العميل" : "Client"}
                  </th>
                  <th className={`px-6 py-4 text-${dir === "rtl" ? "right" : "left"} text-sm font-medium text-muted-foreground`}>
                    {t("payments.date")}
                  </th>
                  <th className={`px-6 py-4 text-${dir === "rtl" ? "right" : "left"} text-sm font-medium text-muted-foreground`}>
                    {t("payments.method")}
                  </th>
                  <th className={`px-6 py-4 text-${dir === "rtl" ? "right" : "left"} text-sm font-medium text-muted-foreground`}>
                    {t("payments.amount")}
                  </th>
                  <th className={`px-6 py-4 text-${dir === "rtl" ? "right" : "left"} text-sm font-medium text-muted-foreground`}>
                    {t("quotations.actions")}
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredPayments.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-muted-foreground">
                      <CreditCard className="w-12 h-12 mx-auto mb-4 opacity-50" />
                      <p>{t("common.noData")}</p>
                    </td>
                  </tr>
                ) : (
                  filteredPayments.map((payment) => {
                    const MethodIcon = getMethodIcon(payment.method)
                    return (
                      <tr
                        key={payment.id}
                        className="border-b border-border last:border-0 hover:bg-muted/50 transition-colors cursor-pointer"
                        onClick={() => router.push(`/dashboard/payments/${payment.id}/edit`)}
                      >
                        <td className="px-6 py-4">
                          <p className="font-medium">{payment.invoice.number}</p>
                          {payment.reference && (
                            <p className="text-xs text-muted-foreground">Ref: {payment.reference}</p>
                          )}
                        </td>
                        <td className="px-6 py-4 text-muted-foreground">
                          {payment.invoice.client.name}
                        </td>
                        <td className="px-6 py-4 text-muted-foreground">
                          {formatDate(payment.date, language)}
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <MethodIcon className="w-4 h-4 text-muted-foreground" />
                            <span>{t(`payments.${payment.method === "bank_transfer" ? "bankTransfer" : payment.method === "credit_card" ? "creditCard" : payment.method}`)}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 font-semibold text-emerald-600 dark:text-emerald-400">
                          +{formatCurrency(payment.amount, language)}
                        </td>
                        <td className="px-6 py-4" onClick={(e) => e.stopPropagation()}>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                                <MoreHorizontal className="w-4 h-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align={dir === "rtl" ? "start" : "end"}>
                              <DropdownMenuItem asChild>
                                <Link href={`/dashboard/payments/${payment.id}/edit`}>
                                  <Edit className="w-4 h-4 mr-2" />
                                  {t("common.edit")}
                                </Link>
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                className="text-destructive"
                                onClick={() => setDeleteDialog({ open: true, payment })}
                              >
                                <Trash2 className="w-4 h-4 mr-2" />
                                {t("common.delete")}
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </td>
                      </tr>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
