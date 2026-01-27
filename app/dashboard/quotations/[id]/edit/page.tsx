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
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import { ArrowLeft, Plus, Trash2, Save } from "lucide-react"
import Link from "next/link"
import {
    type Client,
    generateId,
    type LineItem,
    formatCurrency,
    type Quotation,
} from "@/lib/data-store"
import { createClient, updateQuotation, getQuotation, subscribeClients } from "@/lib/firestore-store"

interface EditQuotationPageProps {
    params: Promise<{
        id: string
    }>
}

export default function EditQuotationPage(props: EditQuotationPageProps) {
    const params = use(props.params)
    const { t, language } = useLanguage()
    const { user } = useAuth()
    const router = useRouter()
    const [saving, setSaving] = useState(false)
    const [loading, setLoading] = useState(true)
    const [formError, setFormError] = useState<string | null>(null)
    const [dataError, setDataError] = useState<string | null>(null)

    const [quotation, setQuotation] = useState<Quotation | null>(null)

    const [formData, setFormData] = useState({
        clientId: "",
        date: "",
        validUntil: "",
        notes: "",
        discount: 0,
        tax: 0,
    })

    const [items, setItems] = useState<LineItem[]>([])
    const [clients, setClients] = useState<Client[]>([])
    const [clientsLoading, setClientsLoading] = useState(true)
    const [clientDialogOpen, setClientDialogOpen] = useState(false)
    const [clientForm, setClientForm] = useState({
        name: "",
        email: "",
        phone: "",
        company: "",
        address: "",
    })

    // Fetch Quotation
    useEffect(() => {
        if (!user) return

        getQuotation(user.id, params.id)
            .then((data) => {
                if (data) {
                    setQuotation(data)
                    setFormData({
                        clientId: data.clientId,
                        date: data.date,
                        validUntil: data.validUntil,
                        notes: data.notes || "",
                        discount: data.discount,
                        tax: data.tax,
                    })
                    setItems(data.items)
                } else {
                    setFormError("Quotation not found")
                }
                setLoading(false)
            })
            .catch((err) => {
                setFormError((err as Error).message)
                setLoading(false)
            })
    }, [user, params.id])

    // Subscribe Clients
    useEffect(() => {
        if (!user) return
        const unsubscribe = subscribeClients(
            user.id,
            (data) => {
                setClients(data)
                setClientsLoading(false)
            },
            (error) => {
                setDataError(error.message)
                setClientsLoading(false)
            }
        )
        return () => unsubscribe()
    }, [user])

    const addItem = () => {
        setItems([...items, { id: generateId(), description: "", quantity: 1, unitPrice: 0, total: 0 }])
    }

    const removeItem = (id: string) => {
        if (items.length > 1) {
            setItems(items.filter((item) => item.id !== id))
        }
    }

    const updateItem = (id: string, field: keyof LineItem, value: string | number) => {
        setItems(
            items.map((item) => {
                if (item.id === id) {
                    const updated = { ...item, [field]: value }
                    if (field === "quantity" || field === "unitPrice") {
                        updated.total = Number(updated.quantity) * Number(updated.unitPrice)
                    }
                    return updated
                }
                return item
            })
        )
    }

    const subtotal = items.reduce((sum, item) => sum + item.total, 0)
    const taxAmount = subtotal * (formData.tax / 100)
    const total = subtotal + taxAmount - formData.discount

    const handleSubmit = async () => {
        if (!user || !quotation) return
        setSaving(true)
        setFormError(null)

        const selectedClient = clients.find((c) => c.id === formData.clientId)
        if (!selectedClient) {
            setFormError(language === "ar" ? "يرجى اختيار عميل." : "Please select a client.")
            setSaving(false)
            return
        }

        const normalizedItems = items
            .map((item) => ({
                ...item,
                quantity: Number(item.quantity) || 0,
                unitPrice: Number(item.unitPrice) || 0,
                total: (Number(item.quantity) || 0) * (Number(item.unitPrice) || 0),
            }))
            .filter((item) => item.description.trim().length > 0)

        if (normalizedItems.length === 0) {
            setFormError(language === "ar" ? "أضف عنصرًا واحدًا على الأقل." : "Add at least one item.")
            setSaving(false)
            return
        }

        try {
            await updateQuotation(user.id, quotation.id, {
                clientId: selectedClient.id,
                client: selectedClient,
                date: formData.date,
                validUntil: formData.validUntil,
                items: normalizedItems,
                subtotal,
                tax: formData.tax,
                discount: formData.discount,
                total,
                notes: formData.notes || undefined,
            })
            router.push("/dashboard/quotations")
        } catch (error) {
            setFormError((error as Error).message)
        } finally {
            setSaving(false)
        }
    }

    const handleAddClient = async () => {
        if (!user) return
        const name = clientForm.name.trim()
        if (!name) return
        try {
            const id = await createClient(user.id, {
                name,
                email: clientForm.email.trim(),
                phone: clientForm.phone.trim(),
                company: clientForm.company.trim() || undefined,
                address: clientForm.address.trim() || undefined,
            })
            setClientDialogOpen(false)
            setClientForm({ name: "", email: "", phone: "", company: "", address: "" })
            setFormData((prev) => ({ ...prev, clientId: id }))
        } catch (error) {
            setFormError((error as Error).message)
        }
    }

    const selectedClient = clients.find((c) => c.id === formData.clientId)

    if (loading) {
        return <div>Loading...</div>
    }

    if (!quotation) {
        return <div>Quotaion not found</div>
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center gap-4">
                <Link href="/dashboard/quotations">
                    <Button variant="ghost" size="icon">
                        <ArrowLeft className="w-5 h-5" />
                    </Button>
                </Link>
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">{t("quotations.edit")}</h1>
                    <p className="text-muted-foreground mt-1">{quotation.number}</p>
                </div>
            </div>
            {dataError && (
                <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
                    {dataError}
                </div>
            )}
            {formError && (
                <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
                    {formError}
                </div>
            )}

            <div className="grid gap-6 lg:grid-cols-3">
                {/* Main Form */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Client & Dates */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-lg">
                                {language === "ar" ? "معلومات العميل" : "Client Information"}
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div>
                                <div className="flex items-center justify-between">
                                    <Label>{t("quotations.client")}</Label>
                                    <Dialog open={clientDialogOpen} onOpenChange={setClientDialogOpen}>
                                        <DialogTrigger asChild>
                                            <Button variant="outline" size="sm" className="gap-2 bg-transparent">
                                                <Plus className="w-4 h-4" />
                                                {language === "ar" ? "إضافة عميل" : "Add Client"}
                                            </Button>
                                        </DialogTrigger>
                                        <DialogContent className="sm:max-w-md">
                                            <DialogHeader>
                                                <DialogTitle>{language === "ar" ? "عميل جديد" : "New Client"}</DialogTitle>
                                                <DialogDescription>
                                                    {language === "ar"
                                                        ? "أدخل بيانات العميل لإضافته إلى القائمة."
                                                        : "Enter client details to add them to your list."}
                                                </DialogDescription>
                                            </DialogHeader>
                                            <div className="space-y-4 py-4">
                                                <div>
                                                    <Label>{language === "ar" ? "الاسم" : "Name"}</Label>
                                                    <Input
                                                        value={clientForm.name}
                                                        onChange={(e) => setClientForm({ ...clientForm, name: e.target.value })}
                                                        className="mt-1.5"
                                                    />
                                                </div>
                                                <div>
                                                    <Label>{t("wizard.step1.email")}</Label>
                                                    <Input
                                                        type="email"
                                                        value={clientForm.email}
                                                        onChange={(e) => setClientForm({ ...clientForm, email: e.target.value })}
                                                        className="mt-1.5"
                                                    />
                                                </div>
                                                <div>
                                                    <Label>{t("wizard.step1.phone")}</Label>
                                                    <Input
                                                        value={clientForm.phone}
                                                        onChange={(e) => setClientForm({ ...clientForm, phone: e.target.value })}
                                                        className="mt-1.5"
                                                    />
                                                </div>
                                                <div>
                                                    <Label>{language === "ar" ? "الشركة" : "Company"}</Label>
                                                    <Input
                                                        value={clientForm.company}
                                                        onChange={(e) => setClientForm({ ...clientForm, company: e.target.value })}
                                                        className="mt-1.5"
                                                    />
                                                </div>
                                                <div>
                                                    <Label>{language === "ar" ? "العنوان" : "Address"}</Label>
                                                    <Input
                                                        value={clientForm.address}
                                                        onChange={(e) => setClientForm({ ...clientForm, address: e.target.value })}
                                                        className="mt-1.5"
                                                    />
                                                </div>
                                            </div>
                                            <DialogFooter className="gap-2">
                                                <Button variant="outline" onClick={() => setClientDialogOpen(false)}>
                                                    {t("common.cancel")}
                                                </Button>
                                                <Button onClick={handleAddClient} disabled={!clientForm.name.trim()}>
                                                    {t("common.save")}
                                                </Button>
                                            </DialogFooter>
                                        </DialogContent>
                                    </Dialog>
                                </div>
                                <Select
                                    value={formData.clientId}
                                    onValueChange={(value) => setFormData({ ...formData, clientId: value })}
                                >
                                    <SelectTrigger className="mt-1.5">
                                        <SelectValue
                                            placeholder={
                                                clientsLoading
                                                    ? (language === "ar" ? "جاري التحميل..." : "Loading clients...")
                                                    : language === "ar"
                                                        ? "اختر عميل"
                                                        : "Select a client"
                                            }
                                        />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {clientsLoading && (
                                            <SelectItem value="loading" disabled>
                                                {language === "ar" ? "جاري التحميل..." : "Loading..."}
                                            </SelectItem>
                                        )}
                                        {!clientsLoading && clients.length === 0 && (
                                            <SelectItem value="empty" disabled>
                                                {language === "ar" ? "لا يوجد عملاء" : "No clients yet"}
                                            </SelectItem>
                                        )}
                                        {clients.map((client) => (
                                            <SelectItem key={client.id} value={client.id}>
                                                {client.name} {client.company ? `- ${client.company}` : ""}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            {selectedClient && (
                                <div className="p-4 bg-muted/50 rounded-lg">
                                    <p className="font-medium">{selectedClient.name}</p>
                                    <p className="text-sm text-muted-foreground">{selectedClient.company}</p>
                                    <p className="text-sm text-muted-foreground">{selectedClient.email}</p>
                                    <p className="text-sm text-muted-foreground">{selectedClient.phone}</p>
                                </div>
                            )}

                            <div className="grid gap-4 sm:grid-cols-2">
                                <div>
                                    <Label>{t("quotations.date")}</Label>
                                    <Input
                                        type="date"
                                        value={formData.date}
                                        onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                                        className="mt-1.5"
                                    />
                                </div>
                                <div>
                                    <Label>{t("quotations.validUntil")}</Label>
                                    <Input
                                        type="date"
                                        value={formData.validUntil}
                                        onChange={(e) => setFormData({ ...formData, validUntil: e.target.value })}
                                        className="mt-1.5"
                                    />
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Line Items */}
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between">
                            <CardTitle className="text-lg">{t("common.items")}</CardTitle>
                            <Button variant="outline" size="sm" onClick={addItem} className="gap-2 bg-transparent">
                                <Plus className="w-4 h-4" />
                                {t("common.add")}
                            </Button>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {items.map((item, index) => (
                                <div key={item.id} className="p-4 border border-border rounded-lg space-y-4">
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm font-medium text-muted-foreground">
                                            {language === "ar" ? `عنصر ${index + 1}` : `Item ${index + 1}`}
                                        </span>
                                        {items.length > 1 && (
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                onClick={() => removeItem(item.id)}
                                                className="text-destructive hover:text-destructive"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </Button>
                                        )}
                                    </div>
                                    <div>
                                        <Label>{language === "ar" ? "الوصف" : "Description"}</Label>
                                        <Input
                                            value={item.description}
                                            onChange={(e) => updateItem(item.id, "description", e.target.value)}
                                            placeholder={language === "ar" ? "وصف الخدمة أو المنتج" : "Service or product description"}
                                            className="mt-1.5"
                                        />
                                    </div>
                                    <div className="grid gap-4 sm:grid-cols-3">
                                        <div>
                                            <Label>{t("common.quantity")}</Label>
                                            <Input
                                                type="number"
                                                min="1"
                                                value={item.quantity}
                                                onChange={(e) => updateItem(item.id, "quantity", Number(e.target.value))}
                                                className="mt-1.5"
                                            />
                                        </div>
                                        <div>
                                            <Label>{t("common.unitPrice")} ({t("common.bhd")})</Label>
                                            <Input
                                                type="number"
                                                min="0"
                                                step="0.001"
                                                value={item.unitPrice}
                                                onChange={(e) => updateItem(item.id, "unitPrice", Number(e.target.value))}
                                                className="mt-1.5"
                                            />
                                        </div>
                                        <div>
                                            <Label>{t("common.total")}</Label>
                                            <Input
                                                value={formatCurrency(item.total, language)}
                                                readOnly
                                                className="mt-1.5 bg-muted"
                                            />
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </CardContent>
                    </Card>

                    {/* Notes */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-lg">{t("common.notes")}</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <Textarea
                                value={formData.notes}
                                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                                placeholder={language === "ar" ? "أضف ملاحظات للعميل..." : "Add notes for the client..."}
                                rows={4}
                            />
                        </CardContent>
                    </Card>
                </div>

                {/* Summary Sidebar */}
                <div className="space-y-6">
                    <Card className="sticky top-8">
                        <CardHeader>
                            <CardTitle className="text-lg">
                                {language === "ar" ? "ملخص عرض السعر" : "Quotation Summary"}
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-3">
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">{t("common.subtotal")}</span>
                                    <span className="font-medium">{formatCurrency(subtotal, language)}</span>
                                </div>

                                <div>
                                    <Label className="text-sm">{t("common.tax")} (%)</Label>
                                    <Input
                                        type="number"
                                        min="0"
                                        max="100"
                                        step="0.5"
                                        value={formData.tax}
                                        onChange={(e) => setFormData({ ...formData, tax: Number(e.target.value) })}
                                        className="mt-1.5"
                                    />
                                </div>

                                {formData.tax > 0 && (
                                    <div className="flex justify-between text-sm">
                                        <span className="text-muted-foreground">
                                            {t("common.tax")} ({formData.tax}%)
                                        </span>
                                        <span>{formatCurrency(taxAmount, language)}</span>
                                    </div>
                                )}

                                <div>
                                    <Label className="text-sm">{t("common.discount")} ({t("common.bhd")})</Label>
                                    <Input
                                        type="number"
                                        min="0"
                                        step="0.001"
                                        value={formData.discount}
                                        onChange={(e) => setFormData({ ...formData, discount: Number(e.target.value) })}
                                        className="mt-1.5"
                                    />
                                </div>

                                {formData.discount > 0 && (
                                    <div className="flex justify-between text-sm text-emerald-600">
                                        <span>{t("common.discount")}</span>
                                        <span>-{formatCurrency(formData.discount, language)}</span>
                                    </div>
                                )}

                                <div className="flex justify-between pt-3 border-t border-border">
                                    <span className="text-lg font-bold">{t("common.total")}</span>
                                    <span className="text-lg font-bold text-primary">{formatCurrency(total, language)}</span>
                                </div>
                            </div>

                            <div className="pt-4 space-y-3">
                                <Button
                                    className="w-full gap-2"
                                    onClick={handleSubmit}
                                    disabled={saving || !formData.clientId || items.every((i) => !i.description)}
                                >
                                    <Save className="w-4 h-4" />
                                    {saving ? t("common.loading") : (language === "ar" ? "حفظ التغييرات" : "Save Changes")}
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    )
}
