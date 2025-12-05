import React from 'react';
import { FhaInputData } from '../types';
import { ShieldAlert, AlertTriangle, ChevronDown, CheckCircle2, Home } from 'lucide-react';
import Tooltip from './Tooltip';

interface Props {
  data: FhaInputData;
  onChange: (d: FhaInputData) => void;
}

const Step1Eligibility: React.FC<Props> = ({ data, onChange }) => {
  
  const updateFlag = (key: keyof FhaInputData['downgrade_flags'], val: boolean) => {
    const copy = JSON.parse(JSON.stringify(data));
    copy.downgrade_flags[key] = val;
    onChange(copy);
  };

  const updateAus = (val: string) => {
    const copy = JSON.parse(JSON.stringify(data));
    copy.aus_results.finding = val;
    onChange(copy);
  };

  // --- Logic for Interactive Sections ---
  
  const updateStep1Detail = (key: keyof FhaInputData['step1_details'], val: any) => {
    const copy = JSON.parse(JSON.stringify(data));
    copy.step1_details[key] = val;
    
    // Recalculate flags based on new details
    const d = copy.step1_details;

    // 1. Mortgage Lates Logic
    // Trigger: 3x30, 1x60+1x30, or 1x90
    if (d.has_mortgage_lates === false) {
        copy.downgrade_flags.mortgage_lates_12mo = false;
    } else if (d.has_mortgage_lates === true) {
        const isTriggered = 
            (d.lates_30_12mo >= 3) || 
            (d.lates_60_12mo >= 1 && d.lates_30_12mo >= 1) || 
            (d.lates_90_12mo >= 1);
        copy.downgrade_flags.mortgage_lates_12mo = isTriggered;
    } else {
        copy.downgrade_flags.mortgage_lates_12mo = null;
    }

    // 2. Cash Out Logic
    // Trigger: Cash Out AND (Delinquent OR Lates in 12mo)
    if (d.is_cash_out === false) {
        copy.downgrade_flags.cash_out_refi_delinquent = false;
    } else if (d.is_cash_out === true) {
        if (d.cash_out_delinquent === true || d.cash_out_lates_12mo === true) {
            copy.downgrade_flags.cash_out_refi_delinquent = true;
        } else if (d.cash_out_delinquent === false && d.cash_out_lates_12mo === false) {
            copy.downgrade_flags.cash_out_refi_delinquent = false;
        } else {
            copy.downgrade_flags.cash_out_refi_delinquent = null; // Incomplete
        }
    } else {
        copy.downgrade_flags.cash_out_refi_delinquent = null;
    }

    // 3. Undisclosed Debt Logic
    // Trigger: Undisclosed AND (Delinquent OR 1x30 in 12mo OR 3x30 in 24mo)
    if (d.has_undisclosed_debt === false) {
        copy.downgrade_flags.undisclosed_mortgage_debt = false;
    } else if (d.has_undisclosed_debt === true) {
         const isTriggered = 
            d.undisclosed_delinquent === true ||
            d.undisclosed_lates_12mo >= 1 ||
            d.undisclosed_lates_24mo >= 3;
         
         if (d.undisclosed_delinquent === null) {
             copy.downgrade_flags.undisclosed_mortgage_debt = null; // Incomplete
         } else {
             copy.downgrade_flags.undisclosed_mortgage_debt = isTriggered;
         }
    } else {
        copy.downgrade_flags.undisclosed_mortgage_debt = null;
    }

    onChange(copy);
  };

  const SIMPLE_CHECKLIST_ITEMS: { key: keyof FhaInputData['downgrade_flags']; label: string; tooltip: string }[] = [
      { 
          key: 'disputed_accounts_exceed_1k', 
          label: 'Disputed Derogatory Accounts (non-medical) total > $1,000',
          tooltip: 'If the cumulative balance of all non-medical disputed derogatory accounts exceeds $1,000, the loan must be manually downgraded.'
      },
      { 
          key: 'derogatory_not_evaluated', 
          label: 'Loan file shows derogatory information not evalulation by AUS',
          tooltip: 'Includes NSFs, late payments on verification of rent (VOR), or derogatory items not appearing on the credit report but revealed in the file.'
      },
      { 
          key: 'bk_discharged_less_than_2yrs', 
          label: 'Bankruptcy discharged < 2 years from case number assignment date',
          tooltip: 'Chapter 7 discharge or Chapter 13 dismissal within 2 years usually triggers manual underwriting requirements.'
      },
      { 
          key: 'short_sale_less_than_3yrs', 
          label: 'Short Sale date < 3 years rom case number assignment date',
          tooltip: 'A short sale or pre-foreclosure sale with title transfer within the last 3 years requires manual underwriting.'
      },
      { 
          key: 'foreclosure_less_than_3yrs', 
          label: 'Forclosure Date (title transfer date) < 3 years from case number assignment date',
          tooltip: 'A foreclosure with title transfer within the last 3 years requires manual underwriting.'
      },
      { 
          key: 'dil_less_than_3yrs', 
          label: 'Deed In Lieu Date (title transfer date) < 3 years from case number assignment date',
          tooltip: 'A deed-in-lieu of foreclosure with title transfer within the last 3 years requires manual underwriting.'
      },
      { 
          key: 'noocb_only_borrower', 
          label: 'Only borrower with FICO is NOOCB (manual downgrade & non-traditional credit required)',
          tooltip: 'If the only borrower with a credit score is a Non-Occupying Co-Borrower, the loan requires manual underwriting and non-traditional credit for the occupant.'
      },
      { 
          key: 'business_income_decline_20pct', 
          label: 'Business Income shows a greater than 20% decline over the analysis period',
          tooltip: 'For self-employed borrowers, if the income analysis shows a decline of >20% in the most recent period, manual underwriting is required.'
      },
  ];

  const d = data.step1_details;

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
      <div className="md:col-span-8 space-y-6">
        
        {/* AUS Status */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
            <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 text-blue-600" />
                AUS Result
            </h3>
            <div className="mb-4">
                 <label className="block text-sm font-medium text-slate-700 mb-1">
                     Total Scorecard Finding
                     <Tooltip text="The final recommendation from DU or LPA. If 'Refer', manual underwriting is mandatory regardless of other factors." />
                 </label>
                 <select 
                     className="w-full rounded border-slate-300 shadow-sm"
                     value={data.aus_results.finding}
                     onChange={(e) => updateAus(e.target.value)}
                 >
                     <option value="Approve/Eligible">Approve/Eligible</option>
                     <option value="Refer">Refer</option>
                     <option value="Refer/Eligible">Refer/Eligible</option>
                     <option value="Unavailable">Unavailable / No Score</option>
                 </select>
            </div>
        </div>

        {/* The Simple Downgrade Checklist */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
            <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-amber-600" />
                Downgrade Triggers
            </h3>
            <p className="text-sm text-slate-500 mb-4">
                Answering <strong>YES</strong> to any of the following requires the loan to be manually underwritten.
            </p>
            
            <div className="space-y-3">
                {SIMPLE_CHECKLIST_ITEMS.map((item) => {
                    const val = data.downgrade_flags[item.key];
                    return (
                        <div key={item.key} className="flex items-start justify-between p-4 bg-white rounded border border-slate-200 shadow-sm">
                            <div className="flex items-start pr-4">
                                <span className="text-sm font-medium text-slate-700">{item.label}</span>
                                <Tooltip text={item.tooltip} />
                            </div>
                            <div className="flex gap-2 flex-shrink-0">
                                 <button 
                                    onClick={() => updateFlag(item.key, true)}
                                    className={`w-12 py-1.5 text-xs font-bold rounded border transition-colors ${val === true ? 'bg-amber-500 border-amber-600 text-white' : 'bg-white border-slate-300 text-slate-900 hover:bg-slate-50'}`}
                                 >
                                     YES
                                 </button>
                                 <button 
                                    onClick={() => updateFlag(item.key, false)}
                                    className={`w-12 py-1.5 text-xs font-bold rounded border transition-colors ${val === false ? 'bg-slate-800 border-slate-900 text-white' : 'bg-white border-slate-300 text-slate-900 hover:bg-slate-50'}`}
                                 >
                                     NO
                                 </button>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>

        {/* Mortgage & Debt Analysis (Interactive) */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
             <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                <Home className="w-5 h-5 text-indigo-600" />
                Mortgage & Debt Analysis
            </h3>
            <div className="space-y-6">
                
                {/* 1. Mortgage History */}
                <div className="bg-slate-50 p-4 rounded border border-slate-200">
                    <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center">
                             <span className="text-sm font-bold text-slate-700">Any Mortgage Lates in last 12 months?</span>
                             <Tooltip text="Includes any mortgage trade line. Triggers downgrade if lates exceed 3x30, 1x60+1x30, or 1x90." />
                        </div>
                        <div className="flex gap-2">
                            <button 
                                onClick={() => updateStep1Detail('has_mortgage_lates', true)}
                                className={`w-12 py-1.5 text-xs font-bold rounded border transition-colors ${d.has_mortgage_lates === true ? 'bg-amber-500 border-amber-600 text-white' : 'bg-white border-slate-300 text-slate-900 hover:bg-slate-50'}`}
                            >YES</button>
                            <button 
                                onClick={() => {
                                    // Reset counts if NO
                                    const copy = JSON.parse(JSON.stringify(data));
                                    copy.step1_details.has_mortgage_lates = false;
                                    copy.step1_details.lates_30_12mo = 0;
                                    copy.step1_details.lates_60_12mo = 0;
                                    copy.step1_details.lates_90_12mo = 0;
                                    copy.downgrade_flags.mortgage_lates_12mo = false;
                                    onChange(copy);
                                }}
                                className={`w-12 py-1.5 text-xs font-bold rounded border transition-colors ${d.has_mortgage_lates === false ? 'bg-slate-800 border-slate-900 text-white' : 'bg-white border-slate-300 text-slate-900 hover:bg-slate-50'}`}
                            >NO</button>
                        </div>
                    </div>
                    
                    {d.has_mortgage_lates && (
                        <div className="grid grid-cols-3 gap-4 mt-4 animate-in fade-in slide-in-from-top-2">
                             <div>
                                <label className="block text-xs text-slate-500 mb-1">30-Day Lates</label>
                                <input type="number" className="w-full rounded border-slate-300 text-sm" 
                                    value={d.lates_30_12mo} onChange={(e) => updateStep1Detail('lates_30_12mo', parseInt(e.target.value)||0)} />
                             </div>
                             <div>
                                <label className="block text-xs text-slate-500 mb-1">60-Day Lates</label>
                                <input type="number" className="w-full rounded border-slate-300 text-sm" 
                                    value={d.lates_60_12mo} onChange={(e) => updateStep1Detail('lates_60_12mo', parseInt(e.target.value)||0)} />
                             </div>
                             <div>
                                <label className="block text-xs text-slate-500 mb-1">90-Day Lates</label>
                                <input type="number" className="w-full rounded border-slate-300 text-sm" 
                                    value={d.lates_90_12mo} onChange={(e) => updateStep1Detail('lates_90_12mo', parseInt(e.target.value)||0)} />
                             </div>
                        </div>
                    )}
                </div>

                {/* 2. Cash Out */}
                <div className="bg-slate-50 p-4 rounded border border-slate-200">
                     <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center">
                             <span className="text-sm font-bold text-slate-700">Is this a Cash-Out Refinance?</span>
                             <Tooltip text="Cash-Out Refinances have stricter downgrade triggers." />
                        </div>
                        <div className="flex gap-2">
                            <button 
                                onClick={() => updateStep1Detail('is_cash_out', true)}
                                className={`w-12 py-1.5 text-xs font-bold rounded border transition-colors ${d.is_cash_out === true ? 'bg-blue-600 border-blue-700 text-white' : 'bg-white border-slate-300 text-slate-900 hover:bg-slate-50'}`}
                            >YES</button>
                            <button 
                                onClick={() => updateStep1Detail('is_cash_out', false)}
                                className={`w-12 py-1.5 text-xs font-bold rounded border transition-colors ${d.is_cash_out === false ? 'bg-slate-800 border-slate-900 text-white' : 'bg-white border-slate-300 text-slate-900 hover:bg-slate-50'}`}
                            >NO</button>
                        </div>
                    </div>

                    {d.is_cash_out && (
                        <div className="mt-4 space-y-3 animate-in fade-in slide-in-from-top-2 border-t border-slate-200 pt-3">
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-slate-600">Is the mortgage currently delinquent?</span>
                                <div className="flex gap-2">
                                    <button onClick={() => updateStep1Detail('cash_out_delinquent', true)} className={`px-3 py-1 text-xs rounded border ${d.cash_out_delinquent === true ? 'bg-amber-500 text-white' : 'bg-white'}`}>Yes</button>
                                    <button onClick={() => updateStep1Detail('cash_out_delinquent', false)} className={`px-3 py-1 text-xs rounded border ${d.cash_out_delinquent === false ? 'bg-slate-800 text-white' : 'bg-white'}`}>No</button>
                                </div>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-slate-600">Any lates in the last 12 months?</span>
                                <div className="flex gap-2">
                                    <button onClick={() => updateStep1Detail('cash_out_lates_12mo', true)} className={`px-3 py-1 text-xs rounded border ${d.cash_out_lates_12mo === true ? 'bg-amber-500 text-white' : 'bg-white'}`}>Yes</button>
                                    <button onClick={() => updateStep1Detail('cash_out_lates_12mo', false)} className={`px-3 py-1 text-xs rounded border ${d.cash_out_lates_12mo === false ? 'bg-slate-800 text-white' : 'bg-white'}`}>No</button>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* 3. Undisclosed Debt */}
                <div className="bg-slate-50 p-4 rounded border border-slate-200">
                     <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center">
                             <span className="text-sm font-bold text-slate-700">Undisclosed Mortgage Debt Discovered?</span>
                             <Tooltip text="If debt was found that wasn't on the credit report, additional history checks are required." />
                        </div>
                        <div className="flex gap-2">
                            <button 
                                onClick={() => updateStep1Detail('has_undisclosed_debt', true)}
                                className={`w-12 py-1.5 text-xs font-bold rounded border transition-colors ${d.has_undisclosed_debt === true ? 'bg-amber-500 border-amber-600 text-white' : 'bg-white border-slate-300 text-slate-900 hover:bg-slate-50'}`}
                            >YES</button>
                            <button 
                                onClick={() => updateStep1Detail('has_undisclosed_debt', false)}
                                className={`w-12 py-1.5 text-xs font-bold rounded border transition-colors ${d.has_undisclosed_debt === false ? 'bg-slate-800 border-slate-900 text-white' : 'bg-white border-slate-300 text-slate-900 hover:bg-slate-50'}`}
                            >NO</button>
                        </div>
                    </div>

                    {d.has_undisclosed_debt && (
                        <div className="mt-4 space-y-4 animate-in fade-in slide-in-from-top-2 border-t border-slate-200 pt-3">
                             <div className="flex justify-between items-center">
                                <span className="text-sm text-slate-600">Is this debt currently delinquent?</span>
                                <div className="flex gap-2">
                                    <button onClick={() => updateStep1Detail('undisclosed_delinquent', true)} className={`px-3 py-1 text-xs rounded border ${d.undisclosed_delinquent === true ? 'bg-amber-500 text-white' : 'bg-white'}`}>Yes</button>
                                    <button onClick={() => updateStep1Detail('undisclosed_delinquent', false)} className={`px-3 py-1 text-xs rounded border ${d.undisclosed_delinquent === false ? 'bg-slate-800 text-white' : 'bg-white'}`}>No</button>
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs text-slate-500 mb-1">Lates in last 12mo</label>
                                    <input type="number" className="w-full rounded border-slate-300 text-sm" 
                                        value={d.undisclosed_lates_12mo} onChange={(e) => updateStep1Detail('undisclosed_lates_12mo', parseInt(e.target.value)||0)} />
                                </div>
                                <div>
                                    <label className="block text-xs text-slate-500 mb-1">Lates in last 24mo</label>
                                    <input type="number" className="w-full rounded border-slate-300 text-sm" 
                                        value={d.undisclosed_lates_24mo} onChange={(e) => updateStep1Detail('undisclosed_lates_24mo', parseInt(e.target.value)||0)} />
                                </div>
                            </div>
                        </div>
                    )}
                </div>

            </div>
        </div>

      </div>

      <div className="md:col-span-4 space-y-4">
          <div className="bg-blue-50 p-5 rounded-lg border border-blue-100">
              <h4 className="font-bold text-blue-900 mb-2">Instructions</h4>
              <p className="text-sm text-blue-800 mb-3">
                  Complete all questions. The default state is unchecked.
              </p>
              <p className="text-sm text-blue-800">
                  Any "YES" answer flags the file for Manual Underwriting requirements.
              </p>
          </div>
      </div>
    </div>
  );
};

export default Step1Eligibility;
