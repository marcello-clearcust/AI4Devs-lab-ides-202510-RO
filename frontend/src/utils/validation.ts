export const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const validateEmail = (email: string): boolean => {
  return emailRegex.test(email);
};

export const validateRequired = (value: string): boolean => {
  return value.trim().length > 0;
};

export const validatePhone = (phone: string): boolean => {
  // Flexible phone validation - allows various formats
  const phoneRegex = /^[\d\s\-\+\(\)]+$/;
  return phoneRegex.test(phone) && phone.replace(/\D/g, '').length >= 7;
};

export const validateFileType = (file: File): boolean => {
  const allowedTypes = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
  const allowedExtensions = ['.pdf', '.docx'];
  const fileName = file.name.toLowerCase();
  
  return allowedTypes.includes(file.type) || 
         allowedExtensions.some(ext => fileName.endsWith(ext));
};

export const validateFileSize = (file: File, maxSizeMB: number = 2): boolean => {
  const maxSizeBytes = maxSizeMB * 1024 * 1024;
  console.log('Frontend file size validation:', {
    fileName: file.name,
    fileSize: file.size,
    fileSizeMB: (file.size / 1024 / 1024).toFixed(4),
    maxSizeMB,
    maxSizeBytes,
    isValid: file.size <= maxSizeBytes,
  });
  return file.size <= maxSizeBytes;
};

export const getFileValidationError = (file: File | null): string | null => {
  if (!file) return null;
  
  console.log('Frontend getFileValidationError called for file:', {
    name: file.name,
    size: file.size,
    sizeMB: (file.size / 1024 / 1024).toFixed(4),
    type: file.type,
  });
  
  if (!validateFileType(file)) {
    console.log('File type validation failed');
    return 'El archivo debe ser PDF o DOCX';
  }
  
  if (!validateFileSize(file)) {
    console.log('File size validation failed');
    return 'El archivo no debe exceder 2MB';
  }
  
  console.log('File validation passed');
  return null;
};

