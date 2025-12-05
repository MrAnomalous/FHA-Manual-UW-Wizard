import React from 'react';
import { FhaOutputResult } from '../types';
import { CheckCircle, AlertTriangle, XCircle, ShieldCheck, Ban, AlertOctagon } from 'lucide-react';

interface Props {
  result: FhaOutputResult;
}

const DecisionCard: React.FC<Props> = ({ result }) => {
  
  if (!result.manual_underwrite_required) {
    return (
      <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-6 shadow-sm mb-6">
        <div className="flex items-start gap-4">
          <ShieldCheck className="w-10 h-10 text-blue-600 mt-1" />
          <div>
            <h2 className="text-xl font-bold text-blue-900 mb-1">Standard AUS Approval</h2>
            <p className="text-blue-800 opacity-90 leading-relaxed">
              Manual Underwriting is <strong>not required</strong>. The application received an "Approve/Eligible" finding with no mandatory downgrade triggers.
            </p>
          </div>
        </div>
      </div>
    );
  }

  const isEligible = result.final_assessment === "Approve" || result.final_assessment === "Refer with Caution";
  const isIneligible = result.final_assessment === "Ineligible";

  return (
    <div className={`rounded-lg border-2 shadow-md overflow-hidden mb-6 ${isIneligible ? 'border-red-200 bg-red-50' : 'border-emerald-200 bg-emerald-50'}`}>
      
      {/* Header Banner */}
      <div className={`px-6 py-4 border-b flex items-center justify-between ${isIneligible ? 'bg-red-100 border-red-200' : 'bg-emerald-100 border-emerald-200'}`}>
        <div className="flex items-center gap-3">
          {isIneligible ? (
            <Ban className="w-8 h-8 text-red-600" />
          ) : (
            <CheckCircle className="w-8 h-8 text-emerald-600" />
          )}
          <div>
             <h2 className={`text-lg font-extrabold uppercase tracking-wider ${isIneligible ? 'text-red-800' : 'text-emerald-900'}`}>
               {isIneligible ? "Not Eligible for Manual UW" : "Eligible for Manual UW"}
             </h2>
             <span className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${isIneligible ? 'bg-red-200 text-red-800 border-red-300' : 'bg-emerald-200 text-emerald-800 border-emerald-300'}`}>
                {result.final_assessment.toUpperCase()}
             </span>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-6">
        <div className="flex items-start gap-3">
          <div className="mt-1 flex-shrink-0">
             {isIneligible ? <AlertOctagon className="w-5 h-5 text-red-500" /> : <ShieldCheck className="w-5 h-5 text-emerald-500" />}
          </div>
          <div className="flex-1">
            <h3 className={`font-bold mb-2 ${isIneligible ? 'text-red-900' : 'text-emerald-900'}`}>
              Assessment Summary
            </h3>
            <p className={`font-medium leading-relaxed ${isIneligible ? 'text-red-800' : 'text-emerald-800'}`}>
              {result.explanatory_summary}
            </p>

            {result.final_assessment === "Refer with Caution" && (
               <div className="mt-4 p-3 bg-amber-50 border border-amber-200 rounded text-amber-900 text-sm flex gap-2">
                  <AlertTriangle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                  <span>Although eligible, risk factors (such as housing history or payment shock) require comprehensive written justification.</span>
               </div>
            )}
          </div>
        </div>
      </div>

    </div>
  );
};

export default DecisionCard;
