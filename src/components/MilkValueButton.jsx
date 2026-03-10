import React from 'react';

const STEPS = [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5];

const MilkValueButton = ({ value, onChange }) => {
  const handleClick = () => {
    const idx = STEPS.indexOf(value ?? 0);
    const next = STEPS[(idx + 1) % STEPS.length];
    onChange(next);
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className="min-w-[2.5rem] w-14 sm:w-20 h-10 rounded-full bg-slate-100 text-base sm:text-lg font-semibold flex items-center justify-center border border-slate-300 touch-manipulation active:scale-95 transition-transform"
    >
      {value ?? 0}
    </button>
  );
};

export default MilkValueButton;

