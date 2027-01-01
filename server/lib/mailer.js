// Sends an email to the school when someone fills the enquiry form.
const nodemailer = require('nodemailer');

let transporter; // undefined = not created yet, null = not configured

function isMailConfigured() {
  const { SMTP_HOST, SMTP_USER, SMTP_PASS } = process.env;
  return Boolean(SMTP_HOST && SMTP_USER && SMTP_PASS);
}

function getTransport() {
  if (transporter !== undefined) return transporter;
  if (!isMailConfigured()) {
    transporter = null;
    return null;
  }
  const port = Number(process.env.SMTP_PORT) || 465;
  const secure = process.env.SMTP_SECURE ? process.env.SMTP_SECURE === 'true' : port === 465;
  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 20000
  });
  return transporter;
}

const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const oneLine = (s) => String(s).replace(/[\r\n]+/g, ' ').trim();

// Returns 'sent' | 'failed' | 'not-configured'. Never throws.
async function sendEnquiryMail(entry) {
  const t = getTransport();
  if (!t) return 'not-configured';

  const from = process.env.MAIL_FROM || `"Nrityasswara Website" <${process.env.SMTP_USER}>`;
  const to = process.env.MAIL_TO || process.env.SMTP_USER;
  const adminLink = process.env.SITE_URL ? `${process.env.SITE_URL.replace(/\/$/, '')}/admin/contacts` : '';

  const text = [
    'New enquiry from the website',
    '',
    `Name:    ${entry.name}`,
    `Email:   ${entry.email}`,
    `Phone:   ${entry.phone || '-'}`,
    `Received: ${entry.receivedAt}`,
    '',
    'Message:',
    entry.message,
    adminLink ? `\nOpen in admin: ${adminLink}` : ''
  ].join('\n');

  const html = `
    <h2>New enquiry from the website</h2>
    <table cellpadding="6" style="border-collapse:collapse">
      <tr><td><b>Name</b></td><td>${esc(entry.name)}</td></tr>
      <tr><td><b>Email</b></td><td><a href="mailto:${esc(entry.email)}">${esc(entry.email)}</a></td></tr>
      <tr><td><b>Phone</b></td><td>${esc(entry.phone || '-')}</td></tr>
      <tr><td><b>Received</b></td><td>${esc(entry.receivedAt)}</td></tr>
    </table>
    <p><b>Message</b></p>
    <p style="white-space:pre-wrap">${esc(entry.message)}</p>
    ${adminLink ? `<p><a href="${esc(adminLink)}">Open in admin panel</a></p>` : ''}`;

  try {
    await t.sendMail({
      from,
      to,
      replyTo: entry.email, // pressing "Reply" answers the visitor
      subject: `New enquiry from ${oneLine(entry.name).slice(0, 80)}`,
      text,
      html
    });
  } catch (err) {
    console.error('Enquiry email failed:', err.message);
    return 'failed';
  }

  // Optional "we got your message" email to the visitor (off unless SEND_CONFIRMATION=1)
  if (process.env.SEND_CONFIRMATION === '1') {
    try {
      await t.sendMail({
        from,
        to: entry.email,
        subject: 'We received your enquiry – Nrityasswara Kalangan',
        text: `Hello ${oneLine(entry.name)},\n\nThank you for contacting Nrityasswara Kalangan Schl. of Daance. We have received your message and will get back to you soon.\n\nYour message:\n${entry.message}\n`
      });
    } catch (err) {
      console.error('Confirmation email failed:', err.message);
    }
  }
  return 'sent';
}

module.exports = { sendEnquiryMail, isMailConfigured };
