import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  orderBy,
  query,
  updateDoc,
  type Unsubscribe,
} from "firebase/firestore"
import { db } from "@/lib/firebase"
import type { Client, Expense, Invoice, Payment, Quotation } from "@/lib/data-store"

const ensureDb = () => {
  if (!db) {
    throw new Error("Firebase is not configured. Add NEXT_PUBLIC_FIREBASE_* env values.")
  }
  return db
}

const nowIso = () => new Date().toISOString()

const userCollection = (uid: string, name: string) =>
  collection(ensureDb(), "users", uid, name)

const docWithId = <T>(snap: { id: string; data: () => unknown }): T => {
  const data = snap.data() as Record<string, unknown>
  return { ...data, id: snap.id } as T
}

const sanitizeData = (value: unknown): unknown => {
  if (Array.isArray(value)) {
    return value.map((item) => sanitizeData(item))
  }
  if (value && typeof value === "object") {
    const entries = Object.entries(value as Record<string, unknown>)
      .filter(([, v]) => v !== undefined)
      .map(([k, v]) => [k, sanitizeData(v)])
    return Object.fromEntries(entries)
  }
  return value
}

export const subscribeClients = (
  uid: string,
  onData: (clients: Client[]) => void,
  onError?: (error: Error) => void
): Unsubscribe => {
  const q = query(userCollection(uid, "clients"), orderBy("createdAt", "desc"))
  return onSnapshot(
    q,
    (snapshot) => {
      const clients = snapshot.docs.map((snap) => docWithId<Client>(snap))
      onData(clients)
    },
    (error) => onError?.(error as Error)
  )
}

export const createClient = async (uid: string, data: Omit<Client, "id">) => {
  const payload = sanitizeData({
    ...data,
    createdAt: nowIso(),
    updatedAt: nowIso(),
  }) as Omit<Client, "id">
  const ref = await addDoc(userCollection(uid, "clients"), payload)
  return ref.id
}

export const subscribeQuotations = (
  uid: string,
  onData: (quotations: Quotation[]) => void,
  onError?: (error: Error) => void
): Unsubscribe => {
  const q = query(userCollection(uid, "quotations"), orderBy("createdAt", "desc"))
  return onSnapshot(
    q,
    (snapshot) => {
      const quotations = snapshot.docs.map((snap) => docWithId<Quotation>(snap))
      onData(quotations)
    },
    (error) => onError?.(error as Error)
  )
}

export const getQuotation = async (uid: string, quotationId: string) => {
  const snap = await getDoc(doc(ensureDb(), "users", uid, "quotations", quotationId))
  if (!snap.exists()) {
    return null
  }
  return docWithId<Quotation>(snap)
}

export const createQuotation = async (uid: string, data: Omit<Quotation, "id">) => {
  const payload = sanitizeData({
    ...data,
    createdAt: nowIso(),
    updatedAt: nowIso(),
  }) as Omit<Quotation, "id">
  const ref = await addDoc(userCollection(uid, "quotations"), payload)
  return ref.id
}

export const updateQuotation = async (
  uid: string,
  quotationId: string,
  updates: Partial<Quotation>
) => {
  const payload = sanitizeData({
    ...updates,
    updatedAt: nowIso(),
  }) as Partial<Quotation>
  await updateDoc(doc(ensureDb(), "users", uid, "quotations", quotationId), payload)
}

export const deleteQuotation = async (uid: string, quotationId: string) => {
  await deleteDoc(doc(ensureDb(), "users", uid, "quotations", quotationId))
}

export const subscribeInvoices = (
  uid: string,
  onData: (invoices: Invoice[]) => void,
  onError?: (error: Error) => void
): Unsubscribe => {
  const q = query(userCollection(uid, "invoices"), orderBy("createdAt", "desc"))
  return onSnapshot(
    q,
    (snapshot) => {
      const invoices = snapshot.docs.map((snap) => docWithId<Invoice>(snap))
      onData(invoices)
    },
    (error) => onError?.(error as Error)
  )
}

export const getInvoice = async (uid: string, invoiceId: string) => {
  const snap = await getDoc(doc(ensureDb(), "users", uid, "invoices", invoiceId))
  if (!snap.exists()) {
    return null
  }
  return docWithId<Invoice>(snap)
}

export const createInvoice = async (uid: string, data: Omit<Invoice, "id">) => {
  const payload = sanitizeData({
    ...data,
    createdAt: nowIso(),
    updatedAt: nowIso(),
  }) as Omit<Invoice, "id">
  const ref = await addDoc(userCollection(uid, "invoices"), payload)
  return ref.id
}

export const updateInvoice = async (
  uid: string,
  invoiceId: string,
  updates: Partial<Invoice>
) => {
  const payload = sanitizeData({
    ...updates,
    updatedAt: nowIso(),
  }) as Partial<Invoice>
  await updateDoc(doc(ensureDb(), "users", uid, "invoices", invoiceId), payload)
}

export const deleteInvoice = async (uid: string, invoiceId: string) => {
  await deleteDoc(doc(ensureDb(), "users", uid, "invoices", invoiceId))
}

export const subscribeExpenses = (
  uid: string,
  onData: (expenses: Expense[]) => void,
  onError?: (error: Error) => void
): Unsubscribe => {
  const q = query(userCollection(uid, "expenses"), orderBy("createdAt", "desc"))
  return onSnapshot(
    q,
    (snapshot) => {
      const expenses = snapshot.docs.map((snap) => docWithId<Expense>(snap))
      onData(expenses)
    },
    (error) => onError?.(error as Error)
  )
}

export const createExpense = async (uid: string, data: Omit<Expense, "id">) => {
  const payload = sanitizeData({
    ...data,
    createdAt: nowIso(),
    updatedAt: nowIso(),
  }) as Omit<Expense, "id">
  const ref = await addDoc(userCollection(uid, "expenses"), payload)
  return ref.id
}

export const deleteExpense = async (uid: string, expenseId: string) => {
  await deleteDoc(doc(ensureDb(), "users", uid, "expenses", expenseId))
}

export const subscribePayments = (
  uid: string,
  onData: (payments: Payment[]) => void,
  onError?: (error: Error) => void
): Unsubscribe => {
  const q = query(userCollection(uid, "payments"), orderBy("createdAt", "desc"))
  return onSnapshot(
    q,
    (snapshot) => {
      const payments = snapshot.docs.map((snap) => docWithId<Payment>(snap))
      onData(payments)
    },
    (error) => onError?.(error as Error)
  )
}

export const createPayment = async (uid: string, data: Omit<Payment, "id">) => {
  const payload = sanitizeData({
    ...data,
    createdAt: nowIso(),
  }) as Omit<Payment, "id">
  const ref = await addDoc(userCollection(uid, "payments"), payload)
  return ref.id
}

export const updatePayment = async (
  uid: string,
  paymentId: string,
  updates: Partial<Payment>
) => {
  const payload = sanitizeData({
    ...updates,
    updatedAt: nowIso(),
  }) as Partial<Payment>
  await updateDoc(doc(ensureDb(), "users", uid, "payments", paymentId), payload)
}

export const deletePayment = async (uid: string, paymentId: string) => {
  await deleteDoc(doc(ensureDb(), "users", uid, "payments", paymentId))
}

export const updateExpense = async (
  uid: string,
  expenseId: string,
  updates: Partial<Expense>
) => {
  const payload = sanitizeData({
    ...updates,
    updatedAt: nowIso(),
  }) as Partial<Expense>
  await updateDoc(doc(ensureDb(), "users", uid, "expenses", expenseId), payload)
}
