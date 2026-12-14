import QRCode from "qrcode";

/**
 * Generates an ISO-standard vector SVG QR code locally with zero external API calls.
 */
export async function generateQrSvg(text: string, width = 180): Promise<string> {
  return QRCode.toString(text, {
    type: "svg",
    width,
    margin: 2,
    errorCorrectionLevel: "M",
    color: {
      dark: "#1C1917",
      light: "#FFFFFF"
    }
  });
}
