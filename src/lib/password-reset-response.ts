import { toast } from 'sonner';

export interface PasswordResetApiResponse {
  message?: string;
  emailSent?: boolean;
  resetLink?: string;
}

export function notifyPasswordResetResult(data: PasswordResetApiResponse) {
  if (data.emailSent) {
    toast.success(data.message || 'Password reset email sent');
    return;
  }

  if (data.resetLink) {
    navigator.clipboard.writeText(data.resetLink).catch(() => {});
    toast.success('Reset link copied to clipboard');
    toast.message(
      'Email is not configured. Set RESEND_API_KEY and EMAIL_FROM to send reset emails automatically.'
    );
    return;
  }

  toast.success(data.message || 'Password reset processed');
}
