export function formatDaysRemaining(days) {
  if (days == null) return null;
  if (days === 0) return "Vence hoy";
  if (days === 1) return "1 día restante";
  return `${days} días restantes`;
}

const MONTHS = [
  "ene", "feb", "mar", "abr", "may", "jun",
  "jul", "ago", "sep", "oct", "nov", "dic",
];

export function formatPublishedDate(isoDate) {
  if (!isoDate) return null;
  const date = new Date(isoDate);
  return `Publicado el ${date.getDate()} ${MONTHS[date.getMonth()]} ${date.getFullYear()}`;
}
