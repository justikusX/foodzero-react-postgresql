// Проверки форм. Файл без JSX и зависимостей: его используют и браузер, и сервер (server/routes).

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const PHONE_RE = /^[+\d\s()-]{6,30}$/;

export function validateRegistration({ name, email, password, password2 }) {
  const errors = [];
  if (!name || name.length > 100) errors.push('Укажите имя');
  if (!EMAIL_RE.test(email) || email.length > 254) errors.push('Укажите корректный email');
  if (password.length < 8) errors.push('Пароль — минимум 8 символов');
  else if (password.length > 72) errors.push('Пароль — не длиннее 72 символов');
  if (password !== password2) errors.push('Пароли не совпадают');
  return errors;
}

export function validateReservation({ name, email, phone, guests, reservedAt, comment }) {
  const errors = [];
  if (!name || name.length > 100) errors.push('Укажите имя');
  if (!EMAIL_RE.test(email) || email.length > 254) errors.push('Укажите корректный email');
  if (!PHONE_RE.test(phone)) errors.push('Укажите корректный телефон');
  if (!Number.isInteger(guests) || guests < 1 || guests > 20) errors.push('Гостей: от 1 до 20');
  if (!(reservedAt instanceof Date) || Number.isNaN(reservedAt.getTime())) errors.push('Укажите дату и время');
  else if (reservedAt < new Date()) errors.push('Дата должна быть в будущем');
  if (comment.length > 500) errors.push('Комментарий до 500 символов');
  return errors;
}
