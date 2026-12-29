# Caesar Cipher Studio

Open `index.html` in a browser. The example starts with “Meet me at midnight.” With the shift set to 3, the first word becomes “Phhw”. Follow M on the outside of the wheel to P on the inside to see why.

Change the shift with the slider or type a number in the middle of the wheel. The ⇅ button moves the result into the editor and switches direction. You can copy the result or save it as a text file.

## Alphabets

The default alphabet wraps from Z to A. Choose **Letters and digits** to put 0 through 9 after Z, or enter your own sequence of 2–40 distinct characters. The length of that sequence sets the modulus.

If you plan to reverse a message, keep the default text options. Removed punctuation is gone for good, and a digit has no way to remember whether it started as an uppercase letter.

Everything runs locally. This is a puzzle tool. Keep private information out of it.

## Tests

Run `node --test` with Node.js 20 or newer. There are no dependencies to install.

MIT license
