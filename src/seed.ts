import prisma from './lib/prisma.js';

const daysFromNow = (days: number): Date => new Date(Date.now() + days * 86_400_000);

async function main(): Promise<void> {
  await prisma.appointment.deleteMany();
  await prisma.patient.deleteMany();
  await prisma.doctor.deleteMany();

  const asha = await prisma.doctor.create({
    data: { name: 'Dr. Asha Rao', specialty: 'Cardiology', email: 'asha@hospital.test' },
  });
  const vikram = await prisma.doctor.create({
    data: { name: 'Dr. Vikram Iyer', specialty: 'Dermatology', email: 'vikram@hospital.test' },
  });
  const aditi = await prisma.patient.create({
    data: { name: 'Aditi Mehra', email: 'aditi@example.test', phone: '9000000001', dateOfBirth: new Date('1998-04-12') },
  });
  const rahul = await prisma.patient.create({
    data: { name: 'Rahul Nair', email: 'rahul@example.test', phone: '9000000002', dateOfBirth: new Date('1995-09-30') },
  });

  await prisma.appointment.createMany({
    data: [
      { patientId: aditi.id, doctorId: asha.id, appointmentDate: daysFromNow(7) },
      { patientId: rahul.id, doctorId: vikram.id, appointmentDate: daysFromNow(14) },
    ],
  });

  console.log('Seed complete:', {
    doctors: await prisma.doctor.count(),
    patients: await prisma.patient.count(),
    appointments: await prisma.appointment.count(),
  });
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());