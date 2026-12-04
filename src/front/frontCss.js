/*
 * The plain front page's entire stylesheet.
 *
 * It is a string (not a .css file) because the same rules are embedded into an
 * SVG snapshot of the page when a link is clicked: the snapshot becomes the
 * paper that wraps into the sphere, so it has to match the live page exactly.
 * That is also why every element's margin/padding/size is set explicitly here:
 * Tailwind's preflight applies to the live page but not inside the snapshot.
 * Keep it XML-safe: no ampersands or angle brackets.
 */
export const FRONT_CSS = `
.bh{display:block;box-sizing:border-box;min-height:100vh;margin:0;padding:40px 20px 56px;background:#ffffff;color:#000000;font-family:"Times New Roman",Times,serif;font-size:16px;line-height:1.3;font-weight:400;text-align:left;-webkit-font-smoothing:antialiased}
.bh *{box-sizing:border-box;border:0 solid #000000}
.bh .bh-page{display:block;max-width:760px;margin:0 auto;padding:0}
.bh h1{display:block;margin:0 0 6px;padding:0;font-family:inherit;font-size:32px;line-height:1.15;font-weight:700;letter-spacing:0;text-align:center}
.bh p{display:block;margin:0;padding:0}
.bh .bh-addr{text-align:center;font-size:16px;line-height:1.35}
.bh .bh-msg{margin:26px 0 0;text-align:center;font-size:18px}
.bh .bh-cols{display:grid;grid-template-columns:repeat(2,max-content);justify-content:center;column-gap:72px;row-gap:0;margin:30px 0 0;padding:0}
.bh ul{display:block;list-style:disc outside;margin:0;padding:0 0 0 22px}
.bh li{display:list-item;margin:0 0 15px;padding:0}
.bh a{color:#0000ee;text-decoration:underline;background:none;font-weight:inherit;cursor:pointer}
.bh a.bh-went{color:#551a8b}
.bh hr{display:block;height:0;margin:30px 0 22px;padding:0;border:0;border-top:1px solid #8c8c8c}
.bh .bh-fine{margin:0 0 12px;font-size:14px;line-height:1.4}
@media (max-width:560px){.bh .bh-cols{grid-template-columns:minmax(0,1fr);justify-content:start}.bh h1{font-size:28px}}
`
