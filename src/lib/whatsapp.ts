export interface WhatsAppMessageParams {
  customerPhone: string;
  customerName: string;
  shopName: string;
  deviceModel: string;
  jobNumber: string;
  trackUrl: string;
  estimateAmount?: number;
  billAmount?: number;
  googleReviewUrl?: string;
}

/**
 * Normalizes phone numbers to Indian 91XXXXXXXXXX format for wa.me
 */
export function cleanPhoneNumber(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.length === 10) return `91${digits}`;
  if (digits.length === 12 && digits.startsWith("91")) return digits;
  return digits;
}

/**
 * Builds zero-cost wa.me browser intent links for various repair lifecycle events
 */
export const WhatsAppLinkBuilder = {
  // 1. Initial Intake Slip (Sent right after intake)
  intakeSlip(params: WhatsAppMessageParams, isDeadOnArrival = false): string {
    const deadPhoneNote = isDeadOnArrival
      ? "\n⚠️ *Note:* Device received in non-powering state. Motherboard integrity subject to opening inspection."
      : "";

    const text = 
`*Namaste ${params.customerName}!* 🙏
Welcome to *${params.shopName}*.

Your device has been safely received for service.
📱 *Device:* ${params.deviceModel}
📋 *Job ID:* ${params.jobNumber}
${deadPhoneNote}

🔍 *Live Repair Status & Warranty Card:*
${params.trackUrl}

_We will update you here as soon as diagnosis is complete._`;

    const encoded = encodeURIComponent(text);
    return `https://wa.me/${cleanPhoneNumber(params.customerPhone)}?text=${encoded}`;
  },

  // 2. Estimate Approval Request
  estimateApproval(params: WhatsAppMessageParams & { oemCost: number; copyCost: number }): string {
    const text =
`*Namaste ${params.customerName}!* 🔧
Diagnosis for your *${params.deviceModel}* is complete at *${params.shopName}*.

*Repair Estimate Options:*
1️⃣ *OEM Original Grade:* ₹${params.oemCost} (180 Days Full Warranty)
2️⃣ *First Copy / Grade A:* ₹${params.copyCost} (30 Days Testing Window)

👉 *View Part Photos & Approve Estimate in 1-Click:*
${params.trackUrl}

_Tap the link above to select and approve your repair._`;

    const encoded = encodeURIComponent(text);
    return `https://wa.me/${cleanPhoneNumber(params.customerPhone)}?text=${encoded}`;
  },

  // 3. Ready for Delivery Notification
  readyForPickup(params: WhatsAppMessageParams & { billAmount: number }): string {
    const text =
`🎉 *Your device is READY for Pickup!*
*Namaste ${params.customerName}*, your *${params.deviceModel}* (Job: ${params.jobNumber}) is fully repaired and bench-tested.

💰 *Total Bill:* ₹${params.billAmount}
📍 *Pickup Location:* ${params.shopName}

📄 *Digital Bill & Warranty Passbook:*
${params.trackUrl}

_Cash and UPI (GPay / PhonePe / Paytm) accepted at the counter._`;

    const encoded = encodeURIComponent(text);
    return `https://wa.me/${cleanPhoneNumber(params.customerPhone)}?text=${encoded}`;
  },

  // 4. 24-Hour Google Maps 5-Star Review Booster
  googleReviewBooster(params: WhatsAppMessageParams): string {
    const text =
`*Namaste ${params.customerName}!* 😊
Hope your *${params.deviceModel}* is working smoothly after yesterday's repair!

If you were satisfied with our service, could you please take 30 seconds to support *${params.shopName}* with a 5-Star review on Google? It helps our small business immensely! ⭐⭐⭐⭐⭐

🌟 *Tap to leave a review:*
${params.googleReviewUrl || "https://maps.google.com"}

_Dhanyawad!_`;

    const encoded = encodeURIComponent(text);
    return `https://wa.me/${cleanPhoneNumber(params.customerPhone)}?text=${encoded}`;
  },
};
