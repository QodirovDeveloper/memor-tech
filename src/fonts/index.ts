import localFont from "next/font/local";

// Onest (SIL Open Font License, see OFL.txt). Two files, so nobody loads letters they do not read.
const latin = localFont({
  src: "./onest-latin.woff2",
  variable: "--font-latin",
  weight: "100 900",
  // The fallback comes after the Cyrillic file, otherwise it would draw the Russian letters.
  adjustFontFallback: false,
  declarations: [{ prop: "unicode-range", value: "U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD" }],
});
const cyrillic = localFont({
  src: "./onest-cyrillic.woff2",
  variable: "--font-cyrillic",
  weight: "100 900",
  declarations: [{ prop: "unicode-range", value: "U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116" }],
});

export const fonts = `${latin.variable} ${cyrillic.variable}`;
