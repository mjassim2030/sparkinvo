// Types
export interface Client {
  id: string
  name: string
  email: string
  phone: string
  company?: string
  address?: string
}

export interface LineItem {
  id: string
  description: string
  quantity: number
  unitPrice: number
  total: number
}

export interface Quotation {
  id: string
  number: string
  clientId: string
  client: Client
  date: string
  validUntil: string
  items: LineItem[]
  subtotal: number
  tax: number
  discount: number
  total: number
  notes?: string
  status: "draft" | "sent" | "accepted" | "rejected" | "expired"
  createdAt: string
  updatedAt: string
}

export interface Invoice {
  id: string
  number: string
  quotationId?: string
  clientId: string
  client: Client
  issueDate: string
  dueDate: string
  items: LineItem[]
  subtotal: number
  tax: number
  discount: number
  total: number
  notes?: string
  amountPaid: number
  balance: number
  status: "draft" | "pending" | "paid" | "partially_paid" | "overdue" | "cancelled"
  createdAt: string
  updatedAt: string
}

export interface Payment {
  id: string
  invoiceId: string
  invoice: Invoice
  date: string
  amount: number
  method: "cash" | "bank_transfer" | "credit_card" | "cheque"
  reference?: string
  notes?: string
  createdAt: string
}

export interface Expense {
  id: string
  category: "office" | "travel" | "utilities" | "salary" | "marketing" | "other"
  date: string
  description: string
  amount: number
  vendor?: string
  receiptUrl?: string
  notes?: string
  createdAt: string
  updatedAt: string
}

export interface ServiceRequest {
  id: string
  referenceNumber: string
  fullName: string
  entity: string
  email: string
  phone: string
  projectName: string
  projectType: string
  description: string
  consultancyType: "entry" | "professional" | "expert"
  timeline: string
  budget: string
  startDate: string
  features: string
  termsAccepted: boolean
  privacyAccepted: boolean
  status: "pending" | "reviewed" | "accepted" | "rejected"
  createdAt: string
}

// Generate unique IDs
export const generateId = () => Math.random().toString(36).substr(2, 9)

// Generate reference numbers
export const generateQuotationNumber = () => `QT-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 10000)).padStart(4, "0")}`
export const generateInvoiceNumber = () => `INV-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 10000)).padStart(4, "0")}`
export const generateServiceRequestRef = () => `SR-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 10000)).padStart(4, "0")}`

// Mock Data
export const mockClients: Client[] = [
  { id: "1", name: "Ahmed Al-Khalifa", email: "ahmed@company.bh", phone: "+973 3333 4444", company: "Al-Khalifa Trading", address: "Manama, Bahrain" },
  { id: "2", name: "Sara Mohammed", email: "sara@enterprise.bh", phone: "+973 3355 6677", company: "Enterprise Solutions", address: "Riffa, Bahrain" },
  { id: "3", name: "Mohammed Ali", email: "mali@techco.bh", phone: "+973 3388 9900", company: "TechCo Bahrain", address: "Muharraq, Bahrain" },
  { id: "4", name: "Fatima Hassan", email: "fatima@startupbh.com", phone: "+973 3311 2233", company: "Startup BH", address: "Seef, Bahrain" },
]

export const mockQuotations: Quotation[] = [
  {
    id: "1",
    number: "QT-2026-0001",
    clientId: "1",
    client: mockClients[0],
    date: "2026-01-15",
    validUntil: "2026-02-15",
    items: [
      { id: "1", description: "Web Application Development", quantity: 1, unitPrice: 5000, total: 5000 },
      { id: "2", description: "UI/UX Design", quantity: 1, unitPrice: 1500, total: 1500 },
    ],
    subtotal: 6500,
    tax: 0,
    discount: 0,
    total: 6500,
    status: "sent",
    notes: "Initial project proposal",
    createdAt: "2026-01-15T10:00:00Z",
    updatedAt: "2026-01-15T10:00:00Z",
  },
  {
    id: "2",
    number: "QT-2026-0002",
    clientId: "2",
    client: mockClients[1],
    date: "2026-01-18",
    validUntil: "2026-02-18",
    items: [
      { id: "1", description: "System Integration Services", quantity: 40, unitPrice: 75, total: 3000 },
    ],
    subtotal: 3000,
    tax: 0,
    discount: 150,
    total: 2850,
    status: "accepted",
    createdAt: "2026-01-18T14:00:00Z",
    updatedAt: "2026-01-20T09:00:00Z",
  },
  {
    id: "3",
    number: "QT-2026-0003",
    clientId: "3",
    client: mockClients[2],
    date: "2026-01-20",
    validUntil: "2026-02-20",
    items: [
      { id: "1", description: "Mobile App Development", quantity: 1, unitPrice: 8000, total: 8000 },
      { id: "2", description: "Backend API Development", quantity: 1, unitPrice: 3000, total: 3000 },
      { id: "3", description: "Database Design", quantity: 1, unitPrice: 1000, total: 1000 },
    ],
    subtotal: 12000,
    tax: 0,
    discount: 500,
    total: 11500,
    status: "draft",
    createdAt: "2026-01-20T11:00:00Z",
    updatedAt: "2026-01-20T11:00:00Z",
  },
]

export const mockInvoices: Invoice[] = [
  {
    id: "1",
    number: "INV-2026-0001",
    clientId: "1",
    client: mockClients[0],
    issueDate: "2026-01-10",
    dueDate: "2026-02-10",
    items: [
      { id: "1", description: "Consulting Services - January", quantity: 20, unitPrice: 40, total: 800 },
    ],
    subtotal: 800,
    tax: 0,
    discount: 0,
    total: 800,
    status: "paid",
    createdAt: "2026-01-10T10:00:00Z",
    updatedAt: "2026-01-15T10:00:00Z",
  },
  {
    id: "2",
    number: "INV-2026-0002",
    clientId: "2",
    client: mockClients[1],
    issueDate: "2026-01-15",
    dueDate: "2026-02-15",
    items: [
      { id: "1", description: "Professional Consultation", quantity: 10, unitPrice: 75, total: 750 },
      { id: "2", description: "Technical Documentation", quantity: 1, unitPrice: 500, total: 500 },
    ],
    subtotal: 1250,
    tax: 0,
    discount: 0,
    total: 1250,
    status: "pending",
    createdAt: "2026-01-15T14:00:00Z",
    updatedAt: "2026-01-15T14:00:00Z",
  },
  {
    id: "3",
    number: "INV-2026-0003",
    clientId: "3",
    client: mockClients[2],
    issueDate: "2026-01-05",
    dueDate: "2026-01-20",
    items: [
      { id: "1", description: "Website Maintenance", quantity: 1, unitPrice: 300, total: 300 },
    ],
    subtotal: 300,
    tax: 0,
    discount: 0,
    total: 300,
    status: "overdue",
    createdAt: "2026-01-05T09:00:00Z",
    updatedAt: "2026-01-05T09:00:00Z",
  },
  {
    id: "4",
    number: "INV-2026-0004",
    clientId: "4",
    client: mockClients[3],
    issueDate: "2026-01-22",
    dueDate: "2026-02-22",
    items: [
      { id: "1", description: "Expert Consultation - Enterprise Architecture", quantity: 8, unitPrice: 150, total: 1200 },
    ],
    subtotal: 1200,
    tax: 0,
    discount: 0,
    total: 1200,
    status: "pending",
    createdAt: "2026-01-22T11:00:00Z",
    updatedAt: "2026-01-22T11:00:00Z",
  },
]

export const mockPayments: Payment[] = [
  {
    id: "1",
    invoiceId: "1",
    invoice: mockInvoices[0],
    date: "2026-01-15",
    amount: 800,
    method: "bank_transfer",
    reference: "TRF-2026-001",
    createdAt: "2026-01-15T10:00:00Z",
  },
]

export const mockExpenses: Expense[] = [
  {
    id: "1",
    category: "office",
    date: "2026-01-10",
    description: "Office Supplies - Printer Paper and Ink",
    amount: 85,
    vendor: "Office Depot",
    createdAt: "2026-01-10T10:00:00Z",
    updatedAt: "2026-01-10T10:00:00Z",
  },
  {
    id: "2",
    category: "utilities",
    date: "2026-01-15",
    description: "Electricity Bill - January",
    amount: 120,
    vendor: "EWA",
    createdAt: "2026-01-15T10:00:00Z",
    updatedAt: "2026-01-15T10:00:00Z",
  },
  {
    id: "3",
    category: "marketing",
    date: "2026-01-18",
    description: "Google Ads Campaign",
    amount: 250,
    vendor: "Google",
    createdAt: "2026-01-18T10:00:00Z",
    updatedAt: "2026-01-18T10:00:00Z",
  },
  {
    id: "4",
    category: "travel",
    date: "2026-01-20",
    description: "Client Meeting - Transportation",
    amount: 35,
    vendor: "Uber",
    createdAt: "2026-01-20T10:00:00Z",
    updatedAt: "2026-01-20T10:00:00Z",
  },
]

export const mockServiceRequests: ServiceRequest[] = [
  {
    id: "1",
    referenceNumber: "SR-2026-0001",
    fullName: "Khalid Al-Doseri",
    entity: "Ministry of Finance",
    email: "khalid@mof.gov.bh",
    phone: "+973 1788 8888",
    projectName: "Digital Transformation Initiative",
    projectType: "consultation",
    description: "Need expert consultation for digital transformation of government services",
    consultancyType: "expert",
    timeline: "medium",
    budget: "50000",
    startDate: "2026-02-01",
    features: "Security assessment, compliance review, stakeholder workshops",
    termsAccepted: true,
    privacyAccepted: true,
    status: "pending",
    createdAt: "2026-01-22T10:00:00Z",
  },
]

// Calculate totals
export const calculateTotals = (items: LineItem[], tax: number = 0, discount: number = 0) => {
  const subtotal = items.reduce((sum, item) => sum + item.total, 0)
  const taxAmount = subtotal * (tax / 100)
  const total = subtotal + taxAmount - discount
  return { subtotal, taxAmount, total }
}

// Format currency
export const formatCurrency = (amount: number, language: "en" | "ar" = "en") => {
  return `${amount.toFixed(3)} ${language === "ar" ? "د.ب" : "BHD"}`
}

// Format date
export const formatDate = (date: string, language: "en" | "ar" = "en") => {
  const d = new Date(date)
  return d.toLocaleDateString(language === "ar" ? "ar-BH" : "en-BH", {
    year: "numeric",
    month: "short",
    day: "numeric",
  })
}
