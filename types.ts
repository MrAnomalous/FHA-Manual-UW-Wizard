export type WizardStep = 1 | 2 | 3 | 4 | 5;

export interface FhaInputData {
  aus_results: {
    finding: "Approve/Eligible" | "Refer" | "Refer/Eligible" | "Unavailable";
  };
  
  // Granular details for Step 1 interactive sections
  step1_details: {
    // Item 1: Mortgage History
    has_mortgage_lates: boolean | null;
    lates_30_12mo: number;
    lates_60_12mo: number;
    lates_90_12mo: number;
    
    // Item 2: Cash Out
    is_cash_out: boolean | null;
    cash_out_delinquent: boolean | null;
    cash_out_lates_12mo: boolean | null;

    // Item 3: Undisclosed
    has_undisclosed_debt: boolean | null;
    undisclosed_delinquent: boolean | null;
    undisclosed_lates_12mo: number;
    undisclosed_lates_24mo: number;
  };

  // The "Circumstances that require downgrade" checklist
  // Changed to boolean | null to support "unchecked" default state
  downgrade_flags: {
    disputed_accounts_exceed_1k: boolean | null;
    derogatory_not_evaluated: boolean | null;
    bk_discharged_less_than_2yrs: boolean | null;
    short_sale_less_than_3yrs: boolean | null;
    foreclosure_less_than_3yrs: boolean | null;
    dil_less_than_3yrs: boolean | null;
    noocb_only_borrower: boolean | null;
    mortgage_lates_12mo: boolean | null;
    cash_out_refi_delinquent: boolean | null;
    undisclosed_mortgage_debt: boolean | null;
    business_income_decline_20pct: boolean | null;
  };
  credit_history: {
    // Mortgage
    mortgage_lates_present: boolean | null;
    mortgage_lates_12mo: number;
    mortgage_lates_24mo: number;

    // Installment
    installment_lates_present: boolean | null;
    installment_lates_12mo: number;
    installment_lates_24mo: number;

    // Revolving
    revolving_lates_present: boolean | null;
    revolving_lates_12mo_60: number; // Max allowed 0
    revolving_lates_12mo_90: number; // Max allowed 0

    // Events
    bankruptcy_chapter_7: { present: boolean; elapsed_months: number | null };
    bankruptcy_chapter_13: { present: boolean; elapsed_months: number | null };
    foreclosure: { present: boolean; elapsed_months: number | null };
    short_sale: { present: boolean; elapsed_months: number | null };
  };
  // Renamed/Refactored from documentation_checklist to reflect questions about existence
  derogatory_items: {
    has_inquiries_recent: boolean | null; 
    has_collections_chargeoffs: boolean | null;
    has_judgments: boolean | null;
  };
  financials: {
    fico_score: number;
    total_monthly_income: number;
    proposed_piti: number;
    total_monthly_debt: number; // This is OTHER debt
    rent_history_amount: number | null;
    property_units: number;
  };
  assets: {
    // Borrower's Own Funds
    checking_savings: number;
    retirement_accessible: number;
    other_liquid: number;
    // External Funds
    gift_funds: number;
    borrowed_funds: number;
    // Requirement
    cash_to_close_total: number;
  };
  compensating_factors: {
    verified_factors: string[];
  };
}

export interface FhaOutputResult {
  manual_underwrite_required: boolean;
  downgrade_reasons: string[];
  
  is_ineligible: boolean;
  ineligibility_reasons: string[];
  
  // Calculations
  front_end_dti: number;
  back_end_dti: number;
  
  // Reserve Logic
  total_liquid_assets: number;
  borrower_own_funds: number;
  reserves_calculated_amount: number; // Own funds - Cash to Close
  reserves_months: number;
  reserves_required_months: number;
  
  // Matrix Logic
  matrix_tier: "31/43" | "37/47" | "40/50" | "Over Limit";
  factors_required: number;
  
  final_assessment: "Approve" | "Refer with Caution" | "Ineligible";
  explanatory_summary: string;
}