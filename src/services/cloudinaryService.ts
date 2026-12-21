import { v2 as cloudinary } from 'cloudinary';
import { env } from '../config/env';
import { AppError } from '../middlewares/errorHandler';

function ensureConfigured(): void {
  if (
    !env.cloudinary.cloudName ||
    !env.cloudinary.apiKey ||
    !env.cloudinary.apiSecret
  ) {
    throw new AppError(
      'Faltan configurar las credenciales de Cloudinary en el servidor.',
      500
    );
  }

  cloudinary.config({
    cloud_name: env.cloudinary.cloudName,
    api_key: env.cloudinary.apiKey,
    api_secret: env.cloudinary.apiSecret,
  });
}

export async function uploadImageBuffer(buffer: Buffer): Promise<string> {
  ensureConfigured();

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: 'sandwiches-victoria',
        resource_type: 'image',
        transformation: [{ quality: 'auto', fetch_format: 'auto' }],
      },
      (error, result) => {
        if (error || !result?.secure_url) {
          reject(
            new AppError('No se pudo subir la imagen a Cloudinary.', 500)
          );
          return;
        }
        resolve(result.secure_url);
      }
    );

    stream.end(buffer);
  });
}
