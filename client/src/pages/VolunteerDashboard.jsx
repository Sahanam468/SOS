import { useEffect, useState, useCallback } from 'react';
import api from '../api';
import useRealtime from '../useRealtime';
import { useAuth } from '../context/AuthContext';
import Layout from '../components/Layout';

const NEXT = {
  accepted: { status: 'on_the_way', label: "I'm on the way" },
  on_the_way: { status: 'arrived', label: "I've arrived" },
  arrived: { status: 'completed', label: 'Mark completed' },
};

const age = (dob) => {
  if (!dob) return null;
  const d = new Date(dob);
  return Math.floor((Date.now() - d.getTime()) / (365.25 * 24 * 3600 * 1000));
};

export default function VolunteerDashboard() {
  const { user } = useAuth();
  const [requests, setRequests] = useState([]);
  const [tab, setTab] = useState('incoming');
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');
  const [available, setAvailable] = useState(true);
  const [patient, setPatient] = useState(null);

  const load = useCallback(async () => {
    try {
      const { data } = await api.get('/help/requests');
      setRequests(data);
    } catch { /* handled by interceptor */ }
  }, []);

  useRealtime(load);
  useEffect(() => {
    const first = setTimeout(load, 0);
    const timer = setInterval(load, 30000);
    return () => { clearTimeout(first); clearInterval(timer); };
  }, [load]);

  useEffect(() => {
    api.get('/auth/me').then(({ data }) => setAvailable(data.available)).catch(() => {});
  }, []);

  const toggleAvail = async () => {
    const next = !available;
    setAvailable(next);
    try { await api.patch('/auth/availability', { available: next }); }
    catch { setAvailable(!next); }
  };

  const act = async (id, body) => {
    setError('');
    try { await api.patch(`/help/update/${id}`, body); }
    catch (err) { setError(err.response?.data?.message || 'Action failed'); }
    load();
  };

  const openPatient = async (id) => {
    try {
      const { data } = await api.get(`/help/${id}/patient`);
      setPatient(data);
    } catch (err) { setError(err.response?.data?.message || 'Could not load patient info'); }
  };

  const mine = requests.filter((r) => r.volunteer?._id === user.id);
  const incoming = requests.filter((r) => r.status === 'pending');
  const active = mine.filter((r) => !['completed', 'cancelled'].includes(r.status));
  const history = mine.filter((r) => ['completed', 'cancelled'].includes(r.status));
  const q = search.toLowerCase();
  const list = { incoming, active, history }[tab].filter(
    (r) => r.emergencyType.toLowerCase().includes(q) || r.user?.name?.toLowerCase().includes(q)
  );
  const mapsUrl = (r) => `https://www.google.com/maps/dir/?api=1&destination=${r.location.lat},${r.location.lng}`;

  const toggle = (
    <div className={`toggle-av ${available ? 'on' : ''}`} onClick={toggleAvail}>
      <i /> {available ? 'Available' : 'Unavailable'}
    </div>
  );

  return (
    <Layout search={search} onSearch={setSearch} placeholder="Search requests" extra={toggle}>
      {error && <p className="error">{error}</p>}

      <div className="tabs">
        <button className={tab === 'incoming' ? 'on' : ''} onClick={() => setTab('incoming')}>Incoming ({incoming.length})</button>
        <button className={tab === 'active' ? 'on' : ''} onClick={() => setTab('active')}>Active ({active.length})</button>
        <button className={tab === 'history' ? 'on' : ''} onClick={() => setTab('history')}>History ({history.length})</button>
      </div>

      {list.length === 0 && <div className="empty">Nothing here yet. This list updates live.</div>}

      <div className="rows">
        {list.map((r) => (
          <div className="row-card" key={r._id}>
            <div className="avatar">{r.user?.name?.[0]}</div>
            <div className="row-text">
              <b>{r.user?.name}</b> is requesting <b>{r.emergencyType}</b>
              <small>
                📍 {r.location.address || `${r.location.lat.toFixed(4)}, ${r.location.lng.toFixed(4)}`}
                {' · '}{new Date(r.createdAt).toLocaleTimeString()}
                {r.description && <> · {r.description}</>}
              </small>
              {tab !== 'incoming' && <small>📞 <a href={`tel:${r.user?.phone}`}>{r.user?.phone}</a> · <span className={`badge ${r.status}`}>{r.status.replace(/_/g, ' ')}</span></small>}
            </div>

            {tab === 'incoming' && (
              <div className="row-actions">
                <button className="pill" disabled={!available} onClick={() => act(r._id, { action: 'accept' })}>Accept</button>
                <button className="pill" onClick={() => act(r._id, { action: 'decline' })}>Decline</button>
              </div>
            )}
            {tab === 'active' && (
              <div className="row-actions">
                <button className="pill light" onClick={() => openPatient(r._id)}>Patient info</button>
                <a className="pill light" href={mapsUrl(r)} target="_blank" rel="noreferrer">🧭 Navigate</a>
                {NEXT[r.status] && <button className="pill" onClick={() => act(r._id, { status: NEXT[r.status].status })}>{NEXT[r.status].label}</button>}
              </div>
            )}
          </div>
        ))}
      </div>
      {tab === 'incoming' && !available && <p className="muted">You're marked unavailable. Switch to Available (top right) to accept requests.</p>}

      {patient && (
        <div className="overlay" onClick={() => setPatient(null)}>
          <div className="sheet" onClick={(e) => e.stopPropagation()}>
            <h3>Patient request</h3>
            <div className="kv">
              <b>Name</b><span>{patient.patient?.name}</span>
              <b>Gender / age</b><span>{patient.patient?.gender || '—'}{age(patient.patient?.dob) !== null && `, ${age(patient.patient.dob)} yrs`}</span>
              <b>Blood group</b><span>{patient.patient?.bloodGroup || '—'}</span>
              <b>Conditions</b><span>{patient.patient?.medicalConditions || '—'}</span>
              <b>Emergency</b><span>{patient.emergencyType}</span>
              <b>Reason</b><span>{patient.description || '—'}</span>
              <b>Phone</b><span><a href={`tel:${patient.patient?.phone}`}>{patient.patient?.phone}</a></span>
              <b>Family contact</b><span>{patient.patient?.emergencyContact ? <a href={`tel:${patient.patient.emergencyContact}`}>{patient.patient.emergencyContact}</a> : '—'}</span>
            </div>
            <div className="pills" style={{ marginBottom: 0 }}>
              <button className="pill" onClick={() => setPatient(null)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}