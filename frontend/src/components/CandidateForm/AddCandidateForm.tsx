import React, { useState } from 'react';
import { useForm, FormProvider } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Paper,
  TextField,
  Button,
  Typography,
  Box,
  CircularProgress,
} from '@mui/material';
import { Save, ArrowBack } from '@mui/icons-material';
import { CandidateFormData } from '../../types/candidate';
import { validateEmail, validatePhone, getFileValidationError } from '../../utils/validation';
import { submitCandidateForm, ApiError } from '../../utils/api';
import EducationSection from './EducationSection';
import ExperienceSection from './ExperienceSection';
import FileUpload from '../common/FileUpload';
import AlertMessage from '../common/AlertMessage';
import './AddCandidateForm.css';

const AddCandidateForm: React.FC = () => {
  const navigate = useNavigate();
  const [cvFile, setCvFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [alertMessage, setAlertMessage] = useState<{
    type: 'success' | 'error';
    message: string;
    title?: string;
  } | null>(null);

  const methods = useForm<CandidateFormData>({
    defaultValues: {
      name: '',
      surname: '',
      email: '',
      phone: '',
      address: '',
      education: [],
      workExperience: [],
      cvFile: null,
    },
  });

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
    reset,
  } = methods;

  const handleFileSelect = (file: File | null) => {
    setCvFile(file);
    setFileError(null);

    if (file) {
      const error = getFileValidationError(file);
      if (error) {
        setFileError(error);
      }
    }
  };

  const onSubmit = async (data: CandidateFormData) => {
    // Validate file if provided
    if (cvFile) {
      const fileError = getFileValidationError(cvFile);
      if (fileError) {
        setFileError(fileError);
        setAlertMessage({
          type: 'error',
          message: fileError,
          title: 'Error de validación',
        });
        return;
      }
    }

    setIsSubmitting(true);
    setAlertMessage(null);

    try {
      // Create FormData for multipart/form-data submission
      const formData = new FormData();
      formData.append('name', data.name);
      formData.append('surname', data.surname);
      formData.append('email', data.email);
      formData.append('phone', data.phone);
      formData.append('address', data.address);
      formData.append('education', JSON.stringify(data.education));
      formData.append('workExperience', JSON.stringify(data.workExperience));

      if (cvFile) {
        formData.append('cvFile', cvFile);
      }

      await submitCandidateForm(formData);

      // Success
      setAlertMessage({
        type: 'success',
        message: `El candidato ${data.name} ${data.surname} ha sido añadido exitosamente al sistema.`,
        title: 'Candidato añadido',
      });

      // Reset form and redirect after 2 seconds
      setTimeout(() => {
        reset();
        setCvFile(null);
        navigate('/');
      }, 2000);
    } catch (error) {
      const apiError = error as ApiError;
      setAlertMessage({
        type: 'error',
        message: apiError.message || 'Ocurrió un error al añadir el candidato. Por favor, intenta nuevamente.',
        title: 'Error',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <FormProvider {...methods}>
      <Container maxWidth="md" className="add-candidate-form-container">
      <Paper elevation={3} className="form-paper">
        <Box className="form-header">
          <Button
            startIcon={<ArrowBack />}
            onClick={() => navigate('/')}
            className="back-button"
            aria-label="Volver al dashboard"
          >
            Volver
          </Button>
          <Typography variant="h4" component="h1" className="form-title">
            Añadir Candidato
          </Typography>
        </Box>

        {alertMessage && (
          <AlertMessage
            type={alertMessage.type}
            message={alertMessage.message}
            title={alertMessage.title}
            onClose={() => setAlertMessage(null)}
            autoHide={alertMessage.type === 'success'}
          />
        )}

        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <Box className="form-section">
            <Typography variant="h6" component="h2" className="section-title">
              Información Personal
            </Typography>

            <TextField
              label="Nombre"
              fullWidth
              {...register('name', {
                required: 'El nombre es requerido',
                validate: (value) => value.trim().length > 0 || 'El nombre no puede estar vacío',
              })}
              error={!!errors.name}
              helperText={errors.name?.message}
              margin="normal"
              required
              aria-required="true"
              aria-invalid={!!errors.name}
              aria-describedby={errors.name ? 'name-error' : undefined}
            />

            <TextField
              label="Apellido"
              fullWidth
              {...register('surname', {
                required: 'El apellido es requerido',
                validate: (value) => value.trim().length > 0 || 'El apellido no puede estar vacío',
              })}
              error={!!errors.surname}
              helperText={errors.surname?.message}
              margin="normal"
              required
              aria-required="true"
              aria-invalid={!!errors.surname}
              aria-describedby={errors.surname ? 'surname-error' : undefined}
            />

            <TextField
              label="Correo Electrónico"
              type="email"
              fullWidth
              {...register('email', {
                required: 'El correo electrónico es requerido',
                validate: (value) => validateEmail(value) || 'El formato del correo electrónico no es válido',
              })}
              error={!!errors.email}
              helperText={errors.email?.message}
              margin="normal"
              required
              aria-required="true"
              aria-invalid={!!errors.email}
              aria-describedby={errors.email ? 'email-error' : undefined}
            />

            <TextField
              label="Teléfono"
              fullWidth
              {...register('phone', {
                required: 'El teléfono es requerido',
                validate: (value) => validatePhone(value) || 'El formato del teléfono no es válido',
              })}
              error={!!errors.phone}
              helperText={errors.phone?.message}
              margin="normal"
              required
              aria-required="true"
              aria-invalid={!!errors.phone}
              aria-describedby={errors.phone ? 'phone-error' : undefined}
            />

            <TextField
              label="Dirección"
              fullWidth
              multiline
              rows={3}
              {...register('address', {
                required: 'La dirección es requerida',
                validate: (value) => value.trim().length > 0 || 'La dirección no puede estar vacía',
              })}
              error={!!errors.address}
              helperText={errors.address?.message}
              margin="normal"
              required
              aria-required="true"
              aria-invalid={!!errors.address}
              aria-describedby={errors.address ? 'address-error' : undefined}
            />
          </Box>

          <EducationSection control={control} register={register} errors={errors} />

          <ExperienceSection control={control} register={register} errors={errors} />

          <Box className="form-section">
            <Typography variant="h6" component="h2" className="section-title">
              Documentos
            </Typography>
            <FileUpload
              onFileSelect={handleFileSelect}
              selectedFile={cvFile}
              error={fileError || undefined}
            />
          </Box>

          <Box className="form-actions">
            <Button
              type="button"
              variant="outlined"
              onClick={() => navigate('/')}
              disabled={isSubmitting}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              variant="contained"
              color="primary"
              startIcon={isSubmitting ? <CircularProgress size={20} /> : <Save />}
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Guardando...' : 'Guardar Candidato'}
            </Button>
          </Box>
        </form>
      </Paper>
    </Container>
    </FormProvider>
  );
};

export default AddCandidateForm;

