import { z } from 'zod';

export const educationSchema = z.object({
  institution: z.string().min(1, 'La institución es requerida'),
  degreeId: z.string().uuid().optional(),
  degreeCustom: z.string().optional(),
  fieldOfStudy: z.string().optional(),
  startDate: z.string().min(1, 'La fecha de inicio es requerida'),
  endDate: z.string().optional(),
}).refine(
  (data) => {
    const hasDegreeId = !!data.degreeId;
    const hasDegreeCustom = !!data.degreeCustom && data.degreeCustom.trim().length > 0;
    return (hasDegreeId && !hasDegreeCustom) || (!hasDegreeId && hasDegreeCustom);
  },
  {
    message: 'Debe proporcionar degreeId o degreeCustom, pero no ambos',
  }
);

export const workExperienceSchema = z.object({
  company: z.string().min(1, 'La empresa es requerida'),
  positionId: z.string().uuid().optional(),
  positionCustom: z.string().optional(),
  description: z.string().optional(),
  startDate: z.string().min(1, 'La fecha de inicio es requerida'),
  endDate: z.string().optional(),
}).refine(
  (data) => {
    const hasPositionId = !!data.positionId;
    const hasPositionCustom = !!data.positionCustom && data.positionCustom.trim().length > 0;
    return (hasPositionId && !hasPositionCustom) || (!hasPositionId && hasPositionCustom);
  },
  {
    message: 'Debe proporcionar positionId o positionCustom, pero no ambos',
  }
);

export const candidateSchema = z.object({
  name: z.string().min(1, 'El nombre es requerido').trim(),
  surname: z.string().min(1, 'El apellido es requerido').trim(),
  email: z.string().email('El formato del correo electrónico no es válido'),
  phone: z.string().min(1, 'El teléfono es requerido'),
  address: z.string().min(1, 'La dirección es requerida').trim(),
  education: z.array(educationSchema).min(0),
  workExperience: z.array(workExperienceSchema).min(0),
});

export type CandidateFormData = z.infer<typeof candidateSchema>;
export type EducationData = z.infer<typeof educationSchema>;
export type WorkExperienceData = z.infer<typeof workExperienceSchema>;

