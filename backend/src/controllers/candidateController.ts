import { Request, Response } from 'express';
import prisma from '../index';
import { CandidateFormData, EducationData, WorkExperienceData } from '../schemas/candidateSchema';
import { encryptFile } from '../utils/encryption';
import { createAuditLog } from '../middleware/audit';
import { MAX_FILE_SIZE } from '../utils/fileValidation';

export const createCandidate = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    // Get user from request (set by auth middleware)
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({
        message: 'No autorizado',
        errors: {
          auth: 'Debe estar autenticado para crear candidatos',
        },
      });
      return;
    }

    const formData: CandidateFormData = {
      name: req.body.name,
      surname: req.body.surname,
      email: req.body.email,
      phone: req.body.phone,
      address: req.body.address,
      education: req.body.education ? JSON.parse(req.body.education) : [],
      workExperience: req.body.workExperience
        ? JSON.parse(req.body.workExperience)
        : [],
    };

    const file = req.file;

    // Encrypt file if present
    let encryptedFile: Buffer | null = null;
    let fileIv: Buffer | null = null;
    let fileAuthTag: Buffer | null = null;

    if (file) {
      try {
        console.log('File received (after Multer processing):', {
          originalname: file.originalname,
          mimetype: file.mimetype,
          size: file.size,
          sizeMB: (file.size / 1024 / 1024).toFixed(4),
          bufferType: typeof file.buffer,
          isBuffer: Buffer.isBuffer(file.buffer),
        });
        
        // Additional size validation (Multer already checked, but good for logging)
        if (file.size > MAX_FILE_SIZE) {
          console.error('File size exceeds limit:', {
            fileSize: file.size,
            fileSizeMB: (file.size / 1024 / 1024).toFixed(4),
            maxSize: MAX_FILE_SIZE,
            maxSizeMB: (MAX_FILE_SIZE / 1024 / 1024).toFixed(2),
          });
          res.status(400).json({
            message: 'Error de validación',
            errors: {
              cvFile: 'El archivo no debe exceder 2MB',
            },
          });
          return;
        }
        
        // Ensure file.buffer is a Buffer
        const fileBuffer = Buffer.isBuffer(file.buffer) 
          ? file.buffer 
          : Buffer.from(file.buffer);
        
        console.log('Encrypting file buffer, size:', fileBuffer.length);
        const encrypted = encryptFile(fileBuffer);
        console.log('File encrypted successfully');
        
        encryptedFile = encrypted.encrypted;
        fileIv = encrypted.iv;
        fileAuthTag = encrypted.authTag;
        
        console.log('Encryption results:', {
          encryptedSize: encryptedFile.length,
          ivSize: fileIv.length,
          authTagSize: fileAuthTag.length,
        });
      } catch (encryptionError: any) {
        console.error('Error encrypting file:', encryptionError);
        res.status(500).json({
          message: 'Error al procesar el archivo CV',
          errors: {
            cvFile: encryptionError.message || 'Error desconocido al encriptar el archivo',
          },
        });
        return;
      }
    }

    // Get IP and user agent for audit log
    const ipAddress = 
      (req.headers['x-forwarded-for'] as string)?.split(',')[0] ||
      req.socket.remoteAddress ||
      'unknown';
    const userAgent = req.headers['user-agent'] || 'unknown';

    // Use transaction to ensure atomicity
    const candidate = await prisma.$transaction(async (tx) => {
      console.log('Starting transaction to create candidate');
      
      // Create candidate
      const newCandidate = await tx.candidate.create({
        data: {
          name: formData.name,
          surname: formData.surname,
          email: formData.email,
          phone: formData.phone,
          address: formData.address,
          cvFile: encryptedFile,
          cvFileName: file ? file.originalname : null,
          cvFileType: file ? file.mimetype : null,
          cvFileIv: fileIv,
          cvFileAuthTag: fileAuthTag,
          createdBy: userId,
        },
      });
      
      console.log('Candidate created:', newCandidate.id);

      // Create education entries
      if (formData.education.length > 0) {
        await tx.education.createMany({
          data: formData.education.map((edu: EducationData) => ({
            candidateId: newCandidate.id,
            degreeId: edu.degreeId || null,
            degreeCustom: edu.degreeCustom || null,
            institution: edu.institution,
            fieldOfStudy: edu.fieldOfStudy || null,
            startDate: new Date(edu.startDate),
            endDate: edu.endDate ? new Date(edu.endDate) : null,
          })),
        });
      }

      // Create work experience entries
      if (formData.workExperience.length > 0) {
        await tx.workExperience.createMany({
          data: formData.workExperience.map((exp: WorkExperienceData) => ({
            candidateId: newCandidate.id,
            positionId: exp.positionId || null,
            positionCustom: exp.positionCustom || null,
            company: exp.company,
            description: exp.description || null,
            startDate: new Date(exp.startDate),
            endDate: exp.endDate ? new Date(exp.endDate) : null,
          })),
        });
      }

      // Create audit log
      await createAuditLog(
        userId,
        'CREATE_CANDIDATE',
        'Candidate',
        newCandidate.id,
        {
          candidateEmail: newCandidate.email,
          candidateName: `${newCandidate.name} ${newCandidate.surname}`,
          hasCvFile: !!file,
        },
        ipAddress,
        userAgent
      );

      // Fetch complete candidate with relations
      return await tx.candidate.findUnique({
        where: { id: newCandidate.id },
        include: {
          education: {
            include: {
              degree: true,
            },
          },
          workExperience: {
            include: {
              position: true,
            },
          },
          createdByUser: {
            select: {
              id: true,
              email: true,
              name: true,
              surname: true,
            },
          },
        },
      });
    });

    res.status(201).json({
      message: 'Candidato creado exitosamente',
      data: candidate,
    });
  } catch (error: any) {
    console.error('Error creating candidate:', {
      message: error.message,
      stack: error.stack,
      code: error.code,
      name: error.name,
      details: error,
    });
    throw error;
  }
};

