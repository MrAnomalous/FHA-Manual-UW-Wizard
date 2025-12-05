import React from 'react';
import { FhaInputData } from '../types';
import { History, FileText, AlertCircle } from 'lucide-react';
import Tooltip from './Tooltip';

interface Props {
  data: FhaInputData;
  onChange: (d: FhaInputData) => void;
}

const Step2Credit: React.FC<Props> = ({ data, onChange }) => {
  
  const updateHist = (key: keyof FhaInputData['credit_history'], val: any) => {
    const copy = JSON.parse(JSON.stringify(data));
    copy.credit_history[key] = val;
    onChange(copy);
  };

  const updateDerog = (key: keyof FhaInputData['derogatory_items'], val: boolean) => {
    const copy = JSON.parse(JSON.stringify(data));
    copy.derogatory_items[key] = val;
    onChange(copy);
  };
  
  const updateFico = (val: number) => {
    const copy = JSON.parse(JSON.stringify(data));
    copy.financials.fico_score = val;
    onChange(copy);
  };

  const derog = data.derogatory_items;

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
      <div className="md:col-span-8 space-y-6">
        
        {/* Credit Score */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
            <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                Credit Score
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                     <label className="block text-sm font-medium text-slate-700 mb-1">
                         Primary FICO
                         <Tooltip text="The lowest middle score of all borrowers (Decision Score). Minimum 500 required for FHA eligibility." />
                     </label>
                     <input 
                        type="number"
                        className="w-full rounded border-slate-300 shadow-sm"
                        value={data.financials.fico_score}
                        onChange={(e) => updateFico(parseInt(e.target.value) || 0)}
                     />
                </div>
            </div>
        </div>

        {/* Max Allowed Late Payments */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
            <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                <History className="w-5 h-5 text-indigo-600" />
                Credit History Performance
            </h3>
            <p className="text-xs font-bold text-red-600 uppercase mb-4 tracking-wide">
                Warning: Any violation of these limits results in denial.
            </p>
            
            <div className="space-y-6">
                
                {/* 1. Mortgage Lates */}
                <div className="bg-slate-50 p-4 rounded border border-slate-100">
                    <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center">
                            <span className="text-sm font-bold text-slate-700">Mortgage Lates (past 24mo)?</span>
                            <Tooltip text="Indicate if the borrower has had any 30+ day late payments on mortgages or rental history in the last 24 months." />
                        </div>
                        <div className="flex gap-2">
                            <button 
                                onClick={() => updateHist('mortgage_lates_present', true)}
                                className={`w-12 py-1.5 text-xs font-bold rounded border transition-colors ${data.credit_history.mortgage_lates_present === true ? 'bg-amber-500 border-amber-600 text-white' : 'bg-white border-slate-300 text-slate-900 hover:bg-slate-50'}`}
                            >YES</button>
                            <button 
                                onClick={() => {
                                    const copy = JSON.parse(JSON.stringify(data));
                                    copy.credit_history.mortgage_lates_present = false;
                                    copy.credit_history.mortgage_lates_12mo = 0;
                                    copy.credit_history.mortgage_lates_24mo = 0;
                                    onChange(copy);
                                }}
                                className={`w-12 py-1.5 text-xs font-bold rounded border transition-colors ${data.credit_history.mortgage_lates_present === false ? 'bg-slate-800 border-slate-900 text-white' : 'bg-white border-slate-300 text-slate-900 hover:bg-slate-50'}`}
                            >NO</button>
                        </div>
                    </div>
                    
                    {data.credit_history.mortgage_lates_present && (
                        <div className="grid grid-cols-2 gap-4 mt-3 animate-in fade-in slide-in-from-top-2">
                            <div>
                                <label className="block text-xs text-slate-500 mb-1">
                                    30+ Day Lates in past 12mo
                                    <Tooltip text="Number of times 30 days late in the last 12 months. Must be 0 for manual underwriting eligibility." />
                                </label>
                                <input 
                                    type="number" 
                                    className="w-full rounded border-slate-300 text-sm"
                                    value={data.credit_history.mortgage_lates_12mo}
                                    onChange={(e) => updateHist('mortgage_lates_12mo', parseInt(e.target.value)||0)}
                                />
                            </div>
                            <div>
                                <label className="block text-xs text-slate-500 mb-1">
                                    30+ Day Lates in past 24mo
                                    <Tooltip text="Number of times 30 days late in the last 24 months. Maximum of 2 is allowed." />
                                </label>
                                <input 
                                    type="number" 
                                    className="w-full rounded border-slate-300 text-sm"
                                    value={data.credit_history.mortgage_lates_24mo}
                                    onChange={(e) => updateHist('mortgage_lates_24mo', parseInt(e.target.value)||0)}
                                />
                            </div>
                        </div>
                    )}
                </div>

                {/* 2. Installment Lates */}
                <div className="bg-slate-50 p-4 rounded border border-slate-100">
                    <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center">
                            <span className="text-sm font-bold text-slate-700">Installment Lates (excluding Student Loans)?</span>
                            <Tooltip text="Late payments on auto loans or personal loans. Do NOT include Student Loans in this category for Manual Underwriting credit history checks." />
                        </div>
                        <div className="flex gap-2">
                            <button 
                                onClick={() => updateHist('installment_lates_present', true)}
                                className={`w-12 py-1.5 text-xs font-bold rounded border transition-colors ${data.credit_history.installment_lates_present === true ? 'bg-amber-500 border-amber-600 text-white' : 'bg-white border-slate-300 text-slate-900 hover:bg-slate-50'}`}
                            >YES</button>
                            <button 
                                onClick={() => {
                                    const copy = JSON.parse(JSON.stringify(data));
                                    copy.credit_history.installment_lates_present = false;
                                    copy.credit_history.installment_lates_12mo = 0;
                                    copy.credit_history.installment_lates_24mo = 0;
                                    onChange(copy);
                                }}
                                className={`w-12 py-1.5 text-xs font-bold rounded border transition-colors ${data.credit_history.installment_lates_present === false ? 'bg-slate-800 border-slate-900 text-white' : 'bg-white border-slate-300 text-slate-900 hover:bg-slate-50'}`}
                            >NO</button>
                        </div>
                    </div>
                    
                    {data.credit_history.installment_lates_present && (
                        <div className="grid grid-cols-2 gap-4 mt-3 animate-in fade-in slide-in-from-top-2">
                            <div>
                                <label className="block text-xs text-slate-500 mb-1">
                                    30+ Day Lates in past 12mo
                                    <Tooltip text="Combined with housing lates, must be 0 in the last 12 months." />
                                </label>
                                <input 
                                    type="number" 
                                    className="w-full rounded border-slate-300 text-sm"
                                    value={data.credit_history.installment_lates_12mo}
                                    onChange={(e) => updateHist('installment_lates_12mo', parseInt(e.target.value)||0)}
                                />
                            </div>
                            <div>
                                <label className="block text-xs text-slate-500 mb-1">
                                    30+ Day Lates in past 24mo
                                    <Tooltip text="Combined with housing lates, maximum of 2 allowed in the last 24 months." />
                                </label>
                                <input 
                                    type="number" 
                                    className="w-full rounded border-slate-300 text-sm"
                                    value={data.credit_history.installment_lates_24mo}
                                    onChange={(e) => updateHist('installment_lates_24mo', parseInt(e.target.value)||0)}
                                />
                            </div>
                        </div>
                    )}
                </div>

                {/* 3. Revolving Lates */}
                <div className="bg-slate-50 p-4 rounded border border-slate-100">
                    <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center">
                            <span className="text-sm font-bold text-slate-700">Revolving Lates (past 12mo)?</span>
                            <Tooltip text="Late payments on credit cards or lines of credit." />
                        </div>
                        <div className="flex gap-2">
                            <button 
                                onClick={() => updateHist('revolving_lates_present', true)}
                                className={`w-12 py-1.5 text-xs font-bold rounded border transition-colors ${data.credit_history.revolving_lates_present === true ? 'bg-amber-500 border-amber-600 text-white' : 'bg-white border-slate-300 text-slate-900 hover:bg-slate-50'}`}
                            >YES</button>
                            <button 
                                onClick={() => {
                                    const copy = JSON.parse(JSON.stringify(data));
                                    copy.credit_history.revolving_lates_present = false;
                                    copy.credit_history.revolving_lates_12mo_60 = 0;
                                    copy.credit_history.revolving_lates_12mo_90 = 0;
                                    onChange(copy);
                                }}
                                className={`w-12 py-1.5 text-xs font-bold rounded border transition-colors ${data.credit_history.revolving_lates_present === false ? 'bg-slate-800 border-slate-900 text-white' : 'bg-white border-slate-300 text-slate-900 hover:bg-slate-50'}`}
                            >NO</button>
                        </div>
                    </div>
                    
                    {data.credit_history.revolving_lates_present && (
                        <div className="grid grid-cols-2 gap-4 mt-3 animate-in fade-in slide-in-from-top-2">
                            <div>
                                <label className="block text-xs text-slate-500 mb-1">
                                    60 Day Lates in past 12mo
                                    <Tooltip text="Number of 60-day lates in last 12 months. Allowed: 0." />
                                </label>
                                <input 
                                    type="number" 
                                    className="w-full rounded border-slate-300 text-sm"
                                    value={data.credit_history.revolving_lates_12mo_60}
                                    onChange={(e) => updateHist('revolving_lates_12mo_60', parseInt(e.target.value)||0)}
                                />
                            </div>
                            <div>
                                <label className="block text-xs text-slate-500 mb-1">
                                    90+ Day Lates in past 12mo
                                    <Tooltip text="Number of 90-day lates in last 12 months. Allowed: 0." />
                                </label>
                                <input 
                                    type="number" 
                                    className="w-full rounded border-slate-300 text-sm"
                                    value={data.credit_history.revolving_lates_12mo_90}
                                    onChange={(e) => updateHist('revolving_lates_12mo_90', parseInt(e.target.value)||0)}
                                />
                            </div>
                        </div>
                    )}
                </div>

            </div>
        </div>

        {/* Derogatory Events & Inquiries (New Interactive Section) */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
             <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-amber-600" />
                Derogatory Events & Inquiries
            </h3>
            <p className="text-sm text-slate-500 mb-4">
                Answers to these questions will generate your required documentation checklist.
            </p>
            <div className="space-y-4">
                
                {/* 1. Inquiries */}
                <div className="bg-slate-50 p-4 rounded border border-slate-100 flex items-center justify-between">
                     <div className="flex items-center">
                         <span className="text-sm font-bold text-slate-700">Any credit inquiries in the last 120 days?</span>
                         <Tooltip text="Recent inquiries may indicate undisclosed debt." />
                     </div>
                     <div className="flex gap-2">
                        <button 
                            onClick={() => updateDerog('has_inquiries_recent', true)}
                            className={`w-12 py-1.5 text-xs font-bold rounded border transition-colors ${derog.has_inquiries_recent === true ? 'bg-blue-600 border-blue-700 text-white' : 'bg-white border-slate-300 text-slate-900 hover:bg-slate-50'}`}
                        >YES</button>
                        <button 
                            onClick={() => updateDerog('has_inquiries_recent', false)}
                            className={`w-12 py-1.5 text-xs font-bold rounded border transition-colors ${derog.has_inquiries_recent === false ? 'bg-slate-800 border-slate-900 text-white' : 'bg-white border-slate-300 text-slate-900 hover:bg-slate-50'}`}
                        >NO</button>
                    </div>
                </div>

                {/* 2. Collections / Charge Offs */}
                <div className="bg-slate-50 p-4 rounded border border-slate-100 flex items-center justify-between">
                     <div className="flex items-center">
                         <span className="text-sm font-bold text-slate-700">Any Collections or Charge-Off accounts?</span>
                         <Tooltip text="All collections and charge-offs require a letter of explanation." />
                     </div>
                     <div className="flex gap-2">
                        <button 
                            onClick={() => updateDerog('has_collections_chargeoffs', true)}
                            className={`w-12 py-1.5 text-xs font-bold rounded border transition-colors ${derog.has_collections_chargeoffs === true ? 'bg-blue-600 border-blue-700 text-white' : 'bg-white border-slate-300 text-slate-900 hover:bg-slate-50'}`}
                        >YES</button>
                        <button 
                            onClick={() => updateDerog('has_collections_chargeoffs', false)}
                            className={`w-12 py-1.5 text-xs font-bold rounded border transition-colors ${derog.has_collections_chargeoffs === false ? 'bg-slate-800 border-slate-900 text-white' : 'bg-white border-slate-300 text-slate-900 hover:bg-slate-50'}`}
                        >NO</button>
                    </div>
                </div>

                {/* 3. Judgments */}
                <div className="bg-slate-50 p-4 rounded border border-slate-100 flex items-center justify-between">
                     <div className="flex items-center">
                         <span className="text-sm font-bold text-slate-700">Any Outstanding Judgments?</span>
                         <Tooltip text="Judgments must be paid in full or have an executed payment plan." />
                     </div>
                     <div className="flex gap-2">
                        <button 
                            onClick={() => updateDerog('has_judgments', true)}
                            className={`w-12 py-1.5 text-xs font-bold rounded border transition-colors ${derog.has_judgments === true ? 'bg-blue-600 border-blue-700 text-white' : 'bg-white border-slate-300 text-slate-900 hover:bg-slate-50'}`}
                        >YES</button>
                        <button 
                            onClick={() => updateDerog('has_judgments', false)}
                            className={`w-12 py-1.5 text-xs font-bold rounded border transition-colors ${derog.has_judgments === false ? 'bg-slate-800 border-slate-900 text-white' : 'bg-white border-slate-300 text-slate-900 hover:bg-slate-50'}`}
                        >NO</button>
                    </div>
                </div>

            </div>
        </div>

      </div>
      <div className="md:col-span-4">
         <div className="bg-blue-50 p-5 rounded-lg border border-blue-100">
             <h4 className="font-bold text-blue-900 mb-2">Clean Credit Rule</h4>
             <p className="text-sm text-blue-800">
                 FHA Manual Underwriting imposes strict limits on recent late payments.
             </p>
             <ul className="mt-2 list-disc list-inside text-sm text-blue-800 space-y-1">
                 <li>No housing lates in last 12 months.</li>
                 <li>Max 2 housing lates in last 24 months.</li>
                 <li>No 60 or 90 day revolving lates in last 12 months.</li>
             </ul>
         </div>
      </div>
    </div>
  );
};

export default Step2Credit;