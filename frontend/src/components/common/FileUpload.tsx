import React, { useRef, ChangeEvent } from 'react';
import { Button, Typography, Box } from '@mui/material';
import { CloudUpload } from '@mui/icons-material';
import './FileUpload.css';

interface FileUploadProps {
  onFileSelect: (file: File | null) => void;
  selectedFile: File | null;
  error?: string;
  accept?: string;
  maxSizeMB?: number;
  label?: string;
}

const FileUpload: React.FC<FileUploadProps> = ({
  onFileSelect,
  selectedFile,
  error,
  accept = '.pdf,.docx',
  maxSizeMB = 10,
  label = 'Subir CV',
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] || null;
    onFileSelect(file);
  };

  const handleButtonClick = () => {
    // Use setTimeout to ensure the click happens after any event propagation
    setTimeout(() => {
      if (fileInputRef.current) {
        fileInputRef.current.click();
      }
    }, 0);
  };

  const handleRemoveFile = () => {
    onFileSelect(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <Box className="file-upload-container">
      <input
        ref={fileInputRef}
        type="file"
        accept={accept}
        onChange={handleFileChange}
        style={{ display: 'none' }}
        id="cv-upload-input"
        aria-label="Subir archivo CV"
      />
      <Button
        type="button"
        variant="outlined"
        startIcon={<CloudUpload />}
        onClick={handleButtonClick}
        className="file-upload-button"
        aria-describedby={error ? 'file-upload-error' : undefined}
        fullWidth
      >
        {label}
      </Button>
      {selectedFile && (
        <Box className="file-info">
          <Typography variant="body2" className="file-name">
            {selectedFile.name}
          </Typography>
          <Typography variant="caption" className="file-size">
            {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
          </Typography>
          <Button
            size="small"
            onClick={handleRemoveFile}
            className="remove-file-button"
            aria-label="Eliminar archivo"
          >
            Eliminar
          </Button>
        </Box>
      )}
      {error && (
        <Typography
          id="file-upload-error"
          variant="caption"
          color="error"
          className="file-upload-error"
          role="alert"
        >
          {error}
        </Typography>
      )}
    </Box>
  );
};

export default FileUpload;

