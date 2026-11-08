import QRCode from "qrcode";

export interface UpiPaymentParams {
  vpa: string; // e.g. saimobiles@okaxis
  payeeName: string; // e.g. Sai Mobiles & Service
  amount: number;
  transactionNote: string; // e.g. "DD-26-8902"
}

/**
 * Builds the standard NPCI UPI URI string
 */
export function buildUpiUri(params: UpiPaymentParams): string {
  const cleanVpa = encodeURIComponent(params.vpa);
  const cleanName = encodeURIComponent(params.payeeName);
  const cleanNote = encodeURIComponent(params.transactionNote);
  const amountStr = params.amount.toFixed(2);

  return `upi://pay?pa=${cleanVpa}&pn=${cleanName}&am=${amountStr}&cu=INR&tn=${cleanNote}`;
}

/**
 * Generates a base64 Data URL QR Code image from a UPI URI
 */
export async function generateUpiQrDataUrl(params: UpiPaymentParams): Promise<string> {
  const uri = buildUpiUri(params);
  try {
    return await QRCode.toDataURL(uri, {
      errorCorrectionLevel: "M",
      margin: 2,
      width: 280,
      color: {
        dark: "#0f172a",
        light: "#ffffff",
      },
    });
  } catch (err) {
    console.error("Failed to generate UPI QR:", err);
    return "";
  }
}
