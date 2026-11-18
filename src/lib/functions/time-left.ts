export function timeLeftToMidnight(now = new Date()): string {
  const midnight = new Date(now);
  midnight.setHours(24, 0, 0, 0);

  const minutes = Math.ceil((midnight.getTime() - now.getTime()) / 60000);
  if (minutes >= 60) return `${Math.floor(minutes / 60)}h`; // 5h 40m shows as "5h"
  return `${minutes}m`;
}
