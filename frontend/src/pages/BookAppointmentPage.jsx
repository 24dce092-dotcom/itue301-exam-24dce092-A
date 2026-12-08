import { useEffect, useMemo, useState } from 'react';
import { apiRequest } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';

const timeSlots = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30'];

export default function BookAppointmentPage() {
  const { token } = useAuth();
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [result, setResult] = useState('');
  const [form, setForm] = useState({ doctorId: '', date: '', timeSlot: '', visitType: 'in-person' });

  useEffect(() => {
    let active = true;
    apiRequest('/doctors')
      .then((data) => { if (active) setDoctors(data.doctors); })
      .catch((requestError) => { if (active) setError(requestError.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const selectedDoctor = doctors.find((doctor) => doctor._id === form.doctorId);
  const payableFee = useMemo(() => {
    if (!selectedDoctor) return null;
    return form.visitType === 'video'
      ? Math.round(selectedDoctor.consultationFee * 0.8)
      : selectedDoctor.consultationFee;
  }, [selectedDoctor, form.visitType]);

  function updateField(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setResult('');
    try {
      const data = await apiRequest('/appointments', {
        method: 'POST',
        token,
        body: JSON.stringify(form),
      });
      setResult(`Appointment booked: ${data.appointment.appointmentNo}`);
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  return (
    <section className="form-panel">
      <h1>Book an appointment</h1>
      {loading ? <p role="status">Loading doctors…</p> : (
        <form onSubmit={handleSubmit}>
          <label>Doctor
            <select name="doctorId" value={form.doctorId} onChange={updateField} required>
              <option value="">Select a doctor</option>
              {doctors.filter((doctor) => doctor.isAvailable).map((doctor) => (
                <option key={doctor._id} value={doctor._id}>{doctor.name} — {doctor.specialization} (₹{doctor.consultationFee})</option>
              ))}
            </select>
          </label>
          <label>Date<input name="date" type="date" min={new Date().toISOString().slice(0, 10)} value={form.date} onChange={updateField} required /></label>
          <label>Time slot
            <select name="timeSlot" value={form.timeSlot} onChange={updateField} required>
              <option value="">Select a time</option>
              {timeSlots.map((slot) => <option key={slot} value={slot}>{slot}</option>)}
            </select>
          </label>
          <label>Visit type
            <select name="visitType" value={form.visitType} onChange={updateField}>
              <option value="in-person">In-person</option>
              <option value="video">Video</option>
            </select>
          </label>
          <p className="fee">Payable fee: {payableFee === null ? '₹—' : `₹${payableFee}`}</p>
          {error && <p className="error-message" role="alert">{error}</p>}
          {result && <p className="success-message" role="status">{result}</p>}
          <button>Book appointment</button>
        </form>
      )}
      {!loading && error && doctors.length === 0 && <p className="error-message" role="alert">{error}</p>}
    </section>
  );
}
