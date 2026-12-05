import React from 'react';
import { Box, Button, Card, CardContent, Chip, Typography } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { CertificateListItem } from '../../services/certificateService';
import { formatPrice, levelLabel, sourceLabel } from '../../utils/certificateFormat';

interface Props {
  item: CertificateListItem;
}

export default function CertificateCard({ item }: Props) {
  const navigate = useNavigate();
  const go = () => navigate(`/sertifikalar/${item.slug}`);

  return (
    <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column', borderRadius: 2, border: '1px solid #e2e8f0' }}>
      <CardContent sx={{ flexGrow: 1 }}>
        <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap', mb: 1 }}>
          <Chip size="small" label={sourceLabel(item.source)} sx={{ bgcolor: '#1E3E62', color: 'white' }} />
          {item.level && <Chip size="small" variant="outlined" label={levelLabel(item.level)} />}
          {item.categoryHint && <Chip size="small" variant="outlined" label={levelLabel(item.categoryHint)} />}
          {item.durationHours != null && <Chip size="small" variant="outlined" label={`${item.durationHours} saat`} />}
        </Box>
        <Typography
          variant="subtitle1"
          fontWeight="bold"
          color="#0B192C"
          sx={{ display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}
        >
          {item.title}
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
          {item.issuerName}
        </Typography>
      </CardContent>
      <Box sx={{ px: 2, pb: 2 }}>
        <Typography variant="h6" fontWeight="bold" color="#1E3E62" sx={{ mb: 1 }}>
          {formatPrice(item.priceGrossTry)}
        </Typography>
        <Button fullWidth variant="contained" size="small" onClick={go} sx={{ bgcolor: '#1E3E62' }}>
          İncele
        </Button>
      </Box>
    </Card>
  );
}