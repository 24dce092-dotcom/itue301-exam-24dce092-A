const NodeCache = require('node-cache');
const mongoose = require('mongoose');
const Doctor = require('../models/Doctor');

const doctorCache = new NodeCache({ stdTTL: 60 });
const doctorsCacheKey = 'doctors:all';

async function listDoctors(req, res, next) {
  try {
    const cachedDoctors = doctorCache.get(doctorsCacheKey);
    if (cachedDoctors) {
      res.set('X-Cache', 'HIT');
      return res.json({ success: true, doctors: cachedDoctors });
    }
    const doctors = await Doctor.find().sort({ name: 1 });
    doctorCache.set(doctorsCacheKey, doctors);
    res.set('X-Cache', 'MISS');
    return res.json({ success: true, doctors });
  } catch (error) {
    next(error);
  }
}

async function toggleAvailability(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid doctor identifier.' });
    }
    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) return res.status(404).json({ success: false, message: 'Doctor not found.' });
    doctor.isAvailable = !doctor.isAvailable;
    await doctor.save();
    doctorCache.del(doctorsCacheKey);
    return res.json({ success: true, doctor });
  } catch (error) {
    next(error);
  }
}

module.exports = { listDoctors, toggleAvailability };
