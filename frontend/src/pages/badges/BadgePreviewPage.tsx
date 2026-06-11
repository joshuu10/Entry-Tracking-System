import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import {
  Box,
  Button,
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  Paper,
  Stack,
  Typography,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';

import { BadgePreviewCard } from '../../components/badges/BadgePreviewCard';
import { StatusBadge } from '../../components/badges/StatusBadge';
import { AppDataTable } from '../../components/common/AppDataTable';
import { FilterBar } from '../../components/common/FilterBar';
import { LoadingState } from '../../components/LoadingState';
import { PageHeader } from '../../components/layout/PageHeader';
import { useDebouncedValue } from '../../hooks/useDebouncedValue';
import { badgesService } from '../../services/badges.service';
import type { BadgeTemplate } from '../../api/types';
import { SAMPLE_BADGE_MEMBER } from '../../utils/badge';

export function BadgePreviewPage() {
  const [search, setSearch] = useState('');
  const [previewTemplate, setPreviewTemplate] = useState<BadgeTemplate | null>(null);
  const debouncedSearch = useDebouncedValue(search, 300);

  const templatesQuery = useQuery({
    queryKey: ['badgeTemplates'],
    queryFn: () => badgesService.getTemplates(),
  });

  const rows = (templatesQuery.data ?? []).filter((template) =>
    (template.template_name ?? template.name ?? '').toLowerCase().includes(debouncedSearch.toLowerCase()),
  );

  if (templatesQuery.isLoading) return <LoadingState label="Loading badge templates..." />;

  return (
    <Stack spacing={2}>
      <PageHeader
        title="Badge Preview"
        subtitle="Select a template to preview how the printed badge will look with sample member details."
      />
      <Paper variant="outlined" sx={{ p: 2 }}>
        <FilterBar searchValue={search} onSearchChange={setSearch} />
      </Paper>
      <AppDataTable
        rows={rows}
        emptyTitle="No badge templates found"
        columns={[
          {
            key: 'name',
            label: 'Template',
            render: (row) => (
              <Typography sx={{ fontWeight: 600 }}>{row.template_name ?? row.name ?? '-'}</Typography>
            ),
          },
          { key: 'orientation', label: 'Orientation', render: (row) => row.orientation ?? '-' },
          { key: 'status', label: 'Status', render: (row) => <StatusBadge label={row.status ?? 'active'} /> },
          {
            key: 'actions',
            label: 'Actions',
            render: (row) => (
              <Button size="small" startIcon={<VisibilityOutlinedIcon />} onClick={() => setPreviewTemplate(row)}>
                Preview
              </Button>
            ),
          },
        ]}
      />

      <Dialog open={previewTemplate !== null} onClose={() => setPreviewTemplate(null)} maxWidth="md" fullWidth>
        <DialogTitle sx={{ pr: 6 }}>
          {previewTemplate?.template_name ?? previewTemplate?.name ?? 'Badge Preview'}
          <IconButton onClick={() => setPreviewTemplate(null)} sx={{ position: 'absolute', right: 12, top: 12 }}>
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent>
          <Box sx={{ p: 2, border: '1px dashed', borderColor: 'divider', borderRadius: 2 }}>
            {previewTemplate ? (
              <BadgePreviewCard template={previewTemplate} member={SAMPLE_BADGE_MEMBER} qrValue={SAMPLE_BADGE_MEMBER.badgeNumber} />
            ) : null}
          </Box>
        </DialogContent>
      </Dialog>
    </Stack>
  );
}
