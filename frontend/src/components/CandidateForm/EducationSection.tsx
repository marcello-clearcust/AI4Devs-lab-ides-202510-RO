import React, { useEffect, useState } from 'react';
import { useFieldArray, Control, UseFormRegister, Controller, useFormContext } from 'react-hook-form';
import { Box, TextField, Button, Typography, IconButton, Autocomplete, CircularProgress } from '@mui/material';
import { Add, Delete } from '@mui/icons-material';
import { CandidateFormData, Education, DegreeOption } from '../../types/candidate';
import { fetchDegreeOptions } from '../../utils/api';
import './EducationSection.css';

interface EducationSectionProps {
  control: Control<CandidateFormData>;
  register: UseFormRegister<CandidateFormData>;
  errors?: any;
}

const EducationSection: React.FC<EducationSectionProps> = ({ control, register, errors }) => {
  const { setValue, watch } = useFormContext<CandidateFormData>();
  const [degreeOptions, setDegreeOptions] = useState<DegreeOption[]>([]);
  const [loadingDegrees, setLoadingDegrees] = useState(false);
  const educationValues = watch('education');

  useEffect(() => {
    const loadDegreeOptions = async () => {
      setLoadingDegrees(true);
      try {
        const options = await fetchDegreeOptions();
        setDegreeOptions(options);
      } catch (error) {
        console.error('Error loading degree options:', error);
      } finally {
        setLoadingDegrees(false);
      }
    };

    loadDegreeOptions();
  }, []);

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'education',
  });

  const defaultEducation: Education = {
    institution: '',
    degreeId: undefined,
    degreeCustom: undefined,
    fieldOfStudy: '',
    startDate: '',
    endDate: '',
  };

  return (
    <Box className="education-section">
      <Box className="section-header">
        <Typography variant="h6" component="h3">
          Educación
        </Typography>
        <Button
          type="button"
          variant="outlined"
          size="small"
          startIcon={<Add />}
          onClick={() => append(defaultEducation)}
          aria-label="Añadir educación"
        >
          Añadir Educación
        </Button>
      </Box>

      {fields.length === 0 && (
        <Typography variant="body2" color="text.secondary" className="empty-message">
          No hay entradas de educación. Haz clic en "Añadir Educación" para agregar una.
        </Typography>
      )}

      {fields.map((field, index) => {
        const currentEducation = educationValues?.[index];
        const currentDegreeId = currentEducation?.degreeId;
        const currentDegreeCustom = currentEducation?.degreeCustom;
        const selectedOption = currentDegreeId
          ? degreeOptions.find((opt) => opt.id === currentDegreeId)
          : null;
        const inputValue = selectedOption ? selectedOption.name : currentDegreeCustom || '';

        return (
          <Box key={field.id} className="education-entry">
            <Box className="entry-header">
              <Typography variant="subtitle2">Educación {index + 1}</Typography>
              <IconButton
                type="button"
                onClick={() => remove(index)}
                color="error"
                size="small"
                aria-label={`Eliminar educación ${index + 1}`}
              >
                <Delete />
              </IconButton>
            </Box>

            <Box className="entry-fields">
              <TextField
                label="Institución"
                fullWidth
                {...register(`education.${index}.institution` as const, {
                  required: 'La institución es requerida',
                })}
                error={!!errors?.education?.[index]?.institution}
                helperText={errors?.education?.[index]?.institution?.message}
                margin="normal"
                aria-label={`Institución ${index + 1}`}
              />

              <Controller
                control={control}
                name={`education.${index}.degreeId` as const}
                rules={{
                  validate: (value) => {
                    const degreeCustom = educationValues?.[index]?.degreeCustom;
                    const hasDegreeId = !!value;
                    const hasDegreeCustom = !!degreeCustom && degreeCustom.trim().length > 0;
                    if (!hasDegreeId && !hasDegreeCustom) {
                      return 'Debe seleccionar un grado o ingresar uno personalizado';
                    }
                    if (hasDegreeId && hasDegreeCustom) {
                      return 'No puede tener grado seleccionado y personalizado al mismo tiempo';
                    }
                    return true;
                  },
                }}
                render={({ field: controllerField }) => (
                  <Autocomplete
                    freeSolo
                    options={degreeOptions}
                    getOptionLabel={(option) => {
                      if (typeof option === 'string') return option;
                      return option.name;
                    }}
                    value={selectedOption}
                    inputValue={inputValue}
                    onChange={(_, newValue) => {
                      if (typeof newValue === 'string') {
                        // Custom value entered
                        controllerField.onChange(null);
                        setValue(`education.${index}.degreeCustom` as const, newValue);
                        setValue(`education.${index}.degreeId` as const, undefined);
                      } else if (newValue && 'id' in newValue) {
                        // Option selected
                        controllerField.onChange(newValue.id);
                        setValue(`education.${index}.degreeCustom` as const, undefined);
                      } else {
                        // Cleared
                        controllerField.onChange(null);
                        setValue(`education.${index}.degreeCustom` as const, undefined);
                      }
                    }}
                    onInputChange={(_, newInputValue) => {
                      // Handle free text input
                      const selectedOption = degreeOptions.find(
                        (opt) => opt.name.toLowerCase() === newInputValue.toLowerCase()
                      );
                      if (!selectedOption && newInputValue) {
                        controllerField.onChange(null);
                        setValue(`education.${index}.degreeCustom` as const, newInputValue);
                        setValue(`education.${index}.degreeId` as const, undefined);
                      } else if (selectedOption) {
                        controllerField.onChange(selectedOption.id);
                        setValue(`education.${index}.degreeCustom` as const, undefined);
                      }
                    }}
                    loading={loadingDegrees}
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        label="Título/Grado"
                        margin="normal"
                        required
                        error={!!errors?.education?.[index]?.degreeId}
                        helperText={errors?.education?.[index]?.degreeId?.message}
                        InputProps={{
                          ...params.InputProps,
                          endAdornment: (
                            <>
                              {loadingDegrees ? <CircularProgress color="inherit" size={20} /> : null}
                              {params.InputProps.endAdornment}
                            </>
                          ),
                        }}
                      />
                    )}
                  />
                )}
              />

              <TextField
                label="Campo de Estudio"
                fullWidth
                {...register(`education.${index}.fieldOfStudy` as const)}
                error={!!errors?.education?.[index]?.fieldOfStudy}
                helperText={errors?.education?.[index]?.fieldOfStudy?.message}
                margin="normal"
                aria-label={`Campo de estudio ${index + 1}`}
              />

              <TextField
                label="Fecha de Inicio"
                type="date"
                fullWidth
                InputLabelProps={{ shrink: true }}
                {...register(`education.${index}.startDate` as const, {
                  required: 'La fecha de inicio es requerida',
                })}
                error={!!errors?.education?.[index]?.startDate}
                helperText={errors?.education?.[index]?.startDate?.message}
                margin="normal"
                aria-label={`Fecha de inicio ${index + 1}`}
              />

              <TextField
                label="Fecha de Fin"
                type="date"
                fullWidth
                InputLabelProps={{ shrink: true }}
                {...register(`education.${index}.endDate` as const)}
                error={!!errors?.education?.[index]?.endDate}
                helperText={errors?.education?.[index]?.endDate?.message}
                margin="normal"
                aria-label={`Fecha de fin ${index + 1}`}
              />
            </Box>
          </Box>
        );
      })}
    </Box>
  );
};

export default EducationSection;

