import { zodResolver } from '@hookform/resolvers/zod';
import { Button, Stack, Typography } from '@mui/material';
import { useSnackbar } from 'notistack';
import { useForm } from 'react-hook-form';
import { Link as RouterLink, useLocation, useNavigate } from 'react-router-dom';
import { z } from 'zod';

import { FormTextField } from '../../components/forms/FormTextField';
import { useAuth } from '../../hooks/useAuth';
import { getErrorMessage } from '../../utils/errors';

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

type FormValues = z.infer<typeof schema>;

export function LoginPage() {
  const { enqueueSnackbar } = useSnackbar();
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  const { handleSubmit, control, formState } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: '', password: '' },
  });

  const submit = handleSubmit(async (values) => {
    try {
      await login(values);
      enqueueSnackbar('Welcome back', { variant: 'success' });
      const from = location.state?.from as string | undefined;
      navigate(from ?? '/', { replace: true });
    } catch (error) {
      enqueueSnackbar(getErrorMessage(error, 'Login failed'), { variant: 'error' });
    }
  });

  return (
    <Stack spacing={2}>
      <FormTextField control={control} name="email" label="Work Email" fullWidth />
      <FormTextField control={control} name="password" label="Password" type="password" fullWidth />
      <Button disabled={formState.isSubmitting} onClick={submit} variant="contained" size="large">
        Sign in
      </Button>
      <Typography variant="body2">
        Forgot your password? <RouterLink to="/auth/forgot-password">Reset it</RouterLink>
      </Typography>
    </Stack>
  );
}
