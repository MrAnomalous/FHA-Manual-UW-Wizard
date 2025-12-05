import React, { ReactNode } from 'react';
import { LucideIcon } from 'lucide-react';

interface Props {
  title: string;
  icon: LucideIcon;
  children: ReactNode;
  className?: string;
  findings?: string[];
}

const Section: React.FC<Props> = ({ title, icon: Icon, children, className, findings }) => {
  return (
    <div className={`bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden ${className}`}>
      <div className="px-6 py-4 border-b border-slate-100 bg-slate-50 flex items-center gap-3">
        <Icon className="w-5 h-5 text-slate-500" />
        <h3 className="font-semibold text-slate-800">{title}</h3>
      </div>
      <div className="p-6">
        {children}
        
        {findings && findings.length > 0 && (
          <div className="mt-6 pt-4 border-t border-slate-100">
             <h4 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-3">Underwriter Findings</h4>
             <ul className="space-y-2">
                {findings.map((f, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-slate-700">
                    <span className="block w-1.5 h-1.5 mt-1.5 rounded-full bg-blue-500 flex-shrink-0" />
                    {f}
                  </li>
                ))}
             </ul>
          </div>
        )}
      </div>
    </div>
  );
};

export default Section;
