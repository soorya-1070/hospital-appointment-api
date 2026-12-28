import prisma from './lib/prisma.js';
import type { Prisma, Appointment } from '../generated/prisma/client.js';

export type AppointmentStatus = 'scheduled' | 'completed' | 'cancelled';

export type AppointmentFull = Prisma.AppointmentGetPayload<{
  include: { patient: true; doctor: true };
}>;

export async function bookAppointment(
  patientId: number,
  doctorId: number,
  appointmentDate: Date,
  notes?: string,
): Promise<AppointmentFull> {
  return prisma.appointment.create({
    data: {
      appointmentDate,
      notes: notes ?? null,
      patient: { connect: { id: patientId } },
      doctor: { connect: { id: doctorId } },
    },
    include: { patient: true, doctor: true },
  });
}

export async function getAppointmentFull(id: number): Promise<AppointmentFull> {
  const appointment = await prisma.appointment.findUnique({
    where: { id },
    include: { patient: true, doctor: true },
  });
  if (!appointment) throw new Error(`Appointment ${id} not found`);
  return appointment;
}

export async function getDoctorUpcomingAppointments(
  doctorId: number,
): Promise<AppointmentFull[]> {
  return prisma.appointment.findMany({
    where: { doctorId, status: 'scheduled', appointmentDate: { gte: new Date() } },
    orderBy: { appointmentDate: 'asc' },
    include: { patient: true, doctor: true },
  });
}

export async function setAppointmentStatus(
  id: number,
  status: AppointmentStatus,
): Promise<Appointment> {
  return prisma.appointment.update({ where: { id }, data: { status } });
}

export async function cancelAllPatientAppointments(patientId: number): Promise<number> {
  const result = await prisma.appointment.updateMany({
    where: { patientId, status: 'scheduled' },
    data: { status: 'cancelled' },
  });
  return result.count;
}

export async function deleteAppointment(id: number): Promise<Appointment> {
  return prisma.appointment.delete({ where: { id } });
}