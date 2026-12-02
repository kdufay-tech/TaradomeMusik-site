// Types for scripts/write-redirects.mjs (the roster pages import pageSlices from it).
export const PER_PAGE: number;
export function redirectLines(slugs: string[]): string[];
export function writeRedirects(slugs: string[], outFile: string): void;
export function pageSlices<T>(items: T[]): T[][];
