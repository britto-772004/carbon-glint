import type { FormEvent } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { formValues } from '../../lib/errors';
import type { DemoRequest } from '../../lib/demo-request';

export interface BookDemoDialogProps {
  open: boolean;
  isSubmitting: boolean;
  isSent: boolean;
  error?: string;
  onSubmit: (values: DemoRequest) => void;
  onClose: () => void;
}

export function BookDemoDialog({ open, isSubmitting, isSent, error, onSubmit, onClose }: BookDemoDialogProps) {
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const v = formValues(e.currentTarget);
    onSubmit({ fullName: v.fullName ?? '', email: v.email ?? '', phone: v.phone ?? '', website: v.website ?? '' });
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="xs" aria-labelledby="book-demo-title">
      <DialogTitle id="book-demo-title">Book a demo</DialogTitle>
      {isSent ? (
        <>
          <DialogContent>
            <Alert severity="success">Thanks! We&apos;ve received your details and will contact you soon.</Alert>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2 }}>
            <Button variant="contained" onClick={onClose}>
              Done
            </Button>
          </DialogActions>
        </>
      ) : (
        <Box component="form" onSubmit={submit}>
          <DialogContent>
            <Stack spacing={2}>
              <Typography color="text.secondary">Leave your details and we&apos;ll set up a walkthrough.</Typography>
              {error && <Alert severity="error">{error}</Alert>}
              <TextField name="fullName" label="Full name" required autoComplete="name" autoFocus />
              <TextField name="email" label="Email" type="email" required autoComplete="email" />
              <TextField
                name="phone"
                label="Phone"
                type="tel"
                required
                autoComplete="tel"
                helperText="Include the country code, e.g. +91 98765 43210"
                slotProps={{ htmlInput: { pattern: '\\+?[0-9 \\(\\)\\.\\/\\-]{7,}', maxLength: 30 } }}
              />
              {/* Honeypot: hidden from people, filled by bots. */}
              <Box aria-hidden sx={{ position: 'absolute', left: -10000 }}>
                <input name="website" tabIndex={-1} autoComplete="off" />
              </Box>
            </Stack>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2 }}>
            <Button onClick={onClose}>Cancel</Button>
            <Button type="submit" variant="contained" loading={isSubmitting}>
              Send request
            </Button>
          </DialogActions>
        </Box>
      )}
    </Dialog>
  );
}
