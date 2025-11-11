import multer from 'multer';
import { MAX_FILE_SIZE, validateFileType } from '../utils/fileValidation';

const storage = multer.memoryStorage();

const fileFilter = (
  req: Express.Request,
  file: Express.Multer.File,
  cb: multer.FileFilterCallback
) => {
  console.log('=== Multer fileFilter called ===');
  console.log('File details:', {
    fieldname: file.fieldname,
    originalname: file.originalname,
    mimetype: file.mimetype,
    // Note: file.size is undefined here - Multer hasn't processed the file yet
  });
  
  // Only validate file type here - size is validated by Multer's limits.fileSize
  if (!validateFileType(file)) {
    console.error('File type validation FAILED');
    cb(new Error('El archivo debe ser PDF o DOCX'));
  } else {
    console.log('File type validation PASSED');
    cb(null, true);
  }
};

export const upload = multer({
  storage,
  limits: {
    fileSize: MAX_FILE_SIZE, // Multer will automatically reject files exceeding this size
  },
  fileFilter,
});

