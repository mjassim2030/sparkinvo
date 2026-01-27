"use client"

import { useState } from "react"
import { useLanguage } from "@/lib/language-context"
import { useAuth } from "@/lib/auth-context"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { type Invoice, formatCurrency } from "@/lib/data-store"
import { createPayment, updateInvoice } from "@/lib/firestore-store"
import { CheckCircle } from "lucide-react"

interface PaymentFormProps {
    invoice: Invoice | null
    onCancel: () => void
    onSuccess: () => void
}

export function PaymentForm({ invoice, onCancel, onSuccess }: PaymentFormProps) {
    const { t, language } = useLanguage()
    const { user } = useAuth()
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)

    const [formData, setFormData] = useState({
        amount: invoice ? (invoice.total - (invoice.amountPaid || 0)).toString() : "",
        date: new Date().toISOString().split("T")[0],
        method: "bank_transfer",
        reference: "",
        notes: "",
    })

    if (!invoice) return null

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!user) return
        setLoading(true)
        setError(null)

        const amount = Number(formData.amount)
        if (!amount || amount <= 0) {
            setError(language === "ar" ? "المبلغ غير صحيح" : "Invalid amount")
            setLoading(false)
            return
        }

        try {
            // 1. Create Payment
            await createPayment(user.id, {
                invoiceId: invoice.id,
                invoice: invoice, // Note: storing fuller object might be redundant but keeping consistent with type
                date: formData.date,
                amount,
                method: formData.method as any,
                reference: formData.reference,
                notes: formData.notes,
            })

            // 2. Update Invoice
            const currentPaid = invoice.amountPaid || 0
            const newPaid = currentPaid + amount
            const newBalance = invoice.total - newPaid

            let newStatus: Invoice["status"] = invoice.status
            if (newBalance <= 0.001) { // Floating point tolerance
                newStatus = "paid"
            } else if (newPaid > 0) {
                newStatus = "partially_paid"
            }

            await updateInvoice(user.id, invoice.id, {
                amountPaid: newPaid,
                balance: newBalance,
                status: newStatus,
            })

            onSuccess()
        } catch (err) {
            setError((err as Error).message)
        } finally {
            setLoading(false)
        }
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            {/* Invoice Summary */}
            <div className="p-4 bg-muted/50 rounded-lg space-y-2">
                <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">{t("common.total")}</span>
                    <span className="font-medium">{formatCurrency(invoice.total, language)}</span>
                </div>
                <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">{language === "ar" ? "المدفوع مسبقاً" : "Already Paid"}</span>
                    <span className="font-medium">{formatCurrency(invoice.amountPaid || 0, language)}</span>
                </div>
                <div className="flex justify-between font-medium pt-2 border-t border-border">
                    <span>{language === "ar" ? "المبلغ المستحق" : "Balance Due"}</span>
                    <span>{formatCurrency(invoice.total - (invoice.amountPaid || 0), language)}</span>
                </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                    <Label>{t("invoices.amount")}</Label>
                    <Input
                        type="number"
                        step="0.001"
                        value={formData.amount}
                        onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                        className="mt-1.5"
                        required
                    />
                </div>
                <div>
                    <Label>{t("invoices.issueDate")}</Label>
                    <Input
                        type="date"
                        value={formData.date}
                        onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                        className="mt-1.5"
                        required
                    />
                </div>
                <div>
                    <Label>{language === "ar" ? "طريقة الدفع" : "Payment Method"}</Label>
                    <Select
                        value={formData.method}
                        onValueChange={(value) => setFormData({ ...formData, method: value })}
                    >
                        <SelectTrigger className="mt-1.5">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="cash">{language === "ar" ? "نقدي" : "Cash"}</SelectItem>
                            <SelectItem value="bank_transfer">{language === "ar" ? "تحويل بنكي" : "Bank Transfer"}</SelectItem>
                            <SelectItem value="cheque">{language === "ar" ? "شيك" : "Cheque"}</SelectItem>
                            <SelectItem value="credit_card">{language === "ar" ? "بطاقة ائتمان" : "Credit Card"}</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
                <div className="sm:col-span-2">
                    <Label>{language === "ar" ? "الرقم المرجعي" : "Reference Number"}</Label>
                    <Input
                        value={formData.reference}
                        onChange={(e) => setFormData({ ...formData, reference: e.target.value })}
                        placeholder={language === "ar" ? "رقم التحويل، رقم الشيك، إلخ" : "Transaction ID, Cheque No, etc."}
                        className="mt-1.5"
                    />
                </div>
                <div className="sm:col-span-2">
                    <Label>{t("common.notes")}</Label>
                    <Textarea
                        value={formData.notes}
                        onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                        className="mt-1.5"
                        rows={2}
                    />
                </div>
            </div>

            {error && (
                <div className="text-sm text-destructive">{error}</div>
            )}

            <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="outline" onClick={onCancel}>
                    {t("common.cancel")}
                </Button>
                <Button type="submit" disabled={loading} className="gap-2">
                    <CheckCircle className="w-4 h-4" />
                    {loading ? t("common.loading") : t("common.save")}
                </Button>
            </div>
        </form>
    )
}
