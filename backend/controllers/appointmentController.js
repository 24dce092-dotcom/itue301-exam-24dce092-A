const mongoose = require('mongoose');
const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const User = require('../models/User');
const appointmentEvents = require('../events/appointmentEvents');

const statusOrder = ['booked', 'checked-in', 'in-consultation', 'completed'];

async function findDoctorForUser(userId) {
  const user = await User.findById(userId).select('name');
  if (!user) return null;
  return Doctor.findOne({ name: user.name });
}

async function bookAppointment(req, res, next) {
  try {
    const doctor = await Doctor.findById(req.body.doctorId);
    if (!doctor || !doctor.isAvailable) {
      return res.status(400).json({ success: false, message: 'Doctor does not exist or is not available.' });
    }
    const conflict = await Appointment.findOne({
      doctorId: doctor._id,
      date: req.appointmentDate,
      timeSlot: req.body.timeSlot,
      status: { $ne: 'cancelled' },
    });
    if (conflict) {
      return res.status(409).json({ success: false, message: 'This doctor and time slot are already booked.' });
    }
    const fee = req.body.visitType === 'video'
      ? Math.round(doctor.consultationFee * 0.8)
      : doctor.consultationFee;
    const appointment = await Appointment.create({
      appointmentNo: `MS${Date.now()}${Math.floor(1000 + Math.random() * 9000)}`,
      patientId: req.user.id,
      doctorId: doctor._id,
      date: req.appointmentDate,
      timeSlot: req.body.timeSlot,
      visitType: req.body.visitType,
      fee,
    });
    appointmentEvents.emit('appointment-booked', {
      appointmentNo: appointment.appointmentNo,
      doctorName: doctor.name,
      date: appointment.date,
      timeSlot: appointment.timeSlot,
    });
    return res.status(201).json({ success: true, appointment });
  } catch (error) {
    next(error);
  }
}

async function listMyAppointments(req, res, next) {
  try {
    const appointments = await Appointment.find({ patientId: req.user.id })
      .sort({ date: -1 })
      .populate('doctorId', 'name specialization');
    return res.json({ success: true, appointments });
  } catch (error) {
    next(error);
  }
}

async function listDoctorAppointments(req, res, next) {
  try {
    const doctor = await findDoctorForUser(req.user.id);
    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: 'No doctor profile matches your account name. Contact the clinic administrator.',
      });
    }
    const appointments = await Appointment.find({ doctorId: doctor._id })
      .sort({ date: 1, timeSlot: 1 })
      .populate('doctorId', 'name specialization')
      .populate('patientId', 'name phone');
    return res.json({ success: true, appointments });
  } catch (error) {
    next(error);
  }
}

async function cancelAppointment(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid appointment identifier.' });
    }
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) return res.status(404).json({ success: false, message: 'Appointment not found.' });
    if (appointment.patientId.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'You can only cancel your own appointment.' });
    }
    if (appointment.status !== 'booked') {
      return res.status(400).json({ success: false, message: 'Only booked appointments can be cancelled.' });
    }
    appointment.status = 'cancelled';
    await appointment.save();
    await appointment.populate('doctorId', 'name specialization');
    return res.json({ success: true, appointment });
  } catch (error) {
    next(error);
  }
}

async function updateAppointmentStatus(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid appointment identifier.' });
    }
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) return res.status(404).json({ success: false, message: 'Appointment not found.' });
    const doctor = await findDoctorForUser(req.user.id);
    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: 'No doctor profile matches your account name. Contact the clinic administrator.',
      });
    }
    if (appointment.doctorId.toString() !== doctor._id.toString()) {
      return res.status(403).json({ success: false, message: 'You can only update your own appointments.' });
    }
    const currentIndex = statusOrder.indexOf(appointment.status);
    if (currentIndex < 0) {
      return res.status(400).json({ success: false, message: 'Cancelled appointments cannot change status.' });
    }
    const nextStatus = statusOrder[currentIndex + 1];
    if (!nextStatus || req.body.status !== nextStatus) {
      return res.status(400).json({ success: false, message: 'Appointment status must move forward one step at a time.' });
    }
    appointment.status = nextStatus;
    await appointment.save();
    await appointment.populate([
      { path: 'doctorId', select: 'name specialization' },
      { path: 'patientId', select: 'name phone' },
    ]);
    return res.json({ success: true, appointment });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  bookAppointment,
  listMyAppointments,
  listDoctorAppointments,
  cancelAppointment,
  updateAppointmentStatus,
};
