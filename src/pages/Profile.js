import { Link } from 'react-router-dom';
import Status from '../components/Status.js';
import { useAuth } from '../context/AuthContext.js';
import { api } from '../lib/api.js';
import { useApi } from '../lib/useApi.js';

export default function Profile() {
  const { user } = useAuth();
  const { data: reservations, loading, error } = useApi(api.myReservations, [user.id]);

  return (
    <>
      <section className="page-hero page-hero-sm">
        <div className="container profile-head">
          <div className="avatar avatar-letter">{user.name.charAt(0).toUpperCase()}</div>
          <div>
            <h1>{user.name}</h1>
            <p>{user.email}</p>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="row-between">
            <h2>My reservations</h2>
            <Link to="/reservation" className="btn btn-dark btn-sm">New reservation</Link>
          </div>
          <Status loading={loading} error={error} />
          {!reservations ? null : !reservations.length ? (
            <p className="muted">You have no reservations yet.</p>
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr><th>Date</th><th>Time</th><th>Guests</th><th>Phone</th><th>Comment</th></tr>
                </thead>
                <tbody>
                  {reservations.map((r) => {
                    const d = new Date(r.reservedAt);
                    return (
                      <tr key={r.id}>
                        <td>{d.toLocaleDateString('ru-RU')}</td>
                        <td>{d.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })}</td>
                        <td>{r.guests}</td>
                        <td>{r.phone}</td>
                        <td>{r.comment || '—'}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
