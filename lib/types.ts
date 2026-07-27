export type BankAccount = {
  id: string;
  type: "bank" | "ewallet";
  provider: string; // e.g. "BCA", "DANA", "OVO", "GoPay"
  number: string;
  holder: string;
};

export type AdItem = {
  id: string;
  text: string;
};

export type ReviewItem = {
  id: string;
  name: string;
  rating: number; // 1-5
  text: string;
};

export type StoreConfig = {
  storeName: string;
  logoUrl: string; // data URL or external URL
  about: string;
  contact: {
    whatsapp: string;
    email: string;
    instagram: string;
  };
  theme: {
    primary: string;
    accent: string;
  };
  ads: AdItem[];
  reviews: ReviewItem[];
  qrisString: string; // owner's static QRIS EMV string (from their QRIS provider)
  banks: BankAccount[];
  waGateway: {
    provider: "fonnte" | "none";
    token: string;
    ownerNumber: string; // 62xxxxxxxxxx
  };
};

export type Product = {
  id: string;
  name: string;
  icon: string; // emoji or image URL
  price: number;
  stock: number;
  costPrice: number; // for net revenue calculation
  description: string;
  category: string;
  active: boolean;
  createdAt: number;
};

export type OrderStatus = "menunggu" | "diproses" | "berhasil" | "gagal";

export type Order = {
  id: string;
  productId: string;
  productName: string;
  productPrice: number;
  gameId: string;
  itemValue: string; // nilai item yang dibeli, e.g. "100 Coin"
  quantity: number;
  totalPrice: number;
  paymentMethod: "qris" | "bank";
  bankAccountId?: string;
  proofImage?: string; // base64 data URL uploaded by customer
  status: OrderStatus;
  failReason?: string;
  customerContact?: string;
  createdAt: number;
  updatedAt: number;
};

export type OwnerAccount = {
  username: string;
  passwordHash: string;
};
