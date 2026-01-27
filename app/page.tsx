"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { 
  FileText, 
  Receipt, 
  CreditCard, 
  Wallet, 
  Globe, 
  ArrowRight,
  ArrowLeft,
  CheckCircle,
  BarChart3,
  Shield,
  Clock
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"

type Language = "en" | "ar"

const translations = {
  en: {
    title: "Sparkinvo",
    subtitle: "Accounting",
    tagline: "Professional Invoicing & Financial Management",
    description: "Streamline your business finances with our comprehensive accounting solution. Manage quotations, invoices, payments, and expenses all in one place.",
    getStarted: "Get Started",
    requestService: "Request a Service",
    features: "Features",
    quotations: "Quotations & Proposals",
    quotationsDesc: "Create professional quotations and convert them to invoices seamlessly",
    invoices: "Invoicing System",
    invoicesDesc: "Generate, send, and track invoices with automated reminders",
    payments: "Payment Tracking",
    paymentsDesc: "Record and monitor all incoming payments in real-time",
    expenses: "Expense Management",
    expensesDesc: "Track and categorize business expenses with receipt uploads",
    bilingual: "Bilingual Support",
    bilingualDesc: "Full Arabic and English language support with RTL layout",
    reports: "Financial Reports",
    reportsDesc: "Comprehensive analytics and reports for informed decisions",
    whyChoose: "Why Choose Sparkinvo?",
    secure: "Secure & Reliable",
    secureDesc: "Your financial data is protected with enterprise-grade security",
    fast: "Fast & Efficient",
    fastDesc: "Save hours on financial tasks with our streamlined workflows",
    professional: "Professional Output",
    professionalDesc: "Impress clients with beautifully designed documents",
    footer: "Sparkinvo Accounting - Your Financial Partner"
  },
  ar: {
    title: "سباركنفو",
    subtitle: "للمحاسبة",
    tagline: "إدارة الفواتير والمالية الاحترافية",
    description: "قم بتبسيط الشؤون المالية لعملك من خلال حلنا المحاسبي الشامل. إدارة عروض الأسعار والفواتير والمدفوعات والمصروفات في مكان واحد.",
    getStarted: "ابدأ الآن",
    requestService: "اطلب خدمة",
    features: "المميزات",
    quotations: "عروض الأسعار والمقترحات",
    quotationsDesc: "إنشاء عروض أسعار احترافية وتحويلها إلى فواتير بسلاسة",
    invoices: "نظام الفواتير",
    invoicesDesc: "إنشاء وإرسال وتتبع الفواتير مع تذكيرات تلقائية",
    payments: "تتبع المدفوعات",
    paymentsDesc: "تسجيل ومراقبة جميع المدفوعات الواردة في الوقت الفعلي",
    expenses: "إدارة المصروفات",
    expensesDesc: "تتبع وتصنيف مصروفات الأعمال مع رفع الإيصالات",
    bilingual: "دعم ثنائي اللغة",
    bilingualDesc: "دعم كامل للغة العربية والإنجليزية مع تخطيط من اليمين لليسار",
    reports: "التقارير المالية",
    reportsDesc: "تحليلات وتقارير شاملة لاتخاذ قرارات مستنيرة",
    whyChoose: "لماذا تختار سباركنفو؟",
    secure: "آمن وموثوق",
    secureDesc: "بياناتك المالية محمية بأمان على مستوى المؤسسات",
    fast: "سريع وفعال",
    fastDesc: "وفر ساعات في المهام المالية مع سير العمل المبسط",
    professional: "مخرجات احترافية",
    professionalDesc: "أبهر العملاء بمستندات مصممة بشكل جميل",
    footer: "سباركنفو للمحاسبة - شريكك المالي"
  }
}

export default function HomePage() {
  const [language, setLanguage] = useState<Language>("en")
  const [mounted, setMounted] = useState(false)
  
  useEffect(() => {
    setMounted(true)
    const savedLang = localStorage.getItem("spark-flow-lang") as Language
    if (savedLang && (savedLang === "en" || savedLang === "ar")) {
      setLanguage(savedLang)
    }
  }, [])

  const toggleLanguage = () => {
    const newLang = language === "en" ? "ar" : "en"
    setLanguage(newLang)
    localStorage.setItem("spark-flow-lang", newLang)
  }

  const t = translations[language]
  const isRTL = language === "ar"
  const Arrow = isRTL ? ArrowLeft : ArrowRight

  if (!mounted) {
    return null
  }

  return (
    <div className={`min-h-screen bg-background ${isRTL ? "font-arabic" : "font-sans"}`} dir={isRTL ? "rtl" : "ltr"}>
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-card flex items-center justify-center">
              <img src="/logo.png" alt="Sparkinvo logo" className="w-8 h-8 object-contain" />
            </div>
            <div>
              <h1 className="font-bold text-lg text-foreground">{t.title}</h1>
              <p className="text-xs text-muted-foreground">{t.subtitle}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="sm"
              onClick={toggleLanguage}
              className="gap-2"
            >
              <Globe className="w-4 h-4" />
              {language === "en" ? "العربية" : "English"}
            </Button>
            <Link href="/login">
              <Button size="sm" className="gap-2">
                {t.getStarted}
                <Arrow className="w-4 h-4" />
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20 px-4">
        <div className="container mx-auto text-center max-w-4xl">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary mb-6">
            <img src="/logo.png" alt="Sparkinvo logo" className="w-4 h-4 object-contain" />
            <span className="text-sm font-medium">{t.tagline}</span>
          </div>
          <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-6 text-balance">
            {t.title} {t.subtitle}
          </h2>
          <p className="text-xl text-muted-foreground mb-8 text-pretty leading-relaxed">
            {t.description}
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/login">
              <Button size="lg" className="gap-2 px-8">
                {t.getStarted}
                <Arrow className="w-5 h-5" />
              </Button>
            </Link>
            <Link href="/request">
              <Button variant="outline" size="lg" className="gap-2 px-8 bg-transparent">
                {t.requestService}
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 px-4 bg-muted/30">
        <div className="container mx-auto">
          <h3 className="text-2xl font-bold text-center text-foreground mb-12">{t.features}</h3>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card className="bg-card border-border hover:border-primary/50 transition-colors">
              <CardContent className="p-6">
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                  <FileText className="w-6 h-6 text-primary" />
                </div>
                <h4 className="font-semibold text-foreground mb-2">{t.quotations}</h4>
                <p className="text-sm text-muted-foreground">{t.quotationsDesc}</p>
              </CardContent>
            </Card>
            
            <Card className="bg-card border-border hover:border-primary/50 transition-colors">
              <CardContent className="p-6">
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                  <Receipt className="w-6 h-6 text-primary" />
                </div>
                <h4 className="font-semibold text-foreground mb-2">{t.invoices}</h4>
                <p className="text-sm text-muted-foreground">{t.invoicesDesc}</p>
              </CardContent>
            </Card>
            
            <Card className="bg-card border-border hover:border-primary/50 transition-colors">
              <CardContent className="p-6">
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                  <CreditCard className="w-6 h-6 text-primary" />
                </div>
                <h4 className="font-semibold text-foreground mb-2">{t.payments}</h4>
                <p className="text-sm text-muted-foreground">{t.paymentsDesc}</p>
              </CardContent>
            </Card>
            
            <Card className="bg-card border-border hover:border-primary/50 transition-colors">
              <CardContent className="p-6">
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                  <Wallet className="w-6 h-6 text-primary" />
                </div>
                <h4 className="font-semibold text-foreground mb-2">{t.expenses}</h4>
                <p className="text-sm text-muted-foreground">{t.expensesDesc}</p>
              </CardContent>
            </Card>
            
            <Card className="bg-card border-border hover:border-primary/50 transition-colors">
              <CardContent className="p-6">
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                  <Globe className="w-6 h-6 text-primary" />
                </div>
                <h4 className="font-semibold text-foreground mb-2">{t.bilingual}</h4>
                <p className="text-sm text-muted-foreground">{t.bilingualDesc}</p>
              </CardContent>
            </Card>
            
            <Card className="bg-card border-border hover:border-primary/50 transition-colors">
              <CardContent className="p-6">
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                  <BarChart3 className="w-6 h-6 text-primary" />
                </div>
                <h4 className="font-semibold text-foreground mb-2">{t.reports}</h4>
                <p className="text-sm text-muted-foreground">{t.reportsDesc}</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Why Choose Section */}
      <section className="py-16 px-4">
        <div className="container mx-auto">
          <h3 className="text-2xl font-bold text-center text-foreground mb-12">{t.whyChoose}</h3>
          <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            <div className="text-center">
              <div className="w-16 h-16 rounded-full bg-accent/20 flex items-center justify-center mx-auto mb-4">
                <Shield className="w-8 h-8 text-accent" />
              </div>
              <h4 className="font-semibold text-foreground mb-2">{t.secure}</h4>
              <p className="text-sm text-muted-foreground">{t.secureDesc}</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 rounded-full bg-accent/20 flex items-center justify-center mx-auto mb-4">
                <Clock className="w-8 h-8 text-accent" />
              </div>
              <h4 className="font-semibold text-foreground mb-2">{t.fast}</h4>
              <p className="text-sm text-muted-foreground">{t.fastDesc}</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 rounded-full bg-accent/20 flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="w-8 h-8 text-accent" />
              </div>
              <h4 className="font-semibold text-foreground mb-2">{t.professional}</h4>
              <p className="text-sm text-muted-foreground">{t.professionalDesc}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-4 border-t border-border bg-card/50">
        <div className="container mx-auto text-center">
          <div className="flex items-center justify-center gap-2 mb-4">
            <img src="/logo.png" alt="Sparkinvo logo" className="w-5 h-5 object-contain" />
            <span className="font-semibold text-foreground">{t.title} {t.subtitle}</span>
          </div>
          <p className="text-sm text-muted-foreground">{t.footer}</p>
        </div>
      </footer>
    </div>
  )
}
