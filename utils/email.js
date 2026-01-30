import nodemailer from "nodemailer";

const emailHost = process.env.EMAIL_HOST;
const emailPort = process.env.EMAIL_PORT;
const emailUser = process.env.EMAIL_USER;
const emailPass = process.env.EMAIL_PASS;

// Simple transporter using .env (Brevo SMTP)
const transporter = nodemailer.createTransport({
  host: emailHost,                         // e.g. smtp-relay.brevo.com
  port: Number.isFinite(emailPort) ? emailPort : 587,
  secure: false,                           // Brevo recommends STARTTLS on 587
  auth: {
    user: emailUser,
    pass: emailPass,
  },
  tls: {
    rejectUnauthorized: false,
  },
});

const sendEmail = async ({ email, subject, html, message }) => {
    console.log("🔔 sendEmail called for:", email);
  // Validate email configuration
  if ((!emailService && !emailHost) || !emailUser || !emailPass) {
    const errorMsg =
      "Email is not configured. Please set EMAIL_HOST/EMAIL_SERVICE, EMAIL_PORT, EMAIL_USER/EMAIL_USERNAME and EMAIL_PASS/EMAIL_PASSWORD in your .env file.";
    console.error("❌", errorMsg);
    throw new Error(errorMsg);
  }

  // Validate email address
  if (!email || !email.includes("@")) {
    throw new Error("Invalid email address provided");
  }

  const mailOptions = {
    from: process.env.EMAIL_FROM || `"Expense Tracker" <${emailUser}>`,
    to: email,
    subject,
    text: message || (html ? html.replace(/<[^>]*>/g, "") : ""),
    html: html || message,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log("✅ Email sent successfully:", {
      to: email,
      messageId: info.messageId,
      subject: subject,
    });
    return info;
  } catch (err) {
    const errorMessage = err && err.message ? err.message : String(err);
    console.error("❌ Email sending failed:", {
      to: email,
      error: errorMessage,
      code: err.code,
      command: err.command,
    });

    if (errorMessage.includes("Invalid login")) {
      throw new Error(
        "Email authentication failed. Please check your EMAIL_USER and EMAIL_PASS credentials."
      );
    } else if (errorMessage.includes("ECONNECTION")) {
      throw new Error(
        "Could not connect to email server. Please check your EMAIL_HOST and EMAIL_PORT settings."
      );
    } else if (errorMessage.includes("ETIMEDOUT")) {
      throw new Error(
        "Email server connection timed out. Please check your network connection and email server settings."
      );
    }

    throw new Error(`Email sending failed: ${errorMessage}`);
  }
};

export default sendEmail;

