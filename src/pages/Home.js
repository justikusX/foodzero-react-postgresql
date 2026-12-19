import { Link } from 'react-router-dom';
import DishCard from '../components/DishCard.js';
import Status from '../components/Status.js';
import { api } from '../lib/api.js';
import { useApi } from '../lib/useApi.js';

const FEATURES = [
  { icon: '🌿', title: 'Fresh ingredients', text: 'Delivered every morning from farms around the city.' },
  { icon: '👨‍🍳', title: 'Expert chefs', text: 'A team with Michelin-restaurant experience.' },
  { icon: '🥗', title: 'Balanced menu', text: 'Every dish designed together with nutritionists.' },
];

export default function Home() {
  const { data: featured, loading, error } = useApi(() => api.featured(4));

  return (
    <>
      <section className="hero">
        <div className="container hero-grid">
          <div className="hero-text">
            <h1>Healthy Eating is important part of lifestyle</h1>
            <p>Fresh, seasonal and honest food. We cook every dish from local farm ingredients so you can enjoy flavour without compromise.</p>
            <div className="hero-actions">
              <Link to="/reservation" className="btn btn-light">Book a table</Link>
              <Link to="/menu" className="btn btn-outline">See the menu</Link>
            </div>
          </div>
          <div className="hero-img">
            <img src="https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=900&q=80" alt="Healthy bowl" />
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container split">
          <div className="split-img">
            <img src="https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=900&q=80" alt="Restaurant interior" />
          </div>
          <div>
            <p className="eyebrow">Our story</p>
            <h2>Start to plan your diet today</h2>
            <p className="muted">FoodZero was born from a simple idea: great food should make you feel good. Our chefs work with nutritionists to balance taste and health in every plate.</p>
            <ul className="facts">
              <li><strong>20+</strong><span>years of experience</span></li>
              <li><strong>45</strong><span>seasonal dishes</span></li>
              <li><strong>12k</strong><span>happy guests</span></li>
            </ul>
            <Link to="/about" className="btn btn-dark">Read more</Link>
          </div>
        </div>
      </section>

      <section className="section section-cream">
        <div className="container">
          <div className="section-head">
            <p className="eyebrow">Chef recommends</p>
            <h2>Our popular dishes</h2>
          </div>
          <Status loading={loading} error={error} />
          {featured && (
            <div className="dish-grid">
              {featured.map((item) => <DishCard key={item.id} item={item} />)}
            </div>
          )}
          <div className="center"><Link to="/menu" className="btn btn-dark">View full menu</Link></div>
        </div>
      </section>

      <section className="section">
        <div className="container features">
          {FEATURES.map((f) => (
            <div className="feature" key={f.title}>
              <div className="feature-icon">{f.icon}</div>
              <h3>{f.title}</h3>
              <p className="muted">{f.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="quote">
        <div className="container">
          <blockquote>“The best salads in town — light, fresh and genuinely filling. FoodZero is our go-to place for weekday lunch.”</blockquote>
          <p className="quote-author">— Jenny W., regular guest</p>
        </div>
      </section>

      <section className="cta">
        <div className="container cta-inner">
          <h2>Want to taste it? Reserve your table now</h2>
          <Link to="/reservation" className="btn btn-light">Book a table</Link>
        </div>
      </section>
    </>
  );
}
