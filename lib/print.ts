import type { Invoice, Quotation } from "@/lib/data-store"
import { formatCurrency, formatDate } from "@/lib/data-store"

type BaseLabels = {
  title: string
  companyName: string
  numberLabel: string
  clientLabel: string
  itemsLabel: string
  descriptionLabel: string
  quantityLabel: string
  unitPriceLabel: string
  totalLabel: string
  subtotalLabel: string
  discountLabel: string
  notesLabel: string
}

type QuotationLabels = BaseLabels & {
  dateLabel: string
  validUntilLabel: string
}

type InvoiceLabels = BaseLabels & {
  issueDateLabel: string
  dueDateLabel: string
  statusLabel: string
}

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\"/g, "&quot;")
    .replace(/'/g, "&#39;")

const buildStyle = (dir: "ltr" | "rtl") => `
  * { box-sizing: border-box; }
  body {
    margin: 0;
    padding: 32px;
    font-family: "Inter", "Tajawal", "Arial", sans-serif;
    color: #111827;
    direction: ${dir};
  }
  h1, h2, h3, h4 { margin: 0; }
  .header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; }
  .brand { font-weight: 700; font-size: 18px; }
  .doc-title { font-size: 22px; font-weight: 700; }
  .meta { text-align: ${dir === "rtl" ? "left" : "right"}; font-size: 12px; color: #6b7280; }
  .section { display: flex; justify-content: space-between; gap: 24px; padding: 16px; border: 1px solid #e5e7eb; border-radius: 12px; margin-bottom: 20px; }
  .label { color: #6b7280; font-size: 12px; margin-bottom: 4px; }
  table { width: 100%; border-collapse: collapse; margin-top: 12px; }
  th, td { border-bottom: 1px solid #e5e7eb; padding: 10px 6px; text-align: ${dir === "rtl" ? "right" : "left"}; font-size: 13px; }
  th { color: #6b7280; font-weight: 600; }
  td.num, th.num { text-align: ${dir === "rtl" ? "left" : "right"}; }
  .totals { margin-top: 16px; max-width: 320px; margin-left: ${dir === "rtl" ? "0" : "auto"}; margin-right: ${dir === "rtl" ? "auto" : "0"}; }
  .total-row { display: flex; justify-content: space-between; padding: 6px 0; font-size: 14px; }
  .total-row strong { font-size: 16px; }
  .notes { margin-top: 20px; padding: 12px 16px; background: #f9fafb; border-radius: 10px; font-size: 13px; }
  @media print { body { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }
`

export const openPrintWindow = (html: string, title = "Document") => {
  if (typeof window === "undefined") return
  const printWindow = window.open("", "_blank", "width=900,height=700")
  if (!printWindow) return
  printWindow.document.open()
  printWindow.document.write(html)
  printWindow.document.close()
  printWindow.document.title = title
  printWindow.focus()
  printWindow.onload = () => {
    printWindow.print()
  }
}

export const buildQuotationPrintHtml = (
  quotation: Quotation,
  labels: QuotationLabels,
  language: "en" | "ar"
) => {
  const dir = language === "ar" ? "rtl" : "ltr"
  const rows = quotation.items
    .map(
      (item) => `
        <tr>
          <td>${escapeHtml(item.description)}</td>
          <td>${item.quantity}</td>
          <td class="num">${formatCurrency(item.unitPrice, language)}</td>
          <td class="num">${formatCurrency(item.total, language)}</td>
        </tr>
      `
    )
    .join("")

  const notesBlock = quotation.notes
    ? `<div class="notes"><div class="label">${escapeHtml(labels.notesLabel)}</div>${escapeHtml(quotation.notes)}</div>`
    : ""

  return `
    <!doctype html>
    <html lang="${language}" dir="${dir}">
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>${escapeHtml(quotation.number)}</title>
        <style>${buildStyle(dir)}</style>
      </head>
      <body>
        <div class="header">
          <div>
            <div class="brand">${escapeHtml(labels.companyName)}</div>
            <div class="doc-title">${escapeHtml(labels.title)}</div>
          </div>
          <div class="meta">
            <div>${escapeHtml(labels.numberLabel)}: ${escapeHtml(quotation.number)}</div>
          </div>
        </div>

        <div class="section">
          <div>
            <div class="label">${escapeHtml(labels.clientLabel)}</div>
            <div><strong>${escapeHtml(quotation.client.name)}</strong></div>
            ${quotation.client.company ? `<div>${escapeHtml(quotation.client.company)}</div>` : ""}
            ${quotation.client.email ? `<div>${escapeHtml(quotation.client.email)}</div>` : ""}
            ${quotation.client.phone ? `<div>${escapeHtml(quotation.client.phone)}</div>` : ""}
          </div>
          <div class="meta">
            <div class="label">${escapeHtml(labels.dateLabel)}</div>
            <div>${formatDate(quotation.date, language)}</div>
            <div class="label" style="margin-top: 10px;">${escapeHtml(labels.validUntilLabel)}</div>
            <div>${formatDate(quotation.validUntil, language)}</div>
          </div>
        </div>

        <div>
          <div class="label">${escapeHtml(labels.itemsLabel)}</div>
          <table>
            <thead>
              <tr>
                <th>${escapeHtml(labels.descriptionLabel)}</th>
                <th>${escapeHtml(labels.quantityLabel)}</th>
                <th class="num">${escapeHtml(labels.unitPriceLabel)}</th>
                <th class="num">${escapeHtml(labels.totalLabel)}</th>
              </tr>
            </thead>
            <tbody>
              ${rows}
            </tbody>
          </table>
        </div>

        <div class="totals">
          <div class="total-row">
            <span>${escapeHtml(labels.subtotalLabel)}</span>
            <span>${formatCurrency(quotation.subtotal, language)}</span>
          </div>
          ${quotation.discount > 0 ? `
            <div class="total-row">
              <span>${escapeHtml(labels.discountLabel)}</span>
              <span>- ${formatCurrency(quotation.discount, language)}</span>
            </div>
          ` : ""}
          <div class="total-row" style="border-top: 1px solid #e5e7eb; padding-top: 10px;">
            <strong>${escapeHtml(labels.totalLabel)}</strong>
            <strong>${formatCurrency(quotation.total, language)}</strong>
          </div>
        </div>

        ${notesBlock}
      </body>
    </html>
  `
}

export const buildInvoicePrintHtml = (
  invoice: Invoice,
  labels: InvoiceLabels,
  language: "en" | "ar"
) => {
  const dir = language === "ar" ? "rtl" : "ltr"
  const rows = invoice.items
    .map(
      (item) => `
        <tr>
          <td>${escapeHtml(item.description)}</td>
          <td>${item.quantity}</td>
          <td class="num">${formatCurrency(item.unitPrice, language)}</td>
          <td class="num">${formatCurrency(item.total, language)}</td>
        </tr>
      `
    )
    .join("")

  const notesBlock = invoice.notes
    ? `<div class="notes"><div class="label">${escapeHtml(labels.notesLabel)}</div>${escapeHtml(invoice.notes)}</div>`
    : ""

  return `
    <!doctype html>
    <html lang="${language}" dir="${dir}">
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>${escapeHtml(invoice.number)}</title>
        <style>${buildStyle(dir)}</style>
      </head>
      <body>
        <div class="header">
          <div>
            <div class="brand">${escapeHtml(labels.companyName)}</div>
            <div class="doc-title">${escapeHtml(labels.title)}</div>
          </div>
          <div class="meta">
            <div>${escapeHtml(labels.numberLabel)}: ${escapeHtml(invoice.number)}</div>
            <div>${escapeHtml(labels.statusLabel)}: ${escapeHtml(invoice.status)}</div>
          </div>
        </div>

        <div class="section">
          <div>
            <div class="label">${escapeHtml(labels.clientLabel)}</div>
            <div><strong>${escapeHtml(invoice.client.name)}</strong></div>
            ${invoice.client.company ? `<div>${escapeHtml(invoice.client.company)}</div>` : ""}
            ${invoice.client.email ? `<div>${escapeHtml(invoice.client.email)}</div>` : ""}
            ${invoice.client.phone ? `<div>${escapeHtml(invoice.client.phone)}</div>` : ""}
          </div>
          <div class="meta">
            <div class="label">${escapeHtml(labels.issueDateLabel)}</div>
            <div>${formatDate(invoice.issueDate, language)}</div>
            <div class="label" style="margin-top: 10px;">${escapeHtml(labels.dueDateLabel)}</div>
            <div>${formatDate(invoice.dueDate, language)}</div>
          </div>
        </div>

        <div>
          <div class="label">${escapeHtml(labels.itemsLabel)}</div>
          <table>
            <thead>
              <tr>
                <th>${escapeHtml(labels.descriptionLabel)}</th>
                <th>${escapeHtml(labels.quantityLabel)}</th>
                <th class="num">${escapeHtml(labels.unitPriceLabel)}</th>
                <th class="num">${escapeHtml(labels.totalLabel)}</th>
              </tr>
            </thead>
            <tbody>
              ${rows}
            </tbody>
          </table>
        </div>

        <div class="totals">
          <div class="total-row">
            <span>${escapeHtml(labels.subtotalLabel)}</span>
            <span>${formatCurrency(invoice.subtotal, language)}</span>
          </div>
          ${invoice.discount > 0 ? `
            <div class="total-row">
              <span>${escapeHtml(labels.discountLabel)}</span>
              <span>- ${formatCurrency(invoice.discount, language)}</span>
            </div>
          ` : ""}
          <div class="total-row" style="border-top: 1px solid #e5e7eb; padding-top: 10px;">
            <strong>${escapeHtml(labels.totalLabel)}</strong>
            <strong>${formatCurrency(invoice.total, language)}</strong>
          </div>
        </div>

        ${notesBlock}
      </body>
    </html>
  `
}
