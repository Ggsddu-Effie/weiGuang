const STORAGE_KEY = "weiGuang";

const defaultState = () => ({
  userName: null,
  lastSessionDate: null,
  messages: [],
});

export function loadData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : defaultState();
  } catch {
    return defaultState();
  }
}

function saveData(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export function saveMessages(messages) {
  const data = loadData();
  saveData({ ...data, messages });
}

export function saveUserName(name) {
  const data = loadData();
  saveData({ ...data, userName: name });
}

export function updateSessionDate() {
  const data = loadData();
  const today = new Date().toISOString().slice(0, 10);
  saveData({ ...data, lastSessionDate: today });
}

export function isNewDay() {
  const { lastSessionDate } = loadData();
  if (!lastSessionDate) return true;
  const today = new Date().toISOString().slice(0, 10);
  return lastSessionDate !== today;
}
