function Field({ label, children }) {
  return (
    <div className="flex flex-col">
      <label className="text-sm text-slate-600 mb-1">{label}</label>
      {children}
    </div>
  );
}

function Input({ label, ...props }) {
  return (
    <Field label={label}>
      <input
        {...props}
        className="border rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-600 outline-none"
      />
    </Field>
  );
}

function Select({ label, children, ...props }) {
  return (
    <Field label={label}>
      <select
        {...props}
        className="border rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-600 outline-none"
      >
        {children}
      </select>
    </Field>
  );
}

export {Select, Input, Field};