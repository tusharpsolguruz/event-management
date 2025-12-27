import multer from 'multer';
import { storage } from './cloudinary';
import { Request } from 'express';
import path from 'path';

// Check file type
const checkFileType = (
  file: Express.Multer.File,
  cb: multer.FileFilterCallback,
) => {
  // Allowed ext
  const filetypes = /jpeg|jpg|png|gif/;
  // Check ext
  const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
  // Check mime
  const mimetype = filetypes.test(file.mimetype);

  if (mimetype && extname) {
    return cb(null, true);
  } else {
    cb(new Error('Error: Images Only!'));
  }
};

// Init upload
const upload = multer({
  storage: storage,
  limits: { fileSize: 1024 * 1024 * 15 }, // 5MB limit
  fileFilter: (
    req: Request,
    file: Express.Multer.File,
    cb: multer.FileFilterCallback,
  ) => {
    checkFileType(file, cb);
  },
});

export default upload;
