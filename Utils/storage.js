// utils/storage.js

const KEY = "bubblePopStats_v2";

export const loadStats = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY) || "{}");
  } catch {
    return {};
  }
};

export const saveStats = (s) => {
  localStorage.setItem(KEY, JSON.stringify(s));
};
