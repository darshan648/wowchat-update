import { z } from 'zod';
import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { Box, Fade, Stack, Button, TextField, Typography, CircularProgress } from '@mui/material';

import { Iconify } from 'src/components/iconify';

const schema = z.object({
  firstName: z.string().min(1, 'First name is required').max(50, 'Maximum 50 characters'),
  lastName: z.string().min(1, 'Last name is required').max(50, 'Maximum 50 characters'),
  discription: z.string().min(1, 'Description is required').max(500, 'Maximum 500 characters'),
  email: z.string().email('Invalid email address').max(100, 'Maximum 100 characters'),
});

type FormData = z.infer<typeof schema>;

type SDKForm2Props = {
  handleContactCreated: (contact: any) => void;
  isLoading: boolean;
  imageUrl?: string;
  widgetColor: string;
  widgetBgColor: string;
};

const SDKForm2: React.FC<SDKForm2Props> = ({
  handleContactCreated,
  isLoading,
  imageUrl,
  widgetColor,
  widgetBgColor,
}) => {
  const {
    handleSubmit,
    reset,
    register,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      discription: '',
    },
  });

  const onSubmit = async (data: FormData) => {
    handleContactCreated(data);
    reset();
  };

  const textFieldStyles = {
    '& .MuiOutlinedInput-root': {
      borderRadius: '12px',
      backgroundColor: '#ffffff',
      border: '2px solid transparent',
      transition: 'all 0.3s ease-in-out',
    },
    '& .MuiInputLabel-root': {
      color: '#64748b',
      fontWeight: 500,
    },
    '& .MuiFormHelperText-root': {
      marginLeft: 0,
      fontSize: '0.8rem',
    },
  };

  return (
    <Box
      sx={{
        height: '100%',
        width: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        p: 3,
      }}
    >
      <Fade in timeout={600}>
        <Box sx={{ width: '100%', maxWidth: 480 }}>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexDirection: 'column',
              textAlign: 'center',
              mb: 4,
            }}
          >
            <Box
              sx={{
                mb: 2,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: 80, // optional fixed size for background
                height: 80,
                borderRadius: '50%',
                backgroundColor: widgetBgColor, // ⬅ background logic
              }}
            >
              <Iconify
                icon="f7-chat-bubble-2-fill"
                width={60}
                height={60}
                color={widgetColor} // ⬅ icon color contrast
              />
            </Box>

            <Typography variant="h6" fontWeight={600}>
              Start the Conversation
            </Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary', mt: 1 }}>
              Please fill in your contact details below.
            </Typography>
          </Box>

          <form onSubmit={handleSubmit(onSubmit)}>
            <Stack spacing={3}>
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                <TextField
                  fullWidth
                  label="First Name"
                  {...register('firstName')}
                  error={!!errors.firstName}
                  helperText={errors.firstName?.message}
                  sx={textFieldStyles}
                />
                <TextField
                  fullWidth
                  label="Last Name"
                  {...register('lastName')}
                  error={!!errors.lastName}
                  helperText={errors.lastName?.message}
                  sx={textFieldStyles}
                />
              </Stack>

              <TextField
                fullWidth
                label="Email Address"
                type="email"
                {...register('email')}
                error={!!errors.email}
                helperText={errors.email?.message}
                sx={textFieldStyles}
              />

              <TextField
                fullWidth
                multiline
                minRows={3}
                maxRows={5}
                label="How can we help you?"
                placeholder="Describe your question or issue..."
                {...register('discription')}
                error={!!errors.discription}
                helperText={errors.discription?.message}
                sx={textFieldStyles}
              />

              <Button
                type="submit"
                disabled={isLoading}
                fullWidth
                sx={{
                  height: 56,
                  borderRadius: '14px',
                  background: widgetColor ?? 'linear-gradient(135deg, #1e293b 0%, #334155 100%)',
                  color: widgetBgColor,
                  fontSize: '1rem',
                  fontWeight: 600,
                  textTransform: 'none',
                  border: '2px solid rgba(255, 255, 255, 0.2)',
                  backdropFilter: 'blur(10px)',
                }}
              >
                {isLoading ? (
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <CircularProgress
                      size={20}
                      sx={{
                        color: 'white',
                        '& .MuiCircularProgress-circle': {
                          strokeLinecap: 'round',
                        },
                      }}
                    />
                    <Typography sx={{ fontWeight: 600 }}>Starting conversation...</Typography>
                  </Box>
                ) : (
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Iconify icon="mdi:send-circle" width={24} height={24} />
                    <Typography sx={{ fontWeight: 600 }}>Start Conversation</Typography>
                  </Box>
                )}
              </Button>
            </Stack>
          </form>
        </Box>
      </Fade>
    </Box>
  );
};

export default SDKForm2;
