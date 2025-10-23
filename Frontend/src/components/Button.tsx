import React from 'react';

interface ButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
}

export function Button({ children, onClick }: ButtonProps) {
  return (
    <button
      onClick={onClick}
      className={`
        w-auto h-12 px-8 rounded-full border-none
        shadow-[6px_6px_12px_#c5c5c5,-6px_-6px_12px_#ffffff]
        transition-all duration-75
        bg-gray-200 h5D
        hover:bg-linear-to-r hover:from-cyan hover:to-turquoise
        text-gray-900 hover:text-white
      `}
    >
      {children}
    </button>
  );
}
