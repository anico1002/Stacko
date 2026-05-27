const PREFIX = 'stacko-';

export function saveBestScore(foodId: string, score: number): void {
  const key = `${PREFIX}best-${foodId}`;
  const current = getBestScore(foodId);
  if (score > current) {
    localStorage.setItem(key, String(score));
  }
}

export function getBestScore(foodId: string): number {
  const key = `${PREFIX}best-${foodId}`;
  return parseInt(localStorage.getItem(key) || '0', 10);
}

export function isUnlocked(foodId: string): boolean {
  if (foodId === 'cake') return true;
  const key = `${PREFIX}unlocked-${foodId}`;
  return localStorage.getItem(key) === '1';
}

export function unlock(foodId: string): void {
  const key = `${PREFIX}unlocked-${foodId}`;
  localStorage.setItem(key, '1');
}

export function getUnlockedFoods(): string[] {
  const ids = ['cake', 'burger', 'icecream'];
  return ids.filter(id => isUnlocked(id));
}
