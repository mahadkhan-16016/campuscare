// Badge.js - small coloured label for a priority or a status
export default function Badge({ text }) {
  return <span className={`pill pill-${text.toLowerCase().replace(" ", "-")}`}>{text}</span>;
}
