const nodemailer = require("nodemailer");

async function sendWithSMTP({
  MAIL_FROM,
  SMTP_HOST,
  SMTP_PORT,
  SMTP_USER,
  SMTP_PASS,
  recipientEmail,
  htmlContent,
  attachments,
}) {
  const transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port: Number(SMTP_PORT),
    secure: false,
    auth: {
      user: SMTP_USER,
      pass: SMTP_PASS,
    },
  });

  const mailOptions = {
    from: MAIL_FROM,
    to: recipientEmail,
    subject: "Presentación",
    html: htmlContent,
    attachments: attachments.map((a) => ({
      filename: a.filename,
      content: a.buffer,
      cid: a.filename,
    })),
  };

  const info = await transporter.sendMail(mailOptions);

  return { message: "Enviado", id: info.messageId };
}

module.exports = { sendWithSMTP };
