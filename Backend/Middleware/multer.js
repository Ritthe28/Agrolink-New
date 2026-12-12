import multer from "multer";
import path from "node:path";
import { fileURLToPath } from "node:url";

// Accept only JPG and PNG product images.
const fileFilter = (req, file, cb) => {
  const extension = path.extname(file.originalname).toLowerCase();
  if (extension !== ".jpg" && extension !== ".jpeg" && extension !== ".png") {
    const error = new Error("Choose a JPG or PNG image");
    error.status = 400;
    return cb(error);
  }
  cb(null, true);
};

const upload = multer({
  dest: fileURLToPath(new URL("../tmp/", import.meta.url)),
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }
});

export default upload;
