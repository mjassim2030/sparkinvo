import type { Invoice, Quotation } from "@/lib/data-store"
import { formatCurrency, formatDate } from "@/lib/data-store"

type BaseLabels = {
  title: string
  companyName?: string
  logoUrl?: string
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
  @page { margin: 0; }
  html, body { width: 100%; height: 100%; }
  body {
    margin: 0;
    padding: 32px;
    font-family: "Inter", "Tajawal", "Arial", sans-serif;
    color: #111827;
    direction: ${dir};
  }
  .document { 
    /* removed flex/min-height to let footer float up */ 
  }
  .content { 
    /* removed flex: 1 */
    margin-bottom: 24px;
  }
  h1, h2, h3, h4 { margin: 0; }
  .header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; }
  .brand { display: flex; align-items: center; gap: 12px; }
  .brand-name { font-weight: 700; font-size: 14px; color: #6b7280; }
  .brand-logo { height: 42px; width: auto; object-fit: contain; }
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
  .footer { 
    margin-top: 20px; 
    border-top: 1px dashed #e5e7eb; 
    padding-top: 12px; 
    font-size: 12px; 
    color: #4b5563; 
    break-inside: avoid;
    page-break-inside: avoid;
  }
  .footer h4 { margin: 0 0 6px; font-size: 12px; color: #111827; }
  .footer-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
  .footer-list { margin: 0; padding: 0; list-style: none; line-height: 1.6; }
  .footer-list li { margin: 0; }
  @media print {
    body {
      margin: 0;
      padding: 24px;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
  }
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
        <div class="document">
          <div class="content">
            <div class="header">
              <div class="brand">
                ${labels.logoUrl ? `<img src="${escapeHtml(labels.logoUrl)}" class="brand-logo" alt="Logo" />` : ""}
                <div>
                  <div class="doc-title">${escapeHtml(labels.title)}</div>
                  ${labels.companyName ? `<div class="brand-name">${escapeHtml(labels.companyName)}</div>` : ""}
                </div>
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
          </div>
          <div class="footer">
            <div class="footer-grid">
              <div>
                <h4>Payment Details</h4>
                <ul class="footer-list">
                  <li>Company: SPARK HUB COMPUTER CONSULTANCY</li>
                <li>ID Number: 111576-2</li>
                <li>Bank Account Number: 303665100100</li>
                <li>Currency: BHD</li>
                <li>IBAN: BH05ALSA00303665100100</li>
                <li>SWIFT CODE: ALSAHBMB</li>
              </ul>
            </div>
            <div>
              <h4>Terms &amp; Conditions</h4>
              <ul class="footer-list">
                <li>Payment is due within 15 days of the issue date.</li>
                <li>Please include the quotation number as the payment reference.</li>
              </ul>
            </div>
          </div>
          </div>
        </div>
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
        <div class="document">
          <div class="content">
            <div class="header">
              <div class="brand">
                ${labels.logoUrl ? `<img src="${escapeHtml(labels.logoUrl)}" class="brand-logo" alt="Logo" />` : ""}
                <div>
                  <div class="doc-title">${escapeHtml(labels.title)}</div>
                  ${labels.companyName ? `<div class="brand-name">${escapeHtml(labels.companyName)}</div>` : ""}
                </div>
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
              ${(invoice.amountPaid > 0 || invoice.status === "paid" || invoice.status === "partially_paid") ? `
                <div class="total-row" style="color: #059669; margin-top: 8px; border-top: 1px dashed #e5e7eb; padding-top: 8px;">
                  <span>${language === "ar" ? "المبلغ المدفوع" : "Amount Paid"}</span>
                  <span>${formatCurrency(invoice.amountPaid || (invoice.status === "paid" ? invoice.total : 0), language)}</span>
                </div>
                <div class="total-row" style="font-weight: 700; color: #374151;">
                  <span>${language === "ar" ? "المبلغ المستحق" : "Balance Due"}</span>
                  <span>${formatCurrency(invoice.balance ?? (invoice.status === "paid" ? 0 : invoice.total - (invoice.amountPaid || 0)), language)}</span>
                </div>
              ` : ""}
            </div>

            ${notesBlock}
          </div>
          <div class="footer">
            <div class="footer-grid">
              <div>
                <h4>Payment Details</h4>
                <ul class="footer-list">
                  <li>Company: SPARK HUB COMPUTER CONSULTANCY</li>
                <li>ID Number: 111576-2</li>
                <li>Bank Account Number: 303665100100</li>
                <li>Currency: BHD</li>
                <li>IBAN: BH05ALSA00303665100100</li>
                <li>SWIFT CODE: ALSAHBMB</li>
              </ul>
            </div>
            <div>
              <h4>Terms &amp; Conditions</h4>
              <ul class="footer-list">
                <li>Payment is due within 15 days of the issue date.</li>
                <li>Please include the invoice number as the payment reference.</li>
              </ul>
            </div>
          </div>
          </div>
        </div>
      </body>
    </html>
  `
}
