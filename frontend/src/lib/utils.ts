import { twMerge } from 'tailwind-merge'
import clsx, { ClassValue } from 'clsx'

/**
 * Utility to merge Tailwind classes and conditional class names.
 * Usage: cn('p-4', isActive && 'bg-primary')
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(...inputs))
}

export default cn
