const mongoose = require('mongoose');

const timeSlots = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30'];

module.exports = function validateAppointment(req, res, next) {
  const { doctorId, date, timeSlot, visitType } = req.body;
  const parsedDate = new Date(date);
  if (!mongoose.isValidObjectId(doctorId)
    || !date
    || Number.isNaN(parsedDate.getTime())
    || parsedDate < new Date(new Date().toISOString().slice(0, 10))
    || !timeSlots.includes(timeSlot)
    || !['in-person', 'video'].includes(visitType)) {
    return res.status(400).json({ success: false, message: 'Invalid doctor, date, time slot, or visit type.' });
  }
  req.appointmentDate = new Date(`${parsedDate.toISOString().slice(0, 10)}T00:00:00.000Z`);
  next();
};
