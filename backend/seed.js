const path = require('node:path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });
const mongoose = require('mongoose');
const Doctor = require('./models/Doctor');

const doctors = [
  { name: 'Dr. Asha Patel', specialization: 'Cardiology', consultationFee: 700, isAvailable: true },
  { name: 'Dr. Rahul Shah', specialization: 'Dermatology', consultationFee: 500, isAvailable: true },
  { name: 'Dr. Neha Desai', specialization: 'Pediatrics', consultationFee: 400, isAvailable: false },
];

async function seedDoctors() {
  if (!process.env.MONGO_URI) throw new Error('MONGO_URI is required in the root .env file.');
  await mongoose.connect(process.env.MONGO_URI);
  for (const doctor of doctors) {
    await Doctor.updateOne(
      { name: doctor.name, specialization: doctor.specialization },
      { $setOnInsert: doctor },
      { upsert: true },
    );
  }
  console.log('Doctor seed data is ready.');
  await mongoose.disconnect();
}

seedDoctors().catch(async (error) => {
  console.error('Unable to seed doctors:', error.message);
  await mongoose.disconnect();
  process.exitCode = 1;
});
