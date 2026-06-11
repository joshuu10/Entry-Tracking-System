import PrintOutlinedIcon from '@mui/icons-material/PrintOutlined';
import {
  Box,
  Button,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useMemo, useState } from 'react';
import { useSnackbar } from 'notistack';

import { BadgePreviewCard } from '../../components/badges/BadgePreviewCard';
import { AppDataTable } from '../../components/common/AppDataTable';
import { FilterBar } from '../../components/common/FilterBar';
import { LoadingState } from '../../components/LoadingState';
import { PageHeader } from '../../components/layout/PageHeader';
import { useDebouncedValue } from '../../hooks/useDebouncedValue';
import { badgesService } from '../../services/badges.service';
import { membersService } from '../../services/members.service';
import { downloadPdfBlob } from '../../utils/badge';
import { getErrorMessage } from '../../utils/errors';

export function BadgePrintingPage() {
  const { enqueueSnackbar } = useSnackbar();
  const [templateId, setTemplateId] = useState<number | ''>('');
  const [selectedMemberId, setSelectedMemberId] = useState<number | null>(null);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search, 300);

  const templatesQuery = useQuery({
    queryKey: ['badgeTemplates'],
    queryFn: () => badgesService.getTemplates(),
  });
  const membersQuery = useQuery({
    queryKey: ['members'],
    queryFn: () => membersService.getMembers(),
    enabled: templateId !== '',
  });

  const selectedTemplate = useMemo(
    () => (templatesQuery.data ?? []).find((item) => item.id === templateId),
    [templateId, templatesQuery.data],
  );

  const memberRows = useMemo(() => {
    return (membersQuery.data ?? []).filter((member) => {
      const haystack = `${member.full_name} ${member.member_code ?? ''} ${member.department?.name ?? ''} ${member.position?.name ?? ''}`.toLowerCase();
      return haystack.includes(debouncedSearch.toLowerCase());
    });
  }, [debouncedSearch, membersQuery.data]);

  const selectedMember = memberRows.find((member) => member.id === selectedMemberId) ?? null;

  const printMutation = useMutation({
    mutationFn: async () => {
      if (!selectedMemberId || templateId === '') {
        throw new Error('Select a template and member.');
      }
      return badgesService.printMemberBadge(selectedMemberId, Number(templateId));
    },
    onSuccess: async (blob) => {
      const filename = `badge-${selectedMember?.full_name?.replace(/\s+/g, '-') ?? 'member'}.pdf`;
      await downloadPdfBlob(blob, filename, true);
      enqueueSnackbar('Badge PDF generated. Download started and print dialog opened.', { variant: 'success' });
    },
    onError: (error) => enqueueSnackbar(getErrorMessage(error, 'Could not print badge'), { variant: 'error' }),
  });

  if (templatesQuery.isLoading) return <LoadingState label="Loading printing workspace..." />;

  return (
    <Stack spacing={2}>
      <PageHeader title="Badge Printing" subtitle="Select a template and member, then generate and print a single badge." />

      <Paper variant="outlined" sx={{ p: 2 }}>
        <Stack spacing={2}>
          <TextField
            select
            label="Badge Template"
            value={templateId}
            onChange={(event) => {
              setTemplateId(event.target.value ? Number(event.target.value) : '');
              setSelectedMemberId(null);
            }}
            sx={{ maxWidth: 420 }}
          >
            <MenuItem value="">Select template</MenuItem>
            {(templatesQuery.data ?? []).map((template) => (
              <MenuItem key={template.id} value={template.id}>
                {template.template_name ?? template.name}
              </MenuItem>
            ))}
          </TextField>

          {selectedTemplate && selectedMember ? (
            <Box sx={{ p: 2, border: '1px dashed', borderColor: 'divider', borderRadius: 2 }}>
              <Typography variant="subtitle2" sx={{ mb: 1.5 }}>
                Print Preview
              </Typography>
              <BadgePreviewCard
                template={selectedTemplate}
                member={{
                  fullName: selectedMember.full_name,
                  department: selectedMember.department?.name ?? '-',
                  position: selectedMember.position?.name ?? '-',
                  badgeNumber: selectedMember.badge_number ?? selectedMember.member_code ?? 'BDG-PENDING',
                }}
                qrValue={selectedMember.badge_number ?? selectedMember.member_code ?? `MEM-${selectedMember.id}`}
              />
            </Box>
          ) : null}
        </Stack>
      </Paper>

      {templateId !== '' ? (
        <Paper variant="outlined" sx={{ p: 2 }}>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ mb: 2, alignItems: { sm: 'center' } }}>
            <FilterBar searchValue={search} onSearchChange={setSearch} />
            <Button
              variant="contained"
              startIcon={<PrintOutlinedIcon />}
              disabled={!selectedMemberId || printMutation.isPending}
              onClick={() => printMutation.mutate()}
            >
              Print Badge
            </Button>
          </Stack>
          {membersQuery.isLoading ? (
            <LoadingState label="Loading members..." />
          ) : (
            <AppDataTable
              rows={memberRows}
              emptyTitle="No members found"
              columns={[
                {
                  key: 'name',
                  label: 'Member',
                  render: (row) => (
                    <Button
                      size="small"
                      onClick={() => setSelectedMemberId(row.id)}
                      sx={{ fontWeight: row.id === selectedMemberId ? 700 : 500, justifyContent: 'flex-start' }}
                    >
                      {row.full_name}
                    </Button>
                  ),
                },
                { key: 'department', label: 'Department', render: (row) => row.department?.name ?? '-' },
                { key: 'position', label: 'Position', render: (row) => row.position?.name ?? '-' },
                { key: 'code', label: 'Member Code', render: (row) => row.member_code ?? '-' },
              ]}
            />
          )}
        </Paper>
      ) : (
        <Paper variant="outlined" sx={{ p: 3 }}>
          <Typography color="text.secondary">Select a badge template to list members available for printing.</Typography>
        </Paper>
      )}
    </Stack>
  );
}
