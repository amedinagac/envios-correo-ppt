const express = require("express");
const fs = require("node:fs").promises;
const path = require("node:path");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 3000;

const TEMPLATE_PATH = path.join(__dirname, "templates", "emailTemplate.html");
const UPLOADS_DIR = path.join(__dirname, "uploads");

const MAILGUN_DOMAIN = process.env.MAILGUN_DOMAIN;
const MAILGUN_API_KEY = process.env.MAILGUN_API_KEY;
const MAIL_FROM = process.env.MAIL_FROM;

async function sendEmail(recipientEmail) {
  try {
    if (!MAILGUN_DOMAIN || !MAILGUN_API_KEY) {
      throw new Error(
        "Faltan variables MAILGUN_DOMAIN o MAILGUN_API_KEY en el .env."
      );
    }

    const files = await fs.readdir(UPLOADS_DIR);
    const imageFiles = files
      .filter((file) => file.match(/^presentacion-\d+\.png$/))
      .sort();

    if (imageFiles.length === 0) {
      throw new Error(
        "No se encontraron archivos 'presentacion-*.png' en el directorio uploads."
      );
    }

    let templateContent = await fs.readFile(TEMPLATE_PATH, "utf8");

    let imagesInHtml = [];
    let attachments = [];

    for (const element of imageFiles) {
      const filename = element;
      const filePath = path.join(UPLOADS_DIR, filename);
      const buffer = await fs.readFile(filePath);

      imagesInHtml.push(
        `<img src="cid:${filename}" width="600" style="display:block;margin-bottom:20px;border-radius:5px;">`
      );

      attachments.push({ filename, buffer });
    }

    const htmlContent = templateContent.replaceAll(
      "{{IMAGES_HTML}}",
      imagesInHtml.join("\n")
    );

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

    return {
      success: true,
      message: result.message || "Enviado",
      id: result.id,
    };
  } catch (err) {
    console.error("Error enviando correo:", err.message);
    return { success: false, message: err.message };
  }
}

app.get("/api/correo/ivineg", async (req, res) => {
  const recipientEmail = process.env.MAIL_TO;
  const result = await sendEmail(recipientEmail);
  res.status(result.success ? 200 : 500).json(result);
});

app.listen(PORT, () => {
  console.log(`Servidor escuchando en http://localhost:${PORT}`);
});
