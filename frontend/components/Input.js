// Input.js - one reusable field: a text box, a dropdown or a large text area
export default function Input({ label, name, value, onChange, type = "text", options, optionName, suggestions, placeholder, maxLength }) {
  const shared = { id: name, name, value, onChange, required: true };

  return (
    <div className="mb-3">
      <label htmlFor={name} className="form-label">{label}</label>

      {type === "select" && (
        <select className="form-select" {...shared}>
          <option value="">Choose...</option>
          {options.map((option) => (
            <option key={option} value={option}>{optionName ? optionName(option) : option}</option>
          ))}
        </select>
      )}

      {type === "textarea" && (
        <textarea className="form-control" rows="4" placeholder={placeholder} maxLength={maxLength} {...shared} />
      )}

      {type !== "select" && type !== "textarea" && (
        <input className="form-control" type={type} placeholder={placeholder} maxLength={maxLength}
          list={suggestions ? `${name}-list` : undefined} {...shared} />
      )}

      {suggestions && (
        <datalist id={`${name}-list`}>
          {suggestions.map((item) => <option key={item} value={item} />)}
        </datalist>
      )}
    </div>
  );
}
