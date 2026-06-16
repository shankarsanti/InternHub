const nodemailer = require('nodemailer');

// Create Gmail SMTP transporter
const createTransporter = () => {
  return nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS
    }
  });
};

// Base HTML email template
const emailTemplate = (title, body, accentColor = '#B8860B') => `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin:0;padding:0;background-color:#f4f4f7;font-family:'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#f4f4f7;padding:40px 20px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="background-color:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08);">
          <!-- Header -->
          <tr>
            <td style="background:linear-gradient(135deg,#1a1a4e 0%,#0d0d2b 100%);padding:32px 40px;text-align:center;">
              <h1 style="color:#ffffff;margin:0;font-size:22px;font-weight:700;letter-spacing:0.5px;">
                🎓 Internship Management System
              </h1>
            </td>
          </tr>
          <!-- Accent Bar -->
          <tr>
            <td style="height:4px;background:linear-gradient(90deg,${accentColor},#DAA520,${accentColor});"></td>
          </tr>
          <!-- Title -->
          <tr>
            <td style="padding:32px 40px 0;">
              <h2 style="color:#1a1a4e;margin:0 0 8px;font-size:20px;font-weight:700;">${title}</h2>
            </td>
          </tr>
          <!-- Body -->
          <tr>
            <td style="padding:16px 40px 32px;color:#4a4a6a;font-size:15px;line-height:1.7;">
              ${body}
            </td>
          </tr>
          <!-- Footer -->
          <tr>
            <td style="background-color:#f8f8fc;padding:20px 40px;border-top:1px solid #e8e8f0;">
              <p style="margin:0;font-size:12px;color:#8a8a9e;text-align:center;">
                This is an automated notification from the Internship Management System.<br>
                Please do not reply to this email.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
`;

// Send email helper (non-blocking, logs errors instead of throwing)
const sendEmail = async (to, subject, htmlContent) => {
  // Skip if email credentials not configured
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    console.log(`[Email] Skipped (not configured): "${subject}" → ${to}`);
    return false;
  }

  try {
    const transporter = createTransporter();
    await transporter.sendMail({
      from: `"Internship Management System" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      html: htmlContent
    });
    console.log(`[Email] Sent: "${subject}" → ${to}`);
    return true;
  } catch (error) {
    console.error(`[Email] Failed: "${subject}" → ${to}:`, error.message);
    return false;
  }
};

// ============================================================
// EMAIL TEMPLATES
// ============================================================

/**
 * 1. Application Submitted — sent to the student
 */
const sendApplicationSubmittedEmail = async (studentEmail, studentName, internshipTitle, companyName) => {
  const subject = `✅ Application Submitted — ${internshipTitle}`;
  const body = `
    <p>Hi <strong>${studentName}</strong>,</p>
    <p>Your application has been successfully submitted!</p>
    <table style="width:100%;border-collapse:collapse;margin:16px 0;">
      <tr>
        <td style="padding:10px 14px;background:#f0f4ff;border-radius:8px 8px 0 0;border-bottom:1px solid #e0e4ef;">
          <strong style="color:#1a1a4e;">Internship</strong>
        </td>
        <td style="padding:10px 14px;background:#f0f4ff;border-radius:8px 8px 0 0;border-bottom:1px solid #e0e4ef;text-align:right;">
          ${internshipTitle}
        </td>
      </tr>
      <tr>
        <td style="padding:10px 14px;border-bottom:1px solid #f0f0f5;">
          <strong style="color:#1a1a4e;">Company</strong>
        </td>
        <td style="padding:10px 14px;border-bottom:1px solid #f0f0f5;text-align:right;">
          ${companyName}
        </td>
      </tr>
      <tr>
        <td style="padding:10px 14px;">
          <strong style="color:#1a1a4e;">Status</strong>
        </td>
        <td style="padding:10px 14px;text-align:right;">
          <span style="background:#FFF3E0;color:#E65100;padding:4px 12px;border-radius:12px;font-size:12px;font-weight:600;">PENDING REVIEW</span>
        </td>
      </tr>
    </table>
    <p>The company will review your application and you'll be notified once a decision is made.</p>
    <p style="color:#8a8a9e;font-size:13px;">Good luck! 🍀</p>
  `;
  return sendEmail(studentEmail, subject, emailTemplate(subject, body, '#2196F3'));
};

/**
 * 2. Application Approved — sent to the student
 */
const sendApplicationApprovedEmail = async (studentEmail, studentName, internshipTitle, companyName) => {
  const subject = `🎉 Application Approved — ${internshipTitle}`;
  const body = `
    <p>Hi <strong>${studentName}</strong>,</p>
    <p>Great news! Your application has been <strong style="color:#2e7d32;">approved</strong>! 🎉</p>
    <table style="width:100%;border-collapse:collapse;margin:16px 0;">
      <tr>
        <td style="padding:10px 14px;background:#e8f5e9;border-radius:8px 8px 0 0;border-bottom:1px solid #c8e6c9;">
          <strong style="color:#1b5e20;">Internship</strong>
        </td>
        <td style="padding:10px 14px;background:#e8f5e9;border-radius:8px 8px 0 0;border-bottom:1px solid #c8e6c9;text-align:right;">
          ${internshipTitle}
        </td>
      </tr>
      <tr>
        <td style="padding:10px 14px;border-bottom:1px solid #f0f0f5;">
          <strong style="color:#1a1a4e;">Company</strong>
        </td>
        <td style="padding:10px 14px;border-bottom:1px solid #f0f0f5;text-align:right;">
          ${companyName}
        </td>
      </tr>
      <tr>
        <td style="padding:10px 14px;">
          <strong style="color:#1a1a4e;">Status</strong>
        </td>
        <td style="padding:10px 14px;text-align:right;">
          <span style="background:#e8f5e9;color:#2e7d32;padding:4px 12px;border-radius:12px;font-size:12px;font-weight:600;">APPROVED ✓</span>
        </td>
      </tr>
    </table>
    <p>Please log in to the system to view your internship details and next steps.</p>
    <p style="color:#8a8a9e;font-size:13px;">Congratulations and welcome aboard! 🚀</p>
  `;
  return sendEmail(studentEmail, subject, emailTemplate(subject, body, '#4CAF50'));
};

/**
 * 3. Application Rejected — sent to the student
 */
const sendApplicationRejectedEmail = async (studentEmail, studentName, internshipTitle, companyName) => {
  const subject = `Application Update — ${internshipTitle}`;
  const body = `
    <p>Hi <strong>${studentName}</strong>,</p>
    <p>Thank you for your interest in the internship program. After careful review, we regret to inform you that your application was <strong style="color:#c62828;">not selected</strong> at this time.</p>
    <table style="width:100%;border-collapse:collapse;margin:16px 0;">
      <tr>
        <td style="padding:10px 14px;background:#fff3f3;border-radius:8px 8px 0 0;border-bottom:1px solid #ffdede;">
          <strong style="color:#b71c1c;">Internship</strong>
        </td>
        <td style="padding:10px 14px;background:#fff3f3;border-radius:8px 8px 0 0;border-bottom:1px solid #ffdede;text-align:right;">
          ${internshipTitle}
        </td>
      </tr>
      <tr>
        <td style="padding:10px 14px;border-bottom:1px solid #f0f0f5;">
          <strong style="color:#1a1a4e;">Company</strong>
        </td>
        <td style="padding:10px 14px;border-bottom:1px solid #f0f0f5;text-align:right;">
          ${companyName}
        </td>
      </tr>
      <tr>
        <td style="padding:10px 14px;">
          <strong style="color:#1a1a4e;">Status</strong>
        </td>
        <td style="padding:10px 14px;text-align:right;">
          <span style="background:#ffebee;color:#c62828;padding:4px 12px;border-radius:12px;font-size:12px;font-weight:600;">NOT SELECTED</span>
        </td>
      </tr>
    </table>
    <p>Don't be discouraged — keep exploring other opportunities on the platform!</p>
    <p style="color:#8a8a9e;font-size:13px;">Wishing you all the best 💪</p>
  `;
  return sendEmail(studentEmail, subject, emailTemplate(subject, body, '#f44336'));
};

/**
 * 4. Report Approved — sent to the student
 */
const sendReportApprovedEmail = async (studentEmail, studentName, reportTitle, internshipTitle) => {
  const subject = `📋 Report Approved — ${reportTitle}`;
  const body = `
    <p>Hi <strong>${studentName}</strong>,</p>
    <p>Your internship report has been <strong style="color:#2e7d32;">approved</strong>!</p>
    <table style="width:100%;border-collapse:collapse;margin:16px 0;">
      <tr>
        <td style="padding:10px 14px;background:#e8f5e9;border-radius:8px 8px 0 0;border-bottom:1px solid #c8e6c9;">
          <strong style="color:#1b5e20;">Report</strong>
        </td>
        <td style="padding:10px 14px;background:#e8f5e9;border-radius:8px 8px 0 0;border-bottom:1px solid #c8e6c9;text-align:right;">
          ${reportTitle}
        </td>
      </tr>
      <tr>
        <td style="padding:10px 14px;">
          <strong style="color:#1a1a4e;">Internship</strong>
        </td>
        <td style="padding:10px 14px;text-align:right;">
          ${internshipTitle}
        </td>
      </tr>
    </table>
    <p>Your internship completion certificate may be generated automatically. Check your certificates page for updates.</p>
    <p style="color:#8a8a9e;font-size:13px;">Great work! 🌟</p>
  `;
  return sendEmail(studentEmail, subject, emailTemplate(subject, body, '#4CAF50'));
};

/**
 * 5. Certificate Generated — sent to the student
 */
const sendCertificateGeneratedEmail = async (studentEmail, studentName, internshipTitle, certificateNumber, issueLevel) => {
  const levelLabels = { standard: '★ Standard', merit: '★★ Merit', distinction: '★★★ Distinction' };
  const levelColors = { standard: '#1565C0', merit: '#6A1B9A', distinction: '#E65100' };
  const levelBg = { standard: '#E3F2FD', merit: '#F3E5F5', distinction: '#FFF8E1' };

  const subject = `🏆 Certificate Generated — ${internshipTitle}`;
  const body = `
    <p>Hi <strong>${studentName}</strong>,</p>
    <p>Congratulations! Your internship completion certificate has been generated! 🎉</p>
    <table style="width:100%;border-collapse:collapse;margin:16px 0;">
      <tr>
        <td style="padding:10px 14px;background:#FFF8E1;border-radius:8px 8px 0 0;border-bottom:1px solid #FFE082;">
          <strong style="color:#B8860B;">Internship</strong>
        </td>
        <td style="padding:10px 14px;background:#FFF8E1;border-radius:8px 8px 0 0;border-bottom:1px solid #FFE082;text-align:right;">
          ${internshipTitle}
        </td>
      </tr>
      <tr>
        <td style="padding:10px 14px;border-bottom:1px solid #f0f0f5;">
          <strong style="color:#1a1a4e;">Certificate No.</strong>
        </td>
        <td style="padding:10px 14px;border-bottom:1px solid #f0f0f5;text-align:right;font-family:monospace;">
          ${certificateNumber}
        </td>
      </tr>
      <tr>
        <td style="padding:10px 14px;">
          <strong style="color:#1a1a4e;">Grade Level</strong>
        </td>
        <td style="padding:10px 14px;text-align:right;">
          <span style="background:${levelBg[issueLevel] || levelBg.standard};color:${levelColors[issueLevel] || levelColors.standard};padding:4px 12px;border-radius:12px;font-size:12px;font-weight:600;">
            ${levelLabels[issueLevel] || levelLabels.standard}
          </span>
        </td>
      </tr>
    </table>
    <p>You can now download your certificate as a PDF from the <strong>Certificates</strong> page in your dashboard.</p>
    <p style="color:#8a8a9e;font-size:13px;">Well done — you earned it! 🏅</p>
  `;
  return sendEmail(studentEmail, subject, emailTemplate(subject, body, '#B8860B'));
};

/**
 * 6. Interview Scheduled — sent to the student
 */
const sendInterviewScheduledEmail = async (studentEmail, studentName, internshipTitle, companyName, interviewDate, interviewTime, meetLink) => {
  const formattedDate = new Date(interviewDate).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  const subject = `📅 Interview Scheduled — ${internshipTitle}`;
  const body = `
    <p>Hi <strong>${studentName}</strong>,</p>
    <p>An interview has been scheduled for your internship application! Please review the details below:</p>
    <table style="width:100%;border-collapse:collapse;margin:16px 0;">
      <tr>
        <td style="padding:10px 14px;background:#E3F2FD;border-radius:8px 8px 0 0;border-bottom:1px solid #BBDEFB;">
          <strong style="color:#0D47A1;">Internship</strong>
        </td>
        <td style="padding:10px 14px;background:#E3F2FD;border-radius:8px 8px 0 0;border-bottom:1px solid #BBDEFB;text-align:right;">
          ${internshipTitle}
        </td>
      </tr>
      <tr>
        <td style="padding:10px 14px;border-bottom:1px solid #f0f0f5;">
          <strong style="color:#1a1a4e;">Company</strong>
        </td>
        <td style="padding:10px 14px;border-bottom:1px solid #f0f0f5;text-align:right;">
          ${companyName}
        </td>
      </tr>
      <tr>
        <td style="padding:10px 14px;border-bottom:1px solid #f0f0f5;">
          <strong style="color:#1a1a4e;">📅 Date</strong>
        </td>
        <td style="padding:10px 14px;border-bottom:1px solid #f0f0f5;text-align:right;font-weight:600;">
          ${formattedDate}
        </td>
      </tr>
      <tr>
        <td style="padding:10px 14px;border-bottom:1px solid #f0f0f5;">
          <strong style="color:#1a1a4e;">⏰ Time</strong>
        </td>
        <td style="padding:10px 14px;border-bottom:1px solid #f0f0f5;text-align:right;font-weight:600;">
          ${interviewTime}
        </td>
      </tr>
      ${meetLink ? `
      <tr>
        <td style="padding:10px 14px;">
          <strong style="color:#1a1a4e;">🔗 Meeting Link</strong>
        </td>
        <td style="padding:10px 14px;text-align:right;">
          <a href="${meetLink}" style="color:#1565C0;font-weight:600;text-decoration:none;">Join Google Meet →</a>
        </td>
      </tr>
      ` : ''}
    </table>
    <p>Please be prepared and join the meeting on time. Good luck! 🍀</p>
    <p style="color:#8a8a9e;font-size:13px;">If you have any questions, reach out to the company via chat.</p>
  `;
  return sendEmail(studentEmail, subject, emailTemplate(subject, body, '#1565C0'));
};

module.exports = {
  sendEmail,
  sendApplicationSubmittedEmail,
  sendApplicationApprovedEmail,
  sendApplicationRejectedEmail,
  sendReportApprovedEmail,
  sendCertificateGeneratedEmail,
  sendInterviewScheduledEmail
};
