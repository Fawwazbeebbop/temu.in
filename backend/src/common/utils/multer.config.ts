import { BadRequestException } from '@nestjs/common';
import { MulterOptions } from '@nestjs/platform-express/multer/interfaces/multer-options.interface';
import * as fs from 'fs';
import { diskStorage } from 'multer';
import * as path from 'path';

const MIME_TO_EXT: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/jpg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
};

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

export function deleteUploadedFileSafe(filePath?: string | null): void {
  if (!filePath) return;
  try {
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  } catch {
    // Ignore cleanup errors
  }
}

function hasValidImageMagicBytes(buffer: Buffer): boolean {
  if (buffer.length < 12) return false;
  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return true;
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return true;
  }
  // GIF87a / GIF89a
  if (
    buffer[0] === 0x47 &&
    buffer[1] === 0x49 &&
    buffer[2] === 0x46 &&
    buffer[3] === 0x38 &&
    (buffer[4] === 0x37 || buffer[4] === 0x39) &&
    buffer[5] === 0x61
  ) {
    return true;
  }
  // WEBP: RIFF....WEBP
  if (
    buffer[0] === 0x52 &&
    buffer[1] === 0x49 &&
    buffer[2] === 0x46 &&
    buffer[3] === 0x46 &&
    buffer[8] === 0x57 &&
    buffer[9] === 0x45 &&
    buffer[10] === 0x42 &&
    buffer[11] === 0x50
  ) {
    return true;
  }
  return false;
}

export function assertValidUploadedImage(file?: Express.Multer.File): void {
  if (!file) return;
  const fd = fs.openSync(file.path, 'r');
  try {
    const header = Buffer.alloc(16);
    const bytesRead = fs.readSync(fd, header, 0, 16, 0);
    if (!hasValidImageMagicBytes(header.subarray(0, bytesRead))) {
      fs.closeSync(fd);
      deleteUploadedFileSafe(file.path);
      throw new BadRequestException(
        'File yang diunggah bukan gambar valid (JPG, PNG, WEBP, GIF)',
      );
    }
  } finally {
    try {
      fs.closeSync(fd);
    } catch {
      // Already closed
    }
  }
}

export const itemImageMulterOptions: MulterOptions = {
  storage: diskStorage({
    destination: (_req, _file, cb) => {
      cb(null, resolveUploadDir());
    },
    filename: (_req, file, cb) => {
      const ext = MIME_TO_EXT[file.mimetype.toLowerCase()] || '.jpg';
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
