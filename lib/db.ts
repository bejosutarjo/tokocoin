import { db } from "./firebase";
import { StoreConfig, Product, Order, OwnerAccount } from "./types";

function requireDb() {
  if (!db) throw new Error("Firebase belum dikonfigurasi. Cek environment variables FIREBASE_*.");
  return db;
}

export const defaultStoreConfig: StoreConfig = {
  storeName: "TOKO COIN",
  logoUrl: "",
  about: "Toko top-up coin & item game terpercaya, cepat, dan aman.",
  contact: { whatsapp: "", email: "", instagram: "" },
  theme: { primary: "#22C08E", accent: "#E0AE4D" },
  ads: [{ id: "1", text: "Selamat datang di TOKO COIN — top up cepat & aman!" }],
  reviews: [
    { id: "1", name: "Rizky", rating: 5, text: "Proses cepat, admin ramah, coin langsung masuk!" },
    { id: "2", name: "Dinda", rating: 5, text: "Harga bersaing dan pembayaran QRIS gampang banget." },
  ],
  qrisString: "",
  banks: [],
  waGateway: { provider: "none", token: "", ownerNumber: "" },
};

// ---------- Activation & Owner ----------

export async function isActivated(): Promise<boolean> {
  const snap = await requireDb().collection("config").doc("meta").get();
  return snap.exists && snap.data()?.activated === true;
}

export async function setActivated() {
  await requireDb().collection("config").doc("meta").set({ activated: true }, { merge: true });
}

export async function getOwner(): Promise<OwnerAccount | null> {
  const snap = await requireDb().collection("config").doc("owner").get();
  return snap.exists ? (snap.data() as OwnerAccount) : null;
}

export async function setOwner(owner: OwnerAccount) {
  await requireDb().collection("config").doc("owner").set(owner);
}

export async function getStoreConfig(): Promise<StoreConfig> {
  const snap = await requireDb().collection("config").doc("store").get();
  if (!snap.exists) return defaultStoreConfig;
  return { ...defaultStoreConfig, ...(snap.data() as StoreConfig) };
}

export async function setStoreConfig(cfg: StoreConfig) {
  await requireDb().collection("config").doc("store").set(cfg);
}

// ---------- Products ----------

export async function listProducts(): Promise<Product[]> {
  const snap = await requireDb().collection("products").get();
  return snap.docs.map((d) => d.data() as Product).sort((a, b) => b.createdAt - a.createdAt);
}

export async function getProduct(id: string): Promise<Product | null> {
  const snap = await requireDb().collection("products").doc(id).get();
  return snap.exists ? (snap.data() as Product) : null;
}

export async function saveProduct(product: Product) {
  await requireDb().collection("products").doc(product.id).set(product);
}

export async function deleteProduct(id: string) {
  await requireDb().collection("products").doc(id).delete();
}

// ---------- Orders ----------

export async function listOrders(): Promise<Order[]> {
  const snap = await requireDb().collection("orders").get();
  return snap.docs.map((d) => d.data() as Order).sort((a, b) => b.createdAt - a.createdAt);
}

export async function getOrder(id: string): Promise<Order | null> {
  const snap = await requireDb().collection("orders").doc(id).get();
  return snap.exists ? (snap.data() as Order) : null;
}

export async function saveOrder(order: Order) {
  await requireDb().collection("orders").doc(order.id).set(order);
}
