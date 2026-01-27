"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useLanguage } from "@/lib/language-context"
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
import { type Expense } from "@/lib/data-store"

export default function NewExpensePage() {
  const { t, language } = useLanguage()
  const router = useRouter()
  const [saving, setSaving] = useState(false)

  const [formData, setFormData] = useState({
    category: "office" as Expense["category"],
    date: new Date().toISOString().split("T")[0],
    description: "",
    amount: "",
    vendor: "",
    notes: "",
  })

  const handleSubmit = async () => {
    setSaving(true)
    await new Promise((resolve) => setTimeout(resolve, 1000))
    console.log("[v0] Expense data:", formData)
    router.push("/dashboard/expenses")
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link href="/dashboard/expenses">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="w-5 h-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{t("expenses.new")}</h1>
          <p className="text-muted-foreground mt-1">
            {language === "ar" ? "أضف مصروف جديد" : "Add a new expense"}
          </p>
        </div>
      </div>

      <div className="max-w-2xl">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">
              {language === "ar" ? "تفاصيل المصروف" : "Expense Details"}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label>{t("expenses.category")}</Label>
                <Select
                  value={formData.category}
                  onValueChange={(value) => setFormData({ ...formData, category: value as Expense["category"] })}
                >
                  <SelectTrigger className="mt-1.5">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="office">{t("expenses.office")}</SelectItem>
                    <SelectItem value="travel">{t("expenses.travel")}</SelectItem>
                    <SelectItem value="utilities">{t("expenses.utilities")}</SelectItem>
                    <SelectItem value="salary">{t("expenses.salary")}</SelectItem>
                    <SelectItem value="marketing">{t("expenses.marketing")}</SelectItem>
                    <SelectItem value="other">{t("expenses.other")}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>{t("expenses.date")}</Label>
                <Input
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  className="mt-1.5"
                />
              </div>
            </div>

            <div>
              <Label>{t("expenses.description")}</Label>
              <Input
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder={language === "ar" ? "وصف المصروف" : "Expense description"}
                className="mt-1.5"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label>{t("expenses.amount")} ({t("common.bhd")})</Label>
                <Input
                  type="number"
                  step="0.001"
                  value={formData.amount}
                  onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                  className="mt-1.5"
                />
              </div>
              <div>
                <Label>{t("expenses.vendor")} ({t("common.optional")})</Label>
                <Input
                  value={formData.vendor}
                  onChange={(e) => setFormData({ ...formData, vendor: e.target.value })}
                  placeholder={language === "ar" ? "اسم المورد" : "Vendor name"}
                  className="mt-1.5"
                />
              </div>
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
              <Link href="/dashboard/expenses">
                <Button variant="outline">{t("common.cancel")}</Button>
              </Link>
              <Button
                onClick={handleSubmit}
                disabled={saving || !formData.description || !formData.amount}
                className="gap-2"
              >
                <Save className="w-4 h-4" />
                {saving ? t("common.loading") : t("common.save")}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
