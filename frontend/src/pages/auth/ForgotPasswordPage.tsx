import { zodResolver } from '@hookform/resolvers/zod';
import { Button, Stack, Typography } from '@mui/material';
import { useSnackbar } from 'notistack';
import { useForm } from 'react-hook-form';
import { Link as RouterLink } from 'react-router-dom';
import { z } from 'zod';

import { FormTextField } from '../../components/forms/FormTextField';
import { authService } from '../../services/auth.service';
import { getErrorMessage } from '../../utils/errors';

const schema = z.object({
  email: z.string().email(),
});

type FormValues = z.infer<typeof schema>;

export function ForgotPasswordPage() {
  const { enqueueSnackbar } = useSnackbar();
  const { handleSubmit, control, formState } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: '' },
  });

  const submit = handleSubmit(async (values) => {
    try {
      await authService.forgotPassword(values);
      enqueueSnackbar('If the account exists, a reset link has been sent.', { variant: 'success' });
    } catch (error) {
      enqueueSnackbar(getErrorMessage(error), { variant: 'error' });
    }
  });

  return (
    <Stack spacing={2}>
      <Typography variant="h6">Forgot password</Typography>
      <FormTextField control={control} name="email" label="Work email" fullWidth />
      <Button disabled={formState.isSubmitting} onClick={submit} variant="contained">
        Send reset link
      </Button>
      <Typography variant="body2">
        Back to <RouterLink to="/auth/login">sign in</RouterLink>
      </Typography>
    </Stack>
  );
}
