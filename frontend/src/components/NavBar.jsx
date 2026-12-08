import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function NavBar() {
  const { token, role, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/');
  }

  return (
    <nav className="navbar">
      <Link className="brand" to="/">MediSlot</Link>
      {token && (
        <div className="nav-links">
          {role === 'doctor' ? (
            <Link to="/doctor">Doctor panel</Link>
          ) : (
            <>
              <Link to="/book">Book appointment</Link>
              <Link to="/my-appointments">My appointments</Link>
            </>
          )}
          <button className="link-button" onClick={handleLogout}>Log out</button>
        </div>
      )}
    </nav>
  );
}
