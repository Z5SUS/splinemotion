import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Format paise (integer) as INR currency. */
export function formatPrice(paise: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(paise / 100);
}

/** Display label for a product's price: "Free" for free items, else INR. */
export function priceLabel(product: {
  is_free?: boolean;
  price: number;
}): string {
  return product.is_free || product.price === 0
    ? "Free"
    : formatPrice(product.price);
}
