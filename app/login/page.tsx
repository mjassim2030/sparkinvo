"use client"

import React from "react"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Zap, Globe, Eye, EyeOff, LogIn, ArrowLeft, ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useAuth } from "@/lib/auth-context"

type Language = "en" | "ar"

const translations = {
  en: {
    title: "Welcome Back",
    subtitle: "Sign in to your Spark Flow account",
    email: "Email Address",
    password: "Password",
    login: "Sign In",
    loggingIn: "Signing in...",
    forgotPassword: "Forgot password?",
    noAccount: "Don't have an account?",
    contactUs: "Contact us",
    error: "Invalid email or password",
    backToHome: "Back to Home",
    demoCredentials: "Demo Credentials",
    or: "or",
  },
  ar: {
    title: "مرحباً بعودتك",
    subtitle: "سجل الدخول إلى حساب سبارك فلو",
    email: "البريد الإلكتروني",
    password: "كلمة المرور",
    login: "تسجيل الدخول",
    loggingIn: "جاري تسجيل الدخول...",
    forgotPassword: "نسيت كلمة المرور؟",
    noAccount: "ليس لديك حساب؟",
    contactUs: "تواصل معنا",
    error: "البريد الإلكتروني أو كلمة المرور غير صحيحة",
    backToHome: "العودة للرئيسية",
    demoCredentials: "بيانات تجريبية",
    or: "أو",
  }
}

export default function LoginPage() {
  const [language, setLanguage] = useState<Language>("en")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [mounted, setMounted] = useState(false)
  
  const { login, isAuthenticated, isFirebaseReady } = useAuth()
  const router = useRouter()

  useEffect(() => {
    setMounted(true)
    const savedLang = localStorage.getItem("spark-flow-lang") as Language
    if (savedLang && (savedLang === "en" || savedLang === "ar")) {
      setLanguage(savedLang)
    }
  }, [])

  useEffect(() => {
    if (isAuthenticated) {
      router.push("/dashboard")
    }
  }, [isAuthenticated, router])

  const toggleLanguage = () => {
    const newLang = language === "en" ? "ar" : "en"
    setLanguage(newLang)
    localStorage.setItem("spark-flow-lang", newLang)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    if (!isFirebaseReady) {
      setError("Firebase is not configured.")
      return
    }
    setIsSubmitting(true)

    const result = await login(email, password)
    
    if (result.success) {
      router.push("/dashboard")
    } else {
      setError(result.error || t.error)
    }
    
    setIsSubmitting(false)
  }

  const fillDemoCredentials = (type: "admin" | "demo") => {
    if (type === "admin") {
      setEmail("admin@sparkflow.com")
      setPassword("admin123")
    } else {
      setEmail("demo@sparkflow.com")
      setPassword("demo123")
    }
  }

  const t = translations[language]
  const isRTL = language === "ar"
  const Arrow = isRTL ? ArrowRight : ArrowLeft

  if (!mounted) {
    return null
  }

  return (
    <div className={`min-h-screen bg-background flex flex-col ${isRTL ? "font-arabic" : "font-sans"}`} dir={isRTL ? "rtl" : "ltr"}>
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center">
              <Zap className="w-6 h-6 text-primary-foreground" />
            </div>
            <div>
              <h1 className="font-bold text-lg text-foreground">Spark Flow</h1>
              <p className="text-xs text-muted-foreground">{isRTL ? "للمحاسبة" : "Accounting"}</p>
            </div>
          </Link>
          <Button
            variant="ghost"
            size="sm"
            onClick={toggleLanguage}
            className="gap-2"
          >
            <Globe className="w-4 h-4" />
            {language === "en" ? "العربية" : "English"}
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <Link 
            href="/" 
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors"
          >
            <Arrow className="w-4 h-4" />
            {t.backToHome}
          </Link>
          
          <Card className="border-border">
            <CardHeader className="text-center pb-2">
              <div className="w-16 h-16 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <Zap className="w-8 h-8 text-primary" />
              </div>
              <CardTitle className="text-2xl">{t.title}</CardTitle>
              <CardDescription>{t.subtitle}</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                {!isFirebaseReady && (
                  <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-700 text-sm">
                    Firebase is not configured. Add NEXT_PUBLIC_FIREBASE_* values in `.env.local`.
                  </div>
                )}
                <div className="space-y-2">
                  <Label htmlFor="email">{t.email}</Label>
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@sparkflow.com"
                    required
                    dir="ltr"
                    className="text-left"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="password">{t.password}</Label>
                  <div className="relative">
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      required
                      dir="ltr"
                      className="text-left pr-10"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="absolute right-0 top-0 h-full px-3 hover:bg-transparent"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4 text-muted-foreground" />
                      ) : (
                        <Eye className="w-4 h-4 text-muted-foreground" />
                      )}
                    </Button>
                  </div>
                </div>

                {error && (
                  <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-sm">
                    {error}
                  </div>
                )}

                <Button 
                  type="submit" 
                  className="w-full gap-2" 
                  disabled={isSubmitting || !isFirebaseReady}
                >
                  {isSubmitting ? (
                    <>
                      <span className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                      {t.loggingIn}
                    </>
                  ) : (
                    <>
                      <LogIn className="w-4 h-4" />
                      {t.login}
                    </>
                  )}
                </Button>
              </form>

              {/* Demo Credentials */}
              <div className="mt-6 pt-6 border-t border-border">
                <p className="text-sm text-muted-foreground text-center mb-3">{t.demoCredentials}</p>
                <div className="flex gap-2">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="flex-1 text-xs bg-transparent"
                    onClick={() => fillDemoCredentials("admin")}
                  >
                    Admin
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="flex-1 text-xs bg-transparent"
                    onClick={() => fillDemoCredentials("demo")}
                  >
                    Demo
                  </Button>
                </div>
              </div>

              {/* Contact Link */}
              <div className="mt-6 text-center text-sm text-muted-foreground">
                {t.noAccount}{" "}
                <Link href="/request" className="text-primary hover:underline">
                  {t.contactUs}
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
