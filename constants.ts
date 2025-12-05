import { FhaInputData } from "./types";

export const SAMPLE_INPUT: FhaInputData = {
  aus_results: {
    finding: "Approve/Eligible"
  },
  step1_details: {
    has_mortgage_lates: null,
    lates_30_12mo: 0,
    lates_60_12mo: 0,
    lates_90_12mo: 0,
    
    is_cash_out: null,
    cash_out_delinquent: null,
    cash_out_lates_12mo: null,

    has_undisclosed_debt: null,
    undisclosed_delinquent: null,
    undisclosed_lates_12mo: 0,
    undisclosed_lates_24mo: 0,
  },
  downgrade_flags: {
    disputed_accounts_exceed_1k: null,
    derogatory_not_evaluated: null,
    bk_discharged_less_than_2yrs: null,
    short_sale_less_than_3yrs: null,
    foreclosure_less_than_3yrs: null,
    dil_less_than_3yrs: null,
    noocb_only_borrower: null,
    mortgage_lates_12mo: null,
    cash_out_refi_delinquent: null,
    undisclosed_mortgage_debt: null,
    business_income_decline_20pct: null,
  },
  credit_history: {
    mortgage_lates_present: null,
    mortgage_lates_12mo: 0,
    mortgage_lates_24mo: 0,
    
    installment_lates_present: null,
    installment_lates_12mo: 0,
    installment_lates_24mo: 0,
    
    revolving_lates_present: null,
    revolving_lates_12mo_60: 0,
    revolving_lates_12mo_90: 0,

    bankruptcy_chapter_7: { present: false, elapsed_months: null },
    bankruptcy_chapter_13: { present: false, elapsed_months: null },
    foreclosure: { present: false, elapsed_months: null },
    short_sale: { present: false, elapsed_months: null },
  },
  derogatory_items: {
    has_inquiries_recent: null,
    has_collections_chargeoffs: null,
    has_judgments: null,
  },
  financials: {
    fico_score: 0,
    total_monthly_income: 0,
    proposed_piti: 0,
    total_monthly_debt: 0, 
    rent_history_amount: null,
    property_units: 1,
  },
  assets: {
    checking_savings: 0,
    retirement_accessible: 0,
    other_liquid: 0,
    gift_funds: 0,
    borrowed_funds: 0,
    cash_to_close_total: 0,
  },
  compensating_factors: {
    verified_factors: [],
  }
};