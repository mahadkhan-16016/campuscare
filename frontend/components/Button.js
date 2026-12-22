// Button.js - one reusable button for the whole website
export default function Button({ text, type = "button", color = "primary", small, disabled, onClick }) {
  return (
    <button
      type={type}
      className={`btn btn-${color} ${small ? "btn-sm" : ""}`}
      disabled={disabled}
      onClick={onClick}
    >
      {text}
    </button>
  );
}
