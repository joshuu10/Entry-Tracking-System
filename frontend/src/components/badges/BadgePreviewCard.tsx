import { Box, Divider, Paper, Stack, Typography } from '@mui/material';
import { useMemo } from 'react';

import type { BadgeTemplate } from '../../api/types';
import {
  getTemplateFooterText,
  getTemplateLayoutBool,
  getTemplateLayoutNumber,
  getTemplateLogoUrl,
  qrImageUrl,
  type BadgePreviewMember,
} from '../../utils/badge';

export type BadgePreviewCardProps = {
  template: Partial<BadgeTemplate> & {
    template_name?: string;
    name?: string;
    background_color?: string;
    header_color?: string;
    text_color?: string;
    logo_position?: string;
    orientation?: 'horizontal' | 'vertical' | string;
  };
  member?: BadgePreviewMember;
  logoUrl?: string;
  qrValue?: string;
  fontScale?: number;
  qrSize?: number;
  padding?: number;
  showDepartment?: boolean;
  showPosition?: boolean;
  showQr?: boolean;
  showExpiryDate?: boolean;
  showSignatureLine?: boolean;
};

export function BadgePreviewCard({
  template,
  member,
  logoUrl,
  qrValue = 'SAMPLE-BADGE-001',
  fontScale: fontScaleProp,
  qrSize: qrSizeProp,
  padding: paddingProp,
  showDepartment: showDepartmentProp,
  showPosition: showPositionProp,
  showQr: showQrProp,
  showExpiryDate: showExpiryDateProp,
  showSignatureLine: showSignatureLineProp,
}: BadgePreviewCardProps) {
  const fullTemplate = template as BadgeTemplate;
  const fontScale = fontScaleProp ?? getTemplateLayoutNumber(fullTemplate, 'font_scale', 1);
  const qrSize = qrSizeProp ?? getTemplateLayoutNumber(fullTemplate, 'qr_size', 64);
  const padding = paddingProp ?? getTemplateLayoutNumber(fullTemplate, 'padding', 1.5);
  const showDepartment = showDepartmentProp ?? getTemplateLayoutBool(fullTemplate, 'show_department', true);
  const showPosition = showPositionProp ?? getTemplateLayoutBool(fullTemplate, 'show_position', true);
  const showQr = showQrProp ?? getTemplateLayoutBool(fullTemplate, 'show_qr', true);
  const showExpiryDate = showExpiryDateProp ?? template.show_expiry_date ?? false;
  const showSignatureLine = showSignatureLineProp ?? template.show_signature_line ?? false;

  const resolvedLogo = logoUrl ?? getTemplateLogoUrl(fullTemplate);
  const title = template.template_name ?? template.name ?? 'Badge Template';
  const orientation = template.orientation ?? 'horizontal';
  const logoPosition = template.logo_position ?? 'top-left';
  const footerText = getTemplateFooterText(fullTemplate);

  const previewSize = useMemo(
    () => (orientation === 'horizontal' ? { width: 360, minHeight: 220 } : { width: 240, minHeight: 340 }),
    [orientation],
  );

  const qrSrc = qrImageUrl(qrValue, Math.max(80, Math.round(qrSize * 2)));

  const sample = member ?? {
    fullName: 'John Doe',
    department: 'Operations',
    position: 'Manager',
    badgeNumber: 'BDG-2026-0001',
  };

  const renderLogo = () =>
    resolvedLogo ? (
      <Box
        component="img"
        src={resolvedLogo}
        alt="Organization logo"
        sx={{ width: 84, height: 40, objectFit: 'contain' }}
      />
    ) : (
      <Box sx={{ width: 84, height: 40 }} />
    );

  return (
    <Paper
      sx={{
        width: previewSize.width,
        minHeight: previewSize.minHeight,
        mx: 'auto',
        p: padding,
        bgcolor: template.background_color ?? '#0f172a',
        color: template.text_color ?? '#f8fafc',
        borderRadius: 2,
      }}
    >
      <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
        {logoPosition === 'top-left' || logoPosition === 'center' ? renderLogo() : <Box sx={{ width: 84, height: 40 }} />}
        <Typography sx={{ fontWeight: 700, fontSize: `${fontScale}rem`, fontFamily: template.font_style ?? 'Inter', textAlign: 'center', px: 1 }}>
          {title}
        </Typography>
        {logoPosition === 'top-right' ? renderLogo() : <Box sx={{ width: 84, height: 40 }} />}
      </Stack>

      <Divider sx={{ bgcolor: template.header_color ?? template.accent_color ?? '#22c55e', my: 1 }} />

      <Typography sx={{ fontSize: `${0.85 * fontScale}rem`, display: 'block', mb: 0.25 }}>
        Member: {sample.fullName}
      </Typography>
      <Typography sx={{ fontSize: `${0.8 * fontScale}rem`, display: 'block', mb: 0.5 }}>
        Badge No: {sample.badgeNumber}
      </Typography>

      {showDepartment ? (
        <Typography variant="caption" sx={{ display: 'block', lineHeight: 1.5, mb: 0.25 }}>
          Department: {sample.department}
        </Typography>
      ) : null}
      {showPosition ? (
        <Typography variant="caption" sx={{ display: 'block', lineHeight: 1.5, mb: 0.25 }}>
          Position: {sample.position}
        </Typography>
      ) : null}
      {showExpiryDate ? (
        <Typography variant="caption" sx={{ display: 'block', lineHeight: 1.5 }}>
          Expires: 2027-12-31
        </Typography>
      ) : null}
      {showSignatureLine ? (
        <Typography variant="caption" sx={{ display: 'block', lineHeight: 1.5, mt: 0.5 }}>
          Signature: __________________
        </Typography>
      ) : null}

      <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'flex-end', mt: 2, gap: 1 }}>
        <Typography variant="caption" sx={{ maxWidth: '55%' }}>
          {footerText}
        </Typography>
        {showQr ? (
          <Box
            component="img"
            src={qrSrc}
            alt="QR code"
            sx={{
              width: qrSize,
              height: qrSize,
              border: '2px solid',
              borderColor: template.header_color ?? template.accent_color ?? '#22c55e',
              borderRadius: 0.5,
              bgcolor: '#fff',
              objectFit: 'contain',
            }}
          />
        ) : null}
      </Stack>
    </Paper>
  );
}
