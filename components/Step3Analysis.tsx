import React, { useEffect } from 'react';
import { FhaInputData, FhaOutputResult } from '../types';
import { CheckCircle, AlertOctagon, Info, Zap, Scale } from 'lucide-react';

interface Props {
  data: FhaInputData;
  result: FhaOutputResult;
  onChange: (d: FhaInputData) => void;
}

const Step4Analysis: React.FC<Props> = ({ data, result, onChange }) => {
  
  // Auto-check logic on mount
  useEffect(() => {
    const autoFactors = new Set(data.compensating_factors.verified_factors);
    let changed = false;

    // 1. Reserves Auto-Check
    // Rule: 3 months for 1-2 units, 6 months for 3-4 units
    const requiredReserves = data.financials.property_units >= 3 ? 6 : 3;
    if (result.reserves_months >= requiredReserves) {
        if (!autoFactors.has("Verified and Documented Cash Reserves")) {
            autoFactors.add("Verified and Documented Cash Reserves");
            changed = true;
        }
    }

    // 2. Minimal Increase in Housing Payment Auto-Check
    // Rule: New payment does not exceed current by more than $100 OR 5%, WHICHEVER IS LESS.
    // Plus: No more than 1x30 late in 12mo.
    const rent = data.financials.rent_history_amount || 0;
    const piti = data.financials.proposed_piti;
    const housingLates12mo = data.credit_history.mortgage_lates_12mo;

    if (rent > 0) {
        const increaseAmount = piti - rent;
        const increasePercent = rent > 0 ? (increaseAmount / rent) : 0;
        
        // "Whichever is less" logic
        const maxAllowedIncreaseByPct = rent * 0.05;
        const maxAllowedIncreaseFlat = 100;
        const maxAllowed = Math.min(maxAllowedIncreaseByPct, maxAllowedIncreaseFlat);

        if (increaseAmount <= maxAllowed && housingLates12mo <= 1) {
             if (!autoFactors.has("Minimal Increase in Housing Payment")) {
                autoFactors.add("Minimal Increase in Housing Payment");
                changed = true;
            }
        }
    }

    // 3. No Discretionary Debt Auto-Check
    // Simple check: If total monthly other debt is 0. 
    // (User must still verify "established credit lines open > 6mo" via checkbox context, but we can suggest it).
    if (data.financials.total_monthly_debt === 0) {
        if (!autoFactors.has("No Discretionary Debt")) {
            autoFactors.add("No Discretionary Debt");
            changed = true;
        }
    }

    if (changed) {
        const copy = JSON.parse(JSON.stringify(data));
        copy.compensating_factors.verified_factors = Array.from(autoFactors);
        onChange(copy);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Run once on mount

  const updateFactors = (factor: string, checked: boolean) => {
    const copy = JSON.parse(JSON.stringify(data));
    let current = copy.compensating_factors.verified_factors;
    if (checked) {
        if (!current.includes(factor)) current.push(factor);
    } else {
        current = current.filter((f: string) => f !== factor);
    }
    copy.compensating_factors.verified_factors = current;
    onChange(copy);
  };

  // STRICT FHA COMPENSATING FACTORS
  const COMP_FACTORS = [
      { 
          label: "Verified and Documented Cash Reserves", 
          desc: "Reserves ≥ 3 months (1-2 units) OR ≥ 6 months (3-4 units). Excludes gifts/borrowed funds." 
      },
      { 
          label: "Minimal Increase in Housing Payment", 
          desc: "New PITI does not exceed current by more than $100 or 5% (whichever is less), with max 1x30 housing late in 12mo." 
      },
      { 
          label: "Residual Income", 
          desc: "Residual Income meets/exceeds VA requirements for family size/region (See VA Handbook Ch 4.9)." 
      },
      { 
          label: "No Discretionary Debt", 
          desc: "Housing is only open account. Established lines >6mo paid in full monthly. (Acceptable for 40/40)." 
      },
      { 
          label: "Significant Additional Income", 
          desc: "Documented income (>1yr duration) not used in DTI. If included, would reduce ratios to ≤ 37/47. (Valid for 40/50 only)." 
      }
  ];

  const isAutoVerified = (label: string) => {
      // Reserves
      if (label === "Verified and Documented Cash Reserves") {
           const req = data.financials.property_units >= 3 ? 6 : 3;
           return result.reserves_months >= req;
      }
      
      // Minimal Increase
      if (label === "Minimal Increase in Housing Payment") {
          const rent = data.financials.rent_history_amount || 0;
          if (rent > 0) {
              const increase = data.financials.proposed_piti - rent;
              const maxAllowed = Math.min(rent * 0.05, 100);
              const latesOk = data.credit_history.mortgage_lates_12mo <= 1;
              return increase <= maxAllowed && latesOk;
          }
      }

      // No Discretionary Debt
      if (label === "No Discretionary Debt") {
          return data.financials.total_monthly_debt === 0;
      }

      return false;
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
      <div className="md:col-span-8 space-y-6">
        
        {/* The Matrix Result */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
            <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
                <Scale className="w-5 h-5 text-blue-600" />
                DTI Ratio Analysis
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6 text-center">
                 <div className="p-4 bg-slate-50 rounded border border-slate-100">
                     <div className="text-xs text-slate-500 uppercase font-bold flex justify-center items-center">
                         Front End 
                     </div>
                     <div className="text-2xl font-bold text-slate-800 mt-1">{result.front_end_dti}%</div>
                 </div>
                 <div className="p-4 bg-slate-50 rounded border border-slate-100">
                     <div className="text-xs text-slate-500 uppercase font-bold flex justify-center items-center">
                         Back End
                     </div>
                     <div className="text-2xl font-bold text-slate-800 mt-1">{result.back_end_dti}%</div>
                 </div>
                 <div className={`p-4 rounded border ${result.matrix_tier === 'Over Limit' ? 'bg-red-50 border-red-200' : 'bg-blue-50 border-blue-200'}`}>
                     <div className="text-xs text-slate-500 uppercase font-bold flex justify-center items-center">
                         Matrix Tier
                     </div>
                     <div className={`text-2xl font-bold mt-1 ${result.matrix_tier === 'Over Limit' ? 'text-red-700' : 'text-blue-700'}`}>{result.matrix_tier}</div>
                 </div>
            </div>

            {/* Compensating Factors Section */}
            {result.factors_required > 0 && result.matrix_tier !== "Over Limit" ? (
                <div className="mt-6">
                    <div className="flex items-center gap-3 mb-4 p-3 bg-amber-50 text-amber-900 rounded border border-amber-200">
                        <AlertOctagon className="w-5 h-5 flex-shrink-0" />
                        <span className="font-bold">
                            Action Required: {result.explanatory_summary}
                        </span>
                    </div>

                    <div className="space-y-2">
                        {COMP_FACTORS.map(factor => {
                            const isAuto = isAutoVerified(factor.label);
                            return (
                                <label key={factor.label} className={`flex items-center gap-3 p-3 rounded border cursor-pointer group transition-colors ${isAuto ? 'bg-blue-50 border-blue-200' : 'bg-white border-slate-200 hover:bg-slate-50'}`}>
                                    <input 
                                        type="checkbox"
                                        className="w-5 h-5 text-green-600 rounded focus:ring-green-500 mt-0.5"
                                        checked={data.compensating_factors.verified_factors.includes(factor.label)}
                                        onChange={(e) => updateFactors(factor.label, e.target.checked)}
                                    />
                                    <div className="flex-1">
                                        <div className="flex items-center gap-2">
                                            <span className="text-sm font-medium text-slate-700">{factor.label}</span>
                                            {isAuto && (
                                                <span className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-blue-600 bg-blue-100 px-1.5 py-0.5 rounded">
                                                    <Zap className="w-3 h-3" /> Auto-Verified
                                                </span>
                                            )}
                                        </div>
                                        <div className="text-xs text-slate-500 mt-0.5">{factor.desc}</div>
                                    </div>
                                </label>
                            );
                        })}
                    </div>
                </div>
            ) : result.matrix_tier === "Over Limit" ? (
                <div className="p-4 bg-red-50 text-red-800 rounded border border-red-200">
                    <h4 className="font-bold flex items-center gap-2 mb-2"><AlertOctagon className="w-5 h-5" /> Ratios Exceed Limits</h4>
                    <p className="text-sm">Even with compensating factors, 40/50 is the absolute maximum.</p>
                </div>
            ) : (
                 <div className="p-4 bg-emerald-50 text-emerald-800 rounded border border-emerald-200">
                    <h4 className="font-bold flex items-center gap-2 mb-2"><CheckCircle className="w-5 h-5" /> Standard Ratios Met</h4>
                    <p className="text-sm">Ratios are within the standard 31/43 tier. No additional factors required.</p>
                </div>
            )}
        </div>
      </div>

      {/* Sidebar Summary */}
      <div className="md:col-span-4 space-y-4">
           <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-sm">
             <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Final Decision Preview</div>
             
             <div className={`text-center p-4 rounded-lg font-bold text-xl mb-4 ${result.final_assessment === 'Approve' ? 'bg-emerald-100 text-emerald-800' : result.final_assessment === 'Refer with Caution' ? 'bg-amber-100 text-amber-800' : 'bg-red-100 text-red-800'}`}>
                 {result.final_assessment}
             </div>
             
             <p className="text-sm text-slate-600 leading-relaxed">
                 {result.explanatory_summary}
             </p>
           </div>
           
           {result.ineligibility_reasons && result.ineligibility_reasons.length > 0 && (
               <div className="bg-red-50 p-5 rounded-lg border border-red-100">
                   <div className="text-xs font-bold text-red-800 uppercase tracking-wider mb-2">Failure Reasons</div>
                   <ul className="list-disc list-inside text-sm text-red-700 space-y-1">
                       {result.ineligibility_reasons.map((r, i) => (
                           <li key={i}>{r}</li>
                       ))}
                   </ul>
               </div>
           )}
      </div>
    </div>
  );
};

export default Step4Analysis;
