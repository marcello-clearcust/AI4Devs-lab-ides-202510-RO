import { Request, Response } from 'express';
import prisma from '../index';

export const getDegreeOptions = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const degrees = await prisma.degreeOption.findMany({
      orderBy: {
        name: 'asc',
      },
      select: {
        id: true,
        name: true,
      },
    });

    res.json({ data: degrees });
  } catch (error) {
    console.error('Error fetching degree options:', error);
    res.status(500).json({
      message: 'Error al obtener las opciones de grado',
      errors: {},
    });
  }
};

export const getPositionOptions = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const positions = await prisma.positionOption.findMany({
      orderBy: {
        name: 'asc',
      },
      select: {
        id: true,
        name: true,
      },
    });

    res.json({ data: positions });
  } catch (error) {
    console.error('Error fetching position options:', error);
    res.status(500).json({
      message: 'Error al obtener las opciones de posición',
      errors: {},
    });
  }
};

