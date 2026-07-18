export type Product = {
  id: string;
  slug: string;
  title: string;
  description: string;
  price: number; // paise
  file_size: string | null;
  format: string | null;
  category: string | null;
  video_preview_url: string | null;
  thumbnail_url: string | null;
  video_code: string | null; // optional short code for searching a project file
  file_path: string; // path inside the private `files` bucket
  is_free: boolean; // free products skip payment
  is_published: boolean;
  created_at: string;
};

export type OrderStatus = "pending" | "paid" | "failed";
export type PaymentProvider = "dev" | "razorpay" | "cashfree";

export type Order = {
  id: string;
  email: string;
  status: OrderStatus;
  amount: number; // paise
  provider: PaymentProvider;
  provider_ref: string | null;
  created_at: string;
};

export type OrderItem = {
  id: string;
  order_id: string;
  product_id: string;
  price: number; // paise snapshot
  title: string; // snapshot
};

export type CartItem = {
  productId: string;
  slug: string;
  title: string;
  price: number;
  thumbnail_url: string | null;
};
