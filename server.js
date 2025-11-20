const express = require("express");
require("dotenv").config();

const { sendEmail } = require("./email/emailService");

const app = express();
const PORT = process.env.PORT || 3000;

app.get("/api/correo/ivineg", async (req, res) => {
  const config = {
    MAIL_PROVIDER: process.env.MAIL_PROVIDER || "mailgun",

    // Mailgun
    MAIL_FROM: process.env.MAIL_FROM,
    MAILGUN_DOMAIN: process.env.MAILGUN_DOMAIN,
    MAILGUN_API_KEY: process.env.MAILGUN_API_KEY,

    // SMTP (IONOS)
    SMTP_HOST: process.env.SMTP_HOST,
    SMTP_PORT: process.env.SMTP_PORT,
    SMTP_USER: process.env.SMTP_USER,
    SMTP_PASS: process.env.SMTP_PASS,
  };

  try {
    const result = await sendEmail(process.env.MAIL_TO, config);
    res.json({ success: true, ...result });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`Servidor en http://localhost:${PORT}`);
});
