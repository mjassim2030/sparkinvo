"use client"

import { useEffect, useMemo, useState } from "react"
import { useLanguage } from "@/lib/language-context"
import { useAuth } from "@/lib/auth-context"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Plus, Search, MoreHorizontal, Edit, Trash2, Wallet, Building2, Plane, UtilityPole as Utilities, Users, Megaphone, MoreVertical, TrendingDown } from "lucide-react"
import {
  type Expense,
  formatCurrency,
  formatDate,
} from "@/lib/data-store"
import { createExpense, deleteExpense, subscribeExpenses } from "@/lib/firestore-store"

export default function ExpensesPage() {
  const { t, language, dir } = useLanguage()
  const { user } = useAuth()
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [categoryFilter, setCategoryFilter] = useState<string>("all")
  const [addDialogOpen, setAddDialogOpen] = useState(false)
  const [deleteDialog, setDeleteDialog] = useState<{ open: boolean; expense: Expense | null }>({
    open: false,
    expense: null,
  })
  const [dataError, setDataError] = useState<string | null>(null)

  const [newExpense, setNewExpense] = useState({
    category: "office" as Expense["category"],
    date: new Date().toISOString().split("T")[0],
    description: "",
    amount: "",
    vendor: "",
    notes: "",
  })

  useEffect(() => {
    if (!user) return
    let unsubscribe: (() => void) | undefined
    try {
      unsubscribe = subscribeExpenses(user.id, setExpenses, (error) => setDataError(error.message))
    } catch (error) {
      setDataError((error as Error).message)
    }
    return () => unsubscribe?.()
  }, [user])

  const filteredExpenses = useMemo(
    () =>
      expenses.filter((exp) => {
        const matchesSearch =
          exp.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
          exp.vendor?.toLowerCase().includes(searchQuery.toLowerCase())
        const matchesCategory = categoryFilter === "all" || exp.category === categoryFilter
        return matchesSearch && matchesCategory
      }),
    [expenses, searchQuery, categoryFilter]
  )

  const totalExpenses = expenses.reduce((sum, exp) => sum + exp.amount, 0)
  const thisMonthExpenses = useMemo(
    () =>
      expenses
        .filter((exp) => {
          const expDate = new Date(exp.date)
          const now = new Date()
          return expDate.getMonth() === now.getMonth() && expDate.getFullYear() === now.getFullYear()
        })
        .reduce((sum, exp) => sum + exp.amount, 0),
    [expenses]
  )

  // Calculate expenses by category
  const expensesByCategory = useMemo(
    () =>
      expenses.reduce((acc, exp) => {
        acc[exp.category] = (acc[exp.category] || 0) + exp.amount
        return acc
      }, {} as Record<string, number>),
    [expenses]
  )

  const handleAddExpense = async () => {
    if (!user) return
    await createExpense(user.id, {
      category: newExpense.category,
      date: newExpense.date,
      description: newExpense.description,
      amount: Number(newExpense.amount),
      vendor: newExpense.vendor || undefined,
      notes: newExpense.notes || undefined,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    })

    setAddDialogOpen(false)
    setNewExpense({
      category: "office",
      date: new Date().toISOString().split("T")[0],
      description: "",
      amount: "",
      vendor: "",
      notes: "",
    })
  }

  const handleDelete = async (expense: Expense) => {
    if (!user) return
    await deleteExpense(user.id, expense.id)
    setDeleteDialog({ open: false, expense: null })
  }

  const getCategoryIcon = (category: Expense["category"]) => {
    switch (category) {
      case "office":
        return Building2
      case "travel":
        return Plane
      case "utilities":
        return Utilities
      case "salary":
        return Users
      case "marketing":
        return Megaphone
      default:
        return MoreVertical
    }
  }

  const getCategoryColor = (category: Expense["category"]) => {
    switch (category) {
      case "office":
        return "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300"
      case "travel":
        return "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300"
      case "utilities":
        return "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300"
      case "salary":
        return "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300"
      case "marketing":
        return "bg-pink-100 text-pink-700 dark:bg-pink-900/30 dark:text-pink-300"
      default:
        return "bg-gray-100 text-gray-700 dark:bg-gray-900/30 dark:text-gray-300"
    }
  }

  const categoryOptions = [
    { value: "all", label: t("common.all") },
    { value: "office", label: t("expenses.office") },
    { value: "travel", label: t("expenses.travel") },
    { value: "utilities", label: t("expenses.utilities") },
    { value: "salary", label: t("expenses.salary") },
    { value: "marketing", label: t("expenses.marketing") },
    { value: "other", label: t("expenses.other") },
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{t("expenses.title")}</h1>
          <p className="text-muted-foreground mt-1">
            {language === "ar"
              ? `${filteredExpenses.length} مصروف`
              : `${filteredExpenses.length} expenses`}
          </p>
        </div>
        <Dialog open={addDialogOpen} onOpenChange={setAddDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="w-4 h-4" />
              {t("expenses.new")}
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>{t("expenses.new")}</DialogTitle>
              <DialogDescription>
                {language === "ar"
                  ? "أضف مصروف جديد لتتبع النفقات"
                  : "Add a new expense to track spending"}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div>
                <Label>{t("expenses.category")}</Label>
                <Select
                  value={newExpense.category}
                  onValueChange={(value) => setNewExpense({ ...newExpense, category: value as Expense["category"] })}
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
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label>{t("expenses.date")}</Label>
                  <Input
                    type="date"
                    value={newExpense.date}
                    onChange={(e) => setNewExpense({ ...newExpense, date: e.target.value })}
                    className="mt-1.5"
                  />
                </div>
                <div>
                  <Label>{t("expenses.amount")} ({t("common.bhd")})</Label>
                  <Input
                    type="number"
                    step="0.001"
                    value={newExpense.amount}
                    onChange={(e) => setNewExpense({ ...newExpense, amount: e.target.value })}
                    className="mt-1.5"
                  />
                </div>
              </div>
              <div>
                <Label>{t("expenses.description")}</Label>
                <Input
                  value={newExpense.description}
                  onChange={(e) => setNewExpense({ ...newExpense, description: e.target.value })}
                  placeholder={language === "ar" ? "وصف المصروف" : "Expense description"}
                  className="mt-1.5"
                />
              </div>
              <div>
                <Label>{t("expenses.vendor")} ({t("common.optional")})</Label>
                <Input
                  value={newExpense.vendor}
                  onChange={(e) => setNewExpense({ ...newExpense, vendor: e.target.value })}
                  placeholder={language === "ar" ? "اسم المورد" : "Vendor name"}
                  className="mt-1.5"
                />
              </div>
              <div>
                <Label>{t("common.notes")} ({t("common.optional")})</Label>
                <Textarea
                  value={newExpense.notes}
                  onChange={(e) => setNewExpense({ ...newExpense, notes: e.target.value })}
                  placeholder={language === "ar" ? "ملاحظات إضافية..." : "Additional notes..."}
                  rows={2}
                  className="mt-1.5"
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setAddDialogOpen(false)}>
                {t("common.cancel")}
              </Button>
              <Button onClick={handleAddExpense} disabled={!newExpense.description || !newExpense.amount}>
                {t("common.save")}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
      {dataError && (
        <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
          {dataError}
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="border-rose-200 bg-rose-50/50 dark:bg-rose-950/20">
          <CardContent className="flex items-center justify-between p-6">
            <div>
              <p className="text-sm text-rose-800 dark:text-rose-200">
                {t("dashboard.totalExpenses")}
              </p>
              <p className="text-2xl font-bold text-rose-900 dark:text-rose-100">
                {formatCurrency(totalExpenses, language)}
              </p>
            </div>
            <div className="p-3 rounded-full bg-rose-200/50 dark:bg-rose-800/50">
              <TrendingDown className="w-6 h-6 text-rose-700 dark:text-rose-300" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center justify-between p-6">
            <div>
              <p className="text-sm text-muted-foreground">
                {t("common.thisMonth")}
              </p>
              <p className="text-2xl font-bold">
                {formatCurrency(thisMonthExpenses, language)}
              </p>
            </div>
            <div className="p-3 rounded-full bg-muted">
              <Wallet className="w-6 h-6 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>

        {/* Category Breakdown */}
        {Object.entries(expensesByCategory)
          .sort(([, a], [, b]) => b - a)
          .slice(0, 2)
          .map(([category, amount]) => {
            const CategoryIcon = getCategoryIcon(category as Expense["category"])
            return (
              <Card key={category}>
                <CardContent className="flex items-center justify-between p-6">
                  <div>
                    <p className="text-sm text-muted-foreground">
                      {t(`expenses.${category}`)}
                    </p>
                    <p className="text-2xl font-bold">
                      {formatCurrency(amount, language)}
                    </p>
                  </div>
                  <div className={`p-3 rounded-full ${getCategoryColor(category as Expense["category"])}`}>
                    <CategoryIcon className="w-6 h-6" />
                  </div>
                </CardContent>
              </Card>
            )
          })}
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
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-full sm:w-48">
                <SelectValue placeholder={t("expenses.category")} />
              </SelectTrigger>
              <SelectContent>
                {categoryOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Expenses List */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border bg-muted/50">
                  <th className={`px-6 py-4 text-${dir === "rtl" ? "right" : "left"} text-sm font-medium text-muted-foreground`}>
                    {t("expenses.category")}
                  </th>
                  <th className={`px-6 py-4 text-${dir === "rtl" ? "right" : "left"} text-sm font-medium text-muted-foreground`}>
                    {t("expenses.description")}
                  </th>
                  <th className={`px-6 py-4 text-${dir === "rtl" ? "right" : "left"} text-sm font-medium text-muted-foreground`}>
                    {t("expenses.vendor")}
                  </th>
                  <th className={`px-6 py-4 text-${dir === "rtl" ? "right" : "left"} text-sm font-medium text-muted-foreground`}>
                    {t("expenses.date")}
                  </th>
                  <th className={`px-6 py-4 text-${dir === "rtl" ? "right" : "left"} text-sm font-medium text-muted-foreground`}>
                    {t("expenses.amount")}
                  </th>
                  <th className={`px-6 py-4 text-${dir === "rtl" ? "right" : "left"} text-sm font-medium text-muted-foreground`}>
                    {t("quotations.actions")}
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredExpenses.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-muted-foreground">
                      <Wallet className="w-12 h-12 mx-auto mb-4 opacity-50" />
                      <p>{t("common.noData")}</p>
                    </td>
                  </tr>
                ) : (
                  filteredExpenses.map((expense) => {
                    const CategoryIcon = getCategoryIcon(expense.category)
                    return (
                      <tr key={expense.id} className="border-b border-border last:border-0 hover:bg-muted/50 transition-colors">
                        <td className="px-6 py-4">
                          <Badge className={getCategoryColor(expense.category)}>
                            <CategoryIcon className="w-3 h-3 mr-1" />
                            {t(`expenses.${expense.category}`)}
                          </Badge>
                        </td>
                        <td className="px-6 py-4 font-medium">{expense.description}</td>
                        <td className="px-6 py-4 text-muted-foreground">{expense.vendor || "-"}</td>
                        <td className="px-6 py-4 text-muted-foreground">
                          {formatDate(expense.date, language)}
                        </td>
                        <td className="px-6 py-4 font-semibold text-rose-600 dark:text-rose-400">
                          -{formatCurrency(expense.amount, language)}
                        </td>
                        <td className="px-6 py-4">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                                <MoreHorizontal className="w-4 h-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align={dir === "rtl" ? "start" : "end"}>
                              <DropdownMenuItem asChild>
                                <Link href={`/dashboard/expenses/${expense.id}/edit`}>
                                  <Edit className="w-4 h-4 mr-2" />
                                  {t("common.edit")}
                                </Link>
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                className="text-destructive"
                                onClick={() => setDeleteDialog({ open: true, expense })}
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

      {/* Delete Dialog */}
      <Dialog open={deleteDialog.open} onOpenChange={(open) => setDeleteDialog({ open, expense: null })}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("common.confirm")}</DialogTitle>
            <DialogDescription>
              {language === "ar"
                ? "هل أنت متأكد من حذف هذا المصروف؟"
                : "Are you sure you want to delete this expense?"}
            </DialogDescription>
          </DialogHeader>
          {deleteDialog.expense && (
            <div className="py-4">
              <div className="p-4 bg-muted/50 rounded-lg">
                <p className="font-medium">{deleteDialog.expense.description}</p>
                <p className="text-sm text-muted-foreground mt-1">
                  {formatCurrency(deleteDialog.expense.amount, language)}
                </p>
              </div>
            </div>
          )}
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setDeleteDialog({ open: false, expense: null })}>
              {t("common.cancel")}
            </Button>
            <Button variant="destructive" onClick={() => deleteDialog.expense && handleDelete(deleteDialog.expense)}>
              {t("common.delete")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
