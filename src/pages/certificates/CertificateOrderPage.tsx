import React, { useEffect, useState } from 'react';
import {
  Alert, Box, Button, Card, Checkbox, CircularProgress, Container, Divider,
  FormControlLabel, Grid, Link, TextField, ToggleButton, ToggleButtonGroup, Typography,
} from '@mui/material';
import PaymentIcon from '@mui/icons-material/Payment';
import { Link as RouterLink, useNavigate, useSearchParams } from 'react-router-dom';
import {
  CertificateDetail, CertificateOrderPayload, certificateService, createCertificateOrder,
} from '../../services/certificateService';
import { formatPrice, levelLabel, sourceLabel } from '../../utils/certificateFormat';

type FormState = Omit<CertificateOrderPayload,
  'slug' | 'distanceSalesAccepted' | 'privacyAccepted' | 'termsAccepted' | 'marketingConsent'>;

const EMPTY_FORM: FormState = {
  firstName: '', lastName: '', email: '', phone: '', country: 'Türkiye', city: '',
  invoiceType: 'bireysel', companyName: '', taxOffice: '', taxNumber: '', invoiceAddress: '',
};

/** Backend hata cevabından kullanıcıya gösterilecek ilk mesajı çıkarır (özel mesaj veya model doğrulama hatası). */
const extractError = (err: any): string => {
  const data = err?.response?.data;
  if (data?.message) return data.message;
  if (data?.errors) {
    const first = Object.values(data.errors as Record<string, string[]>)[0];
    if (first?.[0]) return first[0];
  }
  return 'Ödeme başlatılırken bir hata oluştu. Lütfen tekrar deneyin.';
};

export default function CertificateOrderPage() {
  const [params] = useSearchParams();
  const slug = params.get('urun') ?? '';
  const navigate = useNavigate();

  const [item, setItem] = useState<CertificateDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [distanceSalesAccepted, setDistanceSalesAccepted] = useState(false);
  const [privacyAccepted, setPrivacyAccepted] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [marketingConsent, setMarketingConsent] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!slug) { setLoading(false); setLoadError(true); return; }
    let cancelled = false;
    certificateService
      .getBySlug(slug)
      .then((r) => !cancelled && setItem(r))
      .catch(() => !cancelled && setLoadError(true))
      .finally(() => !cancelled && setLoading(false));
    return () => { cancelled = true; };
  }, [slug]);

  const set = (name: keyof FormState) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((prev) => ({ ...prev, [name]: e.target.value }));

  const allAccepted = distanceSalesAccepted && privacyAccepted && termsAccepted;
  const isCorporate = form.invoiceType === 'kurumsal';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!item || submitting) return;
    if (!allAccepted) { setError('Lütfen zorunlu sözleşme ve bilgilendirmeleri onaylayın.'); return; }

    setSubmitting(true);
    setError(null);
    try {
      const { paymentUrl } = await createCertificateOrder({
        ...form,
        slug: item.slug,
        companyName: isCorporate ? form.companyName : undefined,
        taxOffice: isCorporate ? form.taxOffice : undefined,
        taxNumber: isCorporate ? form.taxNumber : undefined,
        distanceSalesAccepted, privacyAccepted, termsAccepted, marketingConsent,
      });
      if (!paymentUrl) throw new Error('Ödeme yönlendirme adresi alınamadı.');
      // Butonu kilitli bırak: Paratika sayfasına geçerken mükerrer sipariş oluşmasın
      window.location.href = paymentUrl;
    } catch (err: any) {
      setError(extractError(err));
      setSubmitting(false);
    }
  };

  if (loading) return <Box sx={{ textAlign: 'center', py: 10 }}><CircularProgress /></Box>;

  if (loadError || !item) {
    return (
      <Container maxWidth="md" sx={{ py: 8 }}>
        <Alert severity="warning" sx={{ mb: 2 }}>Program bulunamadı ya da yayından kaldırılmış.</Alert>
        <Button onClick={() => navigate('/sertifikalar')}>Tüm programlara dön</Button>
      </Container>
    );
  }

  if (!item.purchasable) {
    return (
      <Container maxWidth="md" sx={{ py: 8 }}>
        <Alert severity="info" sx={{ mb: 2 }}>Bu program şu anda online satın alınamıyor.</Alert>
        <Button onClick={() => navigate(`/sertifikalar/${encodeURIComponent(item.slug)}`)}>Programa dön</Button>
      </Container>
    );
  }

  const summaryRow = (label: string, value?: string | null) =>
    value ? (
      <Box sx={{ display: 'flex', justifyContent: 'space-between', py: 0.5 }}>
        <Typography variant="body2" color="text.secondary">{label}</Typography>
        <Typography variant="body2" fontWeight={500} sx={{ textAlign: 'right', ml: 2 }}>{value}</Typography>
      </Box>
    ) : null;

  const legalLink = (to: string, text: string) => (
    <Link component={RouterLink} to={to} target="_blank" rel="noopener" onClick={(e) => e.stopPropagation()}>{text}</Link>
  );

  return (
    <Box sx={{ bgcolor: '#f8fafc', minHeight: '100vh', py: 6 }}>
      <Container maxWidth="md">
        <Button onClick={() => navigate(`/sertifikalar/${encodeURIComponent(item.slug)}`)} sx={{ mb: 2 }}>← Programa dön</Button>

        <Typography variant="h4" fontWeight="bold" color="#0B192C" gutterBottom>Kayıt ve Ödeme</Typography>

        {/* Seçilen program — otomatik dolu, değiştirilemez */}
        <Card sx={{ p: 3, mb: 3, borderRadius: 3, border: '2px solid #1E3E62' }}>
          <Typography variant="subtitle1" fontWeight="bold" color="#0B192C" gutterBottom>{item.title}</Typography>
          <Divider sx={{ my: 1.5 }} />
          {summaryRow('Ürün kodu', item.slug)}
          {summaryRow('Veren kurum', item.issuerName)}
          {summaryRow('Sertifika türü', sourceLabel(item.source))}
          {summaryRow('Seviye', levelLabel(item.level))}
          {summaryRow('Süre', item.durationHours ? `${item.durationHours} saat` : null)}
          <Divider sx={{ my: 1.5 }} />
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
            <Typography fontWeight="bold">Ödenecek tutar (KDV dahil)</Typography>
            <Typography variant="h5" fontWeight="bold" color="#1E3E62">{formatPrice(item.priceGrossTry)}</Typography>
          </Box>
        </Card>

        <Card sx={{ p: 4, borderRadius: 3, boxShadow: 3 }}>
          <form onSubmit={handleSubmit}>
            <Typography variant="subtitle1" fontWeight="bold" sx={{ mb: 2 }}>Öğrenci Bilgileri</Typography>
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField fullWidth required label="Ad" value={form.firstName} onChange={set('firstName')} inputProps={{ maxLength: 100 }} />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField fullWidth required label="Soyad" value={form.lastName} onChange={set('lastName')} inputProps={{ maxLength: 100 }} />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField fullWidth required type="email" label="E-posta" value={form.email} onChange={set('email')} inputProps={{ maxLength: 150 }} />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  fullWidth required label="Cep telefonu" placeholder="+90 5xx xxx xx xx"
                  value={form.phone} onChange={set('phone')}
                  inputProps={{ maxLength: 20, pattern: '\\+?[0-9 ()\\-]{10,20}' }}
                  helperText="Ülke koduyla birlikte"
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField fullWidth required label="Ülke" value={form.country} onChange={set('country')} inputProps={{ maxLength: 100 }} />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField fullWidth required label="İl / Şehir" value={form.city} onChange={set('city')} inputProps={{ maxLength: 100 }} />
              </Grid>
            </Grid>

            <Typography variant="subtitle1" fontWeight="bold" sx={{ mt: 4, mb: 2 }}>Fatura Bilgileri</Typography>
            <ToggleButtonGroup
              exclusive size="small" color="primary" value={form.invoiceType} sx={{ mb: 2 }}
              onChange={(_, v) => v && setForm((prev) => ({ ...prev, invoiceType: v }))}
            >
              <ToggleButton value="bireysel">Bireysel</ToggleButton>
              <ToggleButton value="kurumsal">Kurumsal</ToggleButton>
            </ToggleButtonGroup>
            <Grid container spacing={2}>
              {isCorporate && (
                <>
                  <Grid size={{ xs: 12 }}>
                    <TextField fullWidth required label="Firma unvanı" value={form.companyName} onChange={set('companyName')} inputProps={{ maxLength: 200 }} />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField fullWidth required label="Vergi dairesi" value={form.taxOffice} onChange={set('taxOffice')} inputProps={{ maxLength: 100 }} />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField fullWidth required label="Vergi numarası" value={form.taxNumber} onChange={set('taxNumber')} inputProps={{ maxLength: 20 }} />
                  </Grid>
                </>
              )}
              <Grid size={{ xs: 12 }}>
                <TextField
                  fullWidth required multiline minRows={2} label="Fatura adresi"
                  value={form.invoiceAddress} onChange={set('invoiceAddress')} inputProps={{ maxLength: 500 }}
                />
              </Grid>
            </Grid>

            <Divider sx={{ my: 3 }} />
            <Box sx={{ display: 'flex', flexDirection: 'column' }}>
              <FormControlLabel
                control={<Checkbox checked={distanceSalesAccepted} onChange={(e) => setDistanceSalesAccepted(e.target.checked)} />}
                label={<Typography variant="body2">{legalLink('/mesafeli-satis', 'Ön bilgilendirme formu ve mesafeli satış sözleşmesini')} okudum, onaylıyorum. *</Typography>}
              />
              <FormControlLabel
                control={<Checkbox checked={privacyAccepted} onChange={(e) => setPrivacyAccepted(e.target.checked)} />}
                label={<Typography variant="body2">{legalLink('/gizlilik', 'KVKK aydınlatma metnini ve gizlilik politikasını')} okudum. *</Typography>}
              />
              <FormControlLabel
                control={<Checkbox checked={termsAccepted} onChange={(e) => setTermsAccepted(e.target.checked)} />}
                label={<Typography variant="body2">{legalLink('/kullanim-sartlari', 'Kullanım ve hizmet koşullarını')} kabul ediyorum. *</Typography>}
              />
              <FormControlLabel
                control={<Checkbox checked={marketingConsent} onChange={(e) => setMarketingConsent(e.target.checked)} />}
                label={<Typography variant="body2" color="text.secondary">Kampanya ve duyurular için ticari elektronik ileti almayı kabul ediyorum. (İsteğe bağlı)</Typography>}
              />
            </Box>

            {error && <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert>}

            <Button
              type="submit" variant="contained" size="large" fullWidth
              disabled={!allAccepted || submitting}
              startIcon={submitting ? undefined : <PaymentIcon />}
              sx={{ mt: 3, py: 1.5, fontWeight: 'bold', bgcolor: '#1E3E62', '&:hover': { bgcolor: '#0B192C' } }}
            >
              {submitting
                ? <CircularProgress size={24} color="inherit" />
                : `Kredi Kartı ile Güvenli Öde (${formatPrice(item.priceGrossTry)})`}
            </Button>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', textAlign: 'center', mt: 1.5 }}>
              🔒 Ödeme Paratika 3D Secure güvenli ödeme sayfasında alınır; kart bilgileriniz sitemizde saklanmaz.
            </Typography>
          </form>
        </Card>
      </Container>
    </Box>
  );
}
