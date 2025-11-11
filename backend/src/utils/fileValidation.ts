import { Request } from 'express';

export const MAX_FILE_SIZE = 2 * 1024 * 1024; // 2MB in bytes

export const ALLOWED_FILE_TYPES = [
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
];

export const ALLOWED_FILE_EXTENSIONS = ['.pdf', '.docx'];

export const validateFileType = (file: Express.Multer.File): boolean => {
  const fileName = file.originalname.toLowerCase();
  return (
    ALLOWED_FILE_TYPES.includes(file.mimetype) ||
    ALLOWED_FILE_EXTENSIONS.some((ext) => fileName.endsWith(ext))
  );
};

export const validateFileSize = (file: Express.Multer.File): boolean => {
  // Check if file.size exists and is a valid number
  if (!file.size || typeof file.size !== 'number' || file.size <= 0) {
    console.warn('Invalid file size:', file.size, 'for file:', file.originalname);
    return false;
  }
  
  const isValid = file.size <= MAX_FILE_SIZE;
  console.log('File size validation:', {
    fileSize: file.size,
    fileSizeMB: (file.size / 1024 / 1024).toFixed(4),
    maxSize: MAX_FILE_SIZE,
    maxSizeMB: (MAX_FILE_SIZE / 1024 / 1024).toFixed(2),
    isValid,
  });
  
  return isValid;
};

export const getFileValidationError = (
  file: Express.Multer.File | undefined
): string | null => {
  if (!file) return null;

  if (!validateFileType(file)) {
    return 'El archivo debe ser PDF o DOCX';
  }

  if (!validateFileSize(file)) {
    return 'El archivo no debe exceder 2MB';
  }

  return null;
};

