export function greetingFor(date: Date) {
  const hour = date.getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

// "5d left", "13h 45m", "12m" until a reset time
export function timeLeft(endsAt: string, now = Date.now()) {
  const minutes = Math.max(
    0,
    Math.floor((new Date(endsAt).getTime() - now) / 60000),
  );
  const days = Math.floor(minutes / 1440);
  const hours = Math.floor((minutes % 1440) / 60);
  if (days > 0) return `${days}d ${hours}h`;
  if (hours > 0) return `${hours}h ${minutes % 60}m`;
  return `${minutes}m`;
}
