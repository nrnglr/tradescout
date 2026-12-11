import { apiClient } from './api';

export interface CertificateListItem {
  slug: string;
  title: string;
  durationHours: number | null;
  source: string;
  level: string | null;
  categoryHint: string | null;
  issuerId: number;
  issuerName: string;
  priceGrossTry: number | null;
  purchasable: boolean;
}

export interface CertificateDetail extends CertificateListItem {
  universityAffiliationVerified: boolean;
  edevletVisibilityVerified: boolean;
}

export interface PagedResult<T> {
  items: T[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export interface FacetItem { value: string; count: number }
export interface IssuerFacet { id: number; name: string; count: number }
export interface TierFacet { id: number; price: number; count: number }

export interface CertificateFacets {
  sources: FacetItem[];
  levels: FacetItem[];
  issuers: IssuerFacet[];
  tiers: TierFacet[];
}

export const certificateService = {
  search: async (params: Record<string, string>) =>
    (await apiClient.get<PagedResult<CertificateListItem>>('/api/certificates', { params })).data,

  facets: async () =>
    (await apiClient.get<CertificateFacets>('/api/certificates/facets')).data,

  getBySlug: async (slug: string) =>
    (await apiClient.get<CertificateDetail>(`/api/certificates/${encodeURIComponent(slug)}`)).data,
};
export interface CertificateOrderPayload {
  slug: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  country: string;
  city: string;
  invoiceType: 'bireysel' | 'kurumsal';
  companyName?: string;
  taxOffice?: string;
  taxNumber?: string;
  invoiceAddress: string;
  distanceSalesAccepted: boolean;
  privacyAccepted: boolean;
  termsAccepted: boolean;
  marketingConsent: boolean;
}

export interface CertificateOrderResponse {
  paymentUrl: string;
  orderCode: string;
  amount: number;
}

/** Sipariş oluşturur ve Paratika ödeme sayfası adresini döndürür. Tutar sunucuda belirlenir. */
export const createCertificateOrder = async (payload: CertificateOrderPayload) =>
  (await apiClient.post<CertificateOrderResponse>('/api/payment/initialize-certificate', payload, { timeout: 30000 })).data;
