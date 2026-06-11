import { Chip } from '@mui/material';
import type { ChipProps } from '@mui/material';

import { STATUS_COLORS } from '../../utils/constants';

export function StatusBadge({ label }: { label: keyof typeof STATUS_COLORS | string }) {
  const normalized = label.toLowerCase() as keyof typeof STATUS_COLORS;
  const color = STATUS_COLORS[normalized] ?? 'default';
  return <Chip size="small" color={color as ChipProps['color']} label={label.replace('_', ' ')} />;
}
