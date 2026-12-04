import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../context/AuthContext';

const EMPTY = {
  name: '', email: '', phone: '', password: '',
  gender: '', dob: '', address: '', bloodGroup: '', emergencyContact: '', medicalConditions: '',
  languages: '', transport: '', medicalTraining: '',
};

export default function Auth() {
  const [role, setRole] = useState('user');
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const label = role === 'volunteer' ? 'Volunteer' : 'User';
  const signup = mode === 'signup';

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const input = (name, placeholder, type = 'text', required = false) => (
    <input name={name} type={type} placeholder={placeholder} value={form[name]} onChange={change} required={required} />
  );

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const url = signup ? '/auth/register' : '/auth/login';
      const { data } = await api.post(url, { ...form, role });
      login(data.token, data.user);
      navigate(role === 'volunteer' ? '/volunteer' : '/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth">
        <div className="seg">
          <button type="button" className={role === 'user' ? 'on' : ''} onClick={() => setRole('user')}>User</button>
          <button type="button" className={role === 'volunteer' ? 'on' : ''} onClick={() => setRole('volunteer')}>Volunteer</button>
        </div>

        <div className="art">🆘</div>
        <h1>{signup ? 'SIGN UP PAGE' : 'LOGIN PAGE'}</h1>

        <form onSubmit={submit}>
          {signup && (
            <>
              {input('name', `${label} full name`, 'text', true)}
              {input('phone', `${label} number`, 'tel', true)}
            </>
          )}
          {input('email', `${label} Email`, 'email', true)}
          {input('password', `${label} Password`, 'password', true)}

          {signup && role === 'user' && (
            <>
              <p className="small">Medical details (shared only with the volunteer who helps you)</p>
              <select name="gender" value={form.gender} onChange={change}>
                <option value="">Gender</option>
                <option>Female</option><option>Male</option><option>Other</option>
              </select>
              <input name="dob" type="date" value={form.dob} onChange={change} title="Date of birth" />
              {input('address', 'Address')}
              <select name="bloodGroup" value={form.bloodGroup} onChange={change}>
                <option value="">Blood group</option>
                {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((b) => <option key={b}>{b}</option>)}
              </select>
              {input('emergencyContact', 'Emergency contact (family / friend number)', 'tel')}
              {input('medicalConditions', 'Existing medical conditions (e.g. diabetes)')}
            </>
          )}

          {signup && role === 'volunteer' && (
            <>
              <p className="small">Volunteer details</p>
              {input('languages', 'Languages spoken (e.g. Kannada, Hindi)')}
              <select name="transport" value={form.transport} onChange={change}>
                <option value="">Mode of transport</option>
                <option>Bike</option><option>Car</option><option>On foot</option><option>None</option>
              </select>
              {input('medicalTraining', 'Medical training / certification (optional)')}
            </>
          )}

          {error && <p className="error">{error}</p>}
          <button className="big" disabled={loading}>
            {loading ? 'Please wait...' : signup ? 'Sign up' : 'Log in'}
          </button>
        </form>

        <p className="center">
          {signup ? 'Already registered ? ' : 'Create an account ? '}
          <button className="link" onClick={() => { setMode(signup ? 'login' : 'signup'); setError(''); }}>
            {signup ? 'Log in' : 'Sign up'}
          </button>
        </p>
      </div>
    </div>
  );
}