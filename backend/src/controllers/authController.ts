import { Request, Response } from 'express';
import prisma from '../index';
import { verifyPassword } from '../utils/password';
import { generateToken } from '../utils/jwt';
import { createAuditLog } from '../middleware/audit';

export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400).json({
        message: 'Error de validación',
        errors: {
          email: 'El correo electrónico es requerido',
          password: 'La contraseña es requerida',
        },
      });
      return;
    }

    // Find user by email
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      res.status(401).json({
        message: 'Credenciales inválidas',
        errors: {
          auth: 'El correo electrónico o la contraseña son incorrectos',
        },
      });
      return;
    }

    // Check if user is active
    if (!user.isActive) {
      res.status(403).json({
        message: 'Cuenta desactivada',
        errors: {
          auth: 'Tu cuenta ha sido desactivada. Contacta al administrador',
        },
      });
      return;
    }

    // Verify password
    const isValidPassword = await verifyPassword(password, user.passwordHash);

    if (!isValidPassword) {
      res.status(401).json({
        message: 'Credenciales inválidas',
        errors: {
          auth: 'El correo electrónico o la contraseña son incorrectos',
        },
      });
      return;
    }

    // Update last login
    await prisma.user.update({
      where: { id: user.id },
      data: { lastLogin: new Date() },
    });

    // Generate JWT token
    const token = generateToken(user.id, user.email);

    // Create audit log
    const ipAddress = 
      (req.headers['x-forwarded-for'] as string)?.split(',')[0] ||
      req.socket.remoteAddress ||
      'unknown';
    const userAgent = req.headers['user-agent'] || 'unknown';
    
    await createAuditLog(
      user.id,
      'LOGIN',
      'User',
      user.id,
      { email: user.email },
      ipAddress,
      userAgent
    );

    res.json({
      message: 'Inicio de sesión exitoso',
      data: {
        token,
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          surname: user.surname,
          role: user.role,
        },
      },
    });
  } catch (error) {
    console.error('Error in login:', error);
    res.status(500).json({
      message: 'Error del servidor',
      errors: {
        server: 'Ocurrió un error al iniciar sesión',
      },
    });
  }
};

export const register = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password, name, surname } = req.body;

    if (!email || !password || !name || !surname) {
      res.status(400).json({
        message: 'Error de validación',
        errors: {
          email: !email ? 'El correo electrónico es requerido' : undefined,
          password: !password ? 'La contraseña es requerida' : undefined,
          name: !name ? 'El nombre es requerido' : undefined,
          surname: !surname ? 'El apellido es requerido' : undefined,
        },
      });
      return;
    }

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      res.status(400).json({
        message: 'Error de validación',
        errors: {
          email: 'El correo electrónico ya está registrado',
        },
      });
      return;
    }

    // Hash password
    const { hashPassword } = await import('../utils/password');
    const passwordHash = await hashPassword(password);

    // Create user
    const user = await prisma.user.create({
      data: {
        email,
        passwordHash,
        name,
        surname,
        role: 'RECRUITER',
        isActive: true,
      },
    });

    // Generate token
    const token = generateToken(user.id, user.email);

    res.status(201).json({
      message: 'Usuario registrado exitosamente',
      data: {
        token,
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          surname: user.surname,
          role: user.role,
        },
      },
    });
  } catch (error: any) {
    console.error('Error in register:', error);
    
    if (error.code === 'P2002') {
      res.status(400).json({
        message: 'Error de validación',
        errors: {
          email: 'El correo electrónico ya está registrado',
        },
      });
      return;
    }

    res.status(500).json({
      message: 'Error del servidor',
      errors: {
        server: 'Ocurrió un error al registrar el usuario',
      },
    });
  }
};

