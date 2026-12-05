import React from 'react';
import { Button, Grid, MenuItem, TextField } from '@mui/material';
import { CertificateFacets } from '../../services/certificateService';
import { formatPrice, levelLabel, sourceLabel } from '../../utils/certificateFormat';

interface Props {
  facets: CertificateFacets | null;
  source: string;
  level: string;
  tier: string;
  sort: string;
  hasActiveFilters: boolean;
  onChange: (patch: Record<string, string>) => void;
  onClear: () => void;
}

const SORTS = [
  { value: '', label: 'Önerilen' },
  { value: 'title', label: 'A-Z' },
  { value: 'priceAsc', label: 'Fiyat: düşükten yükseğe' },
  { value: 'priceDesc', label: 'Fiyat: yüksekten düşüğe' },
  { value: 'hoursDesc', label: 'Süre: çoktan aza' },
];

export default function CertificateFilters({ facets, source, level, tier, sort, hasActiveFilters, onChange, onClear }: Props) {
  const select = (label: string, value: string, key: string, options: { value: string; label: string }[]) => (
    <TextField
      select fullWidth size="small" label={label} value={value}
      onChange={(e) => onChange({ [key]: e.target.value, page: '1' })}
    >
      <MenuItem value="">Tümü</MenuItem>
      {options.map((o) => (
        <MenuItem key={o.value} value={o.value}>{o.label}</MenuItem>
      ))}
    </TextField>
  );

  return (
    <Grid container spacing={2} alignItems="center">
      <Grid size={{ xs: 12, sm: 6, md: 3 }}>
        {select('Kaynak', source, 'source',
          (facets?.sources ?? []).map((f) => ({ value: f.value, label: `${sourceLabel(f.value)} (${f.count})` })))}
      </Grid>
      <Grid size={{ xs: 12, sm: 6, md: 3 }}>
        {select('Seviye', level, 'level',
          (facets?.levels ?? []).map((f) => ({ value: f.value, label: `${levelLabel(f.value)} (${f.count})` })))}
      </Grid>
      <Grid size={{ xs: 12, sm: 6, md: 3 }}>
        {select('Fiyat', tier, 'tier',
          (facets?.tiers ?? []).map((f) => ({ value: String(f.id), label: `${formatPrice(f.price)} (${f.count})` })))}
      </Grid>
      <Grid size={{ xs: 12, sm: 6, md: 3 }}>
        <TextField
          select fullWidth size="small" label="Sırala" value={sort}
          onChange={(e) => onChange({ sort: e.target.value, page: '1' })}
        >
          {SORTS.map((s) => (
            <MenuItem key={s.value} value={s.value}>{s.label}</MenuItem>
          ))}
        </TextField>
      </Grid>
      {hasActiveFilters && (
        <Grid size={{ xs: 12 }}>
          <Button size="small" onClick={onClear}>Filtreleri temizle</Button>
        </Grid>
      )}
    </Grid>
  );
}