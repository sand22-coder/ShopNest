const { Resend } = require("resend");

const resend = new Resend(process.env.RESEND_API_KEY);

const sendEmail = async ({ email, subject, message }) => {
  console.log("📧 sendEmail function called");
  console.log("Recipient:", email);

  try {
    // Check environment variables
    if (!process.env.RESEND_API_KEY) {
      console.error("❌ RESEND_API_KEY is missing");
      return false;
    }

    if (!process.env.RESEND_FROM_EMAIL) {
      console.error("❌ RESEND_FROM_EMAIL is missing");
      return false;
    }

    // Send email using Resend API
    console.log("📨 Sending email through Resend API...");

    const { data, error } = await resend.emails.send({
      from: process.env.RESEND_FROM_EMAIL,
      to: email,
      subject: subject,
      html: message,
    });

    // Check Resend error
    if (error) {
      console.error("❌ Resend email error:");
      console.error("Error name:", error.name);
      console.error("Error message:", error.message);

      return false;
    }

    console.log("✅ Email accepted by Resend");
    console.log("Recipient:", email);
    console.log("Resend Email ID:", data?.id);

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