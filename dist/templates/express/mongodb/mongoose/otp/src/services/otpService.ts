import nodemailer from 'nodemailer';

// In a real application, configure these via environment variables
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.ethereal.email',
  port: parseInt(process.env.SMTP_PORT || '587'),
  auth: {
    user: process.env.SMTP_USER || 'ethereal_user',
    pass: process.env.SMTP_PASS || 'ethereal_pass'
  }
});

export const sendOtpEmail = async (to: string, otp: string): Promise<void> => {
  const mailOptions = {
    from: '"{{PROJECT_NAME}} Security" <noreply@example.com>',
    to,
    subject: 'Your One Time Password (OTP)',
    text: `Your OTP is ${otp}. It will expire in 10 minutes.`,
    html: `<b>Your OTP is ${otp}</b>. It will expire in 10 minutes.`
  };

  await transporter.sendMail(mailOptions);
};
