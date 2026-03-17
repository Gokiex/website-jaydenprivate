import { clsx } from 'clsx';

export function cn(...inputs: Array<string | undefined | null | false>) {
  return clsx(inputs);
}

export function sanitizeSlug(input: string) {
  return input.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}
