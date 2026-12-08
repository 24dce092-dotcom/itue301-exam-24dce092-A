const express = require('express');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateAppointment = require('../middleware/validateAppointment');
const { register, login } = require('../controllers/authController');
const {
  listDoctors,
  toggleAvailability,
} = require('../controllers/doctorController');
const {
  bookAppointment,
  listMyAppointments,
  listDoctorAppointments,
  cancelAppointment,
  updateAppointmentStatus,
} = require('../controllers/appointmentController');

const router = express.Router();

router.post('/auth/register', register);
router.post('/auth/login', login);
router.get('/doctors', listDoctors);
router.patch('/doctors/:id', authGuard, authorize('doctor'), toggleAvailability);
router.post('/appointments', authGuard, authorize('patient'), validateAppointment, bookAppointment);
router.get('/appointments/my', authGuard, authorize('patient'), listMyAppointments);
router.get('/appointments/doctor', authGuard, authorize('doctor'), listDoctorAppointments);
router.patch('/appointments/:id/cancel', authGuard, authorize('patient'), cancelAppointment);
router.patch('/appointments/:id/status', authGuard, authorize('doctor'), updateAppointmentStatus);

module.exports = router;
