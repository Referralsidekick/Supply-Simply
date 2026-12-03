/**
 * Shared pricing engine lives here (Phase 2).
 * Web calculator, admin phone-entry, and later Vapi tools must all call this module.
 * Do not invent prices in messaging or voice adapters.
 */

export type PricingModulePlaceholder = {
  readonly version: "phase-0";
};

export const pricingModulePlaceholder: PricingModulePlaceholder = {
  version: "phase-0",
};
