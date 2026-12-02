// lib/receipt.ts
const SHOP_ADDRESS = 'Shop: 603/604, Block 3, Karimabad Market, Karachi'
const SHOP_PHONE_1 = '03223971174'
const SHOP_PHONE_2 = '03002307178'

async function getLogoBase64(): Promise<string> {
  try {
    const res = await fetch('/logo.png')
    const blob = await res.blob()
    return new Promise((resolve) => {
      const reader = new FileReader()
      reader.onloadend = () => resolve(reader.result as string)
      reader.readAsDataURL(blob)
    })
  } catch {
    return ''
  }
}

function buildSlipBlock(order: any, logoSrc: string, serialNo?: number): string {
  const dt = new Date(order.createdAt || Date.now())
  const dateStr = dt.toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' })
  const timeStr = dt.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })

  const items = order.items || []
  const itemsSubtotal  = items.reduce((s: number, i: any) => s + i.price * i.quantity, 0)
  const discount       = order.discount || 0
  // ── Area se jo deliveryCharge aaya wahi use hota hai; 0 sirf crash-safety ke liye ──
  const deliveryCharge = order.deliveryCharge ?? 0
  const grandTotal      = order.totalAmount ?? (itemsSubtotal - discount + deliveryCharge)
  const totalQty        = items.reduce((s: number, i: any) => s + i.quantity, 0)

  const trackingNo = order.trackingNumber || (order._id || '').toString().slice(-8).toUpperCase()
  const receiptNo  = (order._id || '').toString().slice(-6).toUpperCase()
  const serialStr  = serialNo !== undefined ? String(serialNo).padStart(4, '0') : undefined

  const custName  = order.shippingAddress?.fullName || ''
  const custPhone = order.shippingAddress?.phone || ''
  const custAlt   = order.shippingAddress?.alternatePhone || ''
  const custAddr  = [
    order.shippingAddress?.address,
    order.shippingAddress?.city,
    order.shippingAddress?.postalCode,
  ].filter(Boolean).join(', ')

  const areaLabel = order.areaName ? ` (${order.areaName})` : ''

  const logoHtml = logoSrc
    ? `<img src="${logoSrc}" style="width:70px;height:70px;object-fit:contain;" />`
    : `<span style="font-weight:900;font-size:16px;color:#c9a84c;font-family:Georgia,serif;">D</span>`

  const itemRows = items.map((item: any) => {
    const variant = [item.size, item.colour || item.color].filter(Boolean).join(' · ')
    return `
      <tr>
        <td style="padding:5px 3px;border-bottom:1px dashed #ddd;">
          <div style="font-size:11px;font-weight:600;color:#1a1a1a;">${item.name || item.productName}</div>
          ${variant ? `<div style="font-size:9px;color:#888;margin-top:1px;">${variant}</div>` : ''}
        </td>
        <td style="padding:5px 3px;border-bottom:1px dashed #ddd;text-align:center;font-size:11px;">${item.quantity}</td>
        <td style="padding:5px 3px;border-bottom:1px dashed #ddd;text-align:right;font-size:11px;">Rs${item.price.toLocaleString()}.00</td>
        <td style="padding:5px 3px;border-bottom:1px dashed #ddd;text-align:right;font-size:11px;font-weight:600;">Rs${(item.price * item.quantity).toLocaleString()}.00</td>
      </tr>`
  }).join('')

  return `
    <div class="slip">
      <div class="logo-pin">${logoHtml}</div>
      <div class="header-center">
        <h1>DAWRA'Z COLLECTION</h1>
        <p class="tagline">Style That's Deeply Rooted</p>
        <p class="meta">📞 ${SHOP_PHONE_1} &nbsp;·&nbsp; ${SHOP_PHONE_2}</p>
        <p class="meta" style="font-weight:700;color:#333;">📍 ${SHOP_ADDRESS}</p>
      </div>
      <div class="hr"></div>

      ${custName ? `
      <p class="section-heading">Customer Details</p>
      <div class="cust-block">
        <p class="cust-name">${custName}</p>
        ${custPhone ? `<p class="cust-line">📞 ${custPhone}${custAlt ? ` &nbsp;|&nbsp; Alt: ${custAlt}` : ''}</p>` : ''}
        ${custAddr ? `<p class="cust-addr">📍 ${custAddr}, Sindh</p>` : ''}
      </div>
      <div class="hr"></div>` : ''}

      <table class="meta-table">
        <tr><td>Date / Time</td><td>${dateStr}, ${timeStr}</td></tr>
        ${serialStr ? `<tr><td>Sr. No.</td><td><strong>${serialStr}</strong></td></tr>` : ''}
        <tr><td>Order No.</td><td><strong>${trackingNo}</strong></td></tr>
        <tr><td>Order ID</td><td>#${receiptNo}</td></tr>
        <tr><td>Delivery Type</td><td><strong>COD</strong></td></tr>
        <tr><td>Amount</td><td><strong>Rs${grandTotal.toLocaleString()}.00</strong></td></tr>
      </table>
      <div class="hr"></div>
      <table class="items">
        <thead>
          <tr>
            <th style="text-align:left;">Item</th>
            <th>Qty</th>
            <th style="text-align:right;">Rate</th>
            <th style="text-align:right;">Amount</th>
          </tr>
        </thead>
        <tbody>${itemRows}</tbody>
      </table>
      <div class="hr"></div>
      <table class="totals">
        <tr><td>Items Subtotal</td><td>Rs${itemsSubtotal.toLocaleString()}.00</td></tr>
        ${discount > 0 ? `<tr class="disc"><td>Discount${order.couponCode ? ` (${order.couponCode})` : ''}</td><td>-Rs${discount.toLocaleString()}.00</td></tr>` : ''}
        <tr><td>Delivery</td><td>Rs${deliveryCharge.toLocaleString()}.00</td></tr>
        <tr class="grand"><td>Grand Total</td><td>Rs${grandTotal.toLocaleString()}.00</td></tr>
      </table>
      <p class="meta" style="margin-top:5px;">Total Qty: ${totalQty} &nbsp;|&nbsp; Items: ${items.length}</p>
      <div class="hr"></div>
      <p class="note">No Return &nbsp;·&nbsp; Exchange Only Within 7 Days</p>
      <p class="shipper">Shipper: Dawra'z Collection</p>
      <p class="thanks">Thank you for choosing us!<br/>We're honored to serve you.</p>
      <p class="created-by">Created by Soft Technix | 03151133634</p>
    </div>`
}

function wrapSlipsPage(blocks: string[]): string {
  const pages: string[][] = []
  for (let i = 0; i < blocks.length; i += 2) {
    pages.push(blocks.slice(i, i + 2))
  }

  const pagesHtml = pages.map((pair, i) => `
    <div class="page${i > 0 ? ' page-break' : ''}">
      <div class="page-row">
        ${pair.join('')}
      </div>
    </div>
  `).join('')

  return `<!DOCTYPE html>
<html><head><meta charset="UTF-8"/>
<title>Receipt - Dawra'z Collection</title>
<style>
  * { margin:0; padding:0; box-sizing:border-box; font-family: Arial, sans-serif; }
  body { background:#f1f1f1; padding:20px; }
  .page { width: 281mm; margin: 0 auto 10mm; }
  .page-break { page-break-before: always; }
  .page-row { display:flex; gap:6mm; justify-content:center; align-items:flex-start; }
  .slip { position: relative; width: 135mm; min-height: 188mm; background:#fff; padding:5mm; box-sizing:border-box; overflow:hidden; }
  .logo-pin {
  position: absolute; top: 3mm; left: 3mm;
  width:70px; height:70px;
  display:flex; align-items:center; justify-content:center;
  z-index:2; overflow:hidden;
}
  .header-center { text-align:center; padding-top:1px; }
  h1 { font-size:13px; letter-spacing:1px; color:#0d1b2a; }
  .tagline { font-size:8px; color:#c9a84c; letter-spacing:1px; margin-top:1px; }
  .meta { font-size:9px; color:#555; margin-top:3px; text-align:center; }
  .section-heading { font-size:9px; color:#94a3b8; text-transform:uppercase; letter-spacing:1px; font-weight:700; margin-bottom:3px; }
  .cust-block { padding: 2px 0; }
  .cust-name { font-size:10px; font-weight:700; color:#1a1a1a; }
  .cust-line { font-size:9px; color:#555; margin-top:2px; }
  .cust-addr { font-size:9px; color:#444; font-weight:600; line-height:1.35; margin-top:2px; }
  .meta-table { width:100%; font-size:10px; }
  .meta-table td { padding:2px 0; color:#333; }
  .meta-table td:first-child { color:#888; }
  .meta-table td:last-child { text-align:right; font-weight:600; }
  .hr { border-top:1px dashed #999; margin:5px 0; }
  table.items { width:100%; border-collapse:collapse; }
  table.items th { font-size:9px; text-transform:uppercase; color:#888; padding-bottom:3px; border-bottom:1px solid #333; text-align:center; }
  table.totals { width:100%; font-size:11px; margin-top:2px; }
  table.totals td { padding:2px 0; }
  table.totals td:last-child { text-align:right; font-weight:600; }
  table.totals tr.disc td { color:#16a34a; }
  table.totals tr.grand td { font-size:13px; font-weight:800; border-top:1px solid #333; padding-top:4px; }
  .note { font-size:8px; color:#888; text-align:center; }
  .shipper { font-size:9px; font-weight:700; text-align:center; margin-top:5px; color:#1a1a1a; }
  .thanks { font-size:10px; font-weight:700; text-align:center; margin-top:5px; }
  .created-by { font-size:8px; color:#aaa; text-align:center; margin-top:5px; }
  @page { size: A4 landscape; margin: 8mm; }
  @media print {
    body { background:#fff; padding:0; }
    .page { width:auto; margin:0; }
    .no-print { display:none !important; }
  }
</style></head>
<body>
  ${pagesHtml}
</body></html>`
}

// ── Admin: single order → 1 copy only ──
export async function generateOrderSlipHTML(order: any, serialNo?: number): Promise<string> {
  const logoSrc = await getLogoBase64()
  const block = buildSlipBlock(order, logoSrc, serialNo)
  return wrapSlipsPage([block])
}

// ── Admin: multiple orders → serial 0001, 0002... 2 per page ──
export async function generateOrderSlipsHTML(orders: any[]): Promise<string> {
  const logoSrc = await getLogoBase64()
  if (orders.length === 1) {
    const block = buildSlipBlock(orders[0], logoSrc, 1)
    return wrapSlipsPage([block])
  }
  const blocks = orders.map((o, i) => buildSlipBlock(o, logoSrc, i + 1))
  return wrapSlipsPage(blocks)
}

// ── Customer Receipt (order-success / my-orders) ──
export async function generateCustomerReceiptHTML(order: any): Promise<string> {
  const logoSrc = await getLogoBase64()

  const date = new Date(order.createdAt).toLocaleDateString('en-PK', {
    day: '2-digit', month: 'long', year: 'numeric'
  })

  const itemsSubtotal = order.items.reduce(
    (sum: number, item: any) => sum + item.price * item.quantity, 0
  )
  const discount       = order.discount || 0
  // ── Area se jo deliveryCharge aaya wahi use hota hai; 0 sirf crash-safety ke liye ──
  const deliveryCharge = order.deliveryCharge ?? 0
  const grandTotal      = order.totalAmount ?? (itemsSubtotal - discount + deliveryCharge)
  const altPhone        = order.shippingAddress?.alternatePhone || ''
  const areaLabel        = order.areaName ? ` (${order.areaName})` : ''

  const logoHtml = logoSrc
    ? `<img src="${logoSrc}" style="width:110px;height:110px;object-fit:contain;" />`
    : `<div style="width:110px;height:110px;display:flex;align-items:center;justify-content:center;font-size:34px;font-weight:900;color:#c9a84c;font-family:Georgia,serif;">D</div>`

  const itemRows = order.items.map((item: any) => {
    const variant = [item.size, item.colour || item.color].filter(Boolean).join(' / ')
    return `
    <tr>
      <td style="padding:10px 12px;border-bottom:1px solid #eef0f3;font-size:13px;color:#2d3748;">
        ${item.name || item.productName}
        ${variant ? `<br/><span style="font-size:11px;color:#94a3b8;">${variant}</span>` : ''}
      </td>
      <td style="padding:10px 12px;border-bottom:1px solid #eef0f3;font-size:13px;color:#4a5568;text-align:center;">${item.quantity}</td>
      <td style="padding:10px 12px;border-bottom:1px solid #eef0f3;font-size:13px;color:#4a5568;text-align:right;">Rs.${item.price.toLocaleString()}</td>
      <td style="padding:10px 12px;border-bottom:1px solid #eef0f3;font-size:13px;font-weight:600;color:#2d3748;text-align:right;">Rs.${(item.price * item.quantity).toLocaleString()}</td>
    </tr>`
  }).join('')

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Receipt — Dawra'z Collection</title>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700&family=Inter:wght@400;500;600;700&display=swap');
    * { margin:0; padding:0; box-sizing:border-box; }
    body { background:#f7f8fa; font-family:'Inter',sans-serif; }
    .page { max-width:680px; margin:40px auto; background:#fff; border-radius:16px; overflow:hidden; box-shadow:0 4px 24px rgba(0,0,0,0.08); }
    @media print {
      body { background:#fff; }
      .page { margin:0; box-shadow:none; border-radius:0; }
    }
  </style>
</head>
<body>
  <div class="page">
    <div style="background:linear-gradient(135deg,#0d1b2a 0%,#1a2f45 100%);padding:40px 40px 32px;text-align:center;">
      <div style="margin:0 auto 16px;width:110px;height:110px;">${logoHtml}</div>
      <h1 style="font-family:'Playfair Display',serif;font-size:28px;font-weight:700;color:#fff;letter-spacing:3px;text-transform:uppercase;margin-bottom:4px;">DAWRA'Z COLLECTION</h1>
      <p style="font-size:12px;color:#c9a84c;letter-spacing:2px;text-transform:uppercase;margin-bottom:18px;">Style That's Deeply Rooted</p>
      <div style="display:flex;justify-content:center;gap:24px;font-size:12px;color:#94a3b8;flex-wrap:wrap;">
        <span style="font-weight:700;color:#e2e8f0;">📍 ${SHOP_ADDRESS}</span><span>📞 ${SHOP_PHONE_1}</span><span>📱 ${SHOP_PHONE_2}</span>
      </div>
    </div>
    <div style="height:3px;background:linear-gradient(90deg,#c9a84c,#f0d080,#c9a84c);"></div>
    <div style="background:#fafafa;padding:20px 40px;display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #eef0f3;flex-wrap:wrap;gap:12px;">
      <div><p style="font-size:11px;color:#94a3b8;text-transform:uppercase;font-weight:600;">Date</p><p style="font-size:14px;font-weight:600;color:#2d3748;margin-top:2px;">${date}</p></div>
      <div style="text-align:center;"><p style="font-size:11px;color:#94a3b8;text-transform:uppercase;font-weight:600;">Order No.</p><p style="font-size:14px;font-weight:700;color:#c9a84c;margin-top:2px;font-family:monospace;letter-spacing:2px;">${order.trackingNumber || '—'}</p></div>
      <div style="text-align:right;"><p style="font-size:11px;color:#94a3b8;text-transform:uppercase;font-weight:600;">Payment</p><p style="font-size:14px;font-weight:600;color:#2d3748;margin-top:2px;">Cash on Delivery (COD)</p></div>
    </div>
    <div style="padding:28px 40px 24px;">
      <p style="font-size:11px;color:#94a3b8;text-transform:uppercase;letter-spacing:1.5px;font-weight:700;margin-bottom:14px;border-bottom:1px solid #eef0f3;padding-bottom:8px;">Customer Details</p>
      <table style="width:100%;border-collapse:collapse;">
        <tr><td style="padding:4px 0;font-size:13px;color:#94a3b8;width:100px;">Name</td><td style="padding:4px 0;font-size:13px;font-weight:600;color:#2d3748;">${order.shippingAddress?.fullName || '—'}</td></tr>
        <tr><td style="padding:4px 0;font-size:13px;color:#94a3b8;">Phone</td><td style="padding:4px 0;font-size:13px;font-weight:600;color:#2d3748;">${order.shippingAddress?.phone || '—'}${altPhone ? ` &nbsp;|&nbsp; Alt: ${altPhone}` : ''}</td></tr>
        <tr><td style="padding:4px 0;font-size:13px;color:#94a3b8;">Address</td><td style="padding:4px 0;font-size:13px;font-weight:700;color:#2d3748;">${order.shippingAddress?.address || ''}, ${order.shippingAddress?.city || ''}${order.shippingAddress?.postalCode ? `, ${order.shippingAddress.postalCode}` : ''}, Sindh</td></tr>
      </table>
    </div>
    <div style="padding:0 40px 28px;">
      <p style="font-size:11px;color:#94a3b8;text-transform:uppercase;letter-spacing:1.5px;font-weight:700;margin-bottom:14px;border-bottom:1px solid #eef0f3;padding-bottom:8px;">Order Items</p>
      <table style="width:100%;border-collapse:collapse;">
        <thead><tr style="background:#0d1b2a;">
          <th style="padding:10px 12px;font-size:11px;font-weight:700;color:#fff;text-align:left;">Product</th>
          <th style="padding:10px 12px;font-size:11px;font-weight:700;color:#fff;text-align:center;">Qty</th>
          <th style="padding:10px 12px;font-size:11px;font-weight:700;color:#fff;text-align:right;">Price</th>
          <th style="padding:10px 12px;font-size:11px;font-weight:700;color:#fff;text-align:right;">Total</th>
        </tr></thead>
        <tbody>${itemRows}</tbody>
      </table>
      <div style="border-top:2px solid #0d1b2a;">
        <table style="width:100%;border-collapse:collapse;">
          <tr><td style="padding:12px 12px 6px;font-size:13px;color:#4a5568;">Items Subtotal</td><td style="padding:12px 12px 6px;font-size:13px;color:#4a5568;text-align:right;">Rs.${itemsSubtotal.toLocaleString()}</td></tr>
          ${discount > 0 ? `<tr><td style="padding:6px 12px;font-size:13px;color:#16a34a;">Discount${order.couponCode ? ` (${order.couponCode})` : ''}</td><td style="padding:6px 12px;font-size:13px;color:#16a34a;text-align:right;">-Rs.${discount.toLocaleString()}</td></tr>` : ''}
          <tr><td style="padding:6px 12px;font-size:13px;color:#4a5568;">Delivery Charges</td><td style="padding:6px 12px;font-size:13px;color:#4a5568;text-align:right;">Rs.${deliveryCharge.toLocaleString()}</td></tr>
          <tr style="background:#c9a84c;"><td style="padding:14px 12px;font-size:15px;font-weight:700;color:#0d1b2a;">Grand Total</td><td style="padding:14px 12px;font-size:18px;font-weight:700;color:#0d1b2a;text-align:right;">Rs.${grandTotal.toLocaleString()}</td></tr>
        </table>
      </div>
    </div>
    <div style="background:#fafafa;border-top:1px solid #eef0f3;padding:24px 40px;text-align:center;">
      <p style="font-size:13px;font-weight:600;color:#2d3748;margin-bottom:6px;">Thank you for shopping with Dawra'z Collection!</p>
      <p style="font-size:12px;color:#94a3b8;margin-bottom:4px;">Exchange policy: 5–6 days from delivery date</p>
      <p style="font-size:12px;color:#94a3b8;margin-bottom:16px;">WhatsApp: ${SHOP_PHONE_1} | ${SHOP_PHONE_2}</p>
      <div style="height:1px;background:#eef0f3;margin-bottom:14px;"></div>
      <p style="font-size:11px;color:#c9a84c;letter-spacing:1px;font-weight:600;">Powered by Soft Technix &nbsp;|&nbsp; 03151133634 &nbsp;|&nbsp; 03212484162</p>
    </div>
  </div>
</body>
</html>`
}