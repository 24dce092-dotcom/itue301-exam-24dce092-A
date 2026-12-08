import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AppointmentCard from '../components/AppointmentCard.jsx';
import { apiRequest } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function MyAppointmentsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');

  useEffect(() => {
    let active = true;
    async function loadAppointments() {
      try {
        const data = await apiRequest('/appointments/my', { token });
        if (active) setAppointments(data.appointments);
      } catch (requestError) {
        if (requestError.status === 401) {
          logout();
          navigate('/', { replace: true });
        } else if (active) {
          setError('Unable to load your appointments. Please try again.');
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    loadAppointments();
    return () => { active = false; };
  }, [token, logout, navigate]);

  const filteredAppointments = useMemo(
    () => appointments.filter((appointment) =>
      (statusFilter === 'All' || appointment.status === statusFilter)
      && (typeFilter === 'All' || appointment.visitType === typeFilter)),
    [appointments, statusFilter, typeFilter],
  );

  async function cancelAppointment(appointmentNo) {
    setError('');
    try {
      const appointment = appointments.find((item) => item.appointmentNo === appointmentNo);
      const data = await apiRequest(`/appointments/${appointment._id}/cancel`, {
        method: 'PATCH',
        token,
      });
      setAppointments((current) => current.map((item) =>
        item._id === data.appointment._id ? data.appointment : item));
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  if (loading) return <p role="status">Loading your appointments…</p>;
  return (
    <section>
      <h1>My appointments</h1>
      <div className="filters">
        <label>Status
          <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
            {['All', 'booked', 'checked-in', 'in-consultation', 'completed', 'cancelled'].map((status) => <option key={status}>{status}</option>)}
          </select>
        </label>
        <label>Visit type
          <select value={typeFilter} onChange={(event) => setTypeFilter(event.target.value)}>
            {['All', 'in-person', 'video'].map((type) => <option key={type}>{type}</option>)}
          </select>
        </label>
      </div>
      {error && <p className="error-message" role="alert">{error}</p>}
      {filteredAppointments.length === 0 ? <p>No appointments match these filters.</p> : (
        <div className="appointment-list">
          {filteredAppointments.map((appointment) => (
            <AppointmentCard
              key={appointment._id}
              appointmentNo={appointment.appointmentNo}
              doctorName={appointment.doctorId?.name || 'Doctor'}
              date={appointment.date}
              timeSlot={appointment.timeSlot}
              visitType={appointment.visitType}
              status={appointment.status}
              fee={appointment.fee}
              onCancel={cancelAppointment}
            />
          ))}
        </div>
      )}
    </section>
  );
}
