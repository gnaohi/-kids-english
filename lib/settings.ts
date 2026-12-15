const KEY = 'ke-muted';
let muted = false;
let loaded = false;

export function isMuted() {
  if (!loaded && typeof window !== 'undefined') {
    muted = localStorage.getItem(KEY) === '1';
    loaded = true;
  }
  return muted;
}

export function setMuted(v: boolean) {
  muted = v;
  loaded = true;
  localStorage.setItem(KEY, v ? '1' : '0');
  if (v && 'speechSynthesis' in window) window.speechSynthesis.cancel();
}
