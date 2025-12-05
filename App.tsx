import React, { useState, useEffect } from 'react';
import { 
  ClipboardCheck, 
  ChevronRight,
  ChevronLeft,
  RotateCcw,
  FileText
} from 'lucide-react';
import { FhaInputData, FhaOutputResult } from './types';
import { SAMPLE_INPUT } from './constants';
import { runFhaManualUnderwriting } from './services/fhaEngine';
import Step1Eligibility from './components/Step1Eligibility';
import Step2Credit from './components/Step2Credit';
import Step3Financials from './components/Step2Financials';
import Step4Analysis from './components/Step3Analysis';
import Step5Summary from './components/Step5Summary';

const App: React.FC = () => {
  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5>(1);
  const [data, setData] = useState<FhaInputData>(SAMPLE_INPUT);
  const [result, setResult] = useState<FhaOutputResult | null>(null);

  // Run engine on every data change
  useEffect(() => {
    const output = runFhaManualUnderwriting(data);
    setResult(output);
  }, [data]);

  const handleNext = () => {
    if (step < 5) setStep((s) => (s + 1) as any);
  };

  const handleBack = () => {
    if (step > 1) setStep((s) => (s - 1) as any);
  };

  // Helper to identify Credit-Specific Failures (for Step 2 blocking)
  // We ignore Reserves/DTI failures here because those inputs haven't been reached yet.
  const getCreditFailures = () => {
    if (!result) return [];
    return result.ineligibility_reasons.filter(r => 
      r.startsWith("Housing/Installment") || 
      r.startsWith("Revolving Credit") || 
      r.startsWith("FICO < 500")
    );
  };

  const creditFailures = getCreditFailures();

  // Validation before proceeding
  const canProceed = () => {
      if (!result) return false;
      
      // Step 1: Ensure all downgrade flags are answered (not null)
      if (step === 1) {
          const flags = Object.values(data.downgrade_flags);
          const unanswered = flags.some(f => f === null);
          if (unanswered) return false;
      }

      // Step 2: Ensure Y/N toggles are answered AND no Credit Hard Stops exist
      if (step === 2) {
          if (data.credit_history.mortgage_lates_present === null) return false;
          if (data.credit_history.installment_lates_present === null) return false;
          if (data.credit_history.revolving_lates_present === null) return false;
          
          // New derogatory questions must be answered
          if (data.derogatory_items.has_inquiries_recent === null) return false;
          if (data.derogatory_items.has_collections_chargeoffs === null) return false;
          if (data.derogatory_items.has_judgments === null) return false;
          
          // Only block if there are specifically Credit-related failures
          if (creditFailures.length > 0) return false;
      }
      return true;
  };

  if (!result) return <div className="p-10 text-center">Loading Engine...</div>;

  return (
    <div className="min-h-screen bg-slate-100 font-sans pb-24 print:pb-0 print:bg-white">
      {/* Header */}
      <header className="bg-slate-900 text-white shadow-lg sticky top-0 z-50 print:hidden">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <ClipboardCheck className="w-6 h-6 text-blue-400" />
            <span className="font-bold text-lg tracking-tight hidden sm:inline">FHA Manual UW Wizard</span>
            <span className="font-bold text-lg tracking-tight sm:hidden">FHA Wizard</span>
          </div>
          <button 
            onClick={() => {setData(SAMPLE_INPUT); setStep(1);}}
            className="text-xs flex items-center gap-1 text-slate-400 hover:text-white transition-colors"
          >
            <RotateCcw className="w-3 h-3" /> Restart
          </button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 print:p-0 print:m-0 print:w-full print:max-w-none">
        
        {/* Progress Bar */}
        <div className="mb-8 print:hidden">
            <div className="flex items-center justify-between text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                <span className={step >= 1 ? "text-blue-600" : ""}>1. Eligibility</span>
                <span className={step >= 2 ? "text-blue-600" : ""}>2. Credit</span>
                <span className={step >= 3 ? "text-blue-600" : ""}>3. Funds</span>
                <span className={step >= 4 ? "text-blue-600" : ""}>4. Factors</span>
                <span className={step >= 5 ? "text-blue-600" : ""}>5. Summary</span>
            </div>
            <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
                <div 
                    className="h-full bg-blue-600 transition-all duration-500 ease-out" 
                    style={{ width: `${(step / 5) * 100}%` }}
                />
            </div>
        </div>

        {/* Wizard Content */}
        <div className="min-h-[400px] print:min-h-0">
            {step === 1 && <Step1Eligibility data={data} onChange={setData} />}
            {step === 2 && <Step2Credit data={data} onChange={setData} />}
            {step === 3 && <Step3Financials data={data} onChange={setData} />}
            {step === 4 && <Step4Analysis data={data} result={result} onChange={setData} />}
            {step === 5 && <Step5Summary data={data} result={result} />}
        </div>

        {/* Action Bar */}
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 p-4 shadow-lg z-40 print:hidden">
            <div className="max-w-5xl mx-auto flex items-center justify-between">
                <button
                    onClick={handleBack}
                    disabled={step === 1}
                    className={`flex items-center gap-2 px-6 py-3 rounded-lg font-bold text-sm transition-colors ${step === 1 ? 'text-slate-300 cursor-not-allowed' : 'text-slate-600 hover:bg-slate-100'}`}
                >
                    <ChevronLeft className="w-4 h-4" /> Back
                </button>
                
                {/* Only show relevant errors for the current step */}
                {step === 2 && creditFailures.length > 0 ? (
                     <div className="text-red-600 font-bold text-sm flex items-center gap-2">
                         <span>⛔ Ineligible: {creditFailures[0]}</span>
                     </div>
                ) : null}

                {step < 5 ? (
                    <button
                        onClick={handleNext}
                        disabled={!canProceed()}
                        className={`flex items-center gap-2 px-8 py-3 rounded-lg font-bold text-sm shadow-md transition-all ${canProceed() ? 'bg-blue-600 text-white hover:bg-blue-700 hover:shadow-lg' : 'bg-slate-300 text-slate-500 cursor-not-allowed'}`}
                    >
                        {step === 1 && !canProceed() ? 'Answer All Questions' : step === 4 ? 'View Summary' : 'Next Step'} <ChevronRight className="w-4 h-4" />
                    </button>
                ) : (
                    <button
                        onClick={() => window.print()}
                        className="flex items-center gap-2 px-8 py-3 rounded-lg font-bold text-sm bg-slate-800 text-white hover:bg-slate-700 shadow-md"
                    >
                        <FileText className="w-4 h-4" /> Print Report
                    </button>
                )}
            </div>
        </div>
      </main>
    </div>
  );
};

export default App;