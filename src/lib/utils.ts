import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Formats an Indonesian WhatsApp number (e.g. 6289510228982) into local display format (0895-1022-8982).
 */
export function formatWhatsappDisplay(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  const local = digits.startsWith("62") ? `0${digits.slice(2)}` : digits;
  const match = local.match(/^(\d{4})(\d{4})(\d+)$/);
  return match ? `${match[1]}-${match[2]}-${match[3]}` : local;
}
