import { Box, Paper, Stack, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';

import { BadgePreviewCard } from '../../components/badges/BadgePreviewCard';
import { StatusBadge } from '../../components/badges/StatusBadge';
import { AppDataTable } from '../../components/common/AppDataTable';
import { LoadingState } from '../../components/LoadingState';
import { PageHeader } from '../../components/layout/PageHeader';
import { badgesService } from '../../services/badges.service';
import { formatDate } from '../../utils/format';

export function BadgesPage() {
  const badgesQuery = useQuery({ queryKey: ['badges'], queryFn: () => badgesService.getBadges() });
  const templatesQuery = useQuery({ queryKey: ['badge-templates'], queryFn: () => badgesService.getTemplates() });

  if (badgesQuery.isLoading || templatesQuery.isLoading) return <LoadingState />;

  const activeTemplate = templatesQuery.data?.[0];
  const firstBadge = badgesQuery.data?.[0];
  const member = firstBadge?.member;

  return (
    <Stack spacing={2.5}>
      <PageHeader title="Badge Overview" subtitle="Current print look based on active template and real badge data." />
      <Paper variant="outlined" sx={{ p: 2 }}>
        <Typography variant="h6" sx={{ mb: 1.5 }}>
          Current Printed Badge Look
        </Typography>
        <Box sx={{ p: 2, border: '1px dashed', borderColor: 'divider', borderRadius: 2 }}>
          {activeTemplate ? (
            <BadgePreviewCard
              template={activeTemplate}
              member={{
                fullName: member?.full_name ?? 'No member yet',
                department: member?.department?.name ?? '—',
                position: member?.position?.name ?? '—',
                badgeNumber: firstBadge?.badge_number ?? firstBadge?.code ?? '—',
              }}
              qrValue={firstBadge?.qr_code_value ?? firstBadge?.badge_number ?? 'SAMPLE-BADGE'}
            />
          ) : (
            <Typography color="text.secondary">No badge template configured yet.</Typography>
          )}
        </Box>
      </Paper>

      <Paper variant="outlined" sx={{ p: 2 }}>
        <Typography variant="h6" sx={{ mb: 2 }}>
          Issued Badges
        </Typography>
        <AppDataTable
          rows={badgesQuery.data ?? []}
          columns={[
            { key: 'code', label: 'Badge No', render: (row) => row.badge_number ?? row.code ?? '-' },
            { key: 'member', label: 'Member', render: (row) => row.member?.full_name ?? '-' },
            { key: 'expires', label: 'Issued', render: (row) => formatDate(row.issued_at) },
            { key: 'status', label: 'Status', render: (row) => <StatusBadge label={row.status} /> },
          ]}
        />
      </Paper>
    </Stack>
  );
}
