// Состояние загрузки данных с сервера: «загрузка…» или сообщение об ошибке.
export default function Status({ loading, error }) {
  if (error) return <div className="alert" role="alert">{error.message}</div>;
  if (loading) return <p className="muted center">Загрузка…</p>;
  return null;
}
