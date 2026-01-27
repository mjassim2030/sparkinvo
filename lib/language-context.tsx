"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"

type Language = "en" | "ar"

interface LanguageContextType {
  language: Language
  setLanguage: (lang: Language) => void
  t: (key: string) => string
  dir: "ltr" | "rtl"
}

const translations: Record<Language, Record<string, string>> = {
  en: {
    // Navigation
    "nav.dashboard": "Dashboard",
    "nav.quotations": "Quotations",
    "nav.invoices": "Invoices",
    "nav.payments": "Payments",
    "nav.expenses": "Expenses",
    "nav.serviceRequest": "Request Service",
    "nav.settings": "Settings",
    "nav.logout": "Logout",
    
    // Dashboard
    "dashboard.title": "Dashboard",
    "dashboard.welcome": "Welcome back",
    "dashboard.totalRevenue": "Total Revenue",
    "dashboard.pendingInvoices": "Pending Invoices",
    "dashboard.paidInvoices": "Paid Invoices",
    "dashboard.totalExpenses": "Total Expenses",
    "dashboard.recentActivity": "Recent Activity",
    "dashboard.quickActions": "Quick Actions",
    "dashboard.createQuotation": "Create Quotation",
    "dashboard.createInvoice": "Create Invoice",
    "dashboard.addExpense": "Add Expense",
    "dashboard.viewReports": "View Reports",
    
    // Quotations
    "quotations.title": "Quotations & Proposals",
    "quotations.new": "New Quotation",
    "quotations.client": "Client",
    "quotations.date": "Date",
    "quotations.validUntil": "Valid Until",
    "quotations.amount": "Amount",
    "quotations.status": "Status",
    "quotations.actions": "Actions",
    "quotations.draft": "Draft",
    "quotations.sent": "Sent",
    "quotations.accepted": "Accepted",
    "quotations.rejected": "Rejected",
    "quotations.expired": "Expired",
    "quotations.convertToInvoice": "Convert to Invoice",
    "quotations.edit": "Edit",
    "quotations.delete": "Delete",
    "quotations.send": "Send",
    "quotations.preview": "Preview",
    "quotations.download": "Download PDF",
    
    // Invoices
    "invoices.title": "Invoices",
    "invoices.new": "New Invoice",
    "invoices.invoiceNumber": "Invoice #",
    "invoices.client": "Client",
    "invoices.issueDate": "Issue Date",
    "invoices.dueDate": "Due Date",
    "invoices.amount": "Amount",
    "invoices.status": "Status",
    "invoices.draft": "Draft",
    "invoices.pending": "Pending",
    "invoices.paid": "Paid",
    "invoices.overdue": "Overdue",
    "invoices.cancelled": "Cancelled",
    "invoices.markAsPaid": "Mark as Paid",
    "invoices.sendReminder": "Send Reminder",
    
    // Payments
    "payments.title": "Payments",
    "payments.received": "Received Payments",
    "payments.pending": "Pending Payments",
    "payments.date": "Date",
    "payments.invoice": "Invoice",
    "payments.amount": "Amount",
    "payments.method": "Method",
    "payments.cash": "Cash",
    "payments.bankTransfer": "Bank Transfer",
    "payments.creditCard": "Credit Card",
    "payments.cheque": "Cheque",
    "payments.recordPayment": "Record Payment",
    
    // Expenses
    "expenses.title": "Expenses",
    "expenses.new": "New Expense",
    "expenses.category": "Category",
    "expenses.date": "Date",
    "expenses.description": "Description",
    "expenses.amount": "Amount",
    "expenses.vendor": "Vendor",
    "expenses.receipt": "Receipt",
    "expenses.office": "Office Supplies",
    "expenses.travel": "Travel",
    "expenses.utilities": "Utilities",
    "expenses.salary": "Salary",
    "expenses.marketing": "Marketing",
    "expenses.other": "Other",
    
    // Service Request Wizard
    "wizard.title": "Request a Service",
    "wizard.subtitle": "Complete the form to submit your request",
    "wizard.step": "Step",
    "wizard.of": "of",
    "wizard.next": "Next",
    "wizard.back": "Back",
    "wizard.submit": "Submit Request",
    "wizard.progress": "Progress",
    
    // Step 1 - Personal Info
    "wizard.step1.title": "Personal Information",
    "wizard.step1.fullName": "Full Name",
    "wizard.step1.entity": "Entity / Organization",
    "wizard.step1.email": "Email Address",
    "wizard.step1.phone": "Phone Number",
    
    // Step 2 - Project Details
    "wizard.step2.title": "Project Details",
    "wizard.step2.projectName": "Project Name",
    "wizard.step2.projectType": "Project Type",
    "wizard.step2.description": "Project Description",
    "wizard.step2.webApp": "Web Application",
    "wizard.step2.mobileApp": "Mobile Application",
    "wizard.step2.automation": "Process Automation",
    "wizard.step2.integration": "System Integration",
    "wizard.step2.other": "Other",
    
    // Step 3 - Consultancy Type
    "wizard.step3.title": "Consultancy Type",
    "wizard.step3.selectType": "Select Consultancy Level",
    "wizard.step3.entry.title": "Entry / Advisory",
    "wizard.step3.entry.price": "40 BHD/hr",
    "wizard.step3.entry.desc": "Use-case guidance, basic requirements, tool recommendations, high-level roadmap",
    "wizard.step3.professional.title": "Professional",
    "wizard.step3.professional.price": "75 BHD/hr",
    "wizard.step3.professional.desc": "Requirements + solution design, workflow/process mapping, architecture diagrams, feasibility & cost estimate",
    "wizard.step3.expert.title": "Expert / Gov / Enterprise",
    "wizard.step3.expert.price": "150 BHD/hr",
    "wizard.step3.expert.desc": "Enterprise/government-grade architecture, governance & security considerations, risk register, compliance alignment, stakeholder workshops",
    
    // Step 4 - Timeline
    "wizard.step4.title": "Timeline & Budget",
    "wizard.step4.timeline": "Expected Timeline",
    "wizard.step4.urgent": "Urgent (< 1 week)",
    "wizard.step4.short": "Short (1-4 weeks)",
    "wizard.step4.medium": "Medium (1-3 months)",
    "wizard.step4.long": "Long (3+ months)",
    "wizard.step4.budget": "Estimated Budget (BHD)",
    "wizard.step4.startDate": "Preferred Start Date",
    
    // Step 5 - Requirements
    "wizard.step5.title": "Additional Requirements",
    "wizard.step5.features": "Key Features/Requirements",
    "wizard.step5.attachments": "Attachments",
    "wizard.step5.dragDrop": "Drag and drop files here, or click to browse",
    "wizard.step5.maxSize": "Max file size: 10MB",
    
    // Step 6 - Review
    "wizard.step6.title": "Review & Submit",
    "wizard.step6.review": "Review Your Request",
    "wizard.step6.terms": "I agree to the terms and conditions",
    "wizard.step6.privacy": "I agree to the privacy policy",
    
    // Success
    "wizard.success.title": "Request Submitted!",
    "wizard.success.message": "Thank you for your request. We will contact you within 24-48 hours.",
    "wizard.success.reference": "Reference Number",
    "wizard.success.newRequest": "Submit Another Request",
    
    // Common
    "common.search": "Search",
    "common.filter": "Filter",
    "common.export": "Export",
    "common.import": "Import",
    "common.save": "Save",
    "common.cancel": "Cancel",
    "common.delete": "Delete",
    "common.edit": "Edit",
    "common.view": "View",
    "common.add": "Add",
    "common.remove": "Remove",
    "common.yes": "Yes",
    "common.no": "No",
    "common.confirm": "Confirm",
    "common.loading": "Loading...",
    "common.noData": "No data available",
    "common.total": "Total",
    "common.subtotal": "Subtotal",
    "common.tax": "Tax",
    "common.discount": "Discount",
    "common.notes": "Notes",
    "common.items": "Items",
    "common.quantity": "Quantity",
    "common.unitPrice": "Unit Price",
    "common.bhd": "BHD",
    "common.required": "Required",
    "common.optional": "Optional",
    "common.all": "All",
    "common.thisMonth": "This Month",
    "common.thisYear": "This Year",
    "common.custom": "Custom Range",
  },
  ar: {
    // Navigation
    "nav.dashboard": "لوحة التحكم",
    "nav.quotations": "عروض الأسعار",
    "nav.invoices": "الفواتير",
    "nav.payments": "المدفوعات",
    "nav.expenses": "المصروفات",
    "nav.serviceRequest": "طلب خدمة",
    "nav.settings": "الإعدادات",
    "nav.logout": "تسجيل الخروج",
    
    // Dashboard
    "dashboard.title": "لوحة التحكم",
    "dashboard.welcome": "مرحباً بعودتك",
    "dashboard.totalRevenue": "إجمالي الإيرادات",
    "dashboard.pendingInvoices": "الفواتير المعلقة",
    "dashboard.paidInvoices": "الفواتير المدفوعة",
    "dashboard.totalExpenses": "إجمالي المصروفات",
    "dashboard.recentActivity": "النشاط الأخير",
    "dashboard.quickActions": "إجراءات سريعة",
    "dashboard.createQuotation": "إنشاء عرض سعر",
    "dashboard.createInvoice": "إنشاء فاتورة",
    "dashboard.addExpense": "إضافة مصروف",
    "dashboard.viewReports": "عرض التقارير",
    
    // Quotations
    "quotations.title": "عروض الأسعار والمقترحات",
    "quotations.new": "عرض سعر جديد",
    "quotations.client": "العميل",
    "quotations.date": "التاريخ",
    "quotations.validUntil": "صالح حتى",
    "quotations.amount": "المبلغ",
    "quotations.status": "الحالة",
    "quotations.actions": "الإجراءات",
    "quotations.draft": "مسودة",
    "quotations.sent": "مُرسل",
    "quotations.accepted": "مقبول",
    "quotations.rejected": "مرفوض",
    "quotations.expired": "منتهي الصلاحية",
    "quotations.convertToInvoice": "تحويل إلى فاتورة",
    "quotations.edit": "تعديل",
    "quotations.delete": "حذف",
    "quotations.send": "إرسال",
    "quotations.preview": "معاينة",
    "quotations.download": "تحميل PDF",
    
    // Invoices
    "invoices.title": "الفواتير",
    "invoices.new": "فاتورة جديدة",
    "invoices.invoiceNumber": "رقم الفاتورة",
    "invoices.client": "العميل",
    "invoices.issueDate": "تاريخ الإصدار",
    "invoices.dueDate": "تاريخ الاستحقاق",
    "invoices.amount": "المبلغ",
    "invoices.status": "الحالة",
    "invoices.draft": "مسودة",
    "invoices.pending": "معلقة",
    "invoices.paid": "مدفوعة",
    "invoices.overdue": "متأخرة",
    "invoices.cancelled": "ملغية",
    "invoices.markAsPaid": "تحديد كمدفوعة",
    "invoices.sendReminder": "إرسال تذكير",
    
    // Payments
    "payments.title": "المدفوعات",
    "payments.received": "المدفوعات المستلمة",
    "payments.pending": "المدفوعات المعلقة",
    "payments.date": "التاريخ",
    "payments.invoice": "الفاتورة",
    "payments.amount": "المبلغ",
    "payments.method": "طريقة الدفع",
    "payments.cash": "نقداً",
    "payments.bankTransfer": "تحويل بنكي",
    "payments.creditCard": "بطاقة ائتمان",
    "payments.cheque": "شيك",
    "payments.recordPayment": "تسجيل دفعة",
    
    // Expenses
    "expenses.title": "المصروفات",
    "expenses.new": "مصروف جديد",
    "expenses.category": "الفئة",
    "expenses.date": "التاريخ",
    "expenses.description": "الوصف",
    "expenses.amount": "المبلغ",
    "expenses.vendor": "المورد",
    "expenses.receipt": "الإيصال",
    "expenses.office": "مستلزمات مكتبية",
    "expenses.travel": "سفر",
    "expenses.utilities": "مرافق",
    "expenses.salary": "رواتب",
    "expenses.marketing": "تسويق",
    "expenses.other": "أخرى",
    
    // Service Request Wizard
    "wizard.title": "طلب خدمة",
    "wizard.subtitle": "أكمل النموذج لإرسال طلبك",
    "wizard.step": "الخطوة",
    "wizard.of": "من",
    "wizard.next": "التالي",
    "wizard.back": "السابق",
    "wizard.submit": "إرسال الطلب",
    "wizard.progress": "التقدم",
    
    // Step 1 - Personal Info
    "wizard.step1.title": "المعلومات الشخصية",
    "wizard.step1.fullName": "الاسم الكامل",
    "wizard.step1.entity": "الجهة / المؤسسة",
    "wizard.step1.email": "البريد الإلكتروني",
    "wizard.step1.phone": "رقم الهاتف",
    
    // Step 2 - Project Details
    "wizard.step2.title": "تفاصيل المشروع",
    "wizard.step2.projectName": "اسم المشروع",
    "wizard.step2.projectType": "نوع المشروع",
    "wizard.step2.description": "وصف المشروع",
    "wizard.step2.webApp": "تطبيق ويب",
    "wizard.step2.mobileApp": "تطبيق جوال",
    "wizard.step2.automation": "أتمتة العمليات",
    "wizard.step2.integration": "تكامل الأنظمة",
    "wizard.step2.other": "أخرى",
    
    // Step 3 - Consultancy Type
    "wizard.step3.title": "نوع الاستشارة",
    "wizard.step3.selectType": "اختر مستوى الاستشارة",
    "wizard.step3.entry.title": "استشارة مبدئية",
    "wizard.step3.entry.price": "40 دينار/ساعة",
    "wizard.step3.entry.desc": "إرشادات حالات الاستخدام، المتطلبات الأساسية، توصيات الأدوات، خارطة طريق عامة",
    "wizard.step3.professional.title": "احترافية",
    "wizard.step3.professional.price": "75 دينار/ساعة",
    "wizard.step3.professional.desc": "المتطلبات + تصميم الحل، رسم خرائط سير العمل/العمليات، مخططات الهندسة المعمارية، تقدير الجدوى والتكلفة",
    "wizard.step3.expert.title": "خبير / حكومي / مؤسسي",
    "wizard.step3.expert.price": "150 دينار/ساعة",
    "wizard.step3.expert.desc": "هندسة معمارية على مستوى المؤسسات/الحكومة، اعتبارات الحوكمة والأمان، سجل المخاطر، التوافق مع المعايير، ورش عمل أصحاب المصلحة",
    
    // Step 4 - Timeline
    "wizard.step4.title": "الجدول الزمني والميزانية",
    "wizard.step4.timeline": "الجدول الزمني المتوقع",
    "wizard.step4.urgent": "عاجل (أقل من أسبوع)",
    "wizard.step4.short": "قصير (1-4 أسابيع)",
    "wizard.step4.medium": "متوسط (1-3 أشهر)",
    "wizard.step4.long": "طويل (3+ أشهر)",
    "wizard.step4.budget": "الميزانية التقديرية (دينار)",
    "wizard.step4.startDate": "تاريخ البدء المفضل",
    
    // Step 5 - Requirements
    "wizard.step5.title": "متطلبات إضافية",
    "wizard.step5.features": "الميزات/المتطلبات الرئيسية",
    "wizard.step5.attachments": "المرفقات",
    "wizard.step5.dragDrop": "اسحب وأفلت الملفات هنا، أو انقر للتصفح",
    "wizard.step5.maxSize": "الحد الأقصى لحجم الملف: 10 ميجابايت",
    
    // Step 6 - Review
    "wizard.step6.title": "المراجعة والإرسال",
    "wizard.step6.review": "راجع طلبك",
    "wizard.step6.terms": "أوافق على الشروط والأحكام",
    "wizard.step6.privacy": "أوافق على سياسة الخصوصية",
    
    // Success
    "wizard.success.title": "تم إرسال الطلب!",
    "wizard.success.message": "شكراً لطلبك. سنتواصل معك خلال 24-48 ساعة.",
    "wizard.success.reference": "رقم المرجع",
    "wizard.success.newRequest": "إرسال طلب آخر",
    
    // Common
    "common.search": "بحث",
    "common.filter": "تصفية",
    "common.export": "تصدير",
    "common.import": "استيراد",
    "common.save": "حفظ",
    "common.cancel": "إلغاء",
    "common.delete": "حذف",
    "common.edit": "تعديل",
    "common.view": "عرض",
    "common.add": "إضافة",
    "common.remove": "إزالة",
    "common.yes": "نعم",
    "common.no": "لا",
    "common.confirm": "تأكيد",
    "common.loading": "جاري التحميل...",
    "common.noData": "لا توجد بيانات",
    "common.total": "الإجمالي",
    "common.subtotal": "المجموع الفرعي",
    "common.tax": "الضريبة",
    "common.discount": "الخصم",
    "common.notes": "ملاحظات",
    "common.items": "العناصر",
    "common.quantity": "الكمية",
    "common.unitPrice": "سعر الوحدة",
    "common.bhd": "د.ب",
    "common.required": "مطلوب",
    "common.optional": "اختياري",
    "common.all": "الكل",
    "common.thisMonth": "هذا الشهر",
    "common.thisYear": "هذا العام",
    "common.custom": "نطاق مخصص",
  },
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined)

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>("en")

  useEffect(() => {
    const savedLang = localStorage.getItem("spark-flow-lang") as Language
    if (savedLang && (savedLang === "en" || savedLang === "ar")) {
      setLanguageState(savedLang)
    }
  }, [])

  const setLanguage = (lang: Language) => {
    setLanguageState(lang)
    localStorage.setItem("spark-flow-lang", lang)
    document.documentElement.lang = lang
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr"
    // Apply Tajawal font for Arabic
    if (lang === "ar") {
      document.body.classList.add("font-arabic")
    } else {
      document.body.classList.remove("font-arabic")
    }
  }

  const t = (key: string): string => {
    return translations[language][key] || key
  }

  const dir = language === "ar" ? "rtl" : "ltr"

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t, dir }}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  const context = useContext(LanguageContext)
  if (!context) {
    throw new Error("useLanguage must be used within a LanguageProvider")
  }
  return context
}
