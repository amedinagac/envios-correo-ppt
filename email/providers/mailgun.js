async function sendWithMailgun({
  MAIL_FROM,
  MAILGUN_DOMAIN,
  MAILGUN_API_KEY,
  recipientEmail,
  htmlContent,
  attachments,
}) {
  const form = new FormData();
  form.append("from", MAIL_FROM);
  form.append("to", recipientEmail);
  form.append("subject", "Presentación");
  form.append("html", htmlContent);

  for (const file of attachments) {
    form.append("inline", new Blob([file.buffer]), file.filename);
  }

  const apiUrl = `https://api.mailgun.net/v3/${MAILGUN_DOMAIN}/messages`;

  const response = await fetch(apiUrl, {
    method: "POST",
    headers: {
      Authorization:
        "Basic " + Buffer.from(`api:${MAILGUN_API_KEY}`).toString("base64"),
    },
    body: form,
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(
      `Mailgun Error (${response.status}): ${
        result.message || JSON.stringify(result)
      }`
    );
  }

  return { message: result.message, id: result.id };
}

module.exports = { sendWithMailgun };
