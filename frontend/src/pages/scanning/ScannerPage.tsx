import { Alert, Box, Button, CircularProgress, MenuItem, Paper, Stack, TextField, Typography } from '@mui/material';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import dayjs from 'dayjs';
import { Html5Qrcode } from 'html5-qrcode';
import { useSnackbar } from 'notistack';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { StatusBadge } from '../../components/badges/StatusBadge';
import { EmptyState } from '../../components/EmptyState';
import { PageHeader } from '../../components/layout/PageHeader';
import { useScanCooldown } from '../../hooks/useScanCooldown';
import { referenceService } from '../../services/reference.service';
import { scanService } from '../../services/scan.service';
import { formatDateTime } from '../../utils/format';
import { getErrorMessage } from '../../utils/errors';

const SCAN_REGION_ID = 'html5-qr-region';

export function ScannerPage() {
  const { enqueueSnackbar } = useSnackbar();
  const queryClient = useQueryClient();
  const [scanPointId, setScanPointId] = useState<number | ''>('');
  const [manualCode, setManualCode] = useState('');
  const [lastResult, setLastResult] = useState<{ status: string; message: string } | null>(null);
  const [cameraReady, setCameraReady] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [scannerReady, setScannerReady] = useState(false);

  const scannerRef = useRef<Html5Qrcode | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const lastCodeRef = useRef('');
  const cooldownRef = useRef({ active: false, pending: false });

  const scanPointsQuery = useQuery({ queryKey: ['scan-points'], queryFn: () => referenceService.getScanPoints() });
  const recentScansQuery = useQuery({ queryKey: ['recent-scans'], queryFn: () => scanService.getRecentScans() });

  const cooldown = useScanCooldown(8);

  const activeScanPoint = useMemo(
    () => (scanPointsQuery.data ?? []).find((item) => item.id === scanPointId),
    [scanPointId, scanPointsQuery.data],
  );

  useEffect(() => {
    if (scanPointId === '' && scanPointsQuery.data?.length) {
      setScanPointId(scanPointsQuery.data[0].id);
    }
  }, [scanPointId, scanPointsQuery.data]);

  const submitMutation = useMutation({
    mutationFn: (badgeCode: string) =>
      scanService.submitScan({
        qr_code_value: badgeCode,
        scan_point_id: Number(scanPointId),
        scanned_at: dayjs().toISOString(),
      }),
    onSuccess: (result) => {
      cooldown.trigger();
      setLastResult({ status: result.status, message: result.message });
      enqueueSnackbar(result.message, { variant: result.status === 'granted' ? 'success' : 'warning' });
      queryClient.invalidateQueries({ queryKey: ['recent-scans'] });
      queryClient.invalidateQueries({ queryKey: ['scan-history'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-overview'] });
    },
    onError: (error) => {
      const message = getErrorMessage(error, 'Scan request failed');
      setLastResult({ status: 'denied', message });
      enqueueSnackbar(message, { variant: 'error' });
    },
  });

  useEffect(() => {
    cooldownRef.current = { active: cooldown.active, pending: submitMutation.isPending };
  }, [cooldown.active, submitMutation.isPending]);

  const submitCode = useCallback(
    (code: string) => {
      const trimmed = code.trim();
      if (!trimmed || scanPointId === '' || cooldownRef.current.active || cooldownRef.current.pending) {
        return;
      }
      lastCodeRef.current = trimmed;
      submitMutation.mutate(trimmed);
    },
    [scanPointId, submitMutation],
  );

  useEffect(() => {
    if (!scannerReady || !activeScanPoint || scanPointId === '') {
      return;
    }

    let cancelled = false;
    const element = document.getElementById(SCAN_REGION_ID);
    if (!element) {
      setCameraError('Scanner container is not available.');
      setCameraReady(false);
      return;
    }

    const scanner = new Html5Qrcode(SCAN_REGION_ID, { verbose: false });
    scannerRef.current = scanner;
    setCameraError(null);
    setCameraReady(false);

    const startScanner = async () => {
      try {
        const cameras = await Html5Qrcode.getCameras();
        if (cancelled) return;
        if (!cameras.length) {
          setCameraError('No camera detected. Use manual input or a USB scanner.');
          setCameraReady(false);
          return;
        }

        await scanner.start(
          { facingMode: 'environment' },
          { fps: 10, qrbox: { width: 230, height: 230 } },
          (decodedText) => {
            if (cooldownRef.current.active || cooldownRef.current.pending) return;
            if (decodedText === lastCodeRef.current) return;
            submitCode(decodedText);
          },
          () => undefined,
        );

        if (!cancelled) {
          setCameraReady(true);
        }
      } catch {
        if (!cancelled) {
          setCameraError('Camera access denied or unavailable. Use manual input below.');
          setCameraReady(false);
        }
      }
    };

    const timer = window.setTimeout(() => {
      void startScanner();
    }, 150);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      const instance = scannerRef.current;
      scannerRef.current = null;
      if (instance) {
        instance
          .stop()
          .then(() => instance.clear())
          .catch(() => undefined);
      }
    };
  }, [activeScanPoint, scanPointId, scannerReady, submitCode]);

  useEffect(() => {
    if (containerRef.current) {
      setScannerReady(true);
    }
  }, []);

  if (scanPointsQuery.isLoading) {
    return (
      <Stack spacing={2}>
        <PageHeader title="Live Scanner" subtitle="Scan badges using camera or manual input." />
        <Paper variant="outlined" sx={{ p: 4, display: 'flex', justifyContent: 'center' }}>
          <CircularProgress />
        </Paper>
      </Stack>
    );
  }

  if (!scanPointsQuery.data?.length) {
    return <EmptyState title="No scan points configured" subtitle="Add a scanning point in Organization Settings first." />;
  }

  return (
    <Stack spacing={2.5}>
      <PageHeader title="Live Scanner" subtitle="Mobile-first scanning with camera, manual entry, or USB scanner input." />

      <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
        <Paper variant="outlined" sx={{ p: 2, flex: 1 }}>
          <Stack spacing={1.5}>
            <TextField
              select
              label="Scan point"
              size="small"
              value={scanPointId}
              onChange={(event) => setScanPointId(Number(event.target.value))}
            >
              {scanPointsQuery.data.map((point) => (
                <MenuItem key={point.id} value={point.id}>
                  {point.name} {point.location ? `- ${point.location}` : ''}
                </MenuItem>
              ))}
            </TextField>

            {cameraError ? <Alert severity="warning">{cameraError}</Alert> : null}
            {cameraReady ? <Alert severity="success">Camera scanner is active.</Alert> : null}

            <Paper variant="outlined" sx={{ p: 1, borderRadius: 2, minHeight: 300 }}>
              <Box ref={containerRef} id={SCAN_REGION_ID} sx={{ width: '100%', minHeight: 280 }} />
            </Paper>

            <Stack direction="row" spacing={1}>
              <TextField
                label="Manual / USB scanner input"
                fullWidth
                size="small"
                value={manualCode}
                onChange={(event) => setManualCode(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') {
                    event.preventDefault();
                    submitCode(manualCode);
                  }
                }}
              />
              <Button
                variant="contained"
                disabled={cooldown.active || !manualCode.trim() || submitMutation.isPending || scanPointId === ''}
                onClick={() => submitCode(manualCode)}
              >
                Submit
              </Button>
            </Stack>

            {lastResult ? (
              <Alert severity={lastResult.status === 'granted' ? 'success' : 'warning'}>{lastResult.message}</Alert>
            ) : null}

            {cooldown.active ? (
              <Alert severity="info">Cooldown active. Next scan in {cooldown.remaining}s.</Alert>
            ) : null}
          </Stack>
        </Paper>

        <Paper variant="outlined" sx={{ p: 2, flex: 1 }}>
          <Typography variant="h6" sx={{ mb: 1.5 }}>
            Recent Scan Results
          </Typography>
          {recentScansQuery.isLoading ? (
            <CircularProgress size={24} />
          ) : (
            <Stack spacing={1.2}>
              {(recentScansQuery.data ?? []).slice(0, 8).map((scan) => {
                const status = scan.scan_status ?? scan.result ?? 'denied';
                const label = status === 'accepted' ? 'granted' : status;
                return (
                  <Paper key={scan.id} variant="outlined" sx={{ p: 1.25 }}>
                    <Stack direction="row" sx={{ justifyContent: 'space-between' }}>
                      <Typography sx={{ fontWeight: 600 }}>{scan.member_name_snapshot ?? scan.member_name ?? 'Unknown'}</Typography>
                      <StatusBadge label={label} />
                    </Stack>
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                      {scan.badge_number_snapshot ?? scan.badge_code ?? '—'}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {scan.scan_point_name_snapshot ?? scan.scan_point?.name ?? '—'} · {formatDateTime(scan.scanned_at ?? scan.scan_datetime)}
                    </Typography>
                  </Paper>
                );
              })}
            </Stack>
          )}
        </Paper>
      </Stack>
    </Stack>
  );
}
