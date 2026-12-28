import prisma from './lib/prisma.js';
import { Prisma } from '../generated/prisma/client.js';
import type { Doctor } from '../generated/prisma/client.js';

export async function createDoctor(data: {
  name: string;
  specialty: string;
  email: string;
}): Promise<Doctor> {
  return prisma.doctor.create({ data });
}

export async function getDoctor(id: number): Promise<Doctor> {
  const doctor = await prisma.doctor.findUnique({ where: { id } });
  if (!doctor) throw new Error(`Doctor ${id} not found`);
  return doctor;
}

export async function listDoctorsBySpecialty(specialty: string): Promise<Doctor[]> {
  return prisma.doctor.findMany({ where: { specialty }, orderBy: { name: 'asc' } });
}

export async function deleteDoctor(id: number): Promise<Doctor> {
  try {
    return await prisma.doctor.delete({ where: { id } });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2003') {
      throw new Error('Cannot delete a doctor who still has appointments.');
    }
    throw error;
  }
}