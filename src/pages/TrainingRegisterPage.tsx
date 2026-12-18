import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { 
  Box, Container, Typography, Button, Grid, Card, TextField, 
  FormControl, InputLabel, Select, MenuItem, Checkbox, FormControlLabel, 
  Divider, Alert, CircularProgress 
} from '@mui/material';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import PaymentIcon from '@mui/icons-material/Payment';
import { apiClient } from '../services/api';
import { generateTrainingWeeks, slotValue } from '../utils/trainingCalendar';

export default function TrainingRegisterPage() {
  // Dönemler program sayfasındaki takvimle aynı; "Bu Döneme Kaydol" ?donem=YYYY-MM-DD ile gelir
  const [searchParams] = useSearchParams();
  const weeks = useMemo(() => generateTrainingWeeks(), []);
  const requestedWeek = weeks.find(w => w.startIso === searchParams.get('donem')) ?? weeks[0];

  // Form State'leri
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    city: '',
    country: 'Türkiye',
    occupation: '',
    invoiceType: 'bireysel',
    invoiceName: '',
    invoiceAddress: '',
    taxNumber: '',
    selectedSlot: slotValue(requestedWeek, requestedWeek.slots[0]),
    paymentMethod: 'card', // 'cash' veya 'card'
  });

  // Yasal Onaylar
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [privacyAccepted, setPrivacyAccepted] = useState(false);
  const [distanceAccepted, setDistanceAccepted] = useState(false);
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const allAccepted = termsAccepted && privacyAccepted && distanceAccepted;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | { name?: string; value: unknown }>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name as string]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!allAccepted) {
      setError('Lütfen tüm yasal sözleşmeleri onaylayın.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      if (formData.paymentMethod === 'cash') {
        // Peşin Ödeme Akışı (WhatsApp)
        const whatsappMsg = encodeURIComponent(
          `Merhaba, FortexGlobe Dış Ticaret Sertifika Programı için peşin ödeme (Havale/EFT) yapmak istiyorum. Ad Soyad: ${formData.firstName} ${formData.lastName}, Dönem: ${formData.selectedSlot}. IBAN bilgilerinizi paylaşabilir misiniz?`
        );
        window.location.href = `https://wa.me/905541991327?text=${whatsappMsg}`;
      } else {
        // Kredi Kartı Akışı (Eğitim için özel endpoint)
        const response = await apiClient.post('/api/payment/initialize-training', {
          firstName: formData.firstName,
          lastName: formData.lastName,
          email: formData.email,
          phone: formData.phone,
          city: formData.city,
          country: formData.country,
          occupation: formData.occupation,
          selectedSlot: formData.selectedSlot
        });

        const { paymentUrl, htmlContent } = response.data;

        if (paymentUrl) {
          window.location.href = paymentUrl;
        } else if (htmlContent) {
          document.open();
          document.write(htmlContent);
          document.close();
        } else {
          throw new Error('Ödeme yönlendirme adresi alınamadı.');
        }
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Ödeme başlatılırken bir hata oluştu.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ bgcolor: '#f8fafc', minHeight: '100vh', py: 8 }}>
      <Container maxWidth="md">
        <Typography variant="h4" fontWeight="bold" textAlign="center" color="#0B192C" gutterBottom>
          Eğitim Kayıt ve Ödeme Formu
        </Typography>
        <Typography variant="body2" textAlign="center" color="text.secondary" sx={{ mb: 4 }}>
          İstanbul Üniversitesi-Cerrahpaşa Sertifikalı Dış Ticaret & E-Ticaret Eğitimi için bilgilerinizi doldurun.
        </Typography>

        <Card sx={{ p: 4, borderRadius: 3, boxShadow: 3 }}>
          <form onSubmit={handleSubmit}>
            <Grid container spacing={3}>
              
              {/* Kişisel Bilgiler */}
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField 
                  fullWidth label="Ad" name="firstName" required 
                  value={formData.firstName} onChange={handleChange} 
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField 
                  fullWidth label="Soyad" name="lastName" required 
                  value={formData.lastName} onChange={handleChange} 
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField 
                  fullWidth label="E-posta" name="email" type="email" required 
                  value={formData.email} onChange={handleChange} 
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField 
                  fullWidth label="Telefon / WhatsApp" name="phone" required 
                  value={formData.phone} onChange={handleChange} 
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField 
                  fullWidth label="Şehir" name="city" required 
                  value={formData.city} onChange={handleChange} 
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField 
                  fullWidth label="Meslek / Firma (Opsiyonel)" name="occupation" 
                  value={formData.occupation} onChange={handleChange} 
                />
              </Grid>

              {/* Dönem ve Saat Seçimi */}
              <Grid size={{ xs: 12 }}>
                <FormControl fullWidth>
                  <InputLabel>Eğitim Dönemi ve Saat Seçimi</InputLabel>
                  <Select
                    name="selectedSlot"
                    value={formData.selectedSlot}
                    label="Eğitim Dönemi ve Saat Seçimi"
                    onChange={handleChange as any}
                  >
                    {weeks.flatMap(week =>
                      week.slots.map(slot => (
                        <MenuItem key={slotValue(week, slot)} value={slotValue(week, slot)}>
                          {week.startDate} - {week.endDate} ({slot.time})
                        </MenuItem>
                      ))
                    )}
                  </Select>
                </FormControl>
              </Grid>

              {/* Ödeme Yöntemi Seçimi */}
              <Grid size={{ xs: 12 }}>
                <Typography variant="subtitle1" fontWeight="bold" sx={{ mt: 2, mb: 1 }}>
                  Ödeme Yöntemi Seçin
                </Typography>
                <Grid container spacing={2}>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Card 
                      variant="outlined" 
                      onClick={() => setFormData(prev => ({ ...prev, paymentMethod: 'cash' }))}
                      sx={{ p: 2, cursor: 'pointer', borderColor: formData.paymentMethod === 'cash' ? '#1E3E62' : '#e2e8f0', borderWidth: formData.paymentMethod === 'cash' ? 2 : 1 }}
                    >
                      <Typography fontWeight="bold">Peşin Ödeme (Havale / EFT)</Typography>
                      <Typography variant="caption" color="text.secondary">WhatsApp üzerinden IBAN talebi</Typography>
                    </Card>
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Card 
                      variant="outlined" 
                      onClick={() => setFormData(prev => ({ ...prev, paymentMethod: 'card' }))}
                      sx={{ p: 2, cursor: 'pointer', borderColor: formData.paymentMethod === 'card' ? '#1E3E62' : '#e2e8f0', borderWidth: formData.paymentMethod === 'card' ? 2 : 1 }}
                    >
                      <Typography fontWeight="bold">Kredi Kartı (6 Taksite Kadar)</Typography>
                      <Typography variant="h6" color="#1E3E62">6.950 TL</Typography>
                      <Typography variant="caption" color="text.secondary">Sanal POS ile güvenli ödeme</Typography>
                    </Card>
                  </Grid>
                </Grid>
              </Grid>

              {/* Yasal Metin Onayları */}
              <Grid size={{ xs: 12 }}>
                <Divider sx={{ my: 2 }} />
                <FormControlLabel
                  control={<Checkbox checked={termsAccepted} onChange={e => setTermsAccepted(e.target.checked)} />}
                  label={<Typography variant="body2">Kullanım şartlarını okudum ve kabul ediyorum.</Typography>}
                />
                <FormControlLabel
                  control={<Checkbox checked={privacyAccepted} onChange={e => setPrivacyAccepted(e.target.checked)} />}
                  label={<Typography variant="body2">Gizlilik politikasını okudum ve kabul ediyorum.</Typography>}
                />
                <FormControlLabel
                  control={<Checkbox checked={distanceAccepted} onChange={e => setDistanceAccepted(e.target.checked)} />}
                  label={<Typography variant="body2">Mesafeli satış sözleşmesini ve ön bilgilendirme koşullarını onaylıyorum.</Typography>}
                />
              </Grid>

              {error && (
                <Grid size={{ xs: 12 }}>
                  <Alert severity="error">{error}</Alert>
                </Grid>
              )}

              {/* Gönder / Öde Butonu */}
              <Grid size={{ xs: 12 }}>
                <Button 
                  type="submit" 
                  variant="contained" 
                  size="large" 
                  fullWidth
                  disabled={!allAccepted || loading}
                  startIcon={formData.paymentMethod === 'cash' ? <WhatsAppIcon /> : <PaymentIcon />}
                  sx={{ 
                    bgcolor: formData.paymentMethod === 'cash' ? '#25D366' : '#1E3E62', 
                    py: 1.5,
                    fontWeight: 'bold',
                    '&:hover': { bgcolor: formData.paymentMethod === 'cash' ? '#1ebe5d' : '#0B192C' } 
                  }}
                >
                  {loading ? <CircularProgress size={24} color="inherit" /> : (
                    formData.paymentMethod === 'cash' ? "WhatsApp'tan IBAN İsteyin ve Kaydı Tamamla" : "Kredi Kartı ile Güvenli Ödeme Yap (6.950 TL)"
                  )}
                </Button>
              </Grid>

            </Grid>
          </form>
        </Card>
      </Container>
    </Box>
  );
}