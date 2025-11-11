import React, { useEffect } from 'react';
import { Alert, AlertTitle } from '@mui/material';
import './AlertMessage.css';

interface AlertMessageProps {
  type: 'success' | 'error';
  message: string;
  title?: string;
  onClose?: () => void;
  autoHide?: boolean;
  autoHideDuration?: number;
}

const AlertMessage: React.FC<AlertMessageProps> = ({
  type,
  message,
  title,
  onClose,
  autoHide = false,
  autoHideDuration = 5000,
}) => {
  useEffect(() => {
    if (autoHide && onClose) {
      const timer = setTimeout(() => {
        onClose();
      }, autoHideDuration);
      return () => clearTimeout(timer);
    }
  }, [autoHide, autoHideDuration, onClose]);

  return (
    <Alert 
      severity={type} 
      onClose={onClose}
      className="alert-message"
      role="alert"
      aria-live={type === 'error' ? 'assertive' : 'polite'}
    >
      {title && <AlertTitle>{title}</AlertTitle>}
      {message}
    </Alert>
  );
};

export default AlertMessage;

