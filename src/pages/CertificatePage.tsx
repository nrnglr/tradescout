import React, { useState, useEffect } from 'react';
import { 
  Box, Container, Typography, Button, Grid, Card, CardContent, 
  Chip, Divider 
} from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import SchoolIcon from '@mui/icons-material/School';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import { useNavigate } from 'react-router-dom';

interface TimeSlot {
  time: string;
  availableSeats: number;
}

interface CalendarWeek {
  startDate: string;
  endDate: string;
  slots: TimeSlot[];
  isFull: boolean;
}

const MODULES = [
  { title: "1. Dış Ticarete Giriş ve Süreç Yönetimi", desc: "İhracat/ithalat kavramları, taraflar ve temel kurumlar." },
  { title: "2. Uluslararası Pazar Araştırması", desc: "Hedef ülke tespiti, rakip analizi ve pazar değerlendirmesi." },
  { title: "3. Müşteri ve Tedarikçi Bulma", desc: "Firma araştırması ve ticari güvenilirlik kontrolü." },
  { title: "4. Teklif, Fiyatlandırma ve Proforma Fatura", desc: "Maliyet hesaplama ve profesyonel teklif hazırlama." },
  { title: "5. Teslim Şekilleri / Incoterms", desc: "Masraf, risk ve sorumluluk paylaşım esasları." },
  { title: "6. Uluslararası Ödeme Yöntemleri", desc: "Peşin, mal/vesaik mukabili ve akreditif süreçleri." },
  { title: "7. Gümrük ve Dış Ticaret Belgeleri", desc: "Fatura, çeki listesi, menşe ve taşıma dokümanları." },
  { title: "8. Lojistik, Taşıma ve Sigorta", desc: "Kara, deniz, hava ve demiryolu nakliye opsiyonları." },
  { title: "9. E-Ticaret ve Sınır Ötesi Satış", desc: "B2B/B2C pazar yerleri ve mikro ihracat dinamikleri." },
  { title: "10. Gerçek Vaka Çalışmaları ve Sınava Hazırlık", desc: "Uygulamalı örnekler ve değerlendirme süreçleri." }
];

export default function CertificatePage() {
  const navigate = useNavigate();
  const [calendarWeeks, setCalendarWeeks] = useState<CalendarWeek[]>([]);

  // Otomatik Pazartesi Takvimi Motoru (Mevcut ay + sonraki 2 ay)
  useEffect(() => {
    const generateWeeks = () => {
      const weeks: CalendarWeek[] = [];
      let currentDate = new Date();
      
      const day = currentDate.getDay();
      const diff = currentDate.getDate() - day + (day === 0 ? -6 : 1);
      currentDate.setDate(diff);

      for (let i = 0; i < 12; i++) {
        const start = new Date(currentDate);
        const end = new Date(currentDate);
        end.setDate(end.getDate() + 11);

        weeks.push({
          startDate: start.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' }),
          endDate: end.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' }),
          slots: [
            { time: "12:30 – 13:30", availableSeats: 20 },
            { time: "17:30 – 18:30", availableSeats: 15 },
            { time: "19:30 – 20:30", availableSeats: 0 }
          ],
          isFull: false
        });

        currentDate.setDate(currentDate.getDate() + 7);
      }
      setCalendarWeeks(weeks);
    };

    generateWeeks();
  }, []);

  return (
    <Box sx={{ bgcolor: '#f8fafc', minHeight: '100vh', pb: 8 }}>
      
      {/* 3.1 Banner Alanı */}
      <Box sx={{ bgcolor: '#0B192C', color: 'white', py: 8, px: 2, textAlign: 'center' }}>
        <Container maxWidth="md">
          <Chip label="İSTANBUL ÜNİVERSİTESİ-CERRAHPAŞA ONAYLI" sx={{ bgcolor: '#1E3E62', color: '#FFD700', fontWeight: 'bold', mb: 2 }} />
          <Typography variant="h3" fontWeight="bold" gutterBottom>
            DIŞ TİCARET & E-TİCARET SERTİFİKA PROGRAMI
          </Typography>
          <Typography variant="h5" sx={{ color: '#FFD700', fontWeight: 600, mb: 3 }}>
            10 SAATTE UYGULAMALI EĞİTİM | 10 GÜNDE TAMAMLAYIN
          </Typography>
          <Typography variant="body1" sx={{ color: '#cbd5e1', mb: 4, maxWidth: 700, mx: 'auto' }}>
            Dış ticareti gerçek uygulamalarla öğrenin, bilginizi sertifikayla belgeleyin. Canlı online eğitim, e-Devlet'te sorgulanabilir sertifika.
          </Typography>
          
          <Box sx={{ display: 'flex', justifyContent: 'center', gap: 2, flexWrap: 'wrap' }}>
            <Button 
              variant="contained" 
              size="large" 
              onClick={() => navigate('/egitim-kayit')}
              sx={{ bgcolor: '#FFD700', color: '#0B192C', fontWeight: 'bold', '&:hover': { bgcolor: '#e6c200' } }}
            >
              HEMEN BAŞVUR
            </Button>
            <Button 
              variant="outlined" 
              size="large" 
              href="#takvim"
              sx={{ color: 'white', borderColor: 'white', '&:hover': { borderColor: '#FFD700', color: '#FFD700' } }}
            >
              DERS PROGRAMINI GÖR
            </Button>
          </Box>
        </Container>
      </Box>

      <Container maxWidth="lg" sx={{ mt: 6 }}>
        
        {/* 3.2 Sertifika Bölümü */}
        <Card sx={{ mb: 6, p: 4, borderRadius: 3, boxShadow: 3 }}>
          <Grid container spacing={4} alignItems="center">
            <Grid size={{ xs: 12, md: 8 }}>
              <Typography variant="h5" fontWeight="bold" color="#0B192C" gutterBottom>
                e-Devlet'te Sorgulanabilir Resmî Sertifika
              </Typography>
              <Typography variant="body1" color="text.secondary" paragraph>
                İstanbul Üniversitesi-Cerrahpaşa tarafından hazırlanan 20 soruluk online sınavda başarılı olan katılımcılarımız için sertifika düzenlenir. Süreç tamamlandıktan sonra e-Devlet üzerinden görüntüleyebilir ve PDF olarak indirebilirsiniz.
              </Typography>
              <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
                <CheckCircleIcon color="success" />
                <Typography variant="body2">Maksimum 20 katılımcı ile interaktif sınıf ortamı</Typography>
              </Box>
            </Grid>
            <Grid size={{ xs: 12, md: 4 }} sx={{ textAlign: 'center' }}>
              <SchoolIcon sx={{ fontSize: 100, color: '#1E3E62' }} />
            </Grid>
          </Grid>
        </Card>

        {/* 3.3 Eğitim Modülleri */}
        <Typography variant="h4" fontWeight="bold" textAlign="center" gutterBottom sx={{ mb: 4 }}>
          10 Adımda Kapsamlı Müfredat
        </Typography>
        <Grid container spacing={3} sx={{ mb: 6 }}>
          {MODULES.map((mod, index) => (
            <Grid size={{ xs: 12, sm: 6, md: 4 }} key={index}>
              <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column', borderRadius: 2 }}>
                <CardContent>
                  <Typography variant="subtitle1" fontWeight="bold" color="#1E3E62" gutterBottom>
                    {mod.title}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {mod.desc}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>

        {/* 3.4 Otomatik Ders Takvimi */}
        <Box id="takvim" sx={{ mb: 6 }}>
          <Typography variant="h4" fontWeight="bold" textAlign="center" gutterBottom>
            Otomatik Ders Takvimi ve Kontenjanlar
          </Typography>
          <Typography variant="body2" textAlign="center" color="text.secondary" sx={{ mb: 4 }}>
            Her pazartesi yeni dönem başlar. 10 iş günü süren eğitimler için uygun saat diliminizi seçin.
          </Typography>

          <Grid container spacing={3}>
            {calendarWeeks.map((week, idx) => (
              <Grid size={{ xs: 12, md: 4 }} key={idx}>
                <Card sx={{ p: 2, borderRadius: 3, border: '1px solid #e2e8f0', boxShadow: 1 }}>
                  <Typography variant="subtitle1" fontWeight="bold" color="#0B192C">
                    {week.startDate} - {week.endDate}
                  </Typography>
                  <Divider sx={{ my: 1.5 }} />
                  {week.slots.map((slot, sIdx) => (
                    <Box key={sIdx} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', my: 1 }}>
                      <Typography variant="body2" fontWeight={500}>{slot.time}</Typography>
                      {slot.availableSeats > 0 ? (
                        <Chip label={`${slot.availableSeats} Kontenjan`} size="small" color="success" variant="outlined" />
                      ) : (
                        <Chip label="Kontenjan Dolu" size="small" color="error" />
                      )}
                    </Box>
                  ))}
                  <Button 
                    variant="contained" 
                    fullWidth 
                    size="small" 
                    sx={{ mt: 2, bgcolor: '#1E3E62' }}
                    onClick={() => navigate('/egitim-kayit')}
                  >
                    Bu Döneme Kaydol
                  </Button>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Box>

        {/* 3.5 Eğitmen Bilgisi */}
        <Card sx={{ mb: 6, p: 4, borderRadius: 3, bgcolor: '#f1f5f9' }}>
          <Grid container spacing={4} alignItems="center">
            <Grid size={{ xs: 12, md: 12 }}>
              <Typography variant="h5" fontWeight="bold" gutterBottom>Eğitmen: İhsan Aytekin</Typography>
              <Typography variant="body1" color="text.secondary" paragraph>
                40+ yıl uluslararası ticaret, 35+ yıl uluslararası iş geliştirme ve 20+ yıl eğitim deneyimi ile teoriden uzak, tamamen saha odaklı pratik çözümler.
              </Typography>
              <Button 
                variant="text" 
                href="https://www.linkedin.com/pulse/sertifikali-e%C4%9Fitim-neden-%C3%B6nemli-di%C5%9F-ticareti-10-saatte-ihsan-aytekin-mofzf/" 
                target="_blank"
                sx={{ fontWeight: 'bold', color: '#1E3E62' }}
              >
                Sertifikalı Eğitim Neden Önemli? Makaleyi Oku
              </Button>
            </Grid>
          </Grid>
        </Card>

        {/* 3.6 Fiyatlar ve Ödeme Seçenekleri */}
        <Grid container spacing={4} sx={{ mb: 6 }}>
          <Grid size={{ xs: 12, md: 6 }}>
            <Card sx={{ p: 4, borderRadius: 3, height: '100%', border: '2px solid #cbd5e1' }}>
              <Typography variant="h6" fontWeight="bold" gutterBottom>Peşin Ödeme (Havale / EFT)</Typography>
              <Typography variant="h3" fontWeight="bold" color="#1E3E62" sx={{ my: 2 }}>6.000 TL</Typography>
              <Typography variant="body2" color="text.secondary" paragraph>Banka havalesi veya EFT ile ödeme seçeneği.</Typography>
              <Button 
                variant="contained" 
                fullWidth 
                startIcon={<WhatsAppIcon />}
                href="https://wa.me/905541991327?text=Merhaba%2C%20FortexGlobe%20D%C4%B1%C5%9F%20Ticaret%20Sertifika%20Program%C4%B1%20i%C3%A7in%20pe%C5%9Fin%20%C3%B6deme%20yapmak%20istiyorum.%20IBAN%20bilgilerinizi%20payla%C5%9fabilir%20misiniz%3F"
                target="_blank"
                sx={{ bgcolor: '#25D366', color: 'white', '&:hover': { bgcolor: '#1ebe5d' } }}
              >
                WhatsApp'tan IBAN İsteyin
              </Button>
            </Card>
          </Grid>

          <Grid size={{ xs: 12, md: 6 }}>
            <Card sx={{ p: 4, borderRadius: 3, height: '100%', border: '2px solid #1E3E62' }}>
              <Chip label="En Çok Tercih Edilen" color="primary" size="small" sx={{ mb: 1 }} />
              <Typography variant="h6" fontWeight="bold" gutterBottom>Kredi Kartı ile Taksitli Ödeme</Typography>
              <Typography variant="h3" fontWeight="bold" color="#1E3E62" sx={{ my: 2 }}>6.600 TL</Typography>
              <Typography variant="body2" color="text.secondary" paragraph>6 Taksit imkanıyla: 6 × 1.100 TL.</Typography>
              <Button 
                variant="contained" 
                fullWidth 
                onClick={() => navigate('/egitim-kayit')}
                sx={{ bgcolor: '#1E3E62' }}
              >
                Kredi Kartıyla Kayıt Ol
              </Button>
            </Card>
          </Grid>
        </Grid>

      </Container>
    </Box>
  );
}