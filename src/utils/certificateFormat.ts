export const formatPrice = (v?: number | null): string =>
  v == null ? '' : `${v.toLocaleString('tr-TR')} TL`;

const SOURCE_LABELS: Record<string, string> = {
  'E-DEVLET': 'E-Devlet',
  'ICCW': 'ICCW',
  'ONBEŞ KASIM': 'Onbeş Kasım',
  'AMERICAN ATLANTIC': 'American Atlantic',
};

export const sourceLabel = (s: string): string => SOURCE_LABELS[s] ?? s;

/** "USTA ÖĞRETİCİ" -> "Usta Öğretici" (Türkçe büyük/küçük harf kurallarıyla) */
export const titleCaseTr = (s: string): string =>
  s
    .split(' ')
    .map((w) => (w ? w.charAt(0).toLocaleUpperCase('tr-TR') + w.slice(1).toLocaleLowerCase('tr-TR') : w))
    .join(' ');

export const levelLabel = (l?: string | null): string => (l ? titleCaseTr(l) : '');