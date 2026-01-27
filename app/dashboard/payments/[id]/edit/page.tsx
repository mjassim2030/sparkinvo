"use client"

import { useEffect, useState, use } from "react"
import { useRouter } from "next/navigation"
import { useLanguage } from "@/lib/language-context"
import { useAuth } from "@/lib/auth-context"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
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
import { ArrowLeft, Save } from "lucide-react"
import Link from "next/link"
import { type Payment, type Invoice, formatCurrency } from "@/lib/data-store"
import { updatePayment, updateInvoice, subscribePayments, getInvoice } from "@/lib/firestore-store"

interface EditPaymentPageProps {
    params: Promise<{
        id: string
    }>
}

export default function EditPaymentPage(props: EditPaymentPageProps) {
    const params = use(props.params)
    const { t, language } = useLanguage()
    const { user } = useAuth()
    const router = useRouter()
    const [saving, setSaving] = useState(false)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    const [payment, setPayment] = useState<Payment | null>(null)
    const [invoice, setInvoice] = useState<Invoice | null>(null)

    const [formData, setFormData] = useState({
        date: "",
        amount: "",
        method: "bank_transfer" as Payment["method"],
        reference: "",
        notes: "",
    })

    // Fetch Payment
    useEffect(() => {
        if (!user) return
        const unsubscribe = subscribePayments(user.id, (payments) => {
            const found = payments.find(p => p.id === params.id)
            if (found) {
                setPayment(found)
                setFormData({
                    date: found.date,
                    amount: found.amount.toString(),
                    method: found.method,
                    reference: found.reference || "",
                    notes: found.notes || "",
                })
                // Fetch associated invoice
                getInvoice(user.id, found.invoiceId).then(inv => {
                    setInvoice(inv)
                    setLoading(false)
                }).catch(e => {
                    console.error("Failed to fetch invoice", e)
                    setLoading(false)
                })
            } else {
                setLoading(false)
            }
        })
        return () => unsubscribe()
    }, [user, params.id])

    const handleSubmit = async () => {
        if (!user || !payment || !invoice) return
        setSaving(true)
        setError(null)

        const newAmount = Number(formData.amount)
        if (isNaN(newAmount) || newAmount <= 0) {
            setError(language === "ar" ? "المبلغ غير صحيح" : "Invalid amount")
            setSaving(false)
            return
        }

        try {
            // Calculate difference
            const oldAmount = payment.amount
            const diff = newAmount - oldAmount

            // 1. Update Payment
            await updatePayment(user.id, payment.id, {
                date: formData.date,
                amount: newAmount,
                method: formData.method,
                reference: formData.reference || undefined,
                notes: formData.notes || undefined
            })

            // 2. Update Invoice if amount changed
            if (Math.abs(diff) > 0.001) {
                const currentPaid = invoice.amountPaid || 0
                const newPaid = currentPaid + diff
                const newBalance = invoice.total - newPaid

                let newStatus: Invoice["status"] = invoice.status
                if (newBalance <= 0.001) {
                    newStatus = "paid"
                } else if (newPaid > 0) {
                    newStatus = "partially_paid"
                } else {
                    // If paid becomes 0 or less (refund?), maybe pending?
                    // Keeping simple logic
                    newStatus = "pending"
                }

                await updateInvoice(user.id, invoice.id, {
                    amountPaid: newPaid,
                    balance: newBalance,
                    status: newStatus
                })
            }

            router.push("/dashboard/payments")
        } catch (e) {
            setError((e as Error).message)
        } finally {
            setSaving(false)
        }
    }

    if (loading) return <div>Loading...</div>
    if (!payment) return <div>Payment not found</div>

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center gap-4">
                <Link href="/dashboard/payments">
                    <Button variant="ghost" size="icon">
                        <ArrowLeft className="w-5 h-5" />
                    </Button>
                </Link>
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">{t("payments.edit")}</h1>
                    <p className="text-muted-foreground mt-1">
                        {language === "ar" ? "تعديل الدفعة" : "Edit payment"}
                    </p>
                </div>
            </div>

            <div className="max-w-2xl">
                <Card>
                    <CardHeader>
                        <CardTitle className="text-lg">
                            {language === "ar" ? "تفاصيل الدفعة" : "Payment Details"}
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {error && <div className="text-red-500 text-sm">{error}</div>}

                        {/* Invoice Info (Read Only) */}
                        <div className="p-4 bg-muted/50 rounded-lg mb-4">
                            <Label className="text-muted-foreground mb-1 block">{t("payments.invoice")}</Label>
                            <div className="font-medium">{invoice?.number} - {invoice?.client.name}</div>
                            <div className="text-sm text-muted-foreground">
                                Total: {formatCurrency(invoice?.total || 0, language)}
                            </div>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div>
                                <Label>{t("payments.date")}</Label>
                                <Input
                                    type="date"
                                    value={formData.date}
                                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                                    className="mt-1.5"
                                />
                            </div>
                            <div>
                                <Label>{t("payments.amount")} ({t("common.bhd")})</Label>
                                <Input
                                    type="number"
                                    step="0.001"
                                    value={formData.amount}
                                    onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                                    className="mt-1.5"
                                />
                            </div>
                        </div>

                        <div>
                            <Label>{t("payments.method")}</Label>
                            <Select
                                value={formData.method}
                                onValueChange={(value) => setFormData({ ...formData, method: value as Payment["method"] })}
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
                                value={formData.reference}
                                onChange={(e) => setFormData({ ...formData, reference: e.target.value })}
                                placeholder={language === "ar" ? "رقم التحويل / الشيك" : "Transfer / Cheque number"}
                                className="mt-1.5"
                            />
                        </div>

                        <div>
                            <Label>{t("common.notes")} ({t("common.optional")})</Label>
                            <Textarea
                                value={formData.notes}
                                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                                placeholder={language === "ar" ? "ملاحظات إضافية..." : "Additional notes..."}
                                rows={3}
                                className="mt-1.5"
                            />
                        </div>

                        <div className="pt-4 flex justify-end gap-3">
                            <Link href="/dashboard/payments">
                                <Button variant="outline">{t("common.cancel")}</Button>
                            </Link>
                            <Button
                                onClick={handleSubmit}
                                disabled={saving || !formData.date || !formData.amount}
                                className="gap-2"
                            >
                                <Save className="w-4 h-4" />
                                {saving ? t("common.loading") : (language === "ar" ? "حفظ التغييرات" : "Save Changes")}
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
