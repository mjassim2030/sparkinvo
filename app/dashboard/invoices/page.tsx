"use client"

import { useEffect, useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { useLanguage } from "@/lib/language-context"
import { useAuth } from "@/lib/auth-context"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Plus,
  Search,
  MoreHorizontal,
  Eye,
  Edit,
  Trash2,
  CheckCircle,
  Bell,
  FileDown,
  Receipt,
  Send,
} from "lucide-react"
import Link from "next/link"
import { type Invoice, formatCurrency, formatDate } from "@/lib/data-store"
import { deleteInvoice, subscribeInvoices, updateInvoice } from "@/lib/firestore-store"
import { buildInvoicePrintHtml, openPrintWindow } from "@/lib/print"
import { PaymentForm } from "@/components/payment-form"

export default function InvoicesPage() {
  const { t, language, dir } = useLanguage()
  const { user } = useAuth()
  const router = useRouter()
  const [invoices, setInvoices] = useState<Invoice[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [deleteDialog, setDeleteDialog] = useState<{ open: boolean; invoice: Invoice | null }>({
    open: false,
    invoice: null,
  })
  const [previewDialog, setPreviewDialog] = useState<{ open: boolean; invoice: Invoice | null }>({
    open: false,
    invoice: null,
  })
  const [paymentDialog, setPaymentDialog] = useState<{ open: boolean; invoice: Invoice | null }>({
    open: false,
    invoice: null,
  })
  const [dataError, setDataError] = useState<string | null>(null)

  useEffect(() => {
    if (!user) return
    let unsubscribe: (() => void) | undefined
    try {
      unsubscribe = subscribeInvoices(user.id, setInvoices, (error) => setDataError(error.message))
    } catch (error) {
      setDataError((error as Error).message)
    }
    return () => unsubscribe?.()
  }, [user])

  const filteredInvoices = useMemo(
    () =>
      invoices.filter((inv) => {
        const matchesSearch =
          inv.number.toLowerCase().includes(searchQuery.toLowerCase()) ||
          inv.client.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          inv.client.company?.toLowerCase().includes(searchQuery.toLowerCase())
        const matchesStatus = statusFilter === "all" || inv.status === statusFilter
        return matchesSearch && matchesStatus
      }),
    [invoices, searchQuery, statusFilter]
  )

  const handleDelete = async (invoice: Invoice) => {
    if (!user) return
    await deleteInvoice(user.id, invoice.id)
    setDeleteDialog({ open: false, invoice: null })
  }

  const handlePublish = async (invoice: Invoice) => {
    if (!user) return
    await updateInvoice(user.id, invoice.id, { status: "pending" })
  }

  const handleDownload = (invoice: Invoice) => {
    const html = buildInvoicePrintHtml(
      invoice,
      {
        title: language === "ar" ? "فاتورة" : "Invoice",
        logoUrl: "/logo.png",
        numberLabel: language === "ar" ? "رقم الفاتورة" : "Invoice #",
        statusLabel: t("invoices.status"),
        clientLabel: t("invoices.client"),
        issueDateLabel: t("invoices.issueDate"),
        dueDateLabel: t("invoices.dueDate"),
        itemsLabel: t("common.items"),
        descriptionLabel: language === "ar" ? "الوصف" : "Description",
        quantityLabel: t("common.quantity"),
        unitPriceLabel: t("common.unitPrice"),
        totalLabel: t("common.total"),
        subtotalLabel: t("common.subtotal"),
        discountLabel: t("common.discount"),
        notesLabel: t("common.notes"),
      },
      language
    )
    openPrintWindow(html, invoice.number)
  }

  const getStatusColor = (status: Invoice["status"]) => {
    switch (status) {
      case "draft":
        return "outline"
      case "pending":
        return "secondary"
      case "paid":
        return "default"
      case "overdue":
        return "destructive"
      case "cancelled":
        return "outline"
      default:
        return "outline"
    }
  }

  const statusOptions = [
    { value: "all", label: t("common.all") },
    { value: "draft", label: t("invoices.draft") },
    { value: "pending", label: t("invoices.pending") },
    { value: "paid", label: t("invoices.paid") },
    { value: "overdue", label: t("invoices.overdue") },
    { value: "cancelled", label: t("invoices.cancelled") },
  ]

  // Calculate summary stats
  const totalPending = filteredInvoices
    .filter((inv) => ["pending", "overdue", "partially_paid"].includes(inv.status))
    .reduce((sum, inv) => sum + (inv.balance ?? inv.total), 0)
  const totalPaid = filteredInvoices.reduce((sum, inv) => {
    if (inv.status === "cancelled" || inv.status === "draft") return sum
    if (inv.status === "paid") return sum + inv.total
    return sum + (inv.amountPaid || 0)
  }, 0)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{t("invoices.title")}</h1>
          <p className="text-muted-foreground mt-1">
            {language === "ar"
              ? `${filteredInvoices.length} فاتورة`
              : `${filteredInvoices.length} invoices`}
          </p>
        </div>
        <Link href="/dashboard/invoices/new">
          <Button className="gap-2">
            <Plus className="w-4 h-4" />
            {t("invoices.new")}
          </Button>
        </Link>
      </div>
      {dataError && (
        <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
          {dataError}
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2">
        <Card className="border-amber-200 bg-amber-50/50 dark:bg-amber-950/20">
          <CardContent className="flex items-center justify-between p-6">
            <div>
              <p className="text-sm text-amber-800 dark:text-amber-200">
                {language === "ar" ? "إجمالي المعلقة" : "Total Outstanding"}
              </p>
              <p className="text-2xl font-bold text-amber-900 dark:text-amber-100">
                {formatCurrency(totalPending, language)}
              </p>
            </div>
            <div className="p-3 rounded-full bg-amber-200/50 dark:bg-amber-800/50">
              <Receipt className="w-6 h-6 text-amber-700 dark:text-amber-300" />
            </div>
          </CardContent>
        </Card>
        <Card className="border-emerald-200 bg-emerald-50/50 dark:bg-emerald-950/20">
          <CardContent className="flex items-center justify-between p-6">
            <div>
              <p className="text-sm text-emerald-800 dark:text-emerald-200">
                {language === "ar" ? "إجمالي المدفوعة" : "Total Paid"}
              </p>
              <p className="text-2xl font-bold text-emerald-900 dark:text-emerald-100">
                {formatCurrency(totalPaid, language)}
              </p>
            </div>
            <div className="p-3 rounded-full bg-emerald-200/50 dark:bg-emerald-800/50">
              <CheckCircle className="w-6 h-6 text-emerald-700 dark:text-emerald-300" />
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
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-48">
                <SelectValue placeholder={t("invoices.status")} />
              </SelectTrigger>
              <SelectContent>
                {statusOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Invoices List */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border bg-muted/50">
                  <th className={`px-6 py-4 text-${dir === "rtl" ? "right" : "left"} text-sm font-medium text-muted-foreground`}>
                    {t("invoices.invoiceNumber")}
                  </th>
                  <th className={`px-6 py-4 text-${dir === "rtl" ? "right" : "left"} text-sm font-medium text-muted-foreground`}>
                    {t("invoices.client")}
                  </th>
                  <th className={`px-6 py-4 text-${dir === "rtl" ? "right" : "left"} text-sm font-medium text-muted-foreground`}>
                    {t("invoices.issueDate")}
                  </th>
                  <th className={`px-6 py-4 text-${dir === "rtl" ? "right" : "left"} text-sm font-medium text-muted-foreground`}>
                    {t("invoices.dueDate")}
                  </th>
                  <th className={`px-6 py-4 text-${dir === "rtl" ? "right" : "left"} text-sm font-medium text-muted-foreground`}>
                    {t("invoices.amount")}
                  </th>
                  <th className={`px-6 py-4 text-${dir === "rtl" ? "right" : "left"} text-sm font-medium text-muted-foreground`}>
                    {t("invoices.status")}
                  </th>
                  <th className={`px-6 py-4 text-${dir === "rtl" ? "right" : "left"} text-sm font-medium text-muted-foreground`}>
                    {t("quotations.actions")}
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredInvoices.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-12 text-center text-muted-foreground">
                      <Receipt className="w-12 h-12 mx-auto mb-4 opacity-50" />
                      <p>{t("common.noData")}</p>
                    </td>
                  </tr>
                ) : (
                  filteredInvoices.map((invoice) => (
                    <tr
                      key={invoice.id}
                      className="border-b border-border last:border-0 hover:bg-muted/50 transition-colors cursor-pointer"
                      onClick={() => router.push(`/dashboard/invoices/${invoice.id}/edit`)}
                    >
                      <td className="px-6 py-4 font-medium">{invoice.number}</td>
                      <td className="px-6 py-4">
                        <div>
                          <p className="font-medium">{invoice.client.name}</p>
                          <p className="text-sm text-muted-foreground">{invoice.client.company}</p>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-muted-foreground">
                        {formatDate(invoice.issueDate, language)}
                      </td>
                      <td className="px-6 py-4 text-muted-foreground">
                        {formatDate(invoice.dueDate, language)}
                      </td>
                      <td className="px-6 py-4 font-semibold">
                        {formatCurrency(invoice.total, language)}
                      </td>
                      <td className="px-6 py-4">
                        <Badge variant={getStatusColor(invoice.status)}>
                          {t(`invoices.${invoice.status}`)}
                        </Badge>
                      </td>
                      <td className="px-6 py-4" onClick={(e) => e.stopPropagation()}>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                              <MoreHorizontal className="w-4 h-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align={dir === "rtl" ? "start" : "end"}>
                            <DropdownMenuItem onClick={() => setPreviewDialog({ open: true, invoice })}>
                              <Eye className="w-4 h-4 mr-2" />
                              {t("quotations.preview")}
                            </DropdownMenuItem>
                            <DropdownMenuItem asChild>
                              <Link href={`/dashboard/invoices/${invoice.id}/edit`}>
                                <Edit className="w-4 h-4 mr-2" />
                                {t("quotations.edit")}
                              </Link>
                            </DropdownMenuItem>
                            {invoice.status === "draft" && (
                              <DropdownMenuItem onClick={() => handlePublish(invoice)}>
                                <Send className="w-4 h-4 mr-2" />
                                {language === "ar" ? "اعتماد الفاتورة" : "Publish Invoice"}
                              </DropdownMenuItem>
                            )}
                            {["draft", "pending", "overdue", "partially_paid"].includes(invoice.status) && (
                              <>
                                <DropdownMenuItem onClick={() => setPaymentDialog({ open: true, invoice })}>
                                  <CheckCircle className="w-4 h-4 mr-2" />
                                  {language === "ar" ? "تسجيل دفعة" : "Record Payment"}
                                </DropdownMenuItem>
                                <DropdownMenuItem>
                                  <Bell className="w-4 h-4 mr-2" />
                                  {t("invoices.sendReminder")}
                                </DropdownMenuItem>
                              </>
                            )}
                            <DropdownMenuItem onClick={() => handleDownload(invoice)}>
                              <FileDown className="w-4 h-4 mr-2" />
                              {t("quotations.download")}
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              className="text-destructive"
                              onClick={() => setDeleteDialog({ open: true, invoice })}
                            >
                              <Trash2 className="w-4 h-4 mr-2" />
                              {t("quotations.delete")}
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Delete Dialog */}
      <Dialog open={deleteDialog.open} onOpenChange={(open) => setDeleteDialog({ open, invoice: null })}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("common.confirm")}</DialogTitle>
            <DialogDescription>
              {language === "ar"
                ? `هل أنت متأكد من حذف الفاتورة ${deleteDialog.invoice?.number}؟`
                : `Are you sure you want to delete invoice ${deleteDialog.invoice?.number}?`}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setDeleteDialog({ open: false, invoice: null })}>
              {t("common.cancel")}
            </Button>
            <Button variant="destructive" onClick={() => deleteDialog.invoice && handleDelete(deleteDialog.invoice)}>
              {t("common.delete")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Record Payment Dialog */}
      <Dialog open={paymentDialog.open} onOpenChange={(open) => setPaymentDialog({ open, invoice: null })}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("invoices.markAsPaid")}</DialogTitle>
            <DialogDescription>
              {language === "ar"
                ? `تسجيل دفعة للفاتورة ${paymentDialog.invoice?.number}`
                : `Record payment for invoice ${paymentDialog.invoice?.number}`}
            </DialogDescription>
          </DialogHeader>
          <PaymentForm
            invoice={paymentDialog.invoice}
            onCancel={() => setPaymentDialog({ open: false, invoice: null })}
            onSuccess={() => setPaymentDialog({ open: false, invoice: null })}
          />
        </DialogContent>
      </Dialog>

      {/* Preview Dialog */}
      <Dialog open={previewDialog.open} onOpenChange={(open) => setPreviewDialog({ open, invoice: null })}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          {previewDialog.invoice && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-card flex items-center justify-center">
                    <img src="/logo.png" alt="Sparkinvo logo" className="w-7 h-7 object-contain" />
                  </div>
                  <div>
                    <span className="block">{previewDialog.invoice.number}</span>
                    <span className="text-sm font-normal text-muted-foreground">Sparkinvo</span>
                  </div>
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-6 py-4">
                {/* Client Info */}
                <div className="grid grid-cols-2 gap-6 p-4 bg-muted/50 rounded-lg">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">{t("invoices.client")}</p>
                    <p className="font-medium">{previewDialog.invoice.client.name}</p>
                    <p className="text-sm text-muted-foreground">{previewDialog.invoice.client.company}</p>
                    <p className="text-sm text-muted-foreground">{previewDialog.invoice.client.email}</p>
                  </div>
                  <div className={dir === "rtl" ? "text-left" : "text-right"}>
                    <p className="text-sm text-muted-foreground mb-1">{t("invoices.issueDate")}</p>
                    <p className="font-medium">{formatDate(previewDialog.invoice.issueDate, language)}</p>
                    <p className="text-sm text-muted-foreground mt-2">{t("invoices.dueDate")}</p>
                    <p className="font-medium">{formatDate(previewDialog.invoice.dueDate, language)}</p>
                  </div>
                </div>

                {/* Status */}
                <div className="flex items-center gap-2">
                  <span className="text-sm text-muted-foreground">{t("invoices.status")}:</span>
                  <Badge variant={getStatusColor(previewDialog.invoice.status)}>
                    {t(`invoices.${previewDialog.invoice.status}`)}
                  </Badge>
                </div>

                {/* Items */}
                <div>
                  <h4 className="font-medium mb-3">{t("common.items")}</h4>
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-border">
                        <th className={`pb-2 text-${dir === "rtl" ? "right" : "left"} text-sm font-medium text-muted-foreground`}>
                          {language === "ar" ? "الوصف" : "Description"}
                        </th>
                        <th className={`pb-2 text-${dir === "rtl" ? "right" : "left"} text-sm font-medium text-muted-foreground`}>
                          {t("common.quantity")}
                        </th>
                        <th className={`pb-2 text-${dir === "rtl" ? "right" : "left"} text-sm font-medium text-muted-foreground`}>
                          {t("common.unitPrice")}
                        </th>
                        <th className={`pb-2 text-${dir === "rtl" ? "left" : "right"} text-sm font-medium text-muted-foreground`}>
                          {t("common.total")}
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {previewDialog.invoice.items.map((item) => (
                        <tr key={item.id} className="border-b border-border last:border-0">
                          <td className="py-3">{item.description}</td>
                          <td className="py-3">{item.quantity}</td>
                          <td className="py-3">{formatCurrency(item.unitPrice, language)}</td>
                          <td className={`py-3 text-${dir === "rtl" ? "left" : "right"} font-medium`}>
                            {formatCurrency(item.total, language)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Totals */}
                <div className={`space-y-2 ${dir === "rtl" ? "text-left" : "text-right"}`}>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">{t("common.subtotal")}</span>
                    <span>{formatCurrency(previewDialog.invoice.subtotal, language)}</span>
                  </div>
                  {previewDialog.invoice.discount > 0 && (
                    <div className="flex justify-between text-emerald-600">
                      <span>{t("common.discount")}</span>
                      <span>-{formatCurrency(previewDialog.invoice.discount, language)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-lg font-bold pt-2 border-t border-border">
                    <span>{t("common.total")}</span>
                    <span>{formatCurrency(previewDialog.invoice.total, language)}</span>
                  </div>
                </div>
              </div>
              <DialogFooter className="gap-2">
                <Button variant="outline" onClick={() => setPreviewDialog({ open: false, invoice: null })}>
                  {t("common.cancel")}
                </Button>
                {["draft", "pending", "overdue", "partially_paid"].includes(previewDialog.invoice.status) && (
                  <Button
                    className="gap-2 bg-emerald-600 hover:bg-emerald-700 text-white"
                    onClick={() => {
                      setPaymentDialog({ open: true, invoice: previewDialog.invoice })
                      setPreviewDialog({ open: false, invoice: null })
                    }}
                  >
                    <CheckCircle className="w-4 h-4" />
                    {language === "ar" ? "تسجيل دفعة" : "Record Payment"}
                  </Button>
                )}
                <Button onClick={() => handleDownload(previewDialog.invoice!)}>
                  <FileDown className="w-4 h-4 mr-2" />
                  {t("quotations.download")}
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
