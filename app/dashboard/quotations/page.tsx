"use client"

import { useEffect, useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { useLanguage } from "@/lib/language-context"
import { useAuth } from "@/lib/auth-context"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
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
  Send,
  FileDown,
  ArrowRightLeft,
  FileText,
} from "lucide-react"
import Link from "next/link"
import { type Quotation, formatCurrency, formatDate } from "@/lib/data-store"
import { deleteQuotation, subscribeQuotations, updateQuotation } from "@/lib/firestore-store"
import { buildQuotationPrintHtml, openPrintWindow } from "@/lib/print"

export default function QuotationsPage() {
  const { t, language, dir } = useLanguage()
  const { user } = useAuth()
  const router = useRouter()
  const [quotations, setQuotations] = useState<Quotation[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [deleteDialog, setDeleteDialog] = useState<{ open: boolean; quotation: Quotation | null }>({
    open: false,
    quotation: null,
  })
  const [previewDialog, setPreviewDialog] = useState<{ open: boolean; quotation: Quotation | null }>({
    open: false,
    quotation: null,
  })
  const [dataError, setDataError] = useState<string | null>(null)

  useEffect(() => {
    if (!user) return
    let unsubscribe: (() => void) | undefined
    try {
      unsubscribe = subscribeQuotations(user.id, setQuotations, (error) => setDataError(error.message))
    } catch (error) {
      setDataError((error as Error).message)
    }
    return () => unsubscribe?.()
  }, [user])

  const filteredQuotations = useMemo(
    () =>
      quotations.filter((q) => {
        const matchesSearch =
          q.number.toLowerCase().includes(searchQuery.toLowerCase()) ||
          q.client.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          q.client.company?.toLowerCase().includes(searchQuery.toLowerCase())
        const matchesStatus = statusFilter === "all" || q.status === statusFilter
        return matchesSearch && matchesStatus
      }),
    [quotations, searchQuery, statusFilter]
  )

  const handleDelete = async (quotation: Quotation) => {
    if (!user) return
    await deleteQuotation(user.id, quotation.id)
    setDeleteDialog({ open: false, quotation: null })
  }

  const handleSend = async (quotation: Quotation) => {
    if (!user) return
    await updateQuotation(user.id, quotation.id, { status: "sent" })
  }

  const handleDownload = (quotation: Quotation) => {
    const html = buildQuotationPrintHtml(
      quotation,
      {
        title: language === "ar" ? "عرض سعر" : "Quotation",
        logoUrl: "/logo.png",
        numberLabel: language === "ar" ? "رقم العرض" : "Quotation #",
        clientLabel: t("quotations.client"),
        dateLabel: t("quotations.date"),
        validUntilLabel: t("quotations.validUntil"),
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
    openPrintWindow(html, quotation.number)
  }

  const getStatusColor = (status: Quotation["status"]) => {
    switch (status) {
      case "draft":
        return "outline"
      case "sent":
        return "secondary"
      case "accepted":
        return "default"
      case "rejected":
        return "destructive"
      case "expired":
        return "outline"
      default:
        return "outline"
    }
  }

  const statusOptions = [
    { value: "all", label: t("common.all") },
    { value: "draft", label: t("quotations.draft") },
    { value: "sent", label: t("quotations.sent") },
    { value: "accepted", label: t("quotations.accepted") },
    { value: "rejected", label: t("quotations.rejected") },
    { value: "expired", label: t("quotations.expired") },
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{t("quotations.title")}</h1>
          <p className="text-muted-foreground mt-1">
            {language === "ar"
              ? `${filteredQuotations.length} عرض سعر`
              : `${filteredQuotations.length} quotations`}
          </p>
        </div>
        <Link href="/dashboard/quotations/new">
          <Button className="gap-2">
            <Plus className="w-4 h-4" />
            {t("quotations.new")}
          </Button>
        </Link>
      </div>
      {dataError && (
        <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
          {dataError}
        </div>
      )}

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
                <SelectValue placeholder={t("quotations.status")} />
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

      {/* Quotations List */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border bg-muted/50">
                  <th className={`px-6 py-4 text-${dir === "rtl" ? "right" : "left"} text-sm font-medium text-muted-foreground`}>
                    {t("quotations.client")}
                  </th>
                  <th className={`px-6 py-4 text-${dir === "rtl" ? "right" : "left"} text-sm font-medium text-muted-foreground`}>
                    {t("quotations.date")}
                  </th>
                  <th className={`px-6 py-4 text-${dir === "rtl" ? "right" : "left"} text-sm font-medium text-muted-foreground`}>
                    {t("quotations.validUntil")}
                  </th>
                  <th className={`px-6 py-4 text-${dir === "rtl" ? "right" : "left"} text-sm font-medium text-muted-foreground`}>
                    {t("quotations.amount")}
                  </th>
                  <th className={`px-6 py-4 text-${dir === "rtl" ? "right" : "left"} text-sm font-medium text-muted-foreground`}>
                    {t("quotations.status")}
                  </th>
                  <th className={`px-6 py-4 text-${dir === "rtl" ? "right" : "left"} text-sm font-medium text-muted-foreground`}>
                    {t("quotations.actions")}
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredQuotations.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-muted-foreground">
                      <FileText className="w-12 h-12 mx-auto mb-4 opacity-50" />
                      <p>{t("common.noData")}</p>
                    </td>
                  </tr>
                ) : (
                  filteredQuotations.map((quotation) => (
                    <tr
                      key={quotation.id}
                      className="border-b border-border last:border-0 hover:bg-muted/50 transition-colors cursor-pointer"
                      onClick={() => router.push(`/dashboard/quotations/${quotation.id}/edit`)}
                    >
                      <td className="px-6 py-4">
                        <div>
                          <p className="font-medium">{quotation.client.name}</p>
                          <p className="text-sm text-muted-foreground">{quotation.number}</p>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-muted-foreground">
                        {formatDate(quotation.date, language)}
                      </td>
                      <td className="px-6 py-4 text-muted-foreground">
                        {formatDate(quotation.validUntil, language)}
                      </td>
                      <td className="px-6 py-4 font-semibold">
                        {formatCurrency(quotation.total, language)}
                      </td>
                      <td className="px-6 py-4">
                        <Badge variant={getStatusColor(quotation.status)}>
                          {t(`quotations.${quotation.status}`)}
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
                            <DropdownMenuItem onClick={() => setPreviewDialog({ open: true, quotation })}>
                              <Eye className="w-4 h-4 mr-2" />
                              {t("quotations.preview")}
                            </DropdownMenuItem>
                            <DropdownMenuItem asChild>
                              <Link href={`/dashboard/quotations/${quotation.id}/edit`}>
                                <Edit className="w-4 h-4 mr-2" />
                                {t("quotations.edit")}
                              </Link>
                            </DropdownMenuItem>
                            {quotation.status === "draft" && (
                              <DropdownMenuItem onClick={() => handleSend(quotation)}>
                                <Send className="w-4 h-4 mr-2" />
                                {t("quotations.send")}
                              </DropdownMenuItem>
                            )}
                            <DropdownMenuItem onClick={() => handleDownload(quotation)}>
                              <FileDown className="w-4 h-4 mr-2" />
                              {t("quotations.download")}
                            </DropdownMenuItem>
                            {quotation.status !== "rejected" && (
                              <DropdownMenuItem asChild>
                                <Link href={`/dashboard/invoices/new?quotation=${quotation.id}`}>
                                  <ArrowRightLeft className="w-4 h-4 mr-2" />
                                  {t("quotations.convertToInvoice")}
                                </Link>
                              </DropdownMenuItem>
                            )}
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              className="text-destructive"
                              onClick={() => setDeleteDialog({ open: true, quotation })}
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
      <Dialog open={deleteDialog.open} onOpenChange={(open) => setDeleteDialog({ open, quotation: null })}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("common.confirm")}</DialogTitle>
            <DialogDescription>
              {language === "ar"
                ? `هل أنت متأكد من حذف عرض السعر ${deleteDialog.quotation?.number}؟`
                : `Are you sure you want to delete quotation ${deleteDialog.quotation?.number}?`}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setDeleteDialog({ open: false, quotation: null })}>
              {t("common.cancel")}
            </Button>
            <Button variant="destructive" onClick={() => deleteDialog.quotation && handleDelete(deleteDialog.quotation)}>
              {t("common.delete")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Preview Dialog */}
      <Dialog open={previewDialog.open} onOpenChange={(open) => setPreviewDialog({ open, quotation: null })}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          {previewDialog.quotation && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center">
                    <FileText className="w-5 h-5 text-primary-foreground" />
                  </div>
                  {previewDialog.quotation.number}
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-6 py-4">
                {/* Client Info */}
                <div className="grid grid-cols-2 gap-6 p-4 bg-muted/50 rounded-lg">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">{t("quotations.client")}</p>
                    <p className="font-medium">{previewDialog.quotation.client.name}</p>
                    <p className="text-sm text-muted-foreground">{previewDialog.quotation.client.company}</p>
                    <p className="text-sm text-muted-foreground">{previewDialog.quotation.client.email}</p>
                  </div>
                  <div className={dir === "rtl" ? "text-left" : "text-right"}>
                    <p className="text-sm text-muted-foreground mb-1">{t("quotations.date")}</p>
                    <p className="font-medium">{formatDate(previewDialog.quotation.date, language)}</p>
                    <p className="text-sm text-muted-foreground mt-2">{t("quotations.validUntil")}</p>
                    <p className="font-medium">{formatDate(previewDialog.quotation.validUntil, language)}</p>
                  </div>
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
                      {previewDialog.quotation.items.map((item) => (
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
                    <span>{formatCurrency(previewDialog.quotation.subtotal, language)}</span>
                  </div>
                  {previewDialog.quotation.discount > 0 && (
                    <div className="flex justify-between text-emerald-600">
                      <span>{t("common.discount")}</span>
                      <span>-{formatCurrency(previewDialog.quotation.discount, language)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-lg font-bold pt-2 border-t border-border">
                    <span>{t("common.total")}</span>
                    <span>{formatCurrency(previewDialog.quotation.total, language)}</span>
                  </div>
                </div>

                {/* Notes */}
                {previewDialog.quotation.notes && (
                  <div className="p-4 bg-muted/50 rounded-lg">
                    <p className="text-sm text-muted-foreground mb-1">{t("common.notes")}</p>
                    <p>{previewDialog.quotation.notes}</p>
                  </div>
                )}
              </div>
              <DialogFooter className="gap-2">
                <Button variant="outline" onClick={() => setPreviewDialog({ open: false, quotation: null })}>
                  {t("common.cancel")}
                </Button>
                <Button onClick={() => handleDownload(previewDialog.quotation!)}>
                  <FileDown className="w-4 h-4 mr-2" />
                  {t("quotations.download")}
                </Button>
                {previewDialog.quotation.status !== "rejected" && (
                  <Link href={`/dashboard/invoices/new?quotation=${previewDialog.quotation.id}`}>
                    <Button>
                      <ArrowRightLeft className="w-4 h-4 mr-2" />
                      {t("quotations.convertToInvoice")}
                    </Button>
                  </Link>
                )}
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
