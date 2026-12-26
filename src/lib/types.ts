export type Role = "buyer" | "seller" | "admin";
export type AccountStatus = "active" | "blocked";

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  role?: Role;
  accountStatus?: AccountStatus;
}

export interface Product {
  _id: string;
  name: string;
  slug?: string;
  shortDescription: string;
  description: string;
  category: string;
  assetType?: string;
  software?: string[];
  thumbnailUrl: string;
  previewImages: string[];
  sellerId: string;
  sellerName: string;
  price: number;
  discountPrice?: number;
  effectivePrice?: number;
  ratingAverage: number;
  reviewCount?: number;
  totalSales: number;
  fileType: string;
  fileSize: number;
  tags: string[];
  status?: string;
  rejectionReason?: string | null;
  version?: number;
  lastUpdatedAt?: string;
  createdAt?: string;
}

export interface Review {
  _id: string;
  productId?: string;
  productName?: string;
  sellerId?: string;
  buyerId?: string;
  buyerName: string;
  rating: number;
  comment: string;
  status?: string;
  moderationReason?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface Category {
  _id: string;
  name: string;
  slug: string;
  description: string;
  icon: string;
}

export interface Pagination {
  total: number;
  page: number;
  totalPages: number;
  pageSize: number;
}

export interface OrderItem {
  productId: string;
  productName: string;
  sellerId: string;
  sellerName: string;
  unitAmount: number;
  quantity: number;
  thumbnailUrl?: string;
}

export interface Order {
  _id: string;
  buyerId: string;
  buyerName?: string;
  buyerEmail?: string;
  items: OrderItem[];
  subtotal: number;
  discountAmount: number;
  totalAmount: number;
  currency: string;
  paymentStatus: "unpaid" | "paid" | "failed";
  orderStatus: string;
  gateway: string;
  transactionId?: string | null;
  validatedAt?: string | null;
  createdAt: string;
}

export interface Profile {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  role: Role;
  accountStatus: AccountStatus;
  phone: string;
  bio: string;
  wishlist: string[];
  createdAt: string;
}

export function moneyFromCents(cents: number, currency = "usd") {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: currency.toUpperCase() }).format(cents / 100);
}

export function money(amount: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(amount);
}

export function formatDate(value?: string | Date | null) {
  if (!value) return "—";
  return new Date(value).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
}
