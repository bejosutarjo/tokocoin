import { StoreConfig, Order } from "./types";

export function buildInvoiceMessage(order: Order, storeName: string) {
  return (
    `*Pesanan Baru - ${storeName}*\n` +
    `ID Pesanan: ${order.id}\n` +
    `Produk: ${order.productName}\n` +
    `ID Game: ${order.gameId}\n` +
    `Item: ${order.itemValue} x${order.quantity}\n` +
    `Total: Rp${order.totalPrice.toLocaleString("id-ID")}\n` +
    `Metode: ${order.paymentMethod.toUpperCase()}\n` +
    `Status: Menunggu bukti/approval\n\n` +
    `Buka panel owner untuk approve/reject transaksi ini.`
  );
}

export function waMeLink(number: string, message: string) {
  const clean = number.replace(/[^0-9]/g, "");
  return `https://wa.me/${clean}?text=${encodeURIComponent(message)}`;
}

/**
 * Attempts to send via Fonnte gateway if configured. Never throws —
 * failure just means the owner relies on the wa.me fallback link shown in the UI.
 */
export async function notifyOwnerWA(config: StoreConfig, order: Order) {
  const message = buildInvoiceMessage(order, config.storeName);
  const fallback = waMeLink(config.waGateway.ownerNumber || config.contact.whatsapp, message);

  if (config.waGateway.provider === "fonnte" && config.waGateway.token) {
    try {
      await fetch("https://api.fonnte.com/send", {
        method: "POST",
        headers: {
          Authorization: config.waGateway.token,
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({
          target: config.waGateway.ownerNumber || config.contact.whatsapp,
          message,
        }),
      });
    } catch {
      // silent — fallback link still works
    }
  }

  return fallback;
}
