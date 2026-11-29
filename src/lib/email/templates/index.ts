// Minimal HTML templates. Swap for react-email components later if richer
// styling is needed — the EmailProvider interface does not depend on how a
// template's HTML is produced.

function layout(title: string, bodyHtml: string): string {
  return `<!doctype html><html><body style="font-family:sans-serif"><h2>${title}</h2>${bodyHtml}</body></html>`;
}

export function welcomeTemplate(fullName: string): { subject: string; html: string } {
  return {
    subject: "Welcome to the FGC Ikot Ekpene '06 Network",
    html: layout('Welcome', `<p>Hi ${fullName}, welcome to the network.</p>`),
  };
}

export function requestReceivedTemplate(fullName: string): { subject: string; html: string } {
  return {
    subject: 'Your membership request was received',
    html: layout(
      'Request received',
      `<p>Hi ${fullName}, we received your membership request and will review it soon.</p>`,
    ),
  };
}

export function approvedTemplate(fullName: string): { subject: string; html: string } {
  return {
    subject: 'Your membership request was approved',
    html: layout('Approved', `<p>Hi ${fullName}, your membership has been approved. Welcome!</p>`),
  };
}

export function rejectedTemplate(
  fullName: string,
  note?: string,
): { subject: string; html: string } {
  return {
    subject: 'Your membership request was not approved',
    html: layout(
      'Not approved',
      `<p>Hi ${fullName}, your membership request was not approved.</p>${note ? `<p>${note}</p>` : ''}`,
    ),
  };
}

export function paymentConfirmedTemplate(
  fullName: string,
  amountNaira: number,
): { subject: string; html: string } {
  return {
    subject: 'Payment confirmed',
    html: layout(
      'Payment confirmed',
      `<p>Hi ${fullName}, your payment of ₦${amountNaira.toLocaleString()} has been confirmed.</p>`,
    ),
  };
}

export function eventReminderTemplate(
  fullName: string,
  eventTitle: string,
): { subject: string; html: string } {
  return {
    subject: `Reminder: ${eventTitle}`,
    html: layout('Event reminder', `<p>Hi ${fullName}, "${eventTitle}" is starting soon.</p>`),
  };
}

export function duesReminderTemplate(
  fullName: string,
  label: string,
): { subject: string; html: string } {
  return {
    subject: `Dues reminder: ${label}`,
    html: layout('Dues reminder', `<p>Hi ${fullName}, "${label}" is due soon.</p>`),
  };
}

export function weeklyDigestTemplate(
  fullName: string,
  summaryHtml: string,
): {
  subject: string;
  html: string;
} {
  return {
    subject: 'Your weekly digest',
    html: layout('Weekly digest', `<p>Hi ${fullName},</p>${summaryHtml}`),
  };
}
