import { useState } from 'react';

interface InputProps {
    type: string;
    label: string;
}

export function Input({ type = 'text', label }: InputProps) {
    const [value, setValue] = useState('');
    const isActive = value.length > 0;

    return (
        <div className="relative w-80 md:w-80">
            <input
                type={type}
                value={value}
                onChange={(e) => setValue(e.target.value)}
                required
                className={`
          w-full
          p-2 
          rounded
          outline-none 
          border-b-2 border-cyan
          text-black h5D
          text-base tracking-wide 
          transition-all duration-300
          ${isActive ? 'border-cyan-400 bg-cyan-400' : 'border-cyan'}
        `}
            />
            <span
                className={`
          absolute left-0 p-2 pb-2
          text-gray-800 h4D 
          pointer-events-none transition-all duration-500
          ${isActive ? '-translate-x-3 -translate-y-9 text-xs' : ''}
        `}
            >
                {label}
            </span>
        </div>
    );
}
