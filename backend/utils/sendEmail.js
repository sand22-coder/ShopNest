const nodemailer = require('nodemailer');

const sendEmail = async ({ email, subject, message }) => {
  console.log("📧 sendEmail function called");
  console.log("Recipient:", email);

  try {
    // 1. Create transporter
    const transporter = nodemailer.createTransport({
  service: 'gmail',

  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_PASS
  },

  connectionTimeout: 10000,
  greetingTimeout: 10000,
  socketTimeout: 20000
});
    // 2. Create email options
    const mailOptions = {
      from: `"ShopNest Support" <${process.env.GMAIL_USER}>`,
      to: email,
      subject,
      html: message,
    };

    // 3. Check Gmail SMTP connection
    await transporter.verify();
    console.log("✅ Gmail SMTP connection is ready");

    // 4. Send email
    console.log("📨 Sending email now...");

    const info = await transporter.sendMail(mailOptions);

    console.log(`✅ Email successfully sent to ${email}`);
    console.log("Message ID:", info.messageId);

    return true;

  } catch (error) {
    console.error(
      `❌ Failed to send email to ${email}:`,
      error.message
    );

    return false;
  }
};

module.exports = sendEmail;