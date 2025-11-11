import nodemailer from 'nodemailer';
import { config } from '../config/env';

const transporter = nodemailer.createTransport({
  host: config.email.host,
  port: config.email.port,
  secure: false,
  auth: {
    user: config.email.user,
    pass: config.email.password,
  },
});

export const sendEmail = async (
  to: string,
  subject: string,
  html: string
): Promise<void> => {
  try {
    await transporter.sendMail({
      from: config.email.from,
      to,
      subject,
      html,
    });
    console.log(`✉️ Email sent to ${to}`);
  } catch (error: any) {
    console.error(`❌ Email sending failed: ${error.message}`);
    throw new Error('Failed to send email');
  }
};

export const sendPasswordResetEmail = async (
  to: string,
  resetToken: string
): Promise<void> => {
  const resetUrl = `${config.frontend.url}/reset-password?token=${resetToken}`;

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2>Password Reset Request</h2>
      <p>You requested a password reset for your Polytechnic EMS account.</p>
      <p>Click the button below to reset your password:</p>
      <a href="${resetUrl}" style="display: inline-block; padding: 12px 24px; background-color: #4F46E5; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0;">Reset Password</a>
      <p>Or copy and paste this link into your browser:</p>
      <p style="color: #666;">${resetUrl}</p>
      <p><strong>This link will expire in 1 hour.</strong></p>
      <p>If you didn't request this, please ignore this email.</p>
      <hr style="margin: 30px 0; border: none; border-top: 1px solid #ddd;">
      <p style="color: #999; font-size: 12px;">Polytechnic Employee Management System</p>
    </div>
  `;

  await sendEmail(to, 'Password Reset Request', html);
};

export const sendLeaveNotification = async (
  to: string,
  subject: string,
  message: string
): Promise<void> => {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2>Vacation Application Notification</h2>
      <p>${message}</p>
      <p>Please login to the system to review the details.</p>
      <a href="${config.frontend.url}/login" style="display: inline-block; padding: 12px 24px; background-color: #4F46E5; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0;">Login to System</a>
      <hr style="margin: 30px 0; border: none; border-top: 1px solid #ddd;">
      <p style="color: #999; font-size: 12px;">Polytechnic Employee Management System</p>
    </div>
  `;

  await sendEmail(to, subject, html);
};

export const sendEmailVerification = async (
  to: string,
  verificationToken: string,
  userName: string
): Promise<void> => {
  const verificationUrl = `${config.frontend.url}/verify-email?token=${verificationToken}`;

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2>Welcome to Polytechnic EMS, ${userName}!</h2>
      <p>Your employee account has been created successfully.</p>
      <p>To complete your registration and access the system, please verify your email address by clicking the button below:</p>
      <a href="${verificationUrl}" style="display: inline-block; padding: 12px 24px; background-color: #10B981; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0;">Verify Email Address</a>
      <p>Or copy and paste this link into your browser:</p>
      <p style="color: #666; word-break: break-all;">${verificationUrl}</p>
      <p><strong>This link will expire in 24 hours.</strong></p>
      <p>Once verified, you can login to the system with your email address and the password provided by your administrator.</p>
      <hr style="margin: 30px 0; border: none; border-top: 1px solid #ddd;">
      <p style="color: #999; font-size: 12px;">If you didn't expect this email, please contact your administrator.</p>
      <p style="color: #999; font-size: 12px;">Polytechnic Employee Management System</p>
    </div>
  `;

  await sendEmail(to, 'Verify Your Email Address - Polytechnic EMS', html);
};

export const sendGmailVerificationCode = async (
  to: string,
  verificationCode: string
): Promise<void> => {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2>Verify Your Gmail Address</h2>
      <p>An administrator is trying to add you as an employee in the Polytechnic EMS system.</p>
      <p>To verify that this Gmail address is valid and belongs to you, please provide the following verification code to the administrator:</p>
      <div style="background-color: #f3f4f6; padding: 20px; border-radius: 8px; text-align: center; margin: 30px 0;">
        <h1 style="color: #4F46E5; font-size: 36px; letter-spacing: 8px; margin: 0;">${verificationCode}</h1>
      </div>
      <p><strong>This code will expire in 10 minutes.</strong></p>
      <p>If you didn't expect this email or don't know why you received it, you can safely ignore it.</p>
      <hr style="margin: 30px 0; border: none; border-top: 1px solid #ddd;">
      <p style="color: #999; font-size: 12px;">Polytechnic Employee Management System</p>
    </div>
  `;

  await sendEmail(to, 'Gmail Verification Code - Polytechnic EMS', html);
};
