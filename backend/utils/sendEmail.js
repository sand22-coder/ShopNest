const sendEmail = async ({ email, subject, message }) => {
  console.log("📧 sendEmail function called");
  console.log("Recipient:", email);

  try {
    const apiKey = process.env.BREVO_API_KEY;
    const senderEmail = process.env.BREVO_SENDER_EMAIL;

    if (!apiKey || !senderEmail) {
      console.error("❌ Brevo environment variables missing");
      return false;
    }

    console.log("📨 Sending email through Brevo API...");

    const response = await fetch(
      "https://api.brevo.com/v3/smtp/email",
      {
        method: "POST",
        headers: {
          "accept": "application/json",
          "api-key": apiKey,
          "content-type": "application/json"
        },
        body: JSON.stringify({
          sender: {
            name: "ShopNest",
            email: senderEmail
          },
          to: [
            {
              email: email
            }
          ],
          subject: subject,
          htmlContent: message
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error("❌ Brevo email error:", data);
      return false;
    }

    console.log("✅ Email accepted by Brevo");
    console.log("Brevo Message ID:", data.messageId);

    return true;

  } catch (error) {
    console.error("❌ Failed to send email:", error.message);
    return false;
  }
};

module.exports = sendEmail;