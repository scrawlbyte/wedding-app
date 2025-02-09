const axios = require("axios");

export async function sendEmail(email,otp) {
  const url = "https://api.brevo.com/v3/smtp/email"; // Brevo SMTP API endpoint
 console.log(otp)
  const headers = {
    accept: "application/json",
    "api-key":
      `${process.env.BREVO_EMAIL_API_KEY}`,
    "content-type": "application/json",
  };

  const emailData = {
    sender: {
      email: process.env.SENDER_EMAIL, // Your newly verified email
    },
    to: [
      {
        email: email, // The recipient's email
      },
    ],
    subject: "Your OTP for Password Reset",
    htmlContent: `
      <html>
        <body>
          <p>Your OTP is: ${otp}. It will expire in 5 minutes.</p>
        </body>
      </html>
    `,
  };

  try {
    const response = await axios.post(url, emailData, { headers });
    console.log(response);
     return response;
  } catch (error) {
    console.error(
      "Error sending email:",
      error.response ? error.response.data : error.message
    );
  }
}

