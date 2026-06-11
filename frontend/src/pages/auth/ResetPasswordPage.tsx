import { zodResolver } from '@hookform/resolvers/zod';
import { Button, Stack, Typography } from '@mui/material';
import { useSnackbar } from 'notistack';
import { useForm } from 'react-hook-form';
import { Link as RouterLink } from 'react-router-dom';
import { z } from 'zod';

import { FormTextField } from '../../components/forms/FormTextField';
import { authService } from '../../services/auth.service';
import { getErrorMessage } from '../../utils/errors';

const schema = z
  .object({
    email: z.string().email(),
    token: z.string().min(1),
    password: z.string().min(8),
    password_confirmation: z.string().min(8),
  })
  .refine((values) => values.password === values.password_confirmation, {
    path: ['password_confirmation'],
    message: 'Passwords must match',
  });

type FormValues = z.infer<typeof schema>;

export function ResetPasswordPage() {
  const { enqueueSnackbar } = useSnackbar();
  const { handleSubmit, control, formState } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      email: '',
      token: 'demo-token',
      password: '',
      password_confirmation: '',
    },
  });

  const submit = handleSubmit(async (values) => {
    try {
      await authService.resetPassword(values);
      enqueueSnackbar('Password reset successful. You can now log in.', { variant: 'success' });
    } catch (error) {
      enqueueSnackbar(getErrorMessage(error), { variant: 'error' });
    }
  });

  return (
    <Stack spacing={2}>
      <Typography variant="h6">Reset password</Typography>
      <FormTextField control={control} name="email" label="Work email" fullWidth />
      <FormTextField control={control} name="token" label="Reset token" fullWidth />
      <FormTextField control={control} name="password" label="New password" type="password" fullWidth />
      <FormTextField control={control} name="password_confirmation" label="Confirm password" type="password" fullWidth />
      <Button disabled={formState.isSubmitting} onClick={submit} variant="contained">
        Reset password
      </Button>
      <Typography variant="body2">
        Back to <RouterLink to="/auth/login">sign in</RouterLink>
      </Typography>
    </Stack>
  );
}
