import React from 'react';
import { FhaInputData } from '../types';
import { DollarSign, Wallet, Building2 } from 'lucide-react';
import Tooltip from './Tooltip';

interface Props {
  data: FhaInputData;
  onChange: (d: FhaInputData) => void;
}

const Step3Financials: React.FC<Props> = ({ data, onChange }) => {
  
  const updateFin = (key: keyof FhaInputData['financials'], val: number) => {
    const copy = JSON.parse(JSON.stringify(data));
    copy.financials[key] = val;
    onChange(copy);
  };

  const updateAsset = (key: keyof FhaInputData['assets'], val: number) => {
    const copy = JSON.parse(JSON.stringify(data));
    copy.assets[key] = val;
    onChange(copy);
  };

  // Calc Logic
  const totalOwn = data.assets.checking_savings + data.assets.retirement_accessible + data.assets.other_liquid;
  const reservesCalc = totalOwn - data.assets.cash_to_close_total; 
  
  const income = data.financials.total_monthly_income || 1;
  const piti = data.financials.proposed_piti;
  const otherDebt = data.financials.total_monthly_debt;
  
  const frontDTI = ((piti / income) * 100).toFixed(2);
  const backDTI = (((piti + otherDebt) / income) * 100).toFixed(2);

  // Payment Shock Calculation Preview
  const currentHousing = data.financials.rent_history_amount || 0;
  const shockAmt = piti - currentHousing;
  const shockPct = currentHousing > 0 ? (shockAmt / currentHousing) * 100 : 0;
  const showShock = currentHousing > 0;

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
      <div className="md:col-span-8 space-y-6">
        
        {/* Income & Debt */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
            <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-green-600" />
                Income & Debt Ratios
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="md:col-span-2">
                    <label className="block text-sm font-bold text-slate-700 mb-1">
                        Total Monthly Income
                        <Tooltip text="Gross stable monthly qualifying income." />
                    </label>
                    <input 
                        type="number"
                        className="w-full rounded border-slate-300 shadow-sm p-2"
                        value={data.financials.total_monthly_income || ''}
                        onChange={(e) => updateFin('total_monthly_income', parseFloat(e.target.value) || 0)}
                        placeholder="0.00"
                    />
                </div>

                <div className="md:col-span-2">
                     <label className="block text-sm font-bold text-slate-700 mb-1">
                         Current Housing Expense
                         <Tooltip text="The borrower's current rent or mortgage payment. Required to calculate Payment Shock." />
                     </label>
                     <div className="relative">
                         <input 
                            type="number"
                            className="w-full rounded border-slate-300 shadow-sm pl-8"
                            value={data.financials.rent_history_amount || ''}
                            placeholder="0.00"
                            onChange={(e) => updateFin('rent_history_amount', parseFloat(e.target.value) || 0)}
                         />
                         <div className="absolute left-2.5 top-2 text-slate-400">
                             <Building2 className="w-4 h-4" />
                         </div>
                     </div>
                </div>
                
                <div className="bg-slate-50 p-4 rounded border border-slate-200">
                    <label className="block text-sm font-bold text-slate-700 mb-1">
                        Proposed PITI
                        <Tooltip text="New Housing Payment: Principal, Interest, Taxes, Insurance, and HOA dues." />
                    </label>
                    <div className="text-xs text-slate-500 mb-2">New Housing Payment</div>
                    <input 
                        type="number"
                        className="w-full rounded border-slate-300 shadow-sm"
                        value={data.financials.proposed_piti || ''}
                        onChange={(e) => updateFin('proposed_piti', parseFloat(e.target.value) || 0)}
                        placeholder="0.00"
                    />
                    {showShock && (
                        <div className={`mt-2 text-xs font-bold ${shockPct <= 5 ? 'text-green-600' : 'text-amber-600'}`}>
                            Payment Shock: {shockPct.toFixed(1)}% {shockPct <= 5 ? '(Low)' : ''}
                        </div>
                    )}
                </div>

                <div className="bg-slate-50 p-4 rounded border border-slate-200">
                    <label className="block text-sm font-bold text-slate-700 mb-1">
                        Other Monthly Debt
                        <Tooltip text="Total monthly payments for credit cards, auto loans, student loans, alimony, etc. (Excluding PITI)." />
                    </label>
                    <div className="text-xs text-slate-500 mb-2">Excluding PITI</div>
                    <input 
                        type="number"
                        className="w-full rounded border-slate-300 shadow-sm"
                        value={data.financials.total_monthly_debt || ''}
                        onChange={(e) => updateFin('total_monthly_debt', parseFloat(e.target.value) || 0)}
                        placeholder="0.00"
                    />
                </div>
                
                <div>
                     <label className="block text-sm font-medium text-slate-700 mb-1">
                         Property Units
                         <Tooltip text="Number of units in the subject property. 3-4 unit properties require 3 months of reserves." />
                     </label>
                     <select 
                        className="w-full rounded border-slate-300 shadow-sm"
                        value={data.financials.property_units}
                        onChange={(e) => updateFin('property_units', parseInt(e.target.value))}
                     >
                         <option value={1}>1 Unit</option>
                         <option value={2}>2 Units</option>
                         <option value={3}>3 Units</option>
                         <option value={4}>4 Units</option>
                     </select>
                </div>
            </div>
            
            <div className="mt-6 flex gap-4">
                 <div className="flex-1 bg-slate-800 text-white p-3 rounded text-center">
                     <div className="text-xs uppercase tracking-wide text-slate-400">Front End DTI</div>
                     <div className="text-xl font-bold">{data.financials.total_monthly_income ? frontDTI : '0.00'}%</div>
                     <div className="text-xs text-slate-500">PITI / Income</div>
                 </div>
                 <div className="flex-1 bg-slate-800 text-white p-3 rounded text-center">
                     <div className="text-xs uppercase tracking-wide text-slate-400">Back End DTI</div>
                     <div className="text-xl font-bold">{data.financials.total_monthly_income ? backDTI : '0.00'}%</div>
                     <div className="text-xs text-slate-500">(PITI + Other) / Income</div>
                 </div>
            </div>
        </div>

        {/* Detailed Assets */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
             <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                <Wallet className="w-5 h-5 text-purple-600" />
                Assets Breakdown
            </h3>
            
            <div className="bg-slate-50 p-3 rounded mb-4 border border-slate-100">
                <p className="text-xs text-slate-600 font-medium uppercase tracking-wide mb-2">Borrower's Own Funds</p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                     <div>
                        <label className="block text-xs text-slate-500 mb-1">
                            Checking/Savings
                            <Tooltip text="Verified liquid funds in bank accounts." />
                        </label>
                        <input type="number" className="w-full rounded border-slate-300 text-sm" 
                            value={data.assets.checking_savings || ''} onChange={(e) => updateAsset('checking_savings', parseFloat(e.target.value)||0)} placeholder="0.00" />
                     </div>
                     <div>
                        <label className="block text-xs text-slate-500 mb-1">
                            Retirement (60%)
                            <Tooltip text="60% of vested retirement funds can be used for reserves if withdrawal is permitted." />
                        </label>
                        <input type="number" className="w-full rounded border-slate-300 text-sm" 
                            value={data.assets.retirement_accessible || ''} onChange={(e) => updateAsset('retirement_accessible', parseFloat(e.target.value)||0)} placeholder="0.00" />
                     </div>
                     <div>
                        <label className="block text-xs text-slate-500 mb-1">
                            Other Liquid
                            <Tooltip text="Stocks, bonds, or cash value life insurance." />
                        </label>
                        <input type="number" className="w-full rounded border-slate-300 text-sm" 
                            value={data.assets.other_liquid || ''} onChange={(e) => updateAsset('other_liquid', parseFloat(e.target.value)||0)} placeholder="0.00" />
                     </div>
                </div>
            </div>

            <div className="bg-slate-50 p-3 rounded mb-4 border border-slate-100">
                <p className="text-xs text-slate-600 font-medium uppercase tracking-wide mb-2">External Funds</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                     <div>
                        <label className="block text-xs text-slate-500 mb-1">
                            Gift Funds
                            <Tooltip text="Funds from family/donors. Can be used for Cash to Close but NOT for Reserves in Manual UW." />
                        </label>
                        <input type="number" className="w-full rounded border-slate-300 text-sm" 
                            value={data.assets.gift_funds || ''} onChange={(e) => updateAsset('gift_funds', parseFloat(e.target.value)||0)} placeholder="0.00" />
                     </div>
                     <div>
                        <label className="block text-xs text-slate-500 mb-1">
                            Borrowed Funds
                            <Tooltip text="Secured loans used for closing costs." />
                        </label>
                        <input type="number" className="w-full rounded border-slate-300 text-sm" 
                            value={data.assets.borrowed_funds || ''} onChange={(e) => updateAsset('borrowed_funds', parseFloat(e.target.value)||0)} placeholder="0.00" />
                     </div>
                </div>
            </div>
            
            <div className="mt-4">
                 <label className="block text-sm font-bold text-slate-700 mb-1">
                     Total Cash Required to Close
                     <Tooltip text="Total funds required to close (Down Payment + Closing Costs + Prepaids)." />
                 </label>
                 <input type="number" className="w-full rounded border-slate-300 font-bold" 
                     value={data.assets.cash_to_close_total || ''} onChange={(e) => updateAsset('cash_to_close_total', parseFloat(e.target.value)||0)} placeholder="0.00" />
            </div>

        </div>

      </div>
      <div className="md:col-span-4 space-y-4">
           <div className="bg-slate-800 text-white p-5 rounded-lg border border-slate-700">
               <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Live Reserve Calc</div>
               <div className="space-y-2 text-sm">
                   <div className="flex justify-between">
                       <span className="text-slate-400">Own Funds:</span>
                       <span>${totalOwn.toLocaleString()}</span>
                   </div>
                   <div className="flex justify-between">
                       <span className="text-slate-400">Cash to Close:</span>
                       <span className="text-red-400">-${data.assets.cash_to_close_total.toLocaleString()}</span>
                   </div>
                   <div className="border-t border-slate-600 pt-2 flex justify-between font-bold">
                       <span>Qualifying Reserves:</span>
                       <span className={reservesCalc < 0 ? 'text-red-400' : 'text-emerald-400'}>${reservesCalc.toLocaleString()}</span>
                   </div>
               </div>
           </div>
      </div>
    </div>
  );
};

export default Step3Financials;