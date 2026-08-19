export function todayISO(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function dayNumber(createdAt: string, date = new Date()) {
  const start = new Date(createdAt);
  start.setHours(0, 0, 0, 0);
  const now = new Date(date);
  now.setHours(0, 0, 0, 0);
  return Math.max(1, Math.floor((now.getTime() - start.getTime()) / 86_400_000) + 1);
}

export function xpToLevel(totalXp: number) {
  let level = 1;
  let need = 700;
  let remaining = Math.max(0, totalXp);
  while (remaining >= need) {
    remaining -= need;
    level += 1;
    need = Math.round(need * 1.15);
  }
  return { level, xp: remaining, xpToNext: need, totalXp };
}

export function yesterdayISO(date = new Date()) {
  const copy = new Date(date);
  copy.setDate(copy.getDate() - 1);
  return todayISO(copy);
}

export function totalXpForLevel(level: number, remainder: number) {
  let need = 700;
  let spent = 0;
  for (let i = 1; i < level; i += 1) {
    spent += need;
    need = Math.round(need * 1.15);
  }
  return spent + remainder;
}
