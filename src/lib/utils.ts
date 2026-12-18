
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { format, formatDistanceToNow } from "date-fns";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: string) {
  return format(new Date(date), "MMM d, yyyy");
}

export function formatDateTime(date: string) {
  return format(new Date(date), "MMM d, yyyy · h:mm a");
}

export function formatRelativeTime(date: string) {
  return formatDistanceToNow(new Date(date), {
    addSuffix: true,
  });
}

export function getInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join("")
    .toUpperCase();
}

export function formatRequestId(id: string) {
  return `REQ-${id.slice(0, 8).toUpperCase()}`;
}
