import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import Layout from '../components/Layout';

export default function Feedback() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState('thanks'); // thanks -> form -> done
  const [rating, setRating] = useState(0);
  const [note, setNote] = useState('');
  const [err, setErr] = useState('');
  const home = () => navigate(user.role === 'volunteer' ? '/volunteer' : '/dashboard');

  const submit = async () => {
    if (!rating) return setErr('Please choose a rating');
    try {
      await api.post('/feedback', { rating, note });
      setStep('done');
    } catch (e) { setErr(e.response?.data?.message || 'Could not send feedback'); }
  };

  return (
    <Layout>
      <div className="card-w center-box">
        {step === 'thanks' && (
          <>
            <div style={{ fontSize: 64 }}>💙</div>
            <h2>Your experience matters!</h2>
            <p className="muted">Thank you for using HelpLink. Please take a moment to give us your feedback.</p>
            <div className="pills">
              <button className="pill" onClick={() => setStep('form')}>Give Feedback</button>
              <button className="pill light" onClick={home}>No, Thanks</button>
            </div>
          </>
        )}
        {step === 'form' && (
          <>
            <h2>Help us enhance HelpLink!</h2>
            <p className="muted">Rate your experience and let us know how we can improve.</p>
            <div className="stars">
              {[1, 2, 3, 4, 5].map((n) => (
                <button key={n} type="button" className={n <= rating ? 'on' : ''} onClick={() => setRating(n)}>⭐</button>
              ))}
            </div>
            <textarea className="f" placeholder="Write your note" value={note} onChange={(e) => setNote(e.target.value)} />
            {err && <p className="error">{err}</p>}
            <div className="pills"><button className="pill" onClick={submit}>Submit</button></div>
          </>
        )}
        {step === 'done' && (
          <>
            <div style={{ fontSize: 64 }}>✅</div>
            <h2>Thank you!</h2>
            <p className="muted">Your feedback was sent.</p>
            <div className="pills"><button className="pill" onClick={home}>Go back to home page</button></div>
          </>
        )}
      </div>
    </Layout>
  );
}