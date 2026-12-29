const test = require("node:test");
const assert = require("node:assert/strict");
const { alphabetFor, transform, letters } = require("./caesar");
const abc = alphabetFor(letters);

test("classic shift preserves case, punctuation and line breaks", () => {
  assert.equal(transform("Hello, Z!\n9", abc, 3), "Khoor, C!\n9");
  assert.equal(transform("KHOOR", abc, -3), "HELLO");
});

test("forward and reverse shifts cancel across the entire alphabet", () => {
  const text = letters + letters.toUpperCase() + " 42 👋";
  for (let key = -100; key <= 100; key++) {
    assert.equal(transform(transform(text, abc, key), abc, -key), text);
  }
});

test("custom alphabets wrap at their own length", () => {
  assert.equal(transform("901", alphabetFor("0123456789"), 1), "012");
  assert.equal(transform("z9", alphabetFor(letters + "0123456789"), 1), "0a");
  assert.equal(transform("🎧🎵", alphabetFor("🎧🎵"), 1), "🎵🎧");
});

test("optional formatting", () => {
  assert.equal(transform("Hi! 42", abc, 1, "Lowercase", true), "ij ");
  assert.equal(transform("Hi! 42", abc, 1, "Uppercase"), "IJ! 42");
});

test("invalid alphabets are rejected", () => {
  for (const value of ["", "a", "aA", "a b", "aß"]) assert.throws(() => alphabetFor(value));
});
