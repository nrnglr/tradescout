import React, { useEffect, useState } from 'react';
import { Alert, Box, Button, Card, Chip, CircularProgress, Container, Divider, Typography } from '@mui/material';
import { useNavigate, useParams } from 'react-router-dom';
import { CertificateDetail, certificateService } from '../../services/certificateService';
import { formatPrice, levelLabel, sourceLabel } from '../../utils/certificateFormat';

// Faz 3: sipariş + Paratika ödemesi aktif (/sertifika-kayit)
const CHECKOUT_ENABLED = true;

export default function CertificateDetailPage() {
  const { slug = '' } = useParams();
  const navigate = useNavigate();
  const [item, setItem] = useState<CertificateDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setNotFound(false);
    setError(false);
    certificateService
      .getBySlug(slug)
      .then((r) => !cancelled && setItem(r))
      .catch((e) => {
        if (cancelled) return;
        if (e?.response?.status === 404) setNotFound(true);
        else setError(true);
      })
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [slug]);

  if (loading) return <Box sx={{ textAlign: 'center', py: 10 }}><CircularProgress /></Box>;

  if (notFound || error || !item) {
    return (
      <Container maxWidth="md" sx={{ py: 8 }}>
        <Alert severity={notFound ? 'warning' : 'error'} sx={{ mb: 2 }}>
          {notFound ? 'Bu program bulunamadı ya da yayından kaldırılmış.' : 'Program yüklenemedi. Lütfen tekrar deneyin.'}
        </Alert>
        <Button onClick={() => navigate('/sertifikalar')}>Tüm programlara dön</Button>
      </Container>
    );
  }

  const row = (label: string, value?: string | number | null) =>
    value ? (
      <Box sx={{ display: 'flex', justifyContent: 'space-between', py: 1 }}>
        <Typography color="text.secondary">{label}</Typography>
        <Typography fontWeight={500} sx={{ textAlign: 'right', ml: 2 }}>{value}</Typography>
      </Box>
    ) : null;

  return (
    <Box sx={{ bgcolor: '#f8fafc', minHeight: '100vh', py: 6 }}>
      <Container maxWidth="md">
        <Button onClick={() => navigate('/sertifikalar')} sx={{ mb: 2 }}>← Tüm programlar</Button>
        <Card sx={{ p: 4, borderRadius: 3, boxShadow: 3 }}>
          <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap', mb: 2 }}>
            <Chip size="small" label={sourceLabel(item.source)} sx={{ bgcolor: '#1E3E62', color: 'white' }} />
            {item.level && <Chip size="small" variant="outlined" label={levelLabel(item.level)} />}
            {/* Yalnızca belgeyle doğrulanmış ise gösterilir */}
            {item.universityAffiliationVerified && <Chip size="small" color="success" label="Üniversite onaylı" />}
            {item.edevletVisibilityVerified && <Chip size="small" color="success" label="e-Devlet'te sorgulanabilir" />}
          </Box>

          <Typography variant="h5" fontWeight="bold" color="#0B192C" gutterBottom>{item.title}</Typography>
          <Divider sx={{ my: 2 }} />

          {row('Veren kurum', item.issuerName)}
          {row('Sertifika türü', sourceLabel(item.source))}
          {row('Seviye', levelLabel(item.level))}
          {row('Süre', item.durationHours ? `${item.durationHours} saat` : null)}

          <Divider sx={{ my: 2 }} />

          <Typography variant="h4" fontWeight="bold" color="#1E3E62">{formatPrice(item.priceGrossTry)}</Typography>
          <Typography variant="caption" color="text.secondary">KDV dahil</Typography>

          <Button
            fullWidth size="large" variant="contained"
            disabled={!CHECKOUT_ENABLED || !item.purchasable}
            onClick={() => navigate(`/sertifika-kayit?urun=${encodeURIComponent(item.slug)}`)}
            sx={{ mt: 3, bgcolor: '#1E3E62', fontWeight: 'bold' }}
          >
            {CHECKOUT_ENABLED ? 'Satın Al' : 'Online ödeme yakında aktif olacak'}
          </Button>
        </Card>
      </Container>
    </Box>
  );
}