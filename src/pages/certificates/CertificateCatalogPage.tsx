import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert, Box, Button, Card, CircularProgress, Container, Grid, InputAdornment, Pagination, TextField, Typography,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import { useNavigate, useSearchParams } from 'react-router-dom';
import CertificateCard from '../../components/certificates/CertificateCard';
import CertificateFilters from '../../components/certificates/CertificateFilters';
import { useDebounce } from '../../hooks/useDebounce';
import {
  CertificateFacets, CertificateListItem, PagedResult, certificateService,
} from '../../services/certificateService';

const PAGE_SIZE = 24;
const FOREIGN_TRADE_ROUTE = '/dis-ticaret-sertifika-programi';
const FILTER_KEYS = ['source', 'level', 'tier'];

export default function CertificateCatalogPage() {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();

  const [searchInput, setSearchInput] = useState(params.get('q') ?? '');
  const debouncedSearch = useDebounce(searchInput, 400);

  const [result, setResult] = useState<PagedResult<CertificateListItem> | null>(null);
  const [facets, setFacets] = useState<CertificateFacets | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Tüm durum URL'de tutulur: bağlantı paylaşılabilir, geri tuşu çalışır
  const update = (patch: Record<string, string | undefined>) => {
    const next = new URLSearchParams(params);
    Object.entries(patch).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    setParams(next, { replace: true });
  };

  useEffect(() => {
    if (debouncedSearch !== (params.get('q') ?? '')) update({ q: debouncedSearch, page: '1' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch]);

  useEffect(() => {
    certificateService.facets().then(setFacets).catch(() => setFacets(null));
  }, []);

  const apiParams = useMemo(() => {
    const p: Record<string, string> = { page: params.get('page') ?? '1', pageSize: String(PAGE_SIZE) };
    ['q', 'source', 'level', 'tier', 'sort'].forEach((k) => {
      const v = params.get(k);
      if (v) p[k] = v;
    });
    return p;
  }, [params]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    certificateService
      .search(apiParams)
      .then((r) => !cancelled && setResult(r))
      .catch(() => !cancelled && setError('Sertifikalar yüklenemedi. Lütfen daha sonra tekrar deneyin.'))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [apiParams]);

  const hasActiveFilters = FILTER_KEYS.some((k) => params.get(k)) || !!params.get('q');
  const clearAll = () => {
    setSearchInput('');
    setParams({}, { replace: true });
  };

  return (
    <Box sx={{ bgcolor: '#f8fafc', minHeight: '100vh', pb: 8 }}>
      <Box sx={{ bgcolor: '#0B192C', color: 'white', pt: { xs: 4, md: 6 }, pb: { xs: 10, md: 12 }, px: 2, textAlign: 'center' }}>
        <Container maxWidth="md">
          <Typography variant="h4" component="h1" fontWeight="bold" gutterBottom sx={{ fontSize: { xs: '1.6rem', md: '2.125rem' } }}>
            Sertifika ve Eğitim Programları
          </Typography>
          <Typography variant="body1" sx={{ color: '#cbd5e1' }}>
            Programı seçin, fiyatı görün, online kayıt olun.
          </Typography>
        </Container>
      </Box>

      {/* Arama + filtreler: her ekran boyutunda görünür kutu */}
      <Container maxWidth="lg" sx={{ mt: { xs: -7, md: -8 }, position: 'relative', zIndex: 1 }}>
        <Card sx={{ p: { xs: 2, md: 3 }, borderRadius: 3, boxShadow: '0 10px 30px rgba(11,25,44,0.15)' }}>
          <Typography
            component="label"
            htmlFor="certificate-search"
            sx={{ display: 'flex', alignItems: 'center', gap: 1, fontWeight: 800, color: '#0B192C', fontSize: { xs: '1.35rem', md: '1.75rem' }, mb: 1.5 }}
          >
            <SearchIcon sx={{ fontSize: { xs: 28, md: 34 } }} />
            Anahtar kelime ile ara
          </Typography>
          <TextField
            id="certificate-search"
            fullWidth
            type="search"
            placeholder="Örn. çocuk gelişimi, aşçılık, kuaförlük"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            sx={{ mb: 2, '& .MuiOutlinedInput-root': { bgcolor: 'white', fontSize: { xs: '1rem', md: '1.1rem' } } }}
            InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon /></InputAdornment> }}
          />
          <CertificateFilters
            facets={facets}
            source={params.get('source') ?? ''}
            level={params.get('level') ?? ''}
            tier={params.get('tier') ?? ''}
            sort={params.get('sort') ?? ''}
            hasActiveFilters={hasActiveFilters}
            onChange={update}
            onClear={clearAll}
          />
        </Card>
      </Container>

      <Container maxWidth="lg" sx={{ mt: 4 }}>
        {/* Öne çıkan: dış ticaret programı (ayrı sayfa) */}
        <Card sx={{ p: 3, mb: 4, borderRadius: 3, border: '2px solid #1E3E62', display: 'flex', flexWrap: 'wrap', gap: 2, alignItems: 'center', justifyContent: 'space-between' }}>
          <Box>
            <Typography variant="h6" fontWeight="bold" color="#0B192C">Dış Ticaret & E-Ticaret Sertifika Programı</Typography>
            <Typography variant="body2" color="text.secondary">10 saatte uygulamalı canlı eğitim. Tarih ve saat seçerek kayıt olun.</Typography>
          </Box>
          <Button variant="contained" sx={{ bgcolor: '#FFD700', color: '#0B192C', fontWeight: 'bold', '&:hover': { bgcolor: '#e6c200' } }} onClick={() => navigate(FOREIGN_TRADE_ROUTE)}>
            Programı Gör
          </Button>
        </Card>

        <Typography variant="body2" color="text.secondary" sx={{ my: 2 }}>
          {result ? `${result.total.toLocaleString('tr-TR')} program bulundu` : ' '}
        </Typography>

        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

        {loading && !result ? (
          <Box sx={{ textAlign: 'center', py: 8 }}><CircularProgress /></Box>
        ) : result && result.items.length === 0 ? (
          <Alert severity="info">Aramanıza uygun program bulunamadı. Filtreleri temizleyip tekrar deneyin.</Alert>
        ) : (
          <Box sx={{ opacity: loading ? 0.5 : 1, transition: 'opacity .15s' }}>
            <Grid container spacing={3}>
              {result?.items.map((item) => (
                <Grid size={{ xs: 12, sm: 6, md: 4 }} key={item.slug}>
                  <CertificateCard item={item} />
                </Grid>
              ))}
            </Grid>
          </Box>
        )}

        {result && result.totalPages > 1 && (
          <Box sx={{ display: 'flex', justifyContent: 'center', mt: 5 }}>
            <Pagination
              count={result.totalPages}
              page={result.page}
              siblingCount={1}
              boundaryCount={1}
              onChange={(_, p) => {
                update({ page: String(p) });
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          </Box>
        )}
      </Container>
    </Box>
  );
}