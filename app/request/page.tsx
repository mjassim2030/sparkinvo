"use client"

import { useState } from "react"
import { useLanguage } from "@/lib/language-context"
import { cn } from "@/lib/utils"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Checkbox } from "@/components/ui/checkbox"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Globe,
  ArrowLeft,
  ArrowRight,
  Check,
  User,
  Briefcase,
  Clock,
  FileText,
  CheckCircle,
  Sparkles,
  Shield,
  Building2,
  Lightbulb,
} from "lucide-react"
import Link from "next/link"
import { generateServiceRequestRef } from "@/lib/data-store"

const TOTAL_STEPS = 5

interface FormData {
  // Step 1 - Personal Info
  fullName: string
  entity: string
  email: string
  phone: string
  // Step 2 - Project Details
  projectName: string
  projectType: string
  description: string
  // Step 3 - Consultancy Type
  consultancyType: "entry" | "professional" | "expert" | ""
  // Step 4 - Timeline & Budget
  timeline: string
  budget: string
  startDate: string
  // Step 5 - Requirements
  features: string
  // Step 6 - Review
  termsAccepted: boolean
  privacyAccepted: boolean
}

export default function ServiceRequestPage() {
  const { t, language, setLanguage, dir } = useLanguage()
  const [currentStep, setCurrentStep] = useState(1)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [referenceNumber, setReferenceNumber] = useState("")

  const [formData, setFormData] = useState<FormData>({
    fullName: "",
    entity: "",
    email: "",
    phone: "",
    projectName: "",
    projectType: "",
    description: "",
    consultancyType: "",
    timeline: "",
    budget: "",
    startDate: "",
    features: "",
    termsAccepted: false,
    privacyAccepted: false,
  })

  const updateForm = (field: keyof FormData, value: string | boolean) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const canProceed = () => {
    switch (currentStep) {
      case 1:
        return formData.fullName && formData.entity && formData.email && formData.phone
      case 2:
        return formData.projectName && formData.projectType && formData.description
      case 3:
        return formData.consultancyType
      case 4:
        return formData.timeline && formData.budget && formData.startDate
      case 5:
        return formData.features
      case 6:
        return formData.termsAccepted && formData.privacyAccepted
      default:
        return false
    }
  }

  const handleSubmit = async () => {
    setIsSubmitting(true)
    await new Promise((resolve) => setTimeout(resolve, 2000))
    const refNum = generateServiceRequestRef()
    setReferenceNumber(refNum)
    console.log("[v0] Service Request Submitted:", { referenceNumber: refNum, ...formData })
    setIsSubmitted(true)
    setIsSubmitting(false)
  }

  const resetForm = () => {
    setFormData({
      fullName: "",
      entity: "",
      email: "",
      phone: "",
      projectName: "",
      projectType: "",
      description: "",
      consultancyType: "",
      timeline: "",
      budget: "",
      startDate: "",
      features: "",
      termsAccepted: false,
      privacyAccepted: false,
    })
    setCurrentStep(1)
    setIsSubmitted(false)
    setReferenceNumber("")
  }

  const projectTypes = [
    { value: "web_app", label: t("wizard.step2.webApp") },
    { value: "mobile_app", label: t("wizard.step2.mobileApp") },
    { value: "automation", label: t("wizard.step2.automation") },
    { value: "integration", label: t("wizard.step2.integration") },
    { value: "other", label: t("wizard.step2.other") },
  ]

  const timelineOptions = [
    { value: "urgent", label: t("wizard.step4.urgent") },
    { value: "short", label: t("wizard.step4.short") },
    { value: "medium", label: t("wizard.step4.medium") },
    { value: "long", label: t("wizard.step4.long") },
  ]

  const consultancyOptions = [
    {
      value: "entry",
      title: t("wizard.step3.entry.title"),
      price: t("wizard.step3.entry.price"),
      description: t("wizard.step3.entry.desc"),
      icon: Lightbulb,
      color: "border-emerald-500 bg-emerald-50 dark:bg-emerald-950/30",
      iconColor: "text-emerald-500",
    },
    {
      value: "professional",
      title: t("wizard.step3.professional.title"),
      price: t("wizard.step3.professional.price"),
      description: t("wizard.step3.professional.desc"),
      icon: Sparkles,
      color: "border-primary bg-primary/5",
      iconColor: "text-primary",
    },
    {
      value: "expert",
      title: t("wizard.step3.expert.title"),
      price: t("wizard.step3.expert.price"),
      description: t("wizard.step3.expert.desc"),
      icon: Shield,
      color: "border-amber-500 bg-amber-50 dark:bg-amber-950/30",
      iconColor: "text-amber-500",
    },
  ]

  const stepIcons = [User, Briefcase, Sparkles, Clock, FileText, CheckCircle]

  if (isSubmitted) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="w-full max-w-lg text-center">
          <CardContent className="pt-12 pb-8">
            <div className="w-20 h-20 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center mx-auto mb-6">
              <CheckCircle className="w-10 h-10 text-emerald-500" />
            </div>
            <h1 className="text-2xl font-bold mb-2">{t("wizard.success.title")}</h1>
            <p className="text-muted-foreground mb-6">{t("wizard.success.message")}</p>
            <div className="p-4 bg-muted rounded-lg mb-8">
              <p className="text-sm text-muted-foreground">{t("wizard.success.reference")}</p>
              <p className="text-2xl font-mono font-bold text-primary">{referenceNumber}</p>
            </div>
            <div className="flex flex-col gap-3">
              <Button onClick={resetForm} className="gap-2">
                {t("wizard.success.newRequest")}
              </Button>
              <Link href="/">
                <Button variant="outline" className="w-full gap-2 bg-transparent">
                  {language === "ar" ? "العودة للرئيسية" : "Back to Home"}
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b border-border">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-card flex items-center justify-center">
              <img src="/logo.png" alt="Sparkinvo logo" className="w-8 h-8 object-contain" />
            </div>
            <div>
              <span className="font-bold">Sparkinvo</span>
              <span className="text-muted-foreground text-sm block">Accounting</span>
            </div>
          </Link>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setLanguage(language === "en" ? "ar" : "en")}
            className="gap-2"
          >
            <Globe className="w-4 h-4" />
            {language === "en" ? "العربية" : "English"}
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Title */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold tracking-tight mb-2">{t("wizard.title")}</h1>
          <p className="text-muted-foreground">{t("wizard.subtitle")}</p>
        </div>

        {/* Progress */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm text-muted-foreground">
              {t("wizard.step")} {currentStep} {t("wizard.of")} {TOTAL_STEPS}
            </span>
            <span className="text-sm font-medium">
              {Math.round((currentStep / TOTAL_STEPS) * 100)}%
            </span>
          </div>
          <div className="h-2 bg-muted rounded-full overflow-hidden">
            <div
              className="h-full bg-primary transition-all duration-500 ease-out"
              style={{ width: `${(currentStep / TOTAL_STEPS) * 100}%` }}
            />
          </div>
          {/* Step Indicators */}
          <div className="flex justify-between mt-4">
            {Array.from({ length: TOTAL_STEPS }).map((_, index) => {
              const StepIcon = stepIcons[index]
              const isActive = currentStep === index + 1
              const isCompleted = currentStep > index + 1
              return (
                <div
                  key={index}
                  className={cn(
                    "flex flex-col items-center gap-1",
                    isActive && "text-primary",
                    isCompleted && "text-primary",
                    !isActive && !isCompleted && "text-muted-foreground"
                  )}
                >
                  <div
                    className={cn(
                      "w-10 h-10 rounded-full flex items-center justify-center transition-all",
                      isActive && "bg-primary text-primary-foreground",
                      isCompleted && "bg-primary text-primary-foreground",
                      !isActive && !isCompleted && "bg-muted"
                    )}
                  >
                    {isCompleted ? <Check className="w-5 h-5" /> : <StepIcon className="w-5 h-5" />}
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Form Card */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>
              {currentStep === 1 && t("wizard.step1.title")}
              {currentStep === 2 && t("wizard.step2.title")}
              {currentStep === 3 && t("wizard.step3.title")}
              {currentStep === 4 && t("wizard.step4.title")}
              {currentStep === 5 && t("wizard.step5.title")}
              {currentStep === 6 && t("wizard.step6.title")}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Step 1 - Personal Information */}
            {currentStep === 1 && (
              <div className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <Label htmlFor="fullName">
                      {t("wizard.step1.fullName")} <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="fullName"
                      value={formData.fullName}
                      onChange={(e) => updateForm("fullName", e.target.value)}
                      placeholder={language === "ar" ? "أدخل اسمك الكامل" : "Enter your full name"}
                      className="mt-1.5"
                    />
                  </div>
                  <div>
                    <Label htmlFor="entity">
                      {t("wizard.step1.entity")} <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="entity"
                      value={formData.entity}
                      onChange={(e) => updateForm("entity", e.target.value)}
                      placeholder={language === "ar" ? "اسم الشركة أو المؤسسة" : "Company or organization name"}
                      className="mt-1.5"
                    />
                  </div>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <Label htmlFor="email">
                      {t("wizard.step1.email")} <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => updateForm("email", e.target.value)}
                      placeholder="email@example.com"
                      className="mt-1.5"
                      dir="ltr"
                    />
                  </div>
                  <div>
                    <Label htmlFor="phone">
                      {t("wizard.step1.phone")} <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="phone"
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => updateForm("phone", e.target.value)}
                      placeholder="+973 xxxx xxxx"
                      className="mt-1.5"
                      dir="ltr"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Step 2 - Project Details */}
            {currentStep === 2 && (
              <div className="space-y-4">
                <div>
                  <Label htmlFor="projectName">
                    {t("wizard.step2.projectName")} <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="projectName"
                    value={formData.projectName}
                    onChange={(e) => updateForm("projectName", e.target.value)}
                    placeholder={language === "ar" ? "أدخل اسم المشروع" : "Enter project name"}
                    className="mt-1.5"
                  />
                </div>
                <div>
                  <Label>
                    {t("wizard.step2.projectType")} <span className="text-destructive">*</span>
                  </Label>
                  <Select
                    value={formData.projectType}
                    onValueChange={(value) => updateForm("projectType", value)}
                  >
                    <SelectTrigger className="mt-1.5">
                      <SelectValue placeholder={language === "ar" ? "اختر نوع المشروع" : "Select project type"} />
                    </SelectTrigger>
                    <SelectContent>
                      {projectTypes.map((type) => (
                        <SelectItem key={type.value} value={type.value}>
                          {type.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="description">
                    {t("wizard.step2.description")} <span className="text-destructive">*</span>
                  </Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => updateForm("description", e.target.value)}
                    placeholder={language === "ar" ? "صف مشروعك بالتفصيل..." : "Describe your project in detail..."}
                    rows={5}
                    className="mt-1.5"
                  />
                </div>
              </div>
            )}

            {/* Step 3 - Consultancy Type */}
            {currentStep === 3 && (
              <div className="space-y-4">
                <p className="text-muted-foreground">{t("wizard.step3.selectType")}</p>
                <RadioGroup
                  value={formData.consultancyType}
                  onValueChange={(value) => updateForm("consultancyType", value)}
                  className="space-y-4"
                >
                  {consultancyOptions.map((option) => (
                    <div key={option.value}>
                      <RadioGroupItem
                        value={option.value}
                        id={option.value}
                        className="peer sr-only"
                      />
                      <Label
                        htmlFor={option.value}
                        className={cn(
                          "flex items-start gap-4 p-4 rounded-lg border-2 cursor-pointer transition-all",
                          formData.consultancyType === option.value
                            ? option.color + " border-2"
                            : "border-border hover:border-muted-foreground/30 hover:bg-muted/50"
                        )}
                      >
                        <div
                          className={cn(
                            "w-12 h-12 rounded-lg flex items-center justify-center shrink-0",
                            formData.consultancyType === option.value
                              ? option.iconColor + " bg-background"
                              : "bg-muted text-muted-foreground"
                          )}
                        >
                          <option.icon className="w-6 h-6" />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-1">
                            <span className="font-semibold">{option.title}</span>
                            <span className={cn(
                              "text-sm font-bold px-2 py-0.5 rounded",
                              formData.consultancyType === option.value
                                ? option.iconColor + " bg-background"
                                : "text-muted-foreground bg-muted"
                            )}>
                              {option.price}
                            </span>
                          </div>
                          <p className="text-sm text-muted-foreground leading-relaxed">
                            {option.description}
                          </p>
                        </div>
                        <div className={cn(
                          "w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 mt-1",
                          formData.consultancyType === option.value
                            ? "border-primary bg-primary"
                            : "border-muted-foreground/30"
                        )}>
                          {formData.consultancyType === option.value && (
                            <Check className="w-3 h-3 text-primary-foreground" />
                          )}
                        </div>
                      </Label>
                    </div>
                  ))}
                </RadioGroup>
              </div>
            )}

            {/* Step 4 - Timeline & Budget */}
            {currentStep === 4 && (
              <div className="space-y-4">
                <div>
                  <Label>
                    {t("wizard.step4.timeline")} <span className="text-destructive">*</span>
                  </Label>
                  <Select
                    value={formData.timeline}
                    onValueChange={(value) => updateForm("timeline", value)}
                  >
                    <SelectTrigger className="mt-1.5">
                      <SelectValue placeholder={language === "ar" ? "اختر الجدول الزمني" : "Select timeline"} />
                    </SelectTrigger>
                    <SelectContent>
                      {timelineOptions.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="budget">
                    {t("wizard.step4.budget")} <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="budget"
                    type="number"
                    value={formData.budget}
                    onChange={(e) => updateForm("budget", e.target.value)}
                    placeholder={language === "ar" ? "أدخل الميزانية التقديرية" : "Enter estimated budget"}
                    className="mt-1.5"
                    dir="ltr"
                  />
                </div>
                <div>
                  <Label htmlFor="startDate">
                    {t("wizard.step4.startDate")} <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="startDate"
                    type="date"
                    value={formData.startDate}
                    onChange={(e) => updateForm("startDate", e.target.value)}
                    className="mt-1.5"
                    min={new Date().toISOString().split("T")[0]}
                  />
                </div>
              </div>
            )}

            {/* Step 5 - Additional Requirements */}
            {currentStep === 5 && (
              <div className="space-y-4">
                <div>
                  <Label htmlFor="features">
                    {t("wizard.step5.features")} <span className="text-destructive">*</span>
                  </Label>
                  <Textarea
                    id="features"
                    value={formData.features}
                    onChange={(e) => updateForm("features", e.target.value)}
                    placeholder={language === "ar" 
                      ? "اذكر الميزات والمتطلبات الرئيسية لمشروعك..." 
                      : "List the key features and requirements for your project..."}
                    rows={6}
                    className="mt-1.5"
                  />
                </div>
                <div className="p-4 bg-muted/50 rounded-lg">
                  <p className="text-sm text-muted-foreground">
                    {language === "ar" 
                      ? "نصيحة: كن محدداً قدر الإمكان حول متطلباتك لمساعدتنا في تقديم عرض سعر دقيق."
                      : "Tip: Be as specific as possible about your requirements to help us provide an accurate quote."}
                  </p>
                </div>
              </div>
            )}

            {/* Step 6 - Review & Submit */}
            {currentStep === 6 && (
              <div className="space-y-6">
                <div className="space-y-4">
                  {/* Personal Info Summary */}
                  <div className="p-4 bg-muted/50 rounded-lg">
                    <h4 className="font-medium mb-3 flex items-center gap-2">
                      <User className="w-4 h-4" />
                      {t("wizard.step1.title")}
                    </h4>
                    <div className="grid gap-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">{t("wizard.step1.fullName")}</span>
                        <span>{formData.fullName}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">{t("wizard.step1.entity")}</span>
                        <span>{formData.entity}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">{t("wizard.step1.email")}</span>
                        <span dir="ltr">{formData.email}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">{t("wizard.step1.phone")}</span>
                        <span dir="ltr">{formData.phone}</span>
                      </div>
                    </div>
                  </div>

                  {/* Project Summary */}
                  <div className="p-4 bg-muted/50 rounded-lg">
                    <h4 className="font-medium mb-3 flex items-center gap-2">
                      <Briefcase className="w-4 h-4" />
                      {t("wizard.step2.title")}
                    </h4>
                    <div className="grid gap-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">{t("wizard.step2.projectName")}</span>
                        <span>{formData.projectName}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">{t("wizard.step2.projectType")}</span>
                        <span>{projectTypes.find(p => p.value === formData.projectType)?.label}</span>
                      </div>
                    </div>
                  </div>

                  {/* Consultancy Type Summary */}
                  <div className="p-4 bg-muted/50 rounded-lg">
                    <h4 className="font-medium mb-3 flex items-center gap-2">
                      <Sparkles className="w-4 h-4" />
                      {t("wizard.step3.title")}
                    </h4>
                    {formData.consultancyType && (
                      <div className="flex items-center gap-3">
                        {formData.consultancyType === "entry" && <Lightbulb className="w-5 h-5 text-emerald-500" />}
                        {formData.consultancyType === "professional" && <Sparkles className="w-5 h-5 text-primary" />}
                        {formData.consultancyType === "expert" && <Shield className="w-5 h-5 text-amber-500" />}
                        <div>
                          <p className="font-medium">
                            {consultancyOptions.find(c => c.value === formData.consultancyType)?.title}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {consultancyOptions.find(c => c.value === formData.consultancyType)?.price}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Timeline Summary */}
                  <div className="p-4 bg-muted/50 rounded-lg">
                    <h4 className="font-medium mb-3 flex items-center gap-2">
                      <Clock className="w-4 h-4" />
                      {t("wizard.step4.title")}
                    </h4>
                    <div className="grid gap-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">{t("wizard.step4.timeline")}</span>
                        <span>{timelineOptions.find(t => t.value === formData.timeline)?.label}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">{t("wizard.step4.budget")}</span>
                        <span>{formData.budget} {language === "ar" ? "د.ب" : "BHD"}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">{t("wizard.step4.startDate")}</span>
                        <span>{formData.startDate}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Terms & Privacy */}
                <div className="space-y-4 pt-4 border-t border-border">
                  <div className="flex items-start gap-3">
                    <Checkbox
                      id="terms"
                      checked={formData.termsAccepted}
                      onCheckedChange={(checked) => updateForm("termsAccepted", checked as boolean)}
                    />
                    <Label htmlFor="terms" className="text-sm leading-relaxed cursor-pointer">
                      {t("wizard.step6.terms")} <span className="text-destructive">*</span>
                    </Label>
                  </div>
                  <div className="flex items-start gap-3">
                    <Checkbox
                      id="privacy"
                      checked={formData.privacyAccepted}
                      onCheckedChange={(checked) => updateForm("privacyAccepted", checked as boolean)}
                    />
                    <Label htmlFor="privacy" className="text-sm leading-relaxed cursor-pointer">
                      {t("wizard.step6.privacy")} <span className="text-destructive">*</span>
                    </Label>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Navigation */}
        <div className="flex items-center justify-between">
          <Button
            variant="outline"
            onClick={() => setCurrentStep((prev) => Math.max(1, prev - 1))}
            disabled={currentStep === 1}
            className="gap-2"
          >
            {dir === "rtl" ? <ArrowRight className="w-4 h-4" /> : <ArrowLeft className="w-4 h-4" />}
            {t("wizard.back")}
          </Button>
          {currentStep < TOTAL_STEPS ? (
            <Button
              onClick={() => setCurrentStep((prev) => Math.min(TOTAL_STEPS, prev + 1))}
              disabled={!canProceed()}
              className="gap-2"
            >
              {t("wizard.next")}
              {dir === "rtl" ? <ArrowLeft className="w-4 h-4" /> : <ArrowRight className="w-4 h-4" />}
            </Button>
          ) : (
            <Button
              onClick={handleSubmit}
              disabled={!canProceed() || isSubmitting}
              className="gap-2"
            >
              {isSubmitting ? t("common.loading") : t("wizard.submit")}
              {!isSubmitting && <CheckCircle className="w-4 h-4" />}
            </Button>
          )}
        </div>
      </main>
    </div>
  )
}
