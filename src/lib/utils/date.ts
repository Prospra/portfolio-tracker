export function formatRelativeDateLabel(isoDate: string) {
  const value = new Date(isoDate);

  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(value);
}
