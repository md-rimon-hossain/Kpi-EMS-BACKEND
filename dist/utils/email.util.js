"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendGmailVerificationCode = exports.sendEmailVerification = exports.sendVacationRejectionEmail = exports.sendVacationApprovalEmail = exports.sendLeaveNotification = exports.sendPasswordResetEmail = exports.sendEmail = void 0;
const nodemailer_1 = __importDefault(require("nodemailer"));
const env_1 = require("../config/env");
const transporter = nodemailer_1.default.createTransport({
    host: env_1.config.email.host,
    port: env_1.config.email.port,
    secure: false,
    auth: {
        user: env_1.config.email.user,
        pass: env_1.config.email.password,
    },
});
const sendEmail = async (to, subject, html) => {
    try {
        await transporter.sendMail({
            from: env_1.config.email.from,
            to,
            subject,
            html,
        });
        console.log(`✉️ Email sent to ${to}`);
    }
    catch (error) {
        console.error(`❌ Email sending failed: ${error.message}`);
        throw new Error('Failed to send email');
    }
};
exports.sendEmail = sendEmail;
const sendPasswordResetEmail = async (to, resetToken) => {
    const resetUrl = `${env_1.config.frontend.url}/reset-password?token=${resetToken}`;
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
    await (0, exports.sendEmail)(to, 'Password Reset Request', html);
};
exports.sendPasswordResetEmail = sendPasswordResetEmail;
const sendLeaveNotification = async (to, subject, message) => {
    const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2>Vacation Application Notification</h2>
      <p>${message}</p>
      <p>Please login to the system to review the details.</p>
      <a href="${env_1.config.frontend.url}/login" style="display: inline-block; padding: 12px 24px; background-color: #4F46E5; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0;">Login to System</a>
      <hr style="margin: 30px 0; border: none; border-top: 1px solid #ddd;">
      <p style="color: #999; font-size: 12px;">Kushtia Polytechnic Institute - Employee Management System</p>
    </div>
  `;
    await (0, exports.sendEmail)(to, subject, html);
};
exports.sendLeaveNotification = sendLeaveNotification;
const sendVacationApprovalEmail = async (to, employeeName, vacationType, startDate, endDate, workingDays, approvedBy) => {
    const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background-color: #f9fafb; padding: 30px; border-radius: 10px;">
      <div style="background-color: white; padding: 30px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
        <div style="text-align: center; margin-bottom: 30px;">
          <h1 style="color: #1e40af; margin: 0;">Kushtia Polytechnic Institute</h1>
          <p style="color: #6b7280; margin: 5px 0 0 0;">Employee Management System</p>
        </div>
        
        <div style="background-color: #10b981; color: white; padding: 20px; border-radius: 8px; text-align: center; margin-bottom: 30px;">
          <h2 style="margin: 0; font-size: 24px;">🎉 Vacation Approved!</h2>
        </div>
        
        <p style="color: #374151; font-size: 16px; line-height: 1.6;">Dear ${employeeName},</p>
        
        <p style="color: #374151; font-size: 16px; line-height: 1.6;">
          We are pleased to inform you that your vacation request has been <strong style="color: #10b981;">APPROVED</strong>.
        </p>
        
        <div style="background-color: #f3f4f6; padding: 20px; border-radius: 8px; margin: 25px 0;">
          <h3 style="color: #1f2937; margin-top: 0;">Vacation Details:</h3>
          <table style="width: 100%; border-collapse: collapse;">
            <tr>
              <td style="padding: 8px 0; color: #6b7280; font-weight: 600;">Vacation Type:</td>
              <td style="padding: 8px 0; color: #1f2937;">${vacationType
        .replace(/_/g, ' ')
        .toUpperCase()}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #6b7280; font-weight: 600;">Start Date:</td>
              <td style="padding: 8px 0; color: #1f2937;">${new Date(startDate).toLocaleDateString('en-GB')}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #6b7280; font-weight: 600;">End Date:</td>
              <td style="padding: 8px 0; color: #1f2937;">${new Date(endDate).toLocaleDateString('en-GB')}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #6b7280; font-weight: 600;">Working Days:</td>
              <td style="padding: 8px 0; color: #1f2937; font-weight: 700;">${workingDays} days</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #6b7280; font-weight: 600;">Approved By:</td>
              <td style="padding: 8px 0; color: #1f2937;">${approvedBy}</td>
            </tr>
          </table>
        </div>
        
        <div style="background-color: #fef3c7; border-left: 4px solid #f59e0b; padding: 15px; margin: 25px 0; border-radius: 4px;">
          <p style="margin: 0; color: #92400e; font-size: 14px;">
            <strong>📥 Download Your Approval Letter:</strong><br/>
            Login to your dashboard to download the official vacation approval PDF document.
          </p>
        </div>
        
        <div style="text-align: center; margin: 30px 0;">
          <a href="${env_1.config.frontend.url}/dashboard/vacations" 
             style="display: inline-block; padding: 14px 32px; background-color: #1e40af; color: white; text-decoration: none; border-radius: 6px; font-weight: 600; font-size: 16px;">
            View in Dashboard
          </a>
        </div>
        
        <p style="color: #6b7280; font-size: 14px; line-height: 1.6; margin-top: 30px;">
          Have a great vacation! Please ensure all your responsibilities are properly handed over before your leave starts.
        </p>
        
        <hr style="margin: 30px 0; border: none; border-top: 1px solid #e5e7eb;">
        
        <p style="color: #9ca3af; font-size: 12px; text-align: center; margin: 0;">
          This is an automated email from Kushtia Polytechnic Institute EMS.<br/>
          Please do not reply to this email.
        </p>
      </div>
    </div>
  `;
    await (0, exports.sendEmail)(to, 'Vacation Approved - KPI EMS', html);
};
exports.sendVacationApprovalEmail = sendVacationApprovalEmail;
const sendVacationRejectionEmail = async (to, employeeName, vacationType, rejectedBy, remarks) => {
    const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background-color: #f9fafb; padding: 30px; border-radius: 10px;">
      <div style="background-color: white; padding: 30px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
        <div style="text-align: center; margin-bottom: 30px;">
          <h1 style="color: #1e40af; margin: 0;">Kushtia Polytechnic Institute</h1>
          <p style="color: #6b7280; margin: 5px 0 0 0;">Employee Management System</p>
        </div>
        
        <div style="background-color: #ef4444; color: white; padding: 20px; border-radius: 8px; text-align: center; margin-bottom: 30px;">
          <h2 style="margin: 0; font-size: 24px;">Vacation Request Update</h2>
        </div>
        
        <p style="color: #374151; font-size: 16px; line-height: 1.6;">Dear ${employeeName},</p>
        
        <p style="color: #374151; font-size: 16px; line-height: 1.6;">
          We regret to inform you that your <strong>${vacationType.replace(/_/g, ' ')}</strong> vacation request has been <strong style="color: #ef4444;">REJECTED</strong>.
        </p>
        
        ${remarks
        ? `
        <div style="background-color: #fef2f2; padding: 20px; border-radius: 8px; border-left: 4px solid #ef4444; margin: 25px 0;">
          <h3 style="color: #991b1b; margin-top: 0;">Remarks:</h3>
          <p style="color: #7f1d1d; margin: 0;">${remarks}</p>
        </div>
        `
        : ''}
        
        <p style="color: #6b7280; font-size: 14px; line-height: 1.6;">
          <strong>Rejected by:</strong> ${rejectedBy}
        </p>
        
        <div style="text-align: center; margin: 30px 0;">
          <a href="${env_1.config.frontend.url}/dashboard/vacations" 
             style="display: inline-block; padding: 14px 32px; background-color: #1e40af; color: white; text-decoration: none; border-radius: 6px; font-weight: 600; font-size: 16px;">
            View in Dashboard
          </a>
        </div>
        
        <p style="color: #6b7280; font-size: 14px; line-height: 1.6; margin-top: 30px;">
          If you have any questions or concerns, please contact your supervisor or the HR department.
        </p>
        
        <hr style="margin: 30px 0; border: none; border-top: 1px solid #e5e7eb;">
        
        <p style="color: #9ca3af; font-size: 12px; text-align: center; margin: 0;">
          This is an automated email from Kushtia Polytechnic Institute EMS.<br/>
          Please do not reply to this email.
        </p>
      </div>
    </div>
  `;
    await (0, exports.sendEmail)(to, 'Vacation Request Update - KPI EMS', html);
};
exports.sendVacationRejectionEmail = sendVacationRejectionEmail;
const sendEmailVerification = async (to, verificationToken, userName) => {
    const verificationUrl = `${env_1.config.frontend.url}/verify-email?token=${verificationToken}`;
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
    await (0, exports.sendEmail)(to, 'Verify Your Email Address - Polytechnic EMS', html);
};
exports.sendEmailVerification = sendEmailVerification;
const sendGmailVerificationCode = async (to, verificationCode) => {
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
    await (0, exports.sendEmail)(to, 'Gmail Verification Code - Polytechnic EMS', html);
};
exports.sendGmailVerificationCode = sendGmailVerificationCode;
//# sourceMappingURL=email.util.js.map