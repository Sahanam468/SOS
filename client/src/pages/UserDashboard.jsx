import { useEffect, useState, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import useRealtime from '../useRealtime';
import Layout from '../components/Layout';

// Set to true after you add photos to client/public/cats/ (see section 3)
const USE_PHOTOS = false;

const CATS = [
  { name: 'Consultation', ico: '🩺', c: '#5f9ea0', img: '/cats/consultation.png' },
  { name: 'Stroke', ico: '🧠', c: '#7a8fa6', img: '/cats/stroke.png' },
  { name: 'Skin conditions', ico: '🧴', c: '#9a7b6b', img: '/cats/skin.png' },
  { name: 'Emergency', ico: '🚨', c: '#d62839', img: '/cats/emergency.png' },
  { name: 'Breathing problem', ico: '🫁', c: '#6f7f8f', img: '/cats/breathing.png' },
  { name: 'Heart disease', ico: '❤️', c: '#4f7fb8', img: '/cats/heart.png' },
  { name: 'Diabetes', ico: '🩸', c: '#1f9c8b', img: '/cats/diabetes.png' },
  { name: 'Bleeding', ico: '🩹', c: '#b5445a', img: '/cats/bleeding.png' },
  { name: 'Arthritis', ico: '🦴', c: '#c9774f', img: '/cats/arthritis.png' },
  { name: 'Other', ico: '➕', c: '#55a8d6', img: '/cats/other.png' },
];
const STEPS = ['pending', 'accepted', 'on_the_way', 'arrived', 'completed'];
const LABELS = { pending: 'Waiting', accepted: 'Accepted', on_the_way: 'On the way', arrived: 'Arrived', completed: 'Completed', cancelled: 'Cancelled' };
const isActive = (r) => !['completed', 'cancelled'].includes(r.status);

const tileBg = (c) => {
  const grad = `linear-gradient(160deg, ${c.c}, ${c.c}cc)`;
  return USE_PHOTOS
    ? `linear-gradient(rgba(0,0,0,.25), rgba(0,0,0,.35)), url(${c.img}) center/cover, ${grad}`
    : grad;
};

export default function UserDashboard() {
  const navigate = useNavigate();
  const [requests, setRequests] = useState([]);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState({ description: '', address: '' });
  const [coords, setCoords] = useState(null);
  const [locMsg, setLocMsg] = useState('');
  const [msg, setMsg] = useState('');
  const [tab, setTab] = useState('active');
  const prev = useRef({});

  const load = useCallback(async () => {
    try {
      const { data } = await api.get('/help/requests?mine=true');
      setRequests(data);
    } catch { /* handled by interceptor */ }
  }, []);

  // Instant updates via socket, plus a slow poll as a safety net
  useRealtime(load);
  useEffect(() => {
    const first = setTimeout(load, 0);
    const timer = setInterval(load, 30000);
    return () => { clearTimeout(first); clearInterval(timer); };
  }, [load]);

  // When a request becomes "completed", ask for feedback
  useEffect(() => {
    requests.forEach((r) => {
      const was = prev.current[r._id];
      if (was && was !== 'completed' && r.status === 'completed') navigate('/feedback');
      prev.current[r._id] = r.status;
    });
  }, [requests, navigate]);

  const getLocation = () => {
    if (!navigator.geolocation) return setLocMsg('Location not supported on this device');
    setLocMsg('Getting location...');
    navigator.geolocation.getCurrentPosition(
      (p) => { setCoords({ lat: p.coords.latitude, lng: p.coords.longitude }); setLocMsg('✅ Location captured'); },
      () => setLocMsg('❌ Please allow location access'),
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const close = () => { setSelected(null); setForm({ description: '', address: '' }); setLocMsg(''); };

  const send = async (e) => {
    e.preventDefault();
    if (!coords) return setLocMsg('Please share your location first');
    try {
      await api.post('/help/request', {
        emergencyType: selected.name,
        description: form.description,
        location: { ...coords, address: form.address },
      });
      setMsg(`✅ ${selected.name} request sent. Volunteers can now see it.`);
      close();
      setTab('active');
      load();
    } catch (err) { setLocMsg(err.response?.data?.message || 'Could not send request'); }
  };

  const cancel = async (id) => { await api.patch(`/help/update/${id}`, { status: 'cancelled' }); load(); };
  const remove = async (id) => { await api.delete(`/help/${id}`); load(); };

  const cats = CATS.filter((c) => c.name.toLowerCase().includes(search.toLowerCase()));
  const active = requests.filter(isActive);
  const history = requests.filter((r) => !isActive(r));
  const list = tab === 'active' ? active : history;
  const assigned = active.find((r) => r.volunteer);

  return (
    <Layout search={search} onSearch={setSearch} placeholder="Search category">
      {msg && <p className="notice">{msg}</p>}

      {assigned && (
        <div className="banner">
          <div className="avatar">{assigned.volunteer.name[0]}</div>
          <div>
            {assigned.volunteer.name} has accepted your request ({assigned.emergencyType}) and is{' '}
            {assigned.status === 'arrived' ? 'here' : 'on the way'}
            <div className="muted"><a href={`tel:${assigned.volunteer.phone}`}>📞 {assigned.volunteer.phone}</a></div>
          </div>
        </div>
      )}

      <h2>Categories</h2>
      <div className="cats">
        {cats.map((c) => (
          <button key={c.name} className="cat" style={{ background: tileBg(c) }} onClick={() => setSelected(c)}>
            {!USE_PHOTOS && <span className="ico">{c.ico}</span>}
            <span style={{ marginTop: USE_PHOTOS ? 'auto' : 0 }}>{c.name}</span>
          </button>
        ))}
      </div>

      <div className="pills">
        <a className="pill" href="https://www.google.com/maps/search/hospitals+near+me" target="_blank" rel="noreferrer">Nearest hospital</a>
        <button className="pill" onClick={() => document.getElementById('mine').scrollIntoView({ behavior: 'smooth' })}>Urgent help requests</button>
        <a className="pill red" href="tel:112">📞 Call 112</a>
      </div>

      <h2 id="mine">My requests</h2>
      <div className="tabs">
        <button className={tab === 'active' ? 'on' : ''} onClick={() => setTab('active')}>Active ({active.length})</button>
        <button className={tab === 'history' ? 'on' : ''} onClick={() => setTab('history')}>History ({history.length})</button>
      </div>
      {list.length === 0 && <div className="empty">{tab === 'active' ? 'No active requests. Tap a category above to ask for help.' : 'No past requests yet.'}</div>}
      <div className="rows">
        {list.map((r) => {
          const idx = STEPS.indexOf(r.status);
          return (
            <div className="row-card" key={r._id} style={{ display: 'block' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                <strong>{r.emergencyType}</strong>
                <span className={`badge ${r.status}`}>{LABELS[r.status]}</span>
              </div>
              {r.description && <p className="muted">{r.description}</p>}
              {r.status !== 'cancelled' && (
                <div className="steps">
                  {STEPS.map((s, i) => (
                    <div key={s} className={`step ${i <= idx ? 'done' : ''}`}><span className="dot" />{LABELS[s]}</div>
                  ))}
                </div>
              )}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <small className="muted">{new Date(r.createdAt).toLocaleString()}</small>
                <span>
                  {r.status === 'completed' && <button className="link" onClick={() => navigate('/feedback')}>Give feedback </button>}
                  {isActive(r)
                    ? <button className="link" onClick={() => cancel(r._id)}>Cancel</button>
                    : <button className="link" onClick={() => remove(r._id)}>Delete</button>}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {selected && (
        <div className="overlay" onClick={close}>
          <form className="sheet" onClick={(e) => e.stopPropagation()} onSubmit={send}>
            <h3>{selected.ico} {selected.name}</h3>
            <textarea className="f" placeholder="What happened? (optional)" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            <input className="f" placeholder="Village / landmark (optional)" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
            <button type="button" className="pill light" onClick={getLocation}>📍 Share my location</button>
            {locMsg && <p className="muted">{locMsg}</p>}
            <div className="pills" style={{ marginBottom: 0 }}>
              <button type="button" className="pill light" onClick={close}>Cancel</button>
              <button className="pill red">🆘 Send SOS</button>
            </div>
          </form>
        </div>
      )}
    </Layout>
  );
}