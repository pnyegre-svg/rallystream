
/**
 * @fileoverview The Sporting Rules Engine for RallyStream.
 *
 * This file defines the structure for sporting rules and contains the registry
 * of all active rules. Each rule is a pure function that receives a context
 * (e.g., eventId, stageId) and returns a set of adjustments to be applied.
 * This design allows for modular, testable, and extensible rule implementation.
 *
 * Key Principles:
 * - Immutability: Rules never modify raw time data. They only generate
 *   Adjustment records.
 * - Idempotency: Rules should be runnable multiple times without creating
 *   duplicate adjustments. This is typically handled by the runner.
 * - Extensibility: New rules can be added to the registry without changing
 *   the core engine logic.
 */

import { PenaltyOrAdjustmentSchema } from "./types";
import { z } from "zod";

// The context provided to each rule function.
export interface RuleContext {
  eventId: string;
  stageId: string;
  // This could be expanded to include all stage results, event settings, etc.
}

// The output of a rule: an array of adjustments to be created.
export type Adjustment = z.infer<typeof PenaltyOrAdjustmentSchema>;

// The signature for a sporting rule function.
export type SportingRule = (context: RuleContext) => Promise<Adjustment[]>;

// --- Rule Implementations ---

/**
 * [EXAMPLE RULE] Applies a penalty for a late start.
 * In a real implementation, this would read stage start times and compare them
 * to the official schedule or the start time of the previous car.
 */
const lateStartPenaltyRule: SportingRule = async (
  context: RuleContext
): Promise<Adjustment[]> => {
  console.log(
    `Running lateStartPenaltyRule for ${context.eventId}/${context.stageId}`
  );
  const adjustments: Adjustment[] = [];

  // Placeholder logic:
  // 1. Fetch all 'start' times for the stage.
  // 2. Fetch the official stage start time or schedule.
  // 3. For each competitor, if their start is > X minutes late, create an adjustment.
  //
  // Example adjustment for a fictional competitor 'car-123':
  /*
  adjustments.push({
    scope: {
      type: 'stage',
      stageId: context.stageId,
      carId: 'car-123',
    },
    deltaMs: 60000, // 1 minute penalty
    reasonCode: 'SR-45.2.1', // Sporting Regulation code for late start
    notes: 'Checked in 1 minute 15 seconds after scheduled start time.',
    issuedBy: 'system/rule/late-start', // Indicates it was system-generated
    issuedAt: FieldValue.serverTimestamp(), // Firestore will set this
  });
  */

  return adjustments;
};

/**
 * [EXAMPLE RULE] Applies a DSQ (Disqualification) for a missed stage.
 */
const missedStageRule: SportingRule = async (
  context: RuleContext
): Promise<Adjustment[]> => {
  console.log(
    `Running missedStageRule for ${context.eventId}/${context.stageId}`
  );
  // Placeholder:
  // 1. Get all registered entries for the event.
  // 2. Get all finishers for the current stage.
  // 3. The difference is the set of cars that did not finish.
  // 4. For each, check their status. If not already DNF/DSQ, and no time recorded,
  //    they may be considered a DNS for this stage.
  // 5. This rule might be better run at the END of the entire rally.
  return [];
};

// --- Rule Registry ---

/**
 * The single source of truth for all active sporting rules.
 * The rules runner will iterate over this array to apply them.
 * The order can be significant if rules depend on each other's output,
 * though it's best to design them to be independent.
 */
export const sportingRulesRegistry: SportingRule[] = [
  lateStartPenaltyRule,
  missedStageRule,
  // Add other rule functions here, e.g.:
  // - speedInfractionRule
  // - neutralizedSectionCreditRule
  // - superRallyPenaltyRule
];

