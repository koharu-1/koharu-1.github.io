export function normalizeContentDate(date: Date) {
  return new Date(
    date.getUTCFullYear(),
    date.getUTCMonth(),
    date.getUTCDate(),
    12
  );
}

export function formatContentDate(
  date: Date,
  options?: Intl.DateTimeFormatOptions
) {
  return normalizeContentDate(date).toLocaleDateString("zh-CN", options);
}
