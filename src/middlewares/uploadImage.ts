import multer from 'multer';
import { AppError } from './errorHandler';

const allowedMimeTypes = new Set(['image/jpeg', 'image/png', 'image/webp']);

export const uploadImageMiddleware = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 MB
  },
  fileFilter: (_req, file, cb) => {
    if (!allowedMimeTypes.has(file.mimetype)) {
      cb(
        new AppError(
          'Formato de imagen no admitido. Usá JPG, PNG o WebP.',
          400
        )
      );
      return;
    }
    cb(null, true);
  },
});
