import { runDoctor } from '../core/doctor/doctor.js';

export async function doctorCommand(): Promise<void> {
  const report = await runDoctor();
  console.log(report);
  process.exit(report.includes('❌') ? 1 : 0);
}
