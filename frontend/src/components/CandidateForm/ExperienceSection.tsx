import React, { useEffect, useState } from 'react';
import { useFieldArray, Control, UseFormRegister, Controller, useFormContext } from 'react-hook-form';
import { Box, TextField, Button, Typography, IconButton, Autocomplete, CircularProgress } from '@mui/material';
import { Add, Delete } from '@mui/icons-material';
import { CandidateFormData, WorkExperience, PositionOption } from '../../types/candidate';
import { fetchPositionOptions } from '../../utils/api';
import './ExperienceSection.css';

interface ExperienceSectionProps {
  control: Control<CandidateFormData>;
  register: UseFormRegister<CandidateFormData>;
  errors?: any;
}

const ExperienceSection: React.FC<ExperienceSectionProps> = ({ control, register, errors }) => {
  const { setValue, watch } = useFormContext<CandidateFormData>();
  const [positionOptions, setPositionOptions] = useState<PositionOption[]>([]);
  const [loadingPositions, setLoadingPositions] = useState(false);
  const workExperienceValues = watch('workExperience');

  useEffect(() => {
    const loadPositionOptions = async () => {
      setLoadingPositions(true);
      try {
        const options = await fetchPositionOptions();
        setPositionOptions(options);
      } catch (error) {
        console.error('Error loading position options:', error);
      } finally {
        setLoadingPositions(false);
      }
    };

    loadPositionOptions();
  }, []);

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'workExperience',
  });

  const defaultExperience: WorkExperience = {
    company: '',
    positionId: undefined,
    positionCustom: undefined,
    description: '',
    startDate: '',
    endDate: '',
  };

  return (
    <Box className="experience-section">
      <Box className="section-header">
        <Typography variant="h6" component="h3">
          Experiencia Laboral
        </Typography>
        <Button
          type="button"
          variant="outlined"
          size="small"
          startIcon={<Add />}
          onClick={() => append(defaultExperience)}
          aria-label="Añadir experiencia"
        >
          Añadir Experiencia
        </Button>
      </Box>

      {fields.length === 0 && (
        <Typography variant="body2" color="text.secondary" className="empty-message">
          No hay entradas de experiencia. Haz clic en "Añadir Experiencia" para agregar una.
        </Typography>
      )}

      {fields.map((field, index) => {
        const currentExperience = workExperienceValues?.[index];
        const currentPositionId = currentExperience?.positionId;
        const currentPositionCustom = currentExperience?.positionCustom;
        const selectedOption = currentPositionId
          ? positionOptions.find((opt) => opt.id === currentPositionId)
          : null;
        const inputValue = selectedOption ? selectedOption.name : currentPositionCustom || '';

        return (
          <Box key={field.id} className="experience-entry">
            <Box className="entry-header">
              <Typography variant="subtitle2">Experiencia {index + 1}</Typography>
              <IconButton
                type="button"
                onClick={() => remove(index)}
                color="error"
                size="small"
                aria-label={`Eliminar experiencia ${index + 1}`}
              >
                <Delete />
              </IconButton>
            </Box>

            <Box className="entry-fields">
              <TextField
                label="Empresa"
                fullWidth
                {...register(`workExperience.${index}.company` as const, {
                  required: 'La empresa es requerida',
                })}
                error={!!errors?.workExperience?.[index]?.company}
                helperText={errors?.workExperience?.[index]?.company?.message}
                margin="normal"
                aria-label={`Empresa ${index + 1}`}
              />

              <Controller
                control={control}
                name={`workExperience.${index}.positionId` as const}
                rules={{
                  validate: (value) => {
                    const positionCustom = workExperienceValues?.[index]?.positionCustom;
                    const hasPositionId = !!value;
                    const hasPositionCustom = !!positionCustom && positionCustom.trim().length > 0;
                    if (!hasPositionId && !hasPositionCustom) {
                      return 'Debe seleccionar una posición o ingresar una personalizada';
                    }
                    if (hasPositionId && hasPositionCustom) {
                      return 'No puede tener posición seleccionada y personalizada al mismo tiempo';
                    }
                    return true;
                  },
                }}
                render={({ field: controllerField }) => (
                  <Autocomplete
                    freeSolo
                    options={positionOptions}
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
                        setValue(`workExperience.${index}.positionCustom` as const, newValue);
                        setValue(`workExperience.${index}.positionId` as const, undefined);
                      } else if (newValue && 'id' in newValue) {
                        // Option selected
                        controllerField.onChange(newValue.id);
                        setValue(`workExperience.${index}.positionCustom` as const, undefined);
                      } else {
                        // Cleared
                        controllerField.onChange(null);
                        setValue(`workExperience.${index}.positionCustom` as const, undefined);
                      }
                    }}
                    onInputChange={(_, newInputValue) => {
                      // Handle free text input
                      const selectedOption = positionOptions.find(
                        (opt) => opt.name.toLowerCase() === newInputValue.toLowerCase()
                      );
                      if (!selectedOption && newInputValue) {
                        controllerField.onChange(null);
                        setValue(`workExperience.${index}.positionCustom` as const, newInputValue);
                        setValue(`workExperience.${index}.positionId` as const, undefined);
                      } else if (selectedOption) {
                        controllerField.onChange(selectedOption.id);
                        setValue(`workExperience.${index}.positionCustom` as const, undefined);
                      }
                    }}
                    loading={loadingPositions}
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        label="Cargo/Posición"
                        margin="normal"
                        required
                        error={!!errors?.workExperience?.[index]?.positionId}
                        helperText={errors?.workExperience?.[index]?.positionId?.message}
                        InputProps={{
                          ...params.InputProps,
                          endAdornment: (
                            <>
                              {loadingPositions ? <CircularProgress color="inherit" size={20} /> : null}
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
                label="Descripción"
                fullWidth
                multiline
                rows={4}
                {...register(`workExperience.${index}.description` as const)}
                error={!!errors?.workExperience?.[index]?.description}
                helperText={errors?.workExperience?.[index]?.description?.message}
                margin="normal"
                aria-label={`Descripción ${index + 1}`}
              />

              <TextField
                label="Fecha de Inicio"
                type="date"
                fullWidth
                InputLabelProps={{ shrink: true }}
                {...register(`workExperience.${index}.startDate` as const, {
                  required: 'La fecha de inicio es requerida',
                })}
                error={!!errors?.workExperience?.[index]?.startDate}
                helperText={errors?.workExperience?.[index]?.startDate?.message}
                margin="normal"
                aria-label={`Fecha de inicio ${index + 1}`}
              />

              <TextField
                label="Fecha de Fin"
                type="date"
                fullWidth
                InputLabelProps={{ shrink: true }}
                {...register(`workExperience.${index}.endDate` as const)}
                error={!!errors?.workExperience?.[index]?.endDate}
                helperText={errors?.workExperience?.[index]?.endDate?.message}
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

export default ExperienceSection;