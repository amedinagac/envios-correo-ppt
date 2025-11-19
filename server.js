// server.js

const express = require("express");
const nodemailer = require("nodemailer");
const fs = require("fs").promises;
const path = require("path");
// Carga las variables de .env al inicio
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 3000; // Usar la variable PORT

// --- CONFIGURACIÓN DE RUTAS ---
const TEMPLATE_PATH = path.join(__dirname, "templates", "emailTemplate.html");
const UPLOADS_DIR = path.join(__dirname, "uploads");

// --- CONFIGURACIÓN DEL EMAIL (Usando .env para Ionos) ---
const TRANSPORTER = nodemailer.createTransport({
  host: process.env.MAIL_HOST,
  port: process.env.MAIL_PORT,
  secure: process.env.MAIL_SECURE === "true", // secure debe ser un booleano
  auth: {
    user: process.env.MAIL_USER,
    pass: process.env.MAIL_PASS,
  },
  // Si tienes problemas de certificado con IONOS, puedes añadir:
  // tls: {
  //     ciphers:'SSLv3'
  // }
});

// --- FUNCIÓN PRINCIPAL DE ENVÍO CON IMÁGENES INCRUSTADAS ---
async function sendEmail(userId, recipientEmail) {
  let attachments = [];
  let htmlContent = "";
  const imagesInHtml = [];

  try {
    const files = await fs.readdir(UPLOADS_DIR);
    // Filtra y ordena los archivos de presentación (ej. presentacion-1.png)
    const imageFiles = files
      .filter((file) => file.match(/^presentacion-\d+\.png$/))
      .sort();

    if (imageFiles.length === 0) {
      throw new Error(
        "No se encontraron archivos 'presentacion-*.png' en el directorio /uploads."
      );
    }

    console.log(
      `[1/3] Encontradas ${imageFiles.length} imágenes para incrustar.`
    );

    // 1. CREAR ADJUNTOS INCRUSTADOS (CID) Y CONSTRUIR EL HTML
    imageFiles.forEach((fileName, index) => {
      const cid = `slide${index + 1}`;
      const filePath = path.join(UPLOADS_DIR, fileName);

      attachments.push({
        filename: fileName,
        path: filePath,
        cid: cid,
      });

      // Etiqueta <img> que usa el Content ID para mostrar la imagen en el cuerpo
      imagesInHtml.push(
        `<img src="cid:${cid}" alt="Slide ${
          index + 1
        }" width="600" style="display: block; border: 0; max-width: 100%; height: auto; margin-bottom: 20px;">`
      );
    });

    // 2. LEER LA PLANTILLA Y REEMPLAZAR PLACEHOLDERS
    let templateContent = await fs.readFile(TEMPLATE_PATH, "utf8");

    htmlContent = templateContent
      .replace(/{{IMAGES_HTML}}/g, imagesInHtml.join("\n"))
      .replace(/{{USER_ID}}/g, userId);

    console.log(`[2/3] Enviando email a: ${recipientEmail}...`);

    // 3. ENVÍO DEL EMAIL
    const mailOptions = {
      from: `Presentacion Gacsol <${process.env.MAIL_USER}>`, // Usar el USER de Ionos como remitente
      to: recipientEmail,
      subject: `Presentación Personalizada para ${userId}`,
      html: htmlContent,
      attachments: attachments,
    };

    const info = await TRANSPORTER.sendMail(mailOptions);

    console.log(`✅ Correo enviado con ID: ${info.messageId}`);
    return { success: true, message: `Correo enviado a ${recipientEmail}` };
  } catch (error) {
    console.error("❌ Error en el proceso de envío:", error.message);
    return {
      success: false,
      message: `Error en el servidor: ${error.message}`,
    };
  }
}

// --- ENDPOINT API ---
// Ejemplo de uso: GET http://localhost:3000/api/correo/ivineg
app.get("/api/correo/:userId", async (req, res) => {
  const userId = req.params.userId;
  // Usamos la variable MAIL de .env como destinatario de prueba
  const recipientEmail =
    process.env.MAIL || "DESTINATARIO_DE_PRUEBA@ejemplo.com";

  if (!userId) {
    return res
      .status(400)
      .json({ success: false, message: "Falta el parámetro userId." });
  }

  const result = await sendEmail(userId, recipientEmail);

  if (result.success) {
    res
      .status(200)
      .json({ success: true, message: result.message, userId: userId });
  } else {
    res
      .status(500)
      .json({ success: false, message: result.message, userId: userId });
  }
});

// --- INICIAR SERVIDOR ---
app.listen(PORT, () => {
  console.log(`🚀 Servidor Express escuchando en http://localhost:${PORT}`);
  console.log(`Ruta de prueba: http://localhost:${PORT}/api/correo/ivineg`);
});
