import React, { useState } from 'react';
import { Info } from 'lucide-react';

interface Props {
  text: string;
}

const Tooltip: React.FC<Props> = ({ text }) => {
  const [isVisible, setIsVisible] = useState(false);

  return (
    <span 
      className="relative inline-flex items-center ml-2 align-middle z-50"
      onMouseEnter={() => setIsVisible(true)}
      onMouseLeave={() => setIsVisible(false)}
      onClick={(e) => { e.preventDefault(); setIsVisible(!isVisible); }} // Mobile tap support
    >
      <Info className="w-4 h-4 text-slate-400 hover:text-blue-500 cursor-help transition-colors" />
      {isVisible && (
        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-64 bg-slate-800 text-white text-xs font-normal rounded p-3 shadow-xl z-[100] leading-relaxed text-left pointer-events-none">
          {text}
          <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-1 border-4 border-transparent border-t-slate-800" />
        </div>
      )}
    </span>
  );
};

export default Tooltip;