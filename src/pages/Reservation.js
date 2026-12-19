import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import PageHero from '../components/PageHero.js';
import ErrorList from '../components/ErrorList.js';
import { useAuth } from '../context/AuthContext.js';
import { api } from '../lib/api.js';
import { validateReservation } from '../lib/validation.js';

const GUEST_OPTIONS = Array.from({ length: 10 }, (_, i) => i + 1);

export default function Reservation() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [errors, setErrors] = useState([]);
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: '',
    guests: 2,
    date: '',
    time: '19:00',
    comment: '',
  });

  // Пользователь загружается с сервера асинхронно — подставим имя и email, когда он появится.
  useEffect(() => {
    if (user) setForm((f) => ({ ...f, name: f.name || user.name, email: f.email || user.email }));
  }, [user]);

  const update = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    const clean = {
      name: form.name.trim(),
      email: form.email.trim().toLowerCase(),
      phone: form.phone.trim(),
      guests: Number(form.guests),
      reservedAt: new Date(`${form.date}T${form.time}`),
      comment: form.comment.trim(),
    };
    const errs = validateReservation(clean);
    setErrors(errs);
    if (errs.length) {
      navigate('/reservation', { replace: true }); // убрать прошлое сообщение об успехе
      return;
    }

    setBusy(true);
    try {
      await api.createReservation({ ...clean, reservedAt: clean.reservedAt.toISOString() });
    } catch (err) {
      setErrors(err.errors || [err.message]);
      navigate('/reservation', { replace: true });
      return;
    } finally {
      setBusy(false);
    }

    const flash = { type: 'success', text: 'Столик забронирован! Мы ждём вас.' };
    if (user) {
      navigate('/profile', { state: { flash } });
    } else {
      setForm((f) => ({ ...f, phone: '', date: '', comment: '' }));
      navigate('/reservation', { replace: true, state: { flash } });
    }
  };

  return (
    <>
      <PageHero title="Book a table" subtitle="Reserve your table and we'll have it ready for you" />
      <section className="section">
        <div className="container narrow">
          <ErrorList errors={errors} />
          <form className="form card" onSubmit={handleSubmit} noValidate>
            <div className="form-grid">
              <label>Name
                <input name="name" required maxLength={100} value={form.name} onChange={update('name')} />
              </label>
              <label>Email
                <input name="email" type="email" required value={form.email} onChange={update('email')} />
              </label>
              <label>Phone
                <input name="phone" type="tel" required placeholder="+7 900 000-00-00" value={form.phone} onChange={update('phone')} />
              </label>
              <label>Guests
                <select name="guests" value={form.guests} onChange={update('guests')}>
                  {GUEST_OPTIONS.map((i) => (
                    <option key={i} value={i}>{i} {i === 1 ? 'person' : 'people'}</option>
                  ))}
                </select>
              </label>
              <label>Date
                <input name="date" type="date" required value={form.date} onChange={update('date')} />
              </label>
              <label>Time
                <input name="time" type="time" required value={form.time} onChange={update('time')} />
              </label>
            </div>
            <label>Comment (optional)
              <textarea name="comment" rows={3} maxLength={500} value={form.comment} onChange={update('comment')} />
            </label>
            <button type="submit" className="btn btn-dark btn-block" disabled={busy}>Book now</button>
            {!user && (
              <p className="muted small center">
                <Link to="/login">Log in</Link> to see all your reservations in your account.
              </p>
            )}
          </form>
        </div>
      </section>
    </>
  );
}
