import nodemailer from 'nodemailer';

const isEmailConfigured = () => {
  return Boolean(
    process.env.SMTP_HOST &&
    process.env.SMTP_USER &&
    process.env.SMTP_PASS
  );
};

const createTransporter = () => {
  const port = Number(process.env.SMTP_PORT) || 587;

  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure: port === 465, // 587 = STARTTLS, 465 = SSL
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
};

export const sendEmail = async ({ to, subject, html, text }) => {
  if (!isEmailConfigured()) {
    throw new Error(
      'SMTP is not configured. Please set SMTP_HOST, SMTP_USER and SMTP_PASS in .env'
    );
  }

  const transporter = createTransporter();

  const info = await transporter.sendMail({
    from: `"TaskMaster Pro" <${process.env.SMTP_FROM || process.env.SMTP_USER}>`,
    to,
    subject,
    html,
    text,
  });

  return info;
};

export { isEmailConfigured };