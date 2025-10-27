import React from "react";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
}

export function Input({ label, value, onChange, type = "text", ...props }: InputProps) {
  const isActive = !!value;

  return (
    <div className="relative w-80 md:w-80">
      <input
        type={type}
        value={value}
        onChange={onChange}
        required
        {...props}
        className={`
          w-full p-2 rounded outline-none 
          border-b-2 border-cyan text-black h5D
          transition-all duration-300
          bg-transparent
          ${isActive ? "border-cyan-400" : "border-cyan"}
        `}
      />
      <span
        className={`
          absolute left-0 p-2 pb-2
          text-gray-800 h4D 
          pointer-events-none transition-all duration-500
          ${isActive ? "-translate-x-3 -translate-y-9 text-xs" : ""}
        `}
      >
        {label}
      </span>
    </div>
  );
}
