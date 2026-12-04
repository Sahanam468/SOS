import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import Layout from '../components/Layout';

const USER_FIELDS = [
  ['phone', 'Phone number'], ['address', 'Address'], ['bloodGroup', 'Blood group'],
  ['emergencyContact', 'Emergency contact'], ['medicalConditions', 'Medical conditions'],
];
const VOL_FIELDS = [
  ['languages', 'Languages spoken'], ['transport', 'Mode of transport'], ['medicalTraining', 'Medical training'],
];

export default function Settings() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState({});
  const [pw, setPw] = useState({ current: '', next: '' });
  const [msg, setMsg] = useState('');
  const fields = user.role === 'volunteer' ? [...USER_FIELDS, ...VOL_FIELDS] : USER_FIELDS;

  useEffect(() => {
    api.get('/auth/me').then(({ data }) => setProfile(data)).catch(() => {});
  }, []);

  const saveProfile = async (e) => {
    e.preventDefault();
    try { await api.put('/auth/me', profile); setMsg('✅ Profile saved'); }
    catch (err) { setMsg(err.response?.data?.message || 'Could not save'); }
  };

  const changePassword = async (e) => {
    e.preventDefault();
    try {
      await api.patch('/auth/password', pw);
      setPw({ current: '', next: '' });
      setMsg('✅ Password changed');
    } catch (err) { setMsg(err.response?.data?.message || 'Could not change password'); }
  };

  return (
    <Layout>
      <h2>Settings</h2>
      {msg && <p className="notice">{msg}</p>}

      <form className="card-w" onSubmit={saveProfile}>
        <h3 style={{ marginTop: 0 }}>Edit profile</h3>
        <p className="muted">{profile.name} · {profile.email}</p>
        {fields.map(([key, label]) => (
          <div key={key}>
            <label className="muted">{label}</label>
            <input className="f" value={profile[key] || ''} onChange={(e) => setProfile({ ...profile, [key]: e.target.value })} />
          </div>
        ))}
        <div className="pills" style={{ justifyContent: 'flex-start' }}><button className="pill">Save profile</button></div>
      </form>

      <form className="card-w" onSubmit={changePassword}>
        <h3 style={{ marginTop: 0 }}>Security · change password</h3>
        <input className="f" type="password" placeholder="Current password" value={pw.current} onChange={(e) => setPw({ ...pw, current: e.target.value })} required />
        <input className="f" type="password" placeholder="New password (min 6 characters)" value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} required />
        <div className="pills" style={{ justifyContent: 'flex-start' }}><button className="pill">Change password</button></div>
      </form>

      <div className="card-w">
        <h3 style={{ marginTop: 0 }}>More</h3>
        <div className="pills" style={{ justifyContent: 'flex-start', margin: 0 }}>
          <button className="pill light" onClick={() => navigate(user.role === 'volunteer' ? '/volunteer' : '/dashboard')}>← Back to home</button>
          <button className="pill light" onClick={() => navigate('/feedback')}>Give feedback</button>
          <button className="pill red" onClick={logout}>Sign out</button>
        </div>
      </div>
    </Layout>
  );
}