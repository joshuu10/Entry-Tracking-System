import { API_BASE_URL } from './constants';
import type { BadgeTemplate } from '../api/types';

export type BadgePreviewMember = {
  fullName: string;
  department: string;
  position: string;
  badgeNumber: string;
};

export const SAMPLE_BADGE_MEMBER: BadgePreviewMember = {
  fullName: 'John Doe',
  department: 'Operations',
  position: 'Manager',
  badgeNumber: 'BDG-2026-0001',
};

export function resolveAssetUrl(input?: string | null): string {
  if (!input) return '';
  const apiOrigin = new URL(API_BASE_URL).origin;
  if (/^https?:\/\//i.test(input)) {
    try {
      const parsed = new URL(input);
      if (parsed.hostname === 'localhost' && !parsed.port) {
        return `${apiOrigin}${parsed.pathname}${parsed.search}${parsed.hash}`;
      }
    } catch {
      return input;
    }
    return input;
  }
  return new URL(input, `${apiOrigin}/`).toString();
}

export function qrImageUrl(value: string, size: number): string {
  return `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&data=${encodeURIComponent(value)}`;
}

export function getTemplateLogoUrl(template: BadgeTemplate): string {
  const options = (template.layout_options ?? {}) as Record<string, unknown>;
  const fromOptions = typeof options.logo_url === 'string' ? options.logo_url : '';
  return resolveAssetUrl(fromOptions || template.logo_url || '');
}

export function getTemplateFooterText(template: BadgeTemplate): string {
  const options = (template.layout_options ?? {}) as Record<string, unknown>;
  if (typeof options.footer_text === 'string' && options.footer_text) {
    return options.footer_text;
  }
  return template.footer_text ?? 'Authorized entry only';
}

export function getTemplateLayoutNumber(template: BadgeTemplate, key: string, fallback: number): number {
  const options = (template.layout_options ?? {}) as Record<string, unknown>;
  return typeof options[key] === 'number' ? (options[key] as number) : fallback;
}

export function getTemplateLayoutBool(template: BadgeTemplate, key: string, fallback: boolean): boolean {
  const options = (template.layout_options ?? {}) as Record<string, unknown>;
  return typeof options[key] === 'boolean' ? (options[key] as boolean) : fallback;
}

export async function downloadPdfBlob(blob: Blob, filename: string, openPrintDialog = true): Promise<void> {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();

  if (openPrintDialog) {
    const printWindow = window.open(url);
    if (printWindow) {
      printWindow.onload = () => {
        printWindow.focus();
        printWindow.print();
      };
    }
  }

  window.setTimeout(() => URL.revokeObjectURL(url), 120_000);
}
