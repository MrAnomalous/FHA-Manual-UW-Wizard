import React, { ReactNode } from 'react';

interface Props {
  title: string;
  children: ReactNode;
  className?: string;
}

const FormSection: React.FC<Props> = ({ title, children, className }) => {
  return (
    <div className={`bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden mb-4 ${className}`}>
      <div className="px-4 py-2 bg-slate-50 border-b border-slate-200">
        <h4 className="font-semibold text-slate-700 text-sm uppercase tracking-wide">{title}</h4>
      </div>
      <div className="p-4 space-y-4">
        {children}
      </div>
    </div>
  );
};

export default FormSection;
