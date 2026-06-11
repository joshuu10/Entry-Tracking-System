import { zodResolver } from '@hookform/resolvers/zod';
import { Box, Button, MenuItem, Paper, Slider, Stack, Switch, TextField, Typography } from '@mui/material';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { useSnackbar } from 'notistack';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import { BadgePreviewCard } from '../../components/badges/BadgePreviewCard';
import { StatusBadge } from '../../components/badges/StatusBadge';
import { AppDataTable } from '../../components/common/AppDataTable';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { FilterBar } from '../../components/common/FilterBar';
import { LoadingState } from '../../components/LoadingState';
import { PageHeader } from '../../components/layout/PageHeader';
import { useAuth } from '../../hooks/useAuth';
import { useDebouncedValue } from '../../hooks/useDebouncedValue';
import { badgesService } from '../../services/badges.service';
import { resolveAssetUrl, SAMPLE_BADGE_MEMBER } from '../../utils/badge';
import { getErrorMessage } from '../../utils/errors';

const schema = z.object({
  template_name: z.string().min(2),
  orientation: z.enum(['horizontal', 'vertical']),
  logo_position: z.enum(['top-left', 'top-right', 'center']),
  qr_position: z.enum(['bottom-right', 'bottom-left', 'center']),
  photo_position: z.enum(['left', 'right', 'center']),
  background_color: z.string().min(4),
  header_color: z.string().min(4),
  text_color: z.string().min(4),
  font_style: z.string().min(2),
  font_size: z.number().min(8).max(48),
  show_photo: z.boolean(),
  show_qr: z.boolean(),
  show_department: z.boolean(),
  show_position: z.boolean(),
  show_expiry_date: z.boolean(),
  show_signature_line: z.boolean(),
  footer_text: z.string().optional(),
  logo_url: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

function getNextTemplateName(baseName: string, existingNames: string[]): string {
  const trimmed = baseName.trim();
  if (!trimmed) return 'New Template';
  if (!existingNames.includes(trimmed)) return trimmed;

  let suffix = 2;
  while (existingNames.includes(`${trimmed} (${suffix})`)) {
    suffix += 1;
  }
  return `${trimmed} (${suffix})`;
}

export function BadgeTemplatesPage() {
  const { enqueueSnackbar } = useSnackbar();
  const queryClient = useQueryClient();
  const { hasPermission } = useAuth();
  const canManage = hasPermission('badges.manage');
  const [search, setSearch] = useState('');
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [fontScale, setFontScale] = useState(1);
  const [qrSize, setQrSize] = useState(56);
  const [padding, setPadding] = useState(1.5);
  const [logoPreview, setLogoPreview] = useState<string>('');
  const [activeTemplateId, setActiveTemplateId] = useState<number | null>(null);
  const debouncedSearch = useDebouncedValue(search, 300);
  const templatesQuery = useQuery({
    queryKey: ['badgeTemplates'],
    queryFn: () => badgesService.getTemplates(),
  });
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      template_name: 'Modern Corporate Badge',
      orientation: 'horizontal',
      logo_position: 'top-left',
      qr_position: 'bottom-right',
      photo_position: 'left',
      background_color: '#0f172a',
      header_color: '#22c55e',
      text_color: '#f8fafc',
      font_style: 'Inter',
      font_size: 14,
      show_photo: true,
      show_qr: true,
      show_department: true,
      show_position: true,
      show_expiry_date: false,
      show_signature_line: false,
      footer_text: 'Authorized entry only',
      logo_url: '',
    },
  });
  const resetToNewTemplate = () => {
    setActiveTemplateId(null);
    setLogoPreview('');
    setFontScale(1);
    setQrSize(56);
    setPadding(1.5);
    form.reset({
      template_name: 'Modern Corporate Badge',
      orientation: 'horizontal',
      logo_position: 'top-left',
      qr_position: 'bottom-right',
      photo_position: 'left',
      background_color: '#0f172a',
      header_color: '#22c55e',
      text_color: '#f8fafc',
      font_style: 'Inter',
      font_size: 14,
      show_photo: true,
      show_qr: true,
      show_department: true,
      show_position: true,
      show_expiry_date: false,
      show_signature_line: false,
      footer_text: 'Authorized entry only',
      logo_url: '',
    });
  };
  const toPayload = (payload: FormValues, useUniqueName: boolean) => ({
    template_name: useUniqueName
      ? getNextTemplateName(
          payload.template_name,
          (templatesQuery.data ?? []).map((item) => item.template_name ?? item.name ?? '').filter(Boolean),
        )
      : payload.template_name,
    orientation: payload.orientation,
    logo_position: payload.logo_position,
    qr_position: payload.qr_position,
    photo_position: payload.photo_position,
    background_color: payload.background_color,
    header_color: payload.header_color,
    text_color: payload.text_color,
    font_style: payload.font_style,
    font_size: payload.font_size,
    show_expiry_date: payload.show_expiry_date,
    show_signature_line: payload.show_signature_line,
    status: 'active' as const,
    layout_options: {
      footer_text: payload.footer_text ?? '',
      logo_url: payload.logo_url ?? '',
      show_department: payload.show_department,
      show_position: payload.show_position,
      show_photo: payload.show_photo,
      show_qr: payload.show_qr,
      qr_size: qrSize,
      padding,
      font_scale: fontScale,
    },
  });

  const saveMutation = useMutation({
    mutationFn: (payload: FormValues) =>
      activeTemplateId
        ? badgesService.updateTemplate(activeTemplateId, toPayload(payload, false))
        : badgesService.createTemplate(toPayload(payload, true)),
    onSuccess: () => {
      enqueueSnackbar('Template saved', { variant: 'success' });
      queryClient.invalidateQueries({ queryKey: ['badgeTemplates'] });
    },
    onError: (error) => {
      // Defensive retry path if unique check races with another save.
      if (axios.isAxiosError(error) && error.response?.status === 422) {
        const templateErrors = (error.response.data as { errors?: Record<string, string[]> } | undefined)?.errors?.template_name;
        if (templateErrors?.length) {
          const current = form.getValues();
          const fallbackName = getNextTemplateName(
            current.template_name,
            (templatesQuery.data ?? []).map((item) => item.template_name ?? item.name ?? '').filter(Boolean),
          );
          form.setValue('template_name', fallbackName);
          enqueueSnackbar(`Template name adjusted to "${fallbackName}"`, { variant: 'info' });
          return;
        }
      }
      enqueueSnackbar(getErrorMessage(error, 'Could not save template'), { variant: 'error' });
    },
  });
  const uploadLogoMutation = useMutation({
    mutationFn: (file: File) => badgesService.uploadTemplateLogo(file),
    onSuccess: (result) => {
      const normalized = resolveAssetUrl(result.url);
      form.setValue('logo_url', normalized);
      setLogoPreview(normalized);
      enqueueSnackbar('Logo uploaded successfully', { variant: 'success' });
    },
    onError: (error) => {
      if (axios.isAxiosError<{ errors?: Record<string, string[]> }>(error) && error.response?.data?.errors?.logo?.length) {
        enqueueSnackbar(error.response.data.errors.logo[0], { variant: 'error' });
        return;
      }
      enqueueSnackbar(getErrorMessage(error, 'Could not upload logo'), { variant: 'error' });
    },
  });
  const deleteMutation = useMutation({
    mutationFn: (id: number) => badgesService.deleteTemplate(id),
    onSuccess: () => {
      enqueueSnackbar('Template deleted', { variant: 'success' });
      setDeleteId(null);
      setActiveTemplateId(null);
      queryClient.invalidateQueries({ queryKey: ['badgeTemplates'] });
    },
    onError: (error) => enqueueSnackbar(getErrorMessage(error, 'Could not delete template'), { variant: 'error' }),
  });

  useEffect(() => {
    const templates = templatesQuery.data ?? [];
    if (!templates.length) return;
    const current = templates.find((item) => item.id === activeTemplateId) ?? templates[0];
    const options = (current.layout_options ?? {}) as Record<string, unknown>;
    const boolVal = (key: string, fallback: boolean) =>
      typeof options[key] === 'boolean' ? (options[key] as boolean) : fallback;
    const numVal = (key: string, fallback: number) =>
      typeof options[key] === 'number' ? (options[key] as number) : fallback;
    const strVal = (key: string, fallback: string) =>
      typeof options[key] === 'string' ? (options[key] as string) : fallback;

    setActiveTemplateId(current.id);
    const logo = resolveAssetUrl(strVal('logo_url', current.logo_url ?? ''));
    form.reset({
      template_name: current.template_name ?? current.name ?? 'Badge Template',
      orientation: (current.orientation as 'horizontal' | 'vertical') ?? 'horizontal',
      logo_position: (current.logo_position as 'top-left' | 'top-right' | 'center') ?? 'top-left',
      qr_position: (current.qr_position as 'bottom-right' | 'bottom-left' | 'center') ?? 'bottom-right',
      photo_position: (current.photo_position as 'left' | 'right' | 'center') ?? 'left',
      background_color: current.background_color ?? '#0f172a',
      header_color: current.header_color ?? current.accent_color ?? '#22c55e',
      text_color: current.text_color ?? '#f8fafc',
      font_style: current.font_style ?? 'Inter',
      font_size: current.font_size ?? 14,
      show_photo: boolVal('show_photo', true),
      show_qr: boolVal('show_qr', true),
      show_department: boolVal('show_department', true),
      show_position: boolVal('show_position', true),
      show_expiry_date: current.show_expiry_date ?? false,
      show_signature_line: current.show_signature_line ?? false,
      footer_text: strVal('footer_text', current.footer_text ?? 'Authorized entry only'),
      logo_url: logo,
    });
    setQrSize(numVal('qr_size', 56));
    setPadding(numVal('padding', 1.5));
    setFontScale(numVal('font_scale', 1));
    setLogoPreview(logo);
  }, [activeTemplateId, form, templatesQuery.data]);

  const preview = form.watch();

  const rows = (templatesQuery.data ?? []).filter((template) =>
    (template.template_name ?? template.name ?? '').toLowerCase().includes(debouncedSearch.toLowerCase()),
  );

  if (templatesQuery.isLoading) return <LoadingState label="Loading badge templates..." />;

  return (
    <Stack spacing={2}>
      <PageHeader title="Badge Templates" subtitle="Interactive graphic badge designer with live preview." />
      <Stack direction={{ xs: 'column', xl: 'row' }} spacing={2}>
        <Paper variant="outlined" sx={{ p: 2, flex: 1.1 }}>
          <Typography variant="h6" sx={{ mb: 1.5 }}>
            Template Designer
          </Typography>
          {canManage ? (
            <Stack direction="row" sx={{ justifyContent: 'flex-end', mb: 1 }}>
              <Button variant="outlined" onClick={resetToNewTemplate}>
                New Template
              </Button>
            </Stack>
          ) : null}
          <Stack spacing={1.2}>
            <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.2}>
              <TextField
                label="Template Name"
                value={preview.template_name ?? ''}
                onChange={(event) => form.setValue('template_name', event.target.value)}
              />
              <TextField select label="Orientation" value={preview.orientation ?? 'horizontal'} onChange={(event) => form.setValue('orientation', event.target.value as 'horizontal' | 'vertical')}>
                <MenuItem value="horizontal">Horizontal</MenuItem>
                <MenuItem value="vertical">Vertical</MenuItem>
              </TextField>
            </Stack>
            <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.2}>
              <TextField
                type="color"
                label="Background Color"
                value={preview.background_color ?? '#0f172a'}
                onChange={(event) => form.setValue('background_color', event.target.value)}
                sx={{ minWidth: 130 }}
              />
              <TextField
                type="color"
                label="Header Color"
                value={preview.header_color ?? '#22c55e'}
                onChange={(event) => form.setValue('header_color', event.target.value)}
                sx={{ minWidth: 130 }}
              />
              <TextField
                type="color"
                label="Text Color"
                value={preview.text_color ?? '#f8fafc'}
                onChange={(event) => form.setValue('text_color', event.target.value)}
                sx={{ minWidth: 130 }}
              />
            </Stack>
            <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.2}>
              <TextField
                label="Organization Logo URL"
                value={preview.logo_url ?? ''}
                onChange={(event) => {
                  form.setValue('logo_url', event.target.value);
                  setLogoPreview(event.target.value);
                }}
                fullWidth
              />
              <Button variant="outlined" component="label" disabled={!canManage}>
                Upload Logo
                <input
                  hidden
                  type="file"
                  accept="image/*"
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    if (!file) return;
                    if (!file.type.startsWith('image/')) {
                      enqueueSnackbar('Please select a valid image file.', { variant: 'warning' });
                      return;
                    }
                    if (file.size > 2 * 1024 * 1024) {
                      enqueueSnackbar('Image must be 2MB or smaller.', { variant: 'warning' });
                      return;
                    }
                    uploadLogoMutation.mutate(file);
                  }}
                />
              </Button>
            </Stack>
            <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.2}>
              <TextField select label="Logo Position" value={preview.logo_position ?? 'top-left'} onChange={(event) => form.setValue('logo_position', event.target.value as 'top-left' | 'top-right' | 'center')}>
                <MenuItem value="top-left">Top Left</MenuItem>
                <MenuItem value="top-right">Top Right</MenuItem>
                <MenuItem value="center">Center</MenuItem>
              </TextField>
              <TextField select label="QR Position" value={preview.qr_position ?? 'bottom-right'} onChange={(event) => form.setValue('qr_position', event.target.value as 'bottom-right' | 'bottom-left' | 'center')}>
                <MenuItem value="bottom-right">Bottom Right</MenuItem>
                <MenuItem value="bottom-left">Bottom Left</MenuItem>
                <MenuItem value="center">Center</MenuItem>
              </TextField>
              <TextField select label="Photo Position" value={preview.photo_position ?? 'left'} onChange={(event) => form.setValue('photo_position', event.target.value as 'left' | 'right' | 'center')}>
                <MenuItem value="left">Left</MenuItem>
                <MenuItem value="right">Right</MenuItem>
                <MenuItem value="center">Center</MenuItem>
              </TextField>
            </Stack>
            <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.2}>
              <TextField label="Font Family" value={preview.font_style ?? 'Inter'} onChange={(event) => form.setValue('font_style', event.target.value)} />
              <TextField
                type="number"
                label="Font Size"
                value={preview.font_size ?? 14}
                onChange={(event) => form.setValue('font_size', Number(event.target.value))}
              />
            </Stack>
            <TextField label="Footer Text" value={preview.footer_text ?? ''} onChange={(event) => form.setValue('footer_text', event.target.value)} />
            <Stack direction="row" spacing={2} sx={{ flexWrap: 'wrap' }}>
              <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                <Switch checked={preview.show_photo} onChange={(_, checked) => form.setValue('show_photo', checked)} />
                <Typography variant="body2">Photo</Typography>
              </Stack>
              <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                <Switch checked={preview.show_qr} onChange={(_, checked) => form.setValue('show_qr', checked)} />
                <Typography variant="body2">QR</Typography>
              </Stack>
              <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                <Switch checked={preview.show_department} onChange={(_, checked) => form.setValue('show_department', checked)} />
                <Typography variant="body2">Department</Typography>
              </Stack>
              <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                <Switch checked={preview.show_position} onChange={(_, checked) => form.setValue('show_position', checked)} />
                <Typography variant="body2">Position</Typography>
              </Stack>
              <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                <Switch checked={preview.show_expiry_date} onChange={(_, checked) => form.setValue('show_expiry_date', checked)} />
                <Typography variant="body2">Expiry Date</Typography>
              </Stack>
              <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                <Switch checked={preview.show_signature_line} onChange={(_, checked) => form.setValue('show_signature_line', checked)} />
                <Typography variant="body2">Signature Line</Typography>
              </Stack>
            </Stack>
            <Typography variant="body2">Font scale</Typography>
            <Slider value={fontScale} min={0.8} max={1.4} step={0.05} onChange={(_, value) => setFontScale(Number(value))} />
            <Typography variant="body2">QR code size</Typography>
            <Slider value={qrSize} min={40} max={90} step={2} onChange={(_, value) => setQrSize(Number(value))} />
            <Typography variant="body2">Inner spacing</Typography>
            <Slider value={padding} min={1} max={3} step={0.1} onChange={(_, value) => setPadding(Number(value))} />
            <Button variant="contained" disabled={!canManage} onClick={form.handleSubmit((values) => saveMutation.mutate(values))}>
              Save Template
            </Button>
          </Stack>
        </Paper>
        <Paper variant="outlined" sx={{ p: 2, flex: 1 }}>
          <Typography variant="h6" sx={{ mb: 1.5 }}>
            Real-Time Preview
          </Typography>
          <Box sx={{ p: 2, border: '1px dashed', borderColor: 'divider', borderRadius: 2, overflow: 'auto' }}>
            <BadgePreviewCard
              template={{
                ...preview,
                template_name: preview.template_name,
                logo_position: preview.logo_position,
                orientation: preview.orientation,
                font_style: preview.font_style,
                show_expiry_date: preview.show_expiry_date,
                show_signature_line: preview.show_signature_line,
              }}
              member={SAMPLE_BADGE_MEMBER}
              logoUrl={logoPreview || preview.logo_url}
              qrValue={SAMPLE_BADGE_MEMBER.badgeNumber}
              fontScale={fontScale}
              qrSize={qrSize}
              padding={padding}
              showDepartment={preview.show_department}
              showPosition={preview.show_position}
              showQr={preview.show_qr}
              showExpiryDate={preview.show_expiry_date}
              showSignatureLine={preview.show_signature_line}
            />
          </Box>
        </Paper>
      </Stack>
      <Paper variant="outlined" sx={{ p: 2 }}>
        <FilterBar searchValue={search} onSearchChange={setSearch} />
      </Paper>
      <AppDataTable
        rows={rows}
        emptyTitle="No templates found"
        columns={[
          {
            key: 'name',
            label: 'Template',
            render: (row) => (
              <Button
                size="small"
                onClick={() => setActiveTemplateId(row.id)}
                sx={{ fontWeight: row.id === activeTemplateId ? 700 : 500 }}
              >
                {row.template_name ?? row.name ?? '-'}
              </Button>
            ),
          },
          { key: 'orientation', label: 'Orientation', render: (row) => row.orientation ?? '-' },
          { key: 'status', label: 'Status', render: (row) => <StatusBadge label={row.status ?? 'active'} /> },
          ...(canManage
            ? [
                {
                  key: 'actions',
                  label: 'Actions',
                  render: (row: (typeof rows)[number]) => (
                    <Stack direction="row" spacing={1}>
                      <Button size="small" onClick={() => setActiveTemplateId(row.id)}>
                        Edit
                      </Button>
                      <Button size="small" color="error" onClick={() => setDeleteId(row.id)}>
                        Delete
                      </Button>
                    </Stack>
                  ),
                },
              ]
            : []),
        ]}
      />
      <ConfirmDialog
        open={deleteId !== null}
        title="Delete template"
        description="This will remove the selected badge template."
        onClose={() => setDeleteId(null)}
        onConfirm={() => {
          if (deleteId !== null) {
            deleteMutation.mutate(deleteId);
          }
        }}
      />
    </Stack>
  );
}
