const RESEND_API_URL = 'https://api.resend.com/emails';

export type SendEmailResult =
  | { sent: true }
  | { sent: false; reason: 'email_not_configured' };

function isEmailConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM);
}

export async function sendPasswordResetEmail(options: {
  to: string;
  resetLink: string;
  recipientName?: string;
}): Promise<SendEmailResult> {
  if (!isEmailConfigured()) {
    return { sent: false, reason: 'email_not_configured' };
  }

  const platformName = process.env.NEXT_PUBLIC_PLATFORM_NAME || 'AntCode';
  const name = options.recipientName || 'there';

  const html = `
    <div style="font-family: Inter, system-ui, sans-serif; max-width: 560px; margin: 0 auto; padding: 24px; color: #111;">
      <h1 style="font-size: 20px; margin-bottom: 16px;">Reset your password</h1>
      <p style="line-height: 1.6; margin-bottom: 16px;">
        Hi ${escapeHtml(name)},
      </p>
      <p style="line-height: 1.6; margin-bottom: 24px;">
        An administrator requested a password reset for your ${escapeHtml(platformName)} account.
        Click the button below to choose a new password. This link expires after a short time.
      </p>
      <p style="margin-bottom: 24px;">
        <a href="${options.resetLink}"
           style="display: inline-block; background: #7c3aed; color: #fff; text-decoration: none; padding: 12px 20px; border-radius: 8px; font-weight: 600;">
          Reset password
        </a>
      </p>
      <p style="font-size: 13px; color: #666; line-height: 1.5;">
        If you did not expect this email, you can ignore it. Your password will not change until you use the link above.
      </p>
    </div>
  `;

  const response = await fetch(RESEND_API_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: process.env.EMAIL_FROM,
      to: [options.to],
      subject: `Reset your ${platformName} password`,
      html,
    }),
  });

  if (!response.ok) {
    const detail = await response.text();
    throw new Error(detail || 'Failed to send email');
  }

  return { sent: true };
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
