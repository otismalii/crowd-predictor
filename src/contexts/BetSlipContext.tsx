/**
 * @deprecated Compatibility exports for older UI modules.
 * New product code must import PredictionSlipProvider/usePredictionSlip.
 * This module owns no state and cannot place or settle wagers.
 */
export {
  PredictionSlipProvider as BetSlipProvider,
  usePredictionSlip as useBetSlip,
} from "@/contexts/PredictionSlipContext";
export type {
  PredictionSlipContextValue as BetSlipContextValue,
} from "@/contexts/PredictionSlipContext";
