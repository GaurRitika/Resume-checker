import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

/** Application display name used across UI surfaces. */
export const APP_NAME = "ResumeAI";

/**
 * Merges Tailwind CSS class names, resolving conflicts intelligently.
 * Combines clsx for conditional class logic and tailwind-merge for deduplication.
 *
 * @param inputs - One or more class name values (strings, objects, arrays)
 * @returns A single merged and deduplicated class name string
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
