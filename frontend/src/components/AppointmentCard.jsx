const statusColors = {
  booked: 'blue',
  'checked-in': 'teal',
  'in-consultation': 'orange',
  completed: 'green',
  cancelled: 'grey',
};

function formatDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Invalid date';
  return `${String(date.getUTCDate()).padStart(2, '0')}/${String(date.getUTCMonth() + 1).padStart(2, '0')}/${date.getUTCFullYear()}`;
}

export default function AppointmentCard({
  appointmentNo,
  doctorName,
  date,
  timeSlot,
  visitType,
  status,
  fee,
  onCancel,
}) {
  return (
    <article className="appointment-card">
      <div className="card-heading">
        <h3>{doctorName}</h3>
        <span className={`status-badge ${statusColors[status] || 'grey'}`}>{status}</span>
      </div>
      <p><strong>Appointment:</strong> {appointmentNo}</p>
      <p><strong>Date:</strong> {formatDate(date)}</p>
      <p><strong>Time:</strong> {timeSlot}</p>
      <p><strong>Visit:</strong> {visitType} {visitType === 'video' && <span className="video-tag">VIDEO</span>}</p>
      <p><strong>Fee:</strong> ₹{fee}</p>
      {status === 'booked' && (
        <button className="danger-button" onClick={() => onCancel(appointmentNo)}>Cancel</button>
      )}
    </article>
  );
}
