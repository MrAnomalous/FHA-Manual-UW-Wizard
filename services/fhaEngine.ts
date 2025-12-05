import { FhaInputData, FhaOutputResult } from "../types";

export const runFhaManualUnderwriting = (data: FhaInputData): FhaOutputResult => {
  const result: FhaOutputResult = {
    manual_underwrite_required: false,
    downgrade_reasons: [],
    is_ineligible: false,
    ineligibility_reasons: [],
    front_end_dti: 0,
    back_end_dti: 0,
    total_liquid_assets: 0,
    borrower_own_funds: 0,
    reserves_calculated_amount: 0,
    reserves_months: 0,
    reserves_required_months: 0,
    matrix_tier: "31/43",
    factors_required: 0,
    final_assessment: "Ineligible",
    explanatory_summary: "",
  };

  // 1. DOWNGRADE TRIGGERS (Step 1)
  const flags = data.downgrade_flags;
  const flagMap: Record<string, boolean | null> = {
    "Disputed Accounts > $1,000": flags.disputed_accounts_exceed_1k,
    "Derogatory Info Not Evaluated by AUS": flags.derogatory_not_evaluated,
    "Bankruptcy < 2 Years": flags.bk_discharged_less_than_2yrs,
    "Short Sale < 3 Years": flags.short_sale_less_than_3yrs,
    "Foreclosure < 3 Years": flags.foreclosure_less_than_3yrs,
    "Deed in Lieu < 3 Years": flags.dil_less_than_3yrs,
    "No-Occupying Co-Borrower Only": flags.noocb_only_borrower,
    "Mortgage Lates (3x30, 1x60, 1x90)": flags.mortgage_lates_12mo,
    "Cash-Out Refi Delinquent": flags.cash_out_refi_delinquent,
    "Undisclosed Mortgage Debt": flags.undisclosed_mortgage_debt,
    "Business Income Decline > 20%": flags.business_income_decline_20pct
  };

  for (const [reason, triggered] of Object.entries(flagMap)) {
    if (triggered === true) {
      result.manual_underwrite_required = true;
      result.downgrade_reasons.push(reason);
    }
  }

  if (data.aus_results.finding === "Refer" || data.aus_results.finding === "Refer/Eligible") {
    result.manual_underwrite_required = true;
    if (!result.downgrade_reasons.includes("AUS Finding: Refer")) {
       result.downgrade_reasons.push("AUS Finding: Refer");
    }
  }

  // 2. CREDIT HISTORY HARD STOPS (Step 2)
  const hist = data.credit_history;
  
  // Calculate combined totals for "Housing and Installment" Rule
  const housing12 = hist.mortgage_lates_12mo;
  const housing24 = hist.mortgage_lates_24mo;
  const install12 = hist.installment_lates_12mo;
  const install24 = hist.installment_lates_24mo;
  
  const combined12 = housing12 + install12;
  const combined24 = housing24 + install24;

  if (combined12 > 0) {
    result.is_ineligible = true;
    result.ineligibility_reasons.push(`Housing/Installment (excl. student loans) Lates: Found ${combined12} late(s) in 12mo. Must be 0x30.`);
  }
  if (combined24 > 2) {
    result.is_ineligible = true;
    result.ineligibility_reasons.push(`Housing/Installment (excl. student loans) Lates: Found ${combined24} late(s) in 24mo. Max 2x30 allowed.`);
  }

  if (hist.revolving_lates_12mo_60 > 0) {
    result.is_ineligible = true;
    result.ineligibility_reasons.push(`Revolving Credit: Found ${hist.revolving_lates_12mo_60} x 60-day late(s). Max allowed is 0.`);
  }
  if (hist.revolving_lates_12mo_90 > 0) {
    result.is_ineligible = true;
    result.ineligibility_reasons.push(`Revolving Credit: Found ${hist.revolving_lates_12mo_90} x 90-day late(s). Max allowed is 0.`);
  }

  if (data.financials.fico_score < 500) {
    result.is_ineligible = true;
    result.ineligibility_reasons.push("FICO < 500 is ineligible.");
  }

  // Removed checks for docs (LOX) here since they are now To Do items on the summary.

  // 3. FINANCIALS & RESERVES (Step 3)
  const inc = data.financials.total_monthly_income || 1;
  const piti = data.financials.proposed_piti;
  const otherDebt = data.financials.total_monthly_debt;
  
  result.front_end_dti = parseFloat(((piti / inc) * 100).toFixed(2));
  result.back_end_dti = parseFloat((((piti + otherDebt) / inc) * 100).toFixed(2));

  const assets = data.assets;
  result.total_liquid_assets = assets.checking_savings + assets.retirement_accessible + assets.other_liquid + assets.gift_funds + assets.borrowed_funds;
  result.borrower_own_funds = assets.checking_savings + assets.retirement_accessible + assets.other_liquid;
  
  result.reserves_calculated_amount = result.borrower_own_funds - assets.cash_to_close_total;
  result.reserves_months = parseFloat((result.reserves_calculated_amount / (piti || 1)).toFixed(2));
  
  // Base Reserve Requirement (1 month min for all manual UW)
  result.reserves_required_months = 1; 
  
  if (result.reserves_months < result.reserves_required_months) {
    result.is_ineligible = true;
    result.ineligibility_reasons.push(`Insufficient Reserves. Manual UW requires at least 1 month. Have ${result.reserves_months.toFixed(2)}.`);
  }

  // 4. MATRIX LOGIC & COMPENSATING FACTORS
  const fe = result.front_end_dti;
  const be = result.back_end_dti;
  const fico = data.financials.fico_score;
  const factors = data.compensating_factors.verified_factors;

  // Helpers to check factors
  const hasReserves = factors.includes("Verified and Documented Cash Reserves");
  const hasMinimalIncrease = factors.includes("Minimal Increase in Housing Payment");
  const hasResidual = factors.includes("Residual Income");
  const hasNoDiscDebt = factors.includes("No Discretionary Debt");
  const hasAddlIncome = factors.includes("Significant Additional Income");

  // Determine Tier and Requirements
  if (fe <= 31 && be <= 43) {
    result.matrix_tier = "31/43";
    result.factors_required = 0;
  } else if (fe <= 37 && be <= 47) {
    result.matrix_tier = "37/47";
    result.factors_required = 1;
  } else if (fe <= 40 && be <= 50) {
    result.matrix_tier = "40/50";
    // Check for 40/40 rule
    if (fe <= 40 && be <= 40 && hasNoDiscDebt) {
       result.factors_required = 0; // Special case met
    } else {
       result.factors_required = 2;
    }
  } else {
    result.matrix_tier = "Over Limit";
    result.factors_required = 99;
  }

  // Strict FICO Logic for tiers
  if (fico < 580 && result.matrix_tier !== "31/43") {
    result.is_ineligible = true;
    result.ineligibility_reasons.push("FICO < 580 requires strict 31/43 ratios.");
  }

  if (result.is_ineligible) {
    result.final_assessment = "Ineligible";
    result.explanatory_summary = result.ineligibility_reasons[0] || "Requirements not met.";
    return result;
  }

  if (result.matrix_tier === "Over Limit") {
    result.final_assessment = "Ineligible";
    result.explanatory_summary = `DTI Ratios (${fe}/${be}) exceed maximums (40/50).`;
    return result;
  }

  // 31/43 Tier - Always Approved
  if (result.matrix_tier === "31/43") {
      result.final_assessment = "Approve";
      result.explanatory_summary = "Ratios are within the standard 31/43 limit. No additional compensating factors required.";
      return result;
  }

  // 37/47 Tier Logic
  if (result.matrix_tier === "37/47") {
      const validFactors = [];
      if (hasReserves) validFactors.push("Reserves");
      if (hasMinimalIncrease) validFactors.push("Minimal Increase");
      if (hasResidual) validFactors.push("Residual Income");
      // Note: Significant Additional Income is NOT valid for 37/47 unless it reduces ratios to 37/47 (which they already are),
      // effectively it's not a standalone factor here, but the engine assumes if you are in 37/47, you don't use AddlIncome.

      if (validFactors.length >= 1) {
          result.final_assessment = "Approve";
          result.explanatory_summary = `Eligible at 37/47 with valid factor: ${validFactors[0]}.`;
      } else {
          result.final_assessment = "Refer with Caution";
          result.explanatory_summary = "Ratios (37/47) require ONE of: Reserves, Minimal Increase, or Residual Income.";
      }
      return result;
  }

  // 40/50 Tier Logic
  if (result.matrix_tier === "40/50") {
      // Check 40/40 Special Case first
      if (fe <= 40 && be <= 40 && hasNoDiscDebt) {
          result.final_assessment = "Approve";
          result.explanatory_summary = "Eligible at 40/40 using 'No Discretionary Debt' rule.";
          return result;
      }

      const validFactors = [];
      if (hasReserves) validFactors.push("Reserves");
      if (hasMinimalIncrease) validFactors.push("Minimal Increase");
      if (hasResidual) validFactors.push("Residual Income");
      if (hasAddlIncome) validFactors.push("Addl Income");

      if (validFactors.length >= 2) {
          result.final_assessment = "Approve";
          result.explanatory_summary = `Eligible at 40/50 with valid factors: ${validFactors.join(", ")}.`;
      } else {
          result.final_assessment = "Refer with Caution";
          result.explanatory_summary = "Ratios (40/50) require TWO factors (Reserves, Minimal Increase, Residual, or Addl Income).";
      }
      return result;
  }

  return result;
};