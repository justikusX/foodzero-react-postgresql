import { formatPrice } from '../lib/format.js';

export default function DishCard({ item }) {
  return (
    <article className="dish-card">
      <div className="dish-img" style={{ backgroundImage: `url('${item.imageUrl}')` }} />
      <div className="dish-body">
        <div className="dish-head">
          <h3>{item.name}</h3>
          <span className="price">{formatPrice(item.price)}</span>
        </div>
        <p className="muted">{item.description}</p>
      </div>
    </article>
  );
}
