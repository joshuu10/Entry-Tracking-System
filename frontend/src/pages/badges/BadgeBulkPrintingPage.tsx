import PrintOutlinedIcon from '@mui/icons-material/PrintOutlined';
import {
  Button,
  MenuItem,
  Paper,
  Stack,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from '@mui/material';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useMemo, useState } from 'react';
import { useSnackbar } from 'notistack';

import { LoadingState } from '../../components/LoadingState';
import { PageHeader } from '../../components/layout/PageHeader';
import { badgesService } from '../../services/badges.service';
import { referenceService } from '../../services/reference.service';
import { downloadPdfBlob } from '../../utils/badge';
import { getErrorMessage } from '../../utils/errors';

export function BadgeBulkPrintingPage() {
  const { enqueueSnackbar } = useSnackbar();
  const [templateId, setTemplateId] = useState<number | ''>('');
  const [scope, setScope] = useState<'department' | 'position'>('department');
  const [scopeId, setScopeId] = useState<number | ''>('');

  const templatesQuery = useQuery({
    queryKey: ['badgeTemplates'],
    queryFn: () => badgesService.getTemplates(),
  });
  const departmentsQuery = useQuery({
    queryKey: ['departments'],
    queryFn: () => referenceService.getDepartments(),
    enabled: scope === 'department',
  });
  const positionsQuery = useQuery({
    queryKey: ['positions'],
    queryFn: () => referenceService.getPositions(),
    enabled: scope === 'position',
  });

  const scopeOptions = useMemo(() => {
    if (scope === 'department') {
      return (departmentsQuery.data ?? []).map((item) => ({ id: item.id, label: item.name }));
    }
    return (positionsQuery.data ?? []).map((item) => ({ id: item.id, label: item.name ?? item.title ?? `Position #${item.id}` }));
  }, [departmentsQuery.data, positionsQuery.data, scope]);

  const printMutation = useMutation({
    mutationFn: async () => {
      if (templateId === '' || scopeId === '') {
        throw new Error('Select template and group.');
      }
      return badgesService.bulkPrintByGroup({
        template_id: Number(templateId),
        scope,
        scope_id: Number(scopeId),
      });
    },
    onSuccess: async (blob) => {
      await downloadPdfBlob(blob, 'badges-bulk.pdf', true);
      enqueueSnackbar('Bulk badge PDF generated. Download started and print dialog opened.', { variant: 'success' });
    },
    onError: (error) => enqueueSnackbar(getErrorMessage(error, 'Could not bulk print badges'), { variant: 'error' }),
  });

  if (templatesQuery.isLoading) return <LoadingState label="Loading bulk printing workspace..." />;

  return (
    <Stack spacing={2}>
      <PageHeader
        title="Bulk Badge Printing"
        subtitle="Select a template and print badges for all members in a department or position."
      />

      <Paper variant="outlined" sx={{ p: 2 }}>
        <Stack spacing={2} sx={{ maxWidth: 520 }}>
          <TextField
            select
            label="Badge Template"
            value={templateId}
            onChange={(event) => setTemplateId(event.target.value ? Number(event.target.value) : '')}
          >
            <MenuItem value="">Select template</MenuItem>
            {(templatesQuery.data ?? []).map((template) => (
              <MenuItem key={template.id} value={template.id}>
                {template.template_name ?? template.name}
              </MenuItem>
            ))}
          </TextField>

          <Stack spacing={1}>
            <Typography variant="body2" color="text.secondary">
              Print badges by
            </Typography>
            <ToggleButtonGroup
              exclusive
              value={scope}
              onChange={(_, value: 'department' | 'position' | null) => {
                if (!value) return;
                setScope(value);
                setScopeId('');
              }}
              size="small"
            >
              <ToggleButton value="department">Department</ToggleButton>
              <ToggleButton value="position">Position</ToggleButton>
            </ToggleButtonGroup>
          </Stack>

          <TextField
            select
            label={scope === 'department' ? 'Department' : 'Position'}
            value={scopeId}
            onChange={(event) => setScopeId(event.target.value ? Number(event.target.value) : '')}
            disabled={scopeOptions.length === 0}
          >
            <MenuItem value="">Select {scope}</MenuItem>
            {scopeOptions.map((option) => (
              <MenuItem key={option.id} value={option.id}>
                {option.label}
              </MenuItem>
            ))}
          </TextField>

          <Button
            variant="contained"
            startIcon={<PrintOutlinedIcon />}
            disabled={templateId === '' || scopeId === '' || printMutation.isPending}
            onClick={() => printMutation.mutate()}
            sx={{ alignSelf: 'flex-start' }}
          >
            Bulk Print Badges
          </Button>
        </Stack>
      </Paper>
    </Stack>
  );
}
