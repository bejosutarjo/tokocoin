// Converts an owner's static QRIS string (from their PJSP/QRIS provider dashboard)
// into a dynamic QRIS string with a fixed transaction amount baked in.
// This follows the public EMVCo QR Code standard used by QRIS in Indonesia.

function crc16ccitt(str: string): string {
  let crc = 0xffff;
  const strlen = str.length;
  for (let c = 0; c < strlen; c++) {
    crc ^= str.charCodeAt(c) << 8;
    for (let i = 0; i < 8; i++) {
      if ((crc & 0x8000) !== 0) {
        crc = (crc << 1) ^ 0x1021;
      } else {
        crc <<= 1;
      }
      crc &= 0xffff;
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, "0");
}

function buildTag(tag: string, value: string) {
  const len = value.length.toString().padStart(2, "0");
  return `${tag}${len}${value}`;
}

/**
 * @param staticQris the raw static QRIS string copied from the owner's QRIS provider
 * @param amount the transaction amount in Rupiah (integer)
 */
export function generateDynamicQris(staticQris: string, amount: number): string {
  if (!staticQris || staticQris.length < 20) {
    throw new Error("String QRIS tidak valid");
  }

  // Strip existing CRC (last 4 chars belong to tag "63" with length "04")
  let payload = staticQris.trim();
  if (payload.slice(-4).match(/^[0-9A-Fa-f]{4}$/) && payload.includes("6304")) {
    payload = payload.slice(0, payload.lastIndexOf("6304"));
  }

  // Force Point of Initiation Method (tag 01) to dynamic ("12") if present as static ("11")
  payload = payload.replace("010211", "010212");

  // Insert Transaction Amount (tag 54) right before Country Code (tag 58, "ID")
  const amountTag = buildTag("54", String(Math.round(amount)));
  const countryIdx = payload.indexOf("5802ID");
  if (countryIdx === -1) {
    throw new Error("Format QRIS tidak dikenali (tag negara 58 tidak ditemukan)");
  }
  payload = payload.slice(0, countryIdx) + amountTag + payload.slice(countryIdx);

  // Append tag 63 (CRC) placeholder then compute real CRC over payload+ "6304"
  const withCrcTag = payload + "6304";
  const crc = crc16ccitt(withCrcTag);
  return withCrcTag + crc;
}
