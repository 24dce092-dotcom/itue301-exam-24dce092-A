import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiRequest } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function LoginPage() {
  const [isRegistering, setIsRegistering] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  function updateField(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (isRegistering) {
        await apiRequest('/auth/register', {
          method: 'POST',
          body: JSON.stringify({
            name: form.name,
            email: form.email,
            password: form.password,
            phone: form.phone,
          }),
        });
      }
      const result = await apiRequest('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email: form.email, password: form.password }),
      });
      login(result.user, result.token);
      navigate(result.user.role === 'doctor' ? '/doctor' : '/my-appointments');
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="form-panel">
      <h1>{isRegistering ? 'Create patient account' : 'Log in to MediSlot'}</h1>
      <form onSubmit={handleSubmit}>
        {isRegistering && (
          <>
            <label>Name<input name="name" value={form.name} onChange={updateField} required /></label>
            <label>Phone<input name="phone" inputMode="numeric" pattern="[0-9]{10}" value={form.phone} onChange={updateField} required /></label>
          </>
        )}
        <label>Email<input name="email" type="email" value={form.email} onChange={updateField} required /></label>
        <label>Password<input name="password" type="password" minLength="6" value={form.password} onChange={updateField} required /></label>
        {error && <p className="error-message" role="alert">{error}</p>}
        <button disabled={loading}>{loading ? 'Please wait…' : isRegistering ? 'Register and log in' : 'Log in'}</button>
      </form>
      <button className="text-button" onClick={() => { setIsRegistering(!isRegistering); setError(''); }}>
        {isRegistering ? 'Already registered? Log in' : 'New patient? Create an account'}
      </button>
    </section>
  );
}
