import prisma from './lib/prisma.js';
import * as patients from './patients.js';
import * as doctors from './doctors.js';
import * as appts from './appointments.js';

async function main(): Promise<void> {
  const stamp = Date.now();
  let patientId: number | undefined;
  let doctorId: number | undefined;
  let appointmentId: number | undefined;

  try {
    console.log('-- Patients --');
    const p = await patients.createPatient({
      name: 'Test Patient', email: `p${stamp}@test.com`, phone: '9999999999', dateOfBirth: new Date('2000-01-01'),
    });
    patientId = p.id;
    console.log('Created:', p.name);
    console.log('Found:', (await patients.getPatient(p.id)).name);
    console.log('Updated phone:', (await patients.updatePatientPhone(p.id, '8888888888')).phone);
    console.log('Search results:', (await patients.searchPatients('test patient')).length);

    console.log('-- Doctors --');
    const d = await doctors.createDoctor({ name: 'Dr. Test', specialty: 'General Medicine', email: `d${stamp}@test.com` });
    doctorId = d.id;
    console.log('Created:', d.name);
    console.log('Found:', (await doctors.getDoctor(d.id)).name);
    console.log('General Medicine doctors:', (await doctors.listDoctorsBySpecialty('General Medicine')).length);

    console.log('-- Appointments --');
    const a = await appts.bookAppointment(p.id, d.id, new Date(stamp + 7 * 86_400_000), 'Checkup');
    appointmentId = a.id;
    console.log('Booked for', a.patient.name);
    const full = await appts.getAppointmentFull(a.id);
    console.log('Full fetch:', full.patient.name, 'with', full.doctor.name);
    console.log('Doctor schedule:', (await appts.getDoctorUpcomingAppointments(d.id)).length, 'appointment(s)');
    try {
      await doctors.deleteDoctor(d.id);
    } catch (error) {
      console.log('Delete doctor with an appointment:', error instanceof Error ? error.message : error);
    }
    console.log('Cancelled scheduled appointments:', await appts.cancelAllPatientAppointments(p.id));
    console.log('Status updated to:', (await appts.setAppointmentStatus(a.id, 'completed')).status);
  } finally {
    console.log('-- Cleanup --');
    if (appointmentId !== undefined) await appts.deleteAppointment(appointmentId);
    if (patientId !== undefined) await patients.deletePatient(patientId);
    if (doctorId !== undefined) await doctors.deleteDoctor(doctorId);
    console.log('Test data cleaned up.');
  }
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());