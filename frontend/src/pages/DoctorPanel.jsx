import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiRequest } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';

const nextStatus = {
  booked: 'checked-in',
  'checked-in': 'in-consultation',
  'in-consultation': 'completed',
};

function formatDate(value) {
  const date = new Date(value);
  return `${String(date.getUTCDate()).padStart(2, '0')}/${String(date.getUTCMonth() + 1).padStart(2, '0')}/${date.getUTCFullYear()}`;
}

export default function DoctorPanel() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatingId, setUpdatingId] = useState('');

  useEffect(() => {
    let active = true;
    apiRequest('/appointments/doctor', { token })
      .then((data) => { if (active) setAppointments(data.appointments); })
      .catch((requestError) => {
        if (requestError.status === 401) {
          logout();
          navigate('/', { replace: true });
        } else if (active) {
          setError(requestError.message);
        }
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [token, logout, navigate]);

  async function advanceStatus(appointment) {
    setError('');
    setUpdatingId(appointment._id);
    try {
      const data = await apiRequest(`/appointments/${appointment._id}/status`, {
        method: 'PATCH',
        token,
        body: JSON.stringify({ status: nextStatus[appointment.status] }),
      });
      setAppointments((current) => current.map((item) =>
        item._id === data.appointment._id ? data.appointment : item));
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setUpdatingId('');
    }
  }

  return (
    <section>
      <h1>Doctor panel</h1>
      <h2>Booked appointments</h2>
      {loading && <p role="status">Loading appointments…</p>}
      {error && <p className="error-message" role="alert">{error}</p>}
      {!loading && !error && appointments.length === 0 && <p>No appointments have been booked for your profile yet.</p>}
      <div className="appointment-list">
        {appointments.map((appointment) => (
          <article className="appointment-card" key={appointment._id}>
            <div className="card-heading">
              <h3>{appointment.patientId?.name || 'Patient'}</h3>
              <span className={`status-badge ${appointment.status === 'completed' ? 'green' : 'blue'}`}>
                {appointment.status}
              </span>
            </div>
            <p><strong>Appointment:</strong> {appointment.appointmentNo}</p>
            <p><strong>Patient phone:</strong> {appointment.patientId?.phone || 'Not provided'}</p>
            <p><strong>Date:</strong> {formatDate(appointment.date)}</p>
            <p><strong>Time:</strong> {appointment.timeSlot}</p>
            <p><strong>Visit:</strong> {appointment.visitType}</p>
            <p><strong>Fee:</strong> ₹{appointment.fee}</p>
            {nextStatus[appointment.status] && (
              <button
                disabled={updatingId === appointment._id}
                onClick={() => advanceStatus(appointment)}
              >
                {updatingId === appointment._id ? 'Updating…' : `Mark ${nextStatus[appointment.status]}`}
              </button>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}
