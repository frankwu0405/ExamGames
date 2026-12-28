// Pictures for Old Quill's papers and scrolls, taken from Lemon's own class review files (Frank, 27 Dec: "if there's existing
// images in the review files, you could just use them"). Small copies (300 px webp) are in source/dino-desert/pics/, copied next to
// the desert page by the build, and load only when a paper or scroll shows them. Watermarked stock pictures were left out.
// If a picture fails to load, the paper shows the emoji instead.
export const PICS = new Set(["advice", "baboon", "bat", "blue-tang", "bowstring", "butter", "carrots", "coyote", "dolphin", "duck", "earthworm", "elephant", "footsteps", "fox", "fraction", "frog", "gorilla", "grasshopper", "hippo", "ice-cream", "in-a-pond", "in-water", "lounge", "mango", "meat-and-eggs", "milk-and-spinach", "millipede", "monkey", "on-land", "rabbit", "rice-and-corn", "scowled", "seal", "shadow", "snail", "snake", "squirrel", "teeth", "tribe", "tugged", "turtle", "umpire"]);
let BASE = 'pics/';
export const setPicBase = b => { BASE = b; };   // the valley page sets 'desert/pics/'
export const picSrc = k => BASE + k + '.webp';
export const CREDITS = 'Pictures: from Lemon\u2019s class review files (English, Science), for practice at home.';
