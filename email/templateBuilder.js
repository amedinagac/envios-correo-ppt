const fs = require("node:fs").promises;
const path = require("node:path");

const TEMPLATE_PATH = path.join(
  __dirname,
  "..",
  "templates",
  "emailTemplate.html"
);
const UPLOADS_DIR = path.join(__dirname, "..", "uploads");

async function buildEmailContent() {
  const files = await fs.readdir(UPLOADS_DIR);

  const imageFiles = files
    .filter((f) => /^presentacion-\d+\.png$/.test(f))
    .sort();

  if (imageFiles.length === 0) {
    throw new Error(
      "No se encontraron imágenes presentacion-*.png en /uploads"
    );
  }

  const template = await fs.readFile(TEMPLATE_PATH, "utf8");

  const imagesHtml = imageFiles
    .map(
      (f) =>
        `<img src="cid:${f}" width="600" style="display:block;margin-bottom:20px;border-radius:5px;">`
    )
    .join("\n");

  const attachments = await Promise.all(
    imageFiles.map(async (filename) => {
      const buffer = await fs.readFile(path.join(UPLOADS_DIR, filename));
      return { filename, buffer };
    })
  );

  const htmlContent = template.replace("{{IMAGES_HTML}}", imagesHtml);

  return { htmlContent, attachments };
}

module.exports = { buildEmailContent };
