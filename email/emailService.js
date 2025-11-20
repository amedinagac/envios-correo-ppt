const { buildEmailContent } = require("./templateBuilder");
const { sendWithMailgun } = require("./providers/mailgun");
const { sendWithSMTP } = require("./providers/smtp");

async function sendEmail(recipientEmail, config) {
  const { htmlContent, attachments } = await buildEmailContent();

  if (config.MAIL_PROVIDER === "mailgun") {
    return await sendWithMailgun({
      ...config,
      recipientEmail,
      htmlContent,
      attachments,
    });
  }

  if (config.MAIL_PROVIDER === "smtp") {
    return await sendWithSMTP({
      ...config,
      recipientEmail,
      htmlContent,
      attachments,
    });
  }

  throw new Error("Proveedor MAIL_PROVIDER inválido. Use 'mailgun' o 'smtp'.");
}

module.exports = { sendEmail };
