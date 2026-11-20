export function timeLeftToMidnight(now = new Date()): string {
  const midnight = new Date(now);
  midnight.setHours(24, 0, 0, 0);

  const minutes = Math.ceil((midnight.getTime() - now.getTime()) / 60000);
  if (minutes >= 60) return `${Math.floor(minutes / 60)}h`; // 5h 40m shows as "5h"
  return `${minutes}m`;
}

export function formatTime(seconds: number) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  if (h > 0) return `${h}h ${m}m`;
  if (m > 0) return `${m}m`;
  return seconds > 0 ? "<1m" : "0m";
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

export function greetingFor(date: Date) {
  const hour = date.getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}
