// Progress is stored in the player's own browser. No database, no accounts.
const KEY = 'josh-lost-again:v1';

function read() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || { levels: {} };
  } catch {
    return { levels: {} };
  }
}

function write(data) {
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch {
    // Private browsing etc. Progress just won't persist.
  }
}

export function getLevelRecord(levelId) {
  return read().levels[levelId] || null;
}

/** Saves a result if it beats the existing one. Returns { newBestStars, newBestTime }. */
export function saveResult(levelId, stars, timeMs) {
  const data = read();
  const prev = data.levels[levelId];
  const newBestStars = !prev || stars > prev.stars;
  const newBestTime = !prev || timeMs < prev.bestTime;
  data.levels[levelId] = {
    stars: Math.max(stars, prev?.stars ?? 0),
    bestTime: Math.min(timeMs, prev?.bestTime ?? Infinity),
  };
  write(data);
  return { newBestStars, newBestTime };
}
