const nodemailer = require("nodemailer");

// For demo purposes, we use a mock transport or just log the email.
// In a real app, you would use SMTP settings from .env
const sendEmail = async ({ to, subject, html }) => {
  try {
    // ⚠️ For this demo, we'll use a test account from Ethereal if possible, 
    // but to avoid network delays/failures in this environment, we'll just log it 
    // to the application logger which ships to ELK.
    
    global.logger.info("📧 Email Sent (Simulation)", {
      to,
      subject,
      contentPreview: html.substring(0, 100) + "..."
    });

    // If you want real emails, uncomment and configure below:
    /*
    const transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: process.env.EMAIL_PORT,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });
    await transporter.sendMail({ from: '"ShopEase" <noreply@shopease.com>', to, subject, html });
    */

    return true;
  } catch (err) {
    global.logger.error("Email failure", { error: err.message });
    return false;
  }
};

module.exports = { sendEmail };
