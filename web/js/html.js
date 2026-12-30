// html.js — small helpers for making HTML.
export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
/** A number in Persian digits, without separators. */
export const num = (n) => n.toLocaleString("fa", { useGrouping: false });
/** The number that a reader has typed, also in Persian or Arabic digits; NaN when it is none. */
export const numberIn = (text) => (text.trim() ? Number(text.replace(/[۰-۹٠-٩]/g, (d) => d.charCodeAt(0) & 15)) : NaN);
