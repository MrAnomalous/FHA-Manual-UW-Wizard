import React from 'react';
import { FhaInputData, FhaOutputResult } from '../types';
import { CheckCircle, Ban, AlertTriangle, Target, Wallet, FileText, CheckCircle2, XCircle, FileCheck, ShieldAlert, History, DollarSign, Scale, ListTodo, Square } from 'lucide-react';

interface Props {
  data: FhaInputData;
  result: FhaOutputResult;
}

// --- Helper Components for Audit Section ---

interface AuditRowProps {
  label: string;
  answer: string | React.ReactNode;
  status?: 'pass' | 'fail' | 'warning' | 'neutral';
  subtext?: string;
}

const AuditRow: React.FC<AuditRowProps> = ({ label, answer, status = 'neutral', subtext }) => {
  let StatusIcon = null;
  let statusClass = "text-slate-700 bg-slate-100";

  if (status === 'pass') {
    StatusIcon = <CheckCircle2 className="w-5 h-5 text-emerald-500" />;
    statusClass = "text-emerald-700 bg-emerald-50 border-emerald-100";
  } else if (status === 'fail') {
    StatusIcon = <XCircle className="w-5 h-5 text-red-500" />;
    statusClass = "text-red-700 bg-red-50 border-red-100";
  } else if (status === 'warning') {
    StatusIcon = <AlertTriangle className="w-5 h-5 text-amber-500" />;
    statusClass = "text-amber-700 bg-amber-50 border-amber-100";
  }

  return (
    <div className="grid grid-cols-12 gap-4 py-3 border-b border-slate-100 last:border-0 items-start">
      <div className="col-span-7 sm:col-span-8">
        <div className="text-sm font-medium text-slate-700">{label}</div>
        {subtext && <div className="text-xs text-slate-500 mt-0.5 leading-snug">{subtext}</div>}
      </div>
      <div className="col-span-5 sm:col-span-4 flex justify-end">
        <div className={`flex items-center gap-2 px-3 py-1.5 rounded border ${statusClass}`}>
           <span className="text-xs font-bold uppercase text-right leading-tight">{answer}</span>
           {StatusIcon}
        </div>
      </div>
    </div>
  );
};

interface AuditSectionProps {
  title: string;
  icon: React.ElementType;
  children: React.ReactNode;
}

const AuditSection: React.FC<AuditSectionProps> = ({ title, icon: Icon, children }) => (
  <div className="bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden mb-6 break-inside-avoid">
    <div className="bg-slate-50 px-6 py-3 border-b border-slate-200 flex items-center gap-2">
      <Icon className="w-4 h-4 text-slate-500" />
      <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wide">{title}</h3>
    </div>
    <div className="px-6 py-2">
      {children}
    </div>
  </div>
);

const Step5Summary: React.FC<Props> = ({ data, result }) => {
  const { financials, credit_history, derogatory_items, step1_details, downgrade_flags } = data;
  const income = financials.total_monthly_income;
  const debt = financials.total_monthly_debt;
  
  // --- RECOMMENDATION ENGINE ---
  const maxPiti31_Front = income * 0.31;
  const maxPiti43_Back = (income * 0.43) - debt;
  const limit31_43 = Math.max(0, Math.min(maxPiti31_Front, maxPiti43_Back));
  
  const maxPiti37_Front = income * 0.37;
  const maxPiti47_Back = (income * 0.47) - debt;
  const limit37_47 = Math.max(0, Math.min(maxPiti37_Front, maxPiti47_Back));

  const maxPiti40_Front = income * 0.40;
  const maxPiti50_Back = (income * 0.50) - debt;
  const limit40_50 = Math.max(0, Math.min(maxPiti40_Front, maxPiti50_Back));

  const requiredMonths = financials.property_units >= 3 ? 6 : result.manual_underwrite_required ? 1 : 0;
  const requiredAmount = financials.proposed_piti * requiredMonths;
  const actualReserves = result.reserves_calculated_amount;
  const reserveShortfall = requiredAmount - actualReserves;

  const getNextBestOption = () => {
      if (result.final_assessment === "Approve") return null;
      if (result.is_ineligible) return null;
      if (result.matrix_tier === "Over Limit") {
           return {
               title: "Reduce Loan Amount / PITI",
               desc: `Your ratios exceed the absolute maximum of 40/50. To qualify for the highest tier, you must reduce your PITI to $${Math.floor(limit40_50).toLocaleString()} (approx $${Math.floor(financials.proposed_piti - limit40_50).toLocaleString()} reduction) AND provide 2 compensating factors.`
           };
      }
      if (result.final_assessment === "Refer with Caution") {
          if (result.matrix_tier === "40/50") {
               return {
                   title: "Lower Ratios to 31/43",
                   desc: `If you cannot provide 2 compensating factors, you must lower your PITI to $${Math.floor(limit31_43).toLocaleString()} (approx $${Math.floor(financials.proposed_piti - limit31_43).toLocaleString()} reduction) to qualify for the standard tier which requires NO compensating factors.`
               };
          }
          if (result.matrix_tier === "37/47") {
               return {
                   title: "Lower Ratios to 31/43",
                   desc: `If you cannot provide 1 compensating factor, lower your PITI to $${Math.floor(limit31_43).toLocaleString()} to qualify without factors.`
               };
          }
      }
      return null;
  };

  const recommendation = getNextBestOption();

  // --- Logic for Audit Display ---
  
  // Format Step 1 Complex Answers
  const mortgageLatesAnswer = step1_details.has_mortgage_lates 
      ? `Yes (${step1_details.lates_30_12mo}x30, ${step1_details.lates_60_12mo}x60, ${step1_details.lates_90_12mo}x90)` 
      : "No";
  
  const cashOutAnswer = step1_details.is_cash_out
      ? `Yes (Delinquent: ${step1_details.cash_out_delinquent ? 'Yes' : 'No'})`
      : "No";

  const undisclosedAnswer = step1_details.has_undisclosed_debt
      ? `Yes (Delinquent: ${step1_details.undisclosed_delinquent ? 'Yes' : 'No'})`
      : "No";

  // Format Step 2 Complex Answers
  const housingLates24Answer = credit_history.mortgage_lates_present
      ? `Yes (${credit_history.mortgage_lates_12mo} in 12mo, ${credit_history.mortgage_lates_24mo} in 24mo)`
      : "No";
  
  const installmentLates24Answer = credit_history.installment_lates_present
      ? `Yes (${credit_history.installment_lates_12mo} in 12mo, ${credit_history.installment_lates_24mo} in 24mo)`
      : "No";
  
  const revolvingLatesAnswer = credit_history.revolving_lates_present
      ? `Yes (${credit_history.revolving_lates_12mo_60}x60, ${credit_history.revolving_lates_12mo_90}x90)`
      : "No";


  // --- Logic for Required Documentation Checklist ---
  const todoList: string[] = [];

  // Lates Logic
  const hasAnyLates = 
      step1_details.has_mortgage_lates ||
      credit_history.mortgage_lates_present ||
      credit_history.installment_lates_present ||
      credit_history.revolving_lates_present;
  
  if (hasAnyLates) {
      todoList.push("Letter of Explanation for Late Payments (Signed & Dated)");
  }

  // Inquiries
  if (derogatory_items.has_inquiries_recent) {
      todoList.push("Letter of Explanation for recent credit inquiries");
  }

  // Collections
  if (derogatory_items.has_collections_chargeoffs) {
      todoList.push("Letter of Explanation for Collections / Charge-offs");
  }

  // Judgments
  if (derogatory_items.has_judgments) {
      todoList.push("Evidence Judgments are Paid in Full or Satisfied");
      todoList.push("Letter of Explanation for Judgments");
  }

  // Reserves (if needed)
  if (result.reserves_months > 0) {
      todoList.push(`Proof of Assets: $${result.reserves_calculated_amount.toLocaleString()} in liquid reserves`);
  }

  // Default Items
  todoList.push("Evidence of payoff for any excluded debts (if applicable)");


  return (
    <div className="space-y-8 animate-in fade-in duration-500 print:space-y-4">
      
      {/* 1. Final Decision Banner */}
      <div className={`p-6 rounded-lg border-2 shadow-sm flex items-start gap-4 ${result.final_assessment === 'Approve' ? 'bg-emerald-50 border-emerald-200' : result.final_assessment === 'Ineligible' ? 'bg-red-50 border-red-200' : 'bg-amber-50 border-amber-200'}`}>
          <div className="mt-1">
              {result.final_assessment === 'Approve' ? <CheckCircle className="w-8 h-8 text-emerald-600" /> : 
               result.final_assessment === 'Ineligible' ? <Ban className="w-8 h-8 text-red-600" /> : 
               <AlertTriangle className="w-8 h-8 text-amber-600" />}
          </div>
          <div className="flex-1">
              <h1 className={`text-2xl font-bold mb-1 ${result.final_assessment === 'Approve' ? 'text-emerald-900' : result.final_assessment === 'Ineligible' ? 'text-red-900' : 'text-amber-900'}`}>
                  {result.final_assessment.toUpperCase()}
              </h1>
              <p className={`text-sm font-medium ${result.final_assessment === 'Approve' ? 'text-emerald-800' : result.final_assessment === 'Ineligible' ? 'text-red-800' : 'text-amber-800'}`}>
                  {result.explanatory_summary}
              </p>
          </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 print:block print:space-y-6">
          {/* 2. Path to Approval / Recommendations */}
          <div className="bg-white p-6 rounded-lg border border-slate-200 shadow-sm break-inside-avoid">
               <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                   <Target className="w-5 h-5 text-blue-600" />
                   Path to Approval
               </h3>
               
               {result.final_assessment === 'Approve' ? (
                   <div className="p-4 bg-emerald-50 text-emerald-800 rounded text-sm">
                       No adjustments needed. The file meets all FHA Manual Underwriting requirements as entered.
                   </div>
               ) : result.is_ineligible ? (
                   <div className="space-y-3">
                       {result.ineligibility_reasons.map((reason, i) => (
                           <div key={i} className="p-3 bg-red-50 text-red-800 text-sm rounded border border-red-100 flex gap-2">
                               <Ban className="w-4 h-4 mt-0.5 flex-shrink-0" />
                               {reason}
                           </div>
                       ))}
                       {reserveShortfall > 0 && (
                            <div className="p-3 bg-red-50 text-red-800 text-sm rounded border border-red-100 flex gap-2">
                                <Wallet className="w-4 h-4 mt-0.5 flex-shrink-0" />
                                <span>Short on Reserves: Need additional <strong>${reserveShortfall.toLocaleString()}</strong>.</span>
                            </div>
                       )}
                   </div>
               ) : (
                   <div className="space-y-4">
                       {reserveShortfall > 0 && (
                            <div className="p-3 bg-amber-50 text-amber-900 text-sm rounded border border-amber-200">
                                <strong>Reserve Requirement Not Met:</strong> Have {result.reserves_months.toFixed(2)} months. Need {requiredMonths}. Gap: <strong>${reserveShortfall.toLocaleString()}</strong>.
                            </div>
                       )}

                       {recommendation && (
                           <div className="p-4 border border-blue-200 bg-blue-50 rounded-lg">
                               <h4 className="font-bold text-blue-900 text-sm mb-1">{recommendation.title}</h4>
                               <p className="text-sm text-blue-800 leading-relaxed">
                                   {recommendation.desc}
                               </p>
                           </div>
                       )}
                   </div>
               )}

               {!result.is_ineligible && (
                   <div className="mt-6">
                       <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">Max PITI Scenarios</h4>
                       <div className="overflow-hidden rounded border border-slate-200 text-sm">
                           <table className="w-full text-left">
                               <thead className="bg-slate-50 text-slate-700 font-semibold">
                                   <tr>
                                       <th className="p-2 border-b">Tier</th>
                                       <th className="p-2 border-b">Max PITI</th>
                                       <th className="p-2 border-b">Req Factors</th>
                                   </tr>
                               </thead>
                               <tbody>
                                   <tr className={result.matrix_tier === '31/43' ? 'bg-blue-50' : ''}>
                                       <td className="p-2 border-b">31/43</td>
                                       <td className="p-2 border-b font-mono">${Math.floor(limit31_43).toLocaleString()}</td>
                                       <td className="p-2 border-b">0</td>
                                   </tr>
                                   <tr className={result.matrix_tier === '37/47' ? 'bg-blue-50' : ''}>
                                       <td className="p-2 border-b">37/47</td>
                                       <td className="p-2 border-b font-mono">${Math.floor(limit37_47).toLocaleString()}</td>
                                       <td className="p-2 border-b">1</td>
                                   </tr>
                                   <tr className={result.matrix_tier === '40/50' ? 'bg-blue-50' : ''}>
                                       <td className="p-2">40/50</td>
                                       <td className="p-2 font-mono">${Math.floor(limit40_50).toLocaleString()}</td>
                                       <td className="p-2">2</td>
                                   </tr>
                               </tbody>
                           </table>
                       </div>
                   </div>
               )}
          </div>

          {/* 3. Borrower Snapshot */}
          <div className="bg-white p-6 rounded-lg border border-slate-200 shadow-sm break-inside-avoid">
              <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                  <FileText className="w-5 h-5 text-slate-500" />
                  Borrower Snapshot
              </h3>
              
              <div className="space-y-3 text-sm">
                  <div className="flex justify-between border-b border-slate-100 pb-2">
                      <span className="text-slate-500">Income</span>
                      <span className="font-medium">${financials.total_monthly_income.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between border-b border-slate-100 pb-2">
                      <span className="text-slate-500">Proposed PITI</span>
                      <span className="font-medium">${financials.proposed_piti.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between border-b border-slate-100 pb-2">
                      <span className="text-slate-500">Other Debt</span>
                      <span className="font-medium">${financials.total_monthly_debt.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between border-b border-slate-100 pb-2">
                      <span className="text-slate-500">Total Assets (Own)</span>
                      <span className="font-medium">${result.borrower_own_funds.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between border-b border-slate-100 pb-2">
                      <span className="text-slate-500">Cash to Close</span>
                      <span className="font-medium text-red-600">-${data.assets.cash_to_close_total.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between pt-1">
                      <span className="text-slate-900 font-bold">Net Reserves</span>
                      <span className="font-bold text-emerald-600">${result.reserves_calculated_amount.toLocaleString()}</span>
                  </div>
              </div>

              <div className="mt-6 bg-slate-50 p-4 rounded text-xs text-slate-500 leading-relaxed">
                   <strong>Underwriting Summary:</strong> FICO {financials.fico_score}, {data.aus_results.finding}, Tier {result.matrix_tier}, {data.compensating_factors.verified_factors.length} Factor(s).
              </div>
          </div>
      </div>

      {/* 4. COMPREHENSIVE AUDIT SECTION */}
      <div>
        <h2 className="text-xl font-bold text-slate-900 mb-4 flex items-center gap-2">
            <FileCheck className="w-6 h-6 text-slate-700" />
            File Audit Log
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 print:block print:space-y-6">
            
            {/* Step 1: Eligibility & Triggers */}
            <AuditSection title="Step 1: Eligibility & Triggers" icon={ShieldAlert}>
                <AuditRow 
                    label="AUS Finding" 
                    answer={data.aus_results.finding}
                    status={data.aus_results.finding === "Approve/Eligible" ? 'pass' : 'warning'}
                />
                <AuditRow 
                    label="Mortgage Lates (Analysis)" 
                    answer={mortgageLatesAnswer}
                    status={downgrade_flags.mortgage_lates_12mo === true ? 'fail' : 'pass'}
                    subtext="Triggers if > 3x30, 1x60, or 1x90 in 12mo."
                />
                <AuditRow 
                    label="Cash-Out Refinance Issues" 
                    answer={cashOutAnswer}
                    status={downgrade_flags.cash_out_refi_delinquent === true ? 'fail' : 'pass'}
                />
                <AuditRow 
                    label="Undisclosed Debt Issues" 
                    answer={undisclosedAnswer}
                    status={downgrade_flags.undisclosed_mortgage_debt === true ? 'fail' : 'pass'}
                />
                <AuditRow 
                    label="Disputed Accounts > $1,000" 
                    answer={downgrade_flags.disputed_accounts_exceed_1k ? 'Yes' : 'No'}
                    status={downgrade_flags.disputed_accounts_exceed_1k ? 'fail' : 'pass'}
                />
                <AuditRow 
                    label="Derogatory Info Not Evaluated" 
                    answer={downgrade_flags.derogatory_not_evaluated ? 'Yes' : 'No'}
                    status={downgrade_flags.derogatory_not_evaluated ? 'fail' : 'pass'}
                />
                <AuditRow 
                    label="Bankruptcy < 2 Years" 
                    answer={downgrade_flags.bk_discharged_less_than_2yrs ? 'Yes' : 'No'}
                    status={downgrade_flags.bk_discharged_less_than_2yrs ? 'fail' : 'pass'}
                />
                <AuditRow 
                    label="Short Sale < 3 Years" 
                    answer={downgrade_flags.short_sale_less_than_3yrs ? 'Yes' : 'No'}
                    status={downgrade_flags.short_sale_less_than_3yrs ? 'fail' : 'pass'}
                />
                <AuditRow 
                    label="Foreclosure < 3 Years" 
                    answer={downgrade_flags.foreclosure_less_than_3yrs ? 'Yes' : 'No'}
                    status={downgrade_flags.foreclosure_less_than_3yrs ? 'fail' : 'pass'}
                />
                <AuditRow 
                    label="Deed in Lieu < 3 Years" 
                    answer={downgrade_flags.dil_less_than_3yrs ? 'Yes' : 'No'}
                    status={downgrade_flags.dil_less_than_3yrs ? 'fail' : 'pass'}
                />
                 <AuditRow 
                    label="No-Occupant Co-Borrower Only" 
                    answer={downgrade_flags.noocb_only_borrower ? 'Yes' : 'No'}
                    status={downgrade_flags.noocb_only_borrower ? 'fail' : 'pass'}
                />
                 <AuditRow 
                    label="Business Income Decline > 20%" 
                    answer={downgrade_flags.business_income_decline_20pct ? 'Yes' : 'No'}
                    status={downgrade_flags.business_income_decline_20pct ? 'fail' : 'pass'}
                />
            </AuditSection>

            {/* Step 2: Credit Profile */}
            <AuditSection title="Step 2: Credit Profile" icon={History}>
                 <AuditRow 
                    label="FICO Score" 
                    answer={financials.fico_score}
                    status={financials.fico_score >= 580 ? 'pass' : financials.fico_score >= 500 ? 'warning' : 'fail'}
                />
                <AuditRow 
                    label="Housing Lates (Clean Credit Rule)" 
                    answer={housingLates24Answer}
                    status={credit_history.mortgage_lates_12mo === 0 && credit_history.mortgage_lates_24mo <= 2 ? 'pass' : 'fail'}
                    subtext="Max 0x30x12 and 2x30x24 allowed."
                />
                <AuditRow 
                    label="Installment Lates" 
                    answer={installmentLates24Answer}
                    status={credit_history.installment_lates_12mo === 0 && credit_history.installment_lates_24mo <= 2 ? 'pass' : 'fail'}
                />
                <AuditRow 
                    label="Revolving Lates (Serious)" 
                    answer={revolvingLatesAnswer}
                    status={credit_history.revolving_lates_12mo_60 === 0 && credit_history.revolving_lates_12mo_90 === 0 ? 'pass' : 'fail'}
                    subtext="No 60 or 90 day lates allowed in 12mo."
                />
                <AuditRow 
                    label="Recent Inquiries" 
                    answer={derogatory_items.has_inquiries_recent ? 'Yes' : 'No'}
                />
                <AuditRow 
                    label="Collections/Charge-Offs" 
                    answer={derogatory_items.has_collections_chargeoffs ? 'Yes' : 'No'}
                />
                <AuditRow 
                    label="Judgments" 
                    answer={derogatory_items.has_judgments ? 'Yes' : 'No'}
                />
            </AuditSection>

            {/* Step 3: Financials */}
            <AuditSection title="Step 3: Income & Assets" icon={DollarSign}>
                <AuditRow label="Monthly Income" answer={`$${financials.total_monthly_income.toLocaleString()}`} />
                <AuditRow label="Current Rent" answer={`$${(financials.rent_history_amount || 0).toLocaleString()}`} />
                <AuditRow label="Proposed PITI" answer={`$${financials.proposed_piti.toLocaleString()}`} />
                <AuditRow label="Other Debt" answer={`$${financials.total_monthly_debt.toLocaleString()}`} />
                <AuditRow label="Property Units" answer={financials.property_units} />
                <AuditRow label="Liquid Assets (Own)" answer={`$${result.borrower_own_funds.toLocaleString()}`} />
                <AuditRow label="Gift Funds" answer={`$${data.assets.gift_funds.toLocaleString()}`} />
                <AuditRow label="Cash to Close" answer={`$${data.assets.cash_to_close_total.toLocaleString()}`} />
            </AuditSection>

             {/* Step 4: Factors */}
             <AuditSection title="Step 4: Compensating Factors" icon={Scale}>
                {data.compensating_factors.verified_factors.length === 0 ? (
                    <div className="text-slate-500 italic text-sm">No factors selected.</div>
                ) : (
                    data.compensating_factors.verified_factors.map((f, i) => (
                        <AuditRow key={i} label={f} answer="Verified" status="pass" />
                    ))
                )}
             </AuditSection>

        </div>
      </div>

       {/* 5. Required Documentation Checklist (To Do) */}
       <div className="mt-8 bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden print:break-inside-avoid">
            <div className="bg-slate-900 text-white px-6 py-4 flex items-center gap-2">
                <ListTodo className="w-5 h-5" />
                <h3 className="font-bold text-lg">Required Documentation Checklist</h3>
            </div>
            <div className="p-6">
                {todoList.length === 0 ? (
                    <div className="text-center text-slate-500 py-4 italic">
                        No specific manual underwriting documentation flags triggered. Standard loan package applies.
                    </div>
                ) : (
                    <ul className="space-y-4">
                        {todoList.map((item, index) => (
                            <li key={index} className="flex items-start gap-3">
                                <Square className="w-5 h-5 text-slate-300 mt-0.5 flex-shrink-0" />
                                <span className="text-slate-700 font-medium">{item}</span>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </div>

    </div>
  );
};

export default Step5Summary;