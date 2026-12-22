/** Keyboard rows. A key is its unshifted character, or a name for modifiers. */
export const ROWS: { key: string; units: number }[][] = [
  [..."`1234567890-="].map(letter).concat({ key: "back", units: 2 }),
  [{ key: "tab", units: 1.5 }, ...[..."qwertyuiop[]"].map(letter), { key: "\\", units: 1.5 }],
  [{ key: "caps", units: 1.8 }, ...[..."asdfghjkl;'"].map(letter), { key: "enter", units: 2.3 }],
  [{ key: "shift", units: 2.3 }, ...[..."zxcvbnm,./"].map(letter), { key: "shift", units: 2.8 }],
  [
    { key: "ctrl", units: 1.6 },
    { key: "alt", units: 1.6 },
    { key: " ", units: 8.6 },
    { key: "alt", units: 1.6 },
    { key: "ctrl", units: 1.6 },
  ],
];

function letter(key: string) {
  return { key, units: 1 };
}

/** Which finger presses a key: 1 is the little finger, 4 the index finger. */
const FINGERS = ["`1qaz0-=p[]\\;'/", "2wsx9ol.", "3edc8ik,", "45rtfgvb67yuhjnm"];

export const fingerOf = (key: string): number =>
  FINGERS.findIndex((keys) => keys.includes(key)) + 1;

const SHIFTED = '~!@#$%^&*()_+{}|:"<>?';
const UNSHIFTED = "`1234567890-=[]\\;',./";

/** The key that types a character: "A" is on "a", "?" is on "/". */
export function keyFor(char: string): string {
  const i = SHIFTED.indexOf(char);
  return i >= 0 ? UNSHIFTED[i] : char.toLowerCase();
}

export const keyName = (key: string) => (key === " " ? "space" : key.toUpperCase());
