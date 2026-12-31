// Centralized table-based HTML + plain-text email templates for ETCONX.AI
// Brand tokens extracted from src/styles.css:
//   Background (Deep Navy): #0B1324
//   Card Surface:           #121D33
//   Border:                 #26344D
//   Primary Emerald:        #10B981
//   Gold Accent:            #F0C446
//   Foreground Text:        #F4F7FB
//   Muted Text:             #94A3B8

export type EmailTemplateResult = {
  subject: string;
  html: string;
  text: string;
};

const BRAND = {
  bg: "#0B1324",
  card: "#121D33",
  cardInner: "#0F172A",
  border: "#26344D",
  emerald: "#10B981",
  gold: "#F0C446",
  text: "#F4F7FB",
  muted: "#94A3B8",
  fontSans: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
  fontDisplay: "'Space Grotesk', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
};

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function getLogoUrl(): string | null {
  const url = process.env.EMAIL_LOGO_URL?.trim();
  if (!url) return null;
  if (url.startsWith("https://")) return url;
  return null;
}

function renderOtpBox(otp: string, expiresMinutes = 15): string {
  return `
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:24px 0;">
      <tr>
        <td align="center" style="background-color:${BRAND.cardInner};border:1px solid ${BRAND.border};border-radius:10px;padding:20px 16px;">
          <div style="font-family:${BRAND.fontSans};font-size:11px;font-weight:600;letter-spacing:1.5px;text-transform:uppercase;color:${BRAND.muted};margin-bottom:8px;">
            Verification Code
          </div>
          <div style="font-family:'Courier New', Courier, monospace;font-size:32px;font-weight:700;letter-spacing:8px;color:${BRAND.gold};line-height:1.2;">
            ${escapeHtml(otp)}
          </div>
          <div style="font-family:${BRAND.fontSans};font-size:12px;color:${BRAND.muted};margin-top:10px;">
            Expires in <strong style="color:${BRAND.text};">${expiresMinutes} minutes</strong> &bull; Never share this code with anyone.
          </div>
        </td>
      </tr>
    </table>
  `;
}

function renderPrimaryButton(label: string, href: string): string {
  const safeHref = escapeHtml(href);
  return `
    <table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center" style="margin:24px auto;">
      <tr>
        <td align="center" bgcolor="${BRAND.emerald}" style="border-radius:8px;">
          <a href="${safeHref}" target="_blank" style="display:inline-block;padding:13px 28px;font-family:${BRAND.fontSans};font-size:14px;font-weight:700;color:#0B1324;text-decoration:none;border-radius:8px;">
            ${escapeHtml(label)}
          </a>
        </td>
      </tr>
    </table>
  `;
}

function renderSecurityNotice(message: string): string {
  return `
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:20px;">
      <tr>
        <td style="background-color:${BRAND.cardInner};border-left:3px solid ${BRAND.emerald};border-radius:6px;padding:12px 14px;font-family:${BRAND.fontSans};font-size:12px;line-height:1.5;color:${BRAND.muted};">
          ${escapeHtml(message)}
        </td>
      </tr>
    </table>
  `;
}

function renderEmailLayout(opts: {
  preheader: string;
  title: string;
  greeting: string;
  bodyHtml: string;
  securityNotice?: string;
}): string {
  const logoUrl = getLogoUrl();
  const year = new Date().getFullYear();
  const supportEmail = process.env.BREVO_SENDER_EMAIL || "support@etconx.ai";

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(opts.title)}</title>
  <style>
    @media only screen and (max-width: 600px) {
      .email-container { width: 100% !important; }
      .email-padding { padding: 24px 18px !important; }
    }
  </style>
</head>
<body style="margin:0;padding:0;background-color:${BRAND.bg};color:${BRAND.text};font-family:${BRAND.fontSans};-webkit-font-smoothing:antialiased;">
  <div style="display:none;max-height:0;overflow:hidden;mso-hide:all;">${escapeHtml(opts.preheader)}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:${BRAND.bg};padding:32px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" class="email-container" width="560" cellpadding="0" cellspacing="0" border="0" style="width:560px;max-width:560px;">
          <!-- Header -->
          <tr>
            <td align="center" style="padding-bottom:20px;">
              ${
                logoUrl
                  ? `<img src="${escapeHtml(logoUrl)}" alt="ETCONX.AI" width="140" style="display:block;border:0;height:auto;max-width:140px;" />`
                  : `<div style="font-family:${BRAND.fontDisplay};font-size:22px;font-weight:700;letter-spacing:-0.5px;color:${BRAND.text};">ETCONX<span style="color:${BRAND.emerald};">.AI</span></div>`
              }
            </td>
          </tr>
          <!-- Card -->
          <tr>
            <td class="email-padding" style="background-color:${BRAND.card};border:1px solid ${BRAND.border};border-radius:14px;padding:32px 28px;">
              <h1 style="margin:0 0 12px 0;font-family:${BRAND.fontDisplay};font-size:22px;font-weight:700;line-height:1.3;color:${BRAND.text};">
                ${escapeHtml(opts.title)}
              </h1>
              <p style="margin:0 0 16px 0;font-family:${BRAND.fontSans};font-size:15px;line-height:1.6;color:${BRAND.text};">
                ${escapeHtml(opts.greeting)}
              </p>
              <div style="font-family:${BRAND.fontSans};font-size:14px;line-height:1.6;color:${BRAND.muted};">
                ${opts.bodyHtml}
              </div>
              ${opts.securityNotice ? renderSecurityNotice(opts.securityNotice) : ""}
            </td>
          </tr>
          <!-- Footer -->
          <tr>
            <td align="center" style="padding-top:20px;font-family:${BRAND.fontSans};font-size:12px;line-height:1.6;color:${BRAND.muted};">
              <div>&copy; ${year} ETCONX.AI &mdash; Africa's Intelligent Digital Construction Ecosystem</div>
              <div>Need help? Contact <a href="mailto:${escapeHtml(supportEmail)}" style="color:${BRAND.emerald};text-decoration:none;">${escapeHtml(supportEmail)}</a></div>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export function signupVerificationEmail(opts: {
  fullName: string;
  otp: string;
  expiresMinutes?: number;
}): EmailTemplateResult {
  const mins = opts.expiresMinutes ?? 15;
  return {
    subject: "Verify your ETCONX.AI account",
    html: renderEmailLayout({
      preheader: `Your ETCONX.AI verification code is ${opts.otp}`,
      title: "Verify your email address",
      greeting: `Hi ${opts.fullName},`,
      bodyHtml: `
        <p style="margin:0 0 12px 0;">Welcome to ETCONX.AI. Enter the 6-digit verification code below to activate your account and access your workspace.</p>
        ${renderOtpBox(opts.otp, mins)}
      `,
      securityNotice:
        "If you did not create an ETCONX.AI account, you can safely ignore this email. Never share this verification code with anyone.",
    }),
    text: `Hi ${opts.fullName},\n\nWelcome to ETCONX.AI. Your 6-digit verification code is: ${opts.otp}\nThis code expires in ${mins} minutes. Never share this code with anyone.\n`,
  };
}

export function otpResendEmail(opts: {
  fullName: string;
  otp: string;
  expiresMinutes?: number;
}): EmailTemplateResult {
  const mins = opts.expiresMinutes ?? 15;
  return {
    subject: "Your new ETCONX.AI verification code",
    html: renderEmailLayout({
      preheader: `Your new ETCONX.AI verification code is ${opts.otp}`,
      title: "New verification code",
      greeting: `Hi ${opts.fullName},`,
      bodyHtml: `
        <p style="margin:0 0 12px 0;">You requested a new verification code. Enter the 6-digit code below to complete your email verification.</p>
        ${renderOtpBox(opts.otp, mins)}
      `,
      securityNotice:
        "If you did not request a new code, please secure your account or contact support.",
    }),
    text: `Hi ${opts.fullName},\n\nYour new ETCONX.AI verification code is: ${opts.otp}\nThis code expires in ${mins} minutes. Never share this code with anyone.\n`,
  };
}

export function welcomeEmail(opts: {
  fullName: string;
  dashboardUrl: string;
}): EmailTemplateResult {
  return {
    subject: "Welcome to ETCONX.AI",
    html: renderEmailLayout({
      preheader: "Your ETCONX.AI account is verified and ready.",
      title: "Welcome to ETCONX.AI",
      greeting: `Hi ${opts.fullName},`,
      bodyHtml: `
        <p style="margin:0 0 12px 0;">Your email is verified and your ETCONX.AI workspace is ready. You can now manage projects, BIM collaboration, procurement, contracts, and site intelligence in one platform.</p>
        ${renderPrimaryButton("Open Workspace", opts.dashboardUrl)}
      `,
      securityNotice:
        "You are receiving this email because you verified your ETCONX.AI account.",
    }),
    text: `Hi ${opts.fullName},\n\nWelcome to ETCONX.AI! Your account is verified and ready.\nOpen your workspace: ${opts.dashboardUrl}\n`,
  };
}

export function passwordResetEmail(opts: {
  fullName: string;
  otp: string;
  resetUrl: string;
  expiresMinutes?: number;
}): EmailTemplateResult {
  const mins = opts.expiresMinutes ?? 15;
  return {
    subject: "Reset your ETCONX.AI password",
    html: renderEmailLayout({
      preheader: "Use this 6-digit code or link to reset your ETCONX.AI password.",
      title: "Password reset request",
      greeting: `Hi ${opts.fullName},`,
      bodyHtml: `
        <p style="margin:0 0 12px 0;">We received a request to reset your ETCONX.AI password. Use the 6-digit code below or click the button to set a new password.</p>
        ${renderOtpBox(opts.otp, mins)}
        ${renderPrimaryButton("Reset Password", opts.resetUrl)}
      `,
      securityNotice:
        "If you did not request a password reset, you can safely ignore this email. Your password will remain unchanged.",
    }),
    text: `Hi ${opts.fullName},\n\nYour ETCONX.AI password reset code is: ${opts.otp}\nOr reset your password here: ${opts.resetUrl}\nThis code expires in ${mins} minutes.\n`,
  };
}

export function passwordChangedEmail(opts: {
  fullName: string;
  changedAt?: string;
}): EmailTemplateResult {
  const when = opts.changedAt || new Date().toUTCString();
  return {
    subject: "Your ETCONX.AI password was changed",
    html: renderEmailLayout({
      preheader: "Confirmation that your ETCONX.AI password was updated.",
      title: "Password changed",
      greeting: `Hi ${opts.fullName},`,
      bodyHtml: `
        <p style="margin:0 0 12px 0;">Your ETCONX.AI account password was successfully updated on <strong style="color:${BRAND.text};">${escapeHtml(when)}</strong>.</p>
      `,
      securityNotice:
        "If you did not make this change, reset your password immediately and contact ETCONX.AI support.",
    }),
    text: `Hi ${opts.fullName},\n\nYour ETCONX.AI password was successfully updated on ${when}.\nIf you did not make this change, reset your password immediately.\n`,
  };
}

export function emailChangedEmail(opts: {
  fullName: string;
  newEmail: string;
  changedAt?: string;
}): EmailTemplateResult {
  const when = opts.changedAt || new Date().toUTCString();
  return {
    subject: "Your ETCONX.AI email address was updated",
    html: renderEmailLayout({
      preheader: "Your ETCONX.AI account email address has been changed.",
      title: "Email address updated",
      greeting: `Hi ${opts.fullName},`,
      bodyHtml: `
        <p style="margin:0 0 12px 0;">Your ETCONX.AI account email address was updated to <strong style="color:${BRAND.text};">${escapeHtml(opts.newEmail)}</strong> on <strong style="color:${BRAND.text};">${escapeHtml(when)}</strong>.</p>
      `,
      securityNotice:
        "If you did not authorize this change, contact ETCONX.AI support immediately.",
    }),
    text: `Hi ${opts.fullName},\n\nYour ETCONX.AI email address was updated to ${opts.newEmail} on ${when}.\nIf you did not authorize this change, contact support immediately.\n`,
  };
}

export function securityAlertEmail(opts: {
  fullName: string;
  eventTitle: string;
  eventDetails: string;
  occurredAt?: string;
}): EmailTemplateResult {
  const when = opts.occurredAt || new Date().toUTCString();
  return {
    subject: `Security alert: ${opts.eventTitle}`,
    html: renderEmailLayout({
      preheader: opts.eventTitle,
      title: opts.eventTitle,
      greeting: `Hi ${opts.fullName},`,
      bodyHtml: `
        <p style="margin:0 0 12px 0;">${escapeHtml(opts.eventDetails)}</p>
        <p style="margin:0;font-size:13px;color:${BRAND.muted};">Time: <strong style="color:${BRAND.text};">${escapeHtml(when)}</strong></p>
      `,
      securityNotice:
        "If this activity was not performed by you, change your password immediately and review your account access.",
    }),
    text: `Hi ${opts.fullName},\n\nSecurity Alert: ${opts.eventTitle}\n${opts.eventDetails}\nTime: ${when}\n`,
  };
}
