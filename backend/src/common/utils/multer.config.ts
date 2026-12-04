import { BadRequestException } from '@nestjs/common';
import { MulterOptions } from '@nestjs/platform-express/multer/interfaces/multer-options.interface';
import * as fs from 'fs';
import { diskStorage } from 'multer';
import * as path from 'path';

export function resolveUploadDir(): string {
  const dir = path.resolve(
    process.cwd(),
    process.env.UPLOAD_DIR || './uploads',
  );
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  return dir;
}

export const itemImageMulterOptions: MulterOptions = {
  storage: diskStorage({
    destination: (_req, _file, cb) => {
      cb(null, resolveUploadDir());
    },
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase() || '.jpg';
      const unique = `${Date.now()}-${Math.random().toString(16).slice(2, 10)}`;
      cb(null, `${unique}${ext}`);
    },
  }),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 MB
  },
  fileFilter: (_req, file, cb) => {
    const allowedMime = /^image\/(jpeg|jpg|png|webp|gif)$/i.test(file.mimetype);
    if (!allowedMime) {
      return cb(
        new BadRequestException(
          'Hanya file gambar (JPG, PNG, WEBP, GIF) yang diperbolehkan',
        ),
        false,
      );
    }
    cb(null, true);
  },
};
