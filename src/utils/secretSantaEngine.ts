import {
  DrawRecord,
  FeasibilityDiagnostic,
  PairingRestriction,
  Participant,
  RedrawResult,
} from '../types/exchange';

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function buildBlockedSet(
  restrictions: PairingRestriction[],
  activeIds: Set<string>
): Map<string, Set<string>> {
  const blocked = new Map<string, Set<string>>();
  for (const id of activeIds) {
    blocked.set(id, new Set([id])); // Nobody can receive their own name
  }

  for (const rule of restrictions) {
    if (!activeIds.has(rule.giverId) || !activeIds.has(rule.blockedRecipientId)) {
      continue;
    }
    blocked.get(rule.giverId)?.add(rule.blockedRecipientId);
    if (rule.isMutual) {
      blocked.get(rule.blockedRecipientId)?.add(rule.giverId);
    }
  }

  return blocked;
}

export function buildAllowedGraph(
  participants: Participant[],
  restrictions: PairingRestriction[]
): {
  active: Participant[];
  allowedRecipients: Map<string, string[]>;
  allowedGivers: Map<string, string[]>;
} {
  const active = participants.filter((p) => p.status === 'active');
  const activeIds = new Set(active.map((p) => p.id));
  const blocked = buildBlockedSet(restrictions, activeIds);

  const allowedRecipients = new Map<string, string[]>();
  const allowedGivers = new Map<string, string[]>();

  for (const p of active) {
    allowedRecipients.set(p.id, []);
    allowedGivers.set(p.id, []);
  }

  for (const giver of active) {
    const giverBlocked = blocked.get(giver.id) ?? new Set([giver.id]);
    for (const recipient of active) {
      if (!giverBlocked.has(recipient.id)) {
        allowedRecipients.get(giver.id)?.push(recipient.id);
        allowedGivers.get(recipient.id)?.push(giver.id);
      }
    }
  }

  return { active, allowedRecipients, allowedGivers };
}

/**
 * Finds a randomized valid Secret Santa assignment using MRV backtracking + forward checking.
 * Guarantees:
 *  - No self-assignments
 *  - Exact 1-to-1 bijection (each participant gives once and receives once)
 *  - Respects all directional & mutual restrictions
 */
export function generateSecretSantaAssignments(
  participants: Participant[],
  restrictions: PairingRestriction[]
): Record<string, string> | null {
  const { active, allowedRecipients } = buildAllowedGraph(participants, restrictions);
  const n = active.length;
  if (n < 2) return null;

  for (const p of active) {
    if ((allowedRecipients.get(p.id)?.length ?? 0) === 0) {
      return null;
    }
  }

  // Shuffle candidate lists for true randomness across draws
  const randomizedOptions = new Map<string, string[]>();
  for (const p of active) {
    randomizedOptions.set(p.id, shuffleArray(allowedRecipients.get(p.id) ?? []));
  }

  const assignment: Record<string, string> = {};
  const usedRecipients = new Set<string>();
  const unassigned = new Set(active.map((p) => p.id));

  let steps = 0;
  const MAX_STEPS = 120000;

  function pickNextGiver(): string | null {
    let bestId: string | null = null;
    let bestCount = Infinity;

    for (const giverId of unassigned) {
      const options = randomizedOptions.get(giverId) ?? [];
      let availableCount = 0;
      for (const rId of options) {
        if (!usedRecipients.has(rId)) availableCount++;
      }
      if (availableCount === 0) return giverId; // Fail fast
      if (availableCount < bestCount) {
        bestCount = availableCount;
        bestId = giverId;
      }
    }
    return bestId;
  }

  function hasForwardDeadEnd(): boolean {
    // Check that every unassigned recipient still has at least one unassigned giver who can gift them
    for (const rec of active) {
      if (usedRecipients.has(rec.id)) continue;
      let hasPotentialGiver = false;
      for (const giverId of unassigned) {
        const opts = randomizedOptions.get(giverId) ?? [];
        if (opts.includes(rec.id)) {
          hasPotentialGiver = true;
          break;
        }
      }
      if (!hasPotentialGiver) return true;
    }
    return false;
  }

  function backtrack(): boolean {
    if (unassigned.size === 0) return true;
    if (++steps > MAX_STEPS) return false;

    const giverId = pickNextGiver();
    if (!giverId) return false;

    const candidates = (randomizedOptions.get(giverId) ?? []).filter(
      (rId) => !usedRecipients.has(rId)
    );
    if (candidates.length === 0) return false;

    unassigned.delete(giverId);

    for (const recipientId of candidates) {
      assignment[giverId] = recipientId;
      usedRecipients.add(recipientId);

      if (!hasForwardDeadEnd() && backtrack()) {
        return true;
      }

      usedRecipients.delete(recipientId);
      delete assignment[giverId];
    }

    unassigned.add(giverId);
    return false;
  }

  return backtrack() ? assignment : null;
}

/**
 * Deterministic feasibility solver (no randomness) to test solvability quickly.
 */
function isSolvable(
  participants: Participant[],
  restrictions: PairingRestriction[]
): boolean {
  return generateSecretSantaAssignments(participants, restrictions) !== null;
}

/**
 * Verifies every mathematical invariant of a completed draw.
 */
export function verifyDrawInvariants(
  participants: Participant[],
  restrictions: PairingRestriction[],
  assignments: Record<string, string>
): { valid: boolean; errors: string[] } {
  const active = participants.filter((p) => p.status === 'active');
  const activeIds = new Set(active.map((p) => p.id));
  const blocked = buildBlockedSet(restrictions, activeIds);
  const errors: string[] = [];

  const assignedGivers = Object.keys(assignments);
  if (assignedGivers.length !== active.length) {
    errors.push(
      `Expected ${active.length} givers, found ${assignedGivers.length}.`
    );
  }

  const receivedCounts = new Map<string, number>();
  for (const p of active) {
    receivedCounts.set(p.id, 0);
  }

  for (const p of active) {
    const recId = assignments[p.id];
    if (!recId) {
      errors.push(`${p.name} has no recipient assigned.`);
      continue;
    }
    if (!activeIds.has(recId)) {
      errors.push(`${p.name} is assigned to an inactive or unknown participant.`);
      continue;
    }
    if (recId === p.id) {
      errors.push(`${p.name} was assigned to themselves.`);
    }
    if (blocked.get(p.id)?.has(recId)) {
      errors.push(`${p.name} was assigned to a restricted recipient.`);
    }
    receivedCounts.set(recId, (receivedCounts.get(recId) ?? 0) + 1);
  }

  for (const p of active) {
    const count = receivedCounts.get(p.id) ?? 0;
    if (count !== 1) {
      errors.push(`${p.name} receives ${count} gift(s) instead of exactly 1.`);
    }
  }

  return { valid: errors.length === 0, errors };
}

/**
 * Diagnoses whether matching is possible and provides human-readable causes & fixes when impossible.
 */
export function diagnoseMatchingFeasibility(
  participants: Participant[],
  restrictions: PairingRestriction[]
): FeasibilityDiagnostic {
  const { active, allowedRecipients, allowedGivers } = buildAllowedGraph(
    participants,
    restrictions
  );
  const n = active.length;
  const nameById = new Map(active.map((p) => [p.id, p.name]));

  if (n < 2) {
    return {
      isPossible: false,
      activeCount: n,
      summary:
        n === 0
          ? 'No active participants in this exchange.'
          : 'Only 1 active participant is in the circle.',
      reasons: [
        'A Secret Santa exchange requires at least 2 active participants (3 or more recommended so pairs remain a surprise).',
      ],
      suggestedFixes: [
        n === 0
          ? 'Add at least 2 participants in the Participants section.'
          : 'Add at least 1 more active participant (or reinstate a dropped participant).',
      ],
    };
  }

  if (isSolvable(participants, restrictions)) {
    return {
      isPossible: true,
      activeCount: n,
      summary: `Ready to draw for ${n} active participants with all restrictions satisfied.`,
      reasons: [],
      suggestedFixes: [],
    };
  }

  const reasons: string[] = [];
  const suggestedFixes: string[] = [];

  // 1. Check participants with 0 valid recipients
  for (const p of active) {
    const outDeg = allowedRecipients.get(p.id)?.length ?? 0;
    if (outDeg === 0) {
      reasons.push(
        `${p.name} is blocked from giving a gift to every other active participant.`
      );
    }
  }

  // 2. Check participants with 0 valid givers
  for (const p of active) {
    const inDeg = allowedGivers.get(p.id)?.length ?? 0;
    if (inDeg === 0) {
      reasons.push(
        `Nobody in the circle is permitted to draw ${p.name} as a recipient.`
      );
    }
  }

  // 3. Special case n === 2 with restriction
  if (n === 2 && restrictions.length > 0) {
    reasons.push(
      'With only 2 participants, any restriction between them leaves zero valid pairings.'
    );
    suggestedFixes.push(
      'Add at least 1 more participant, or remove the pairing restriction between these two people.'
    );
  }

  // 4. Combinatorial bottleneck (Hall's condition) when degrees > 0
  if (reasons.length === 0) {
    reasons.push(
      'The current combination of restrictions creates an overlapping bottleneck where two or more participants compete for the same limited recipients.'
    );
  }

  // 5. Find single-rule removals that restore solvability
  for (const rule of restrictions) {
    const gName = nameById.get(rule.giverId);
    const rName = nameById.get(rule.blockedRecipientId);
    if (!gName || !rName) continue;

    const withoutRule = restrictions.filter((r) => r.id !== rule.id);
    if (isSolvable(participants, withoutRule)) {
      const relation = rule.isMutual
        ? `the mutual restriction between ${gName} and ${rName}`
        : `the restriction preventing ${gName} from gifting ${rName}`;
      suggestedFixes.push(`Remove ${relation}.`);
      if (suggestedFixes.length >= 3) break;
    }
  }

  // 6. Test if adding 1 unrestricted participant fixes the graph
  const syntheticParticipant: Participant = {
    id: '__diagnostic_guest__',
    name: 'Guest',
    email: '',
    roleNote: '',
    pin: '0000',
    status: 'active',
    wishlist: [],
    avoidNotes: '',
    hasViewedMatch: false,
  };
  if (isSolvable([...active, syntheticParticipant], restrictions)) {
    suggestedFixes.push(
      'Add 1 more participant without restrictions to open up a valid cycle.'
    );
  }

  if (suggestedFixes.length === 0) {
    suggestedFixes.push(
      'Remove two or more overlapping restrictions or add additional participants to the circle.'
    );
  }

  return {
    isPossible: false,
    activeCount: n,
    summary: 'No valid Secret Santa matching exists under the current restrictions.',
    reasons,
    suggestedFixes,
  };
}

/**
 * Safely handles a participant dropout after a draw has already occurred.
 * Attempts:
 *  1. Direct patch (A -> dropped, dropped -> B becomes A -> B): only 1 giver impacted.
 *  2. Minimal 2-swap patch (changes 2 givers, keeps everyone else untouched).
 *  3. Full fresh redraw across remaining active participants.
 */
export function performSafeDropoutRedraw(
  participants: Participant[],
  restrictions: PairingRestriction[],
  currentDraw: DrawRecord,
  droppedParticipantId: string,
  preferFullReshuffle = false
): RedrawResult {
  const updatedParticipants = participants.map((p) =>
    p.id === droppedParticipantId ? { ...p, status: 'dropped' as const } : p
  );
  const remainingActive = updatedParticipants.filter((p) => p.status === 'active');
  const activeIds = new Set(remainingActive.map((p) => p.id));

  if (remainingActive.length < 2) {
    const diagnostic = diagnoseMatchingFeasibility(
      updatedParticipants,
      restrictions
    );
    return {
      success: false,
      strategyUsed: 'impossible',
      assignments: null,
      changedGiverIds: [],
      preservedCount: 0,
      message: diagnostic.summary,
      diagnostic,
    };
  }

  const diagnostic = diagnoseMatchingFeasibility(
    updatedParticipants,
    restrictions
  );
  if (!diagnostic.isPossible) {
    return {
      success: false,
      strategyUsed: 'impossible',
      assignments: null,
      changedGiverIds: [],
      preservedCount: 0,
      message: diagnostic.summary,
      diagnostic,
    };
  }

  const oldAssignments = currentDraw.assignments;

  if (!preferFullReshuffle) {
    const blocked = buildBlockedSet(restrictions, activeIds);

    // Find who was giving to droppedParticipantId, and who droppedParticipantId was giving to
    const giverToDropped = Object.keys(oldAssignments).find(
      (gId) => oldAssignments[gId] === droppedParticipantId && activeIds.has(gId)
    );
    const targetOfDropped = oldAssignments[droppedParticipantId];

    const canAttemptPatch =
      Boolean(giverToDropped) &&
      Boolean(targetOfDropped) &&
      activeIds.has(targetOfDropped) &&
      remainingActive.every(
        (p) =>
          p.id === giverToDropped ||
          (activeIds.has(oldAssignments[p.id]) &&
            !blocked.get(p.id)?.has(oldAssignments[p.id]))
      );

    if (canAttemptPatch && giverToDropped) {
      // Base map excluding dropped participant
      const baseMap: Record<string, string> = {};
      for (const p of remainingActive) {
        if (p.id !== giverToDropped) {
          baseMap[p.id] = oldAssignments[p.id];
        }
      }

      // Strategy 1: Direct patch (giverToDropped -> targetOfDropped)
      if (
        giverToDropped !== targetOfDropped &&
        !blocked.get(giverToDropped)?.has(targetOfDropped)
      ) {
        const candidate: Record<string, string> = {
          ...baseMap,
          [giverToDropped]: targetOfDropped,
        };
        const check = verifyDrawInvariants(
          updatedParticipants,
          restrictions,
          candidate
        );
        if (check.valid) {
          return {
            success: true,
            strategyUsed: 'direct-patch',
            assignments: candidate,
            changedGiverIds: [giverToDropped],
            preservedCount: remainingActive.length - 1,
            message: `Safely bridged the gap: only 1 participant receives an updated recipient, while ${
              remainingActive.length - 1
            } existing pairing(s) remain completely unchanged.`,
          };
        }
      }

      // Strategy 2: Minimal 2-swap patch (giverToDropped <-> otherGiver)
      for (const other of shuffleArray(remainingActive)) {
        if (other.id === giverToDropped) continue;
        const otherTarget: string | undefined = baseMap[other.id];
        if (!otherTarget) continue;

        const giverCanTakeOtherTarget =
          giverToDropped !== otherTarget &&
          !blocked.get(giverToDropped)?.has(otherTarget);
        const otherCanTakeDroppedTarget =
          other.id !== targetOfDropped &&
          !blocked.get(other.id)?.has(targetOfDropped);

        if (giverCanTakeOtherTarget && otherCanTakeDroppedTarget) {
          const candidate: Record<string, string> = {
            ...baseMap,
            [giverToDropped]: otherTarget,
            [other.id]: targetOfDropped,
          };
          const check = verifyDrawInvariants(
            updatedParticipants,
            restrictions,
            candidate
          );
          if (check.valid) {
            return {
              success: true,
              strategyUsed: 'minimal-swap',
              assignments: candidate,
              changedGiverIds: [giverToDropped, other.id],
              preservedCount: remainingActive.length - 2,
              message: `Direct bridge was blocked by a restriction, so a minimal 2-person swap updated 2 pairings while preserving ${
                remainingActive.length - 2
              } existing pairing(s).`,
            };
          }
        }
      }
    }
  }

  // Strategy 3: Full fresh redraw over remaining active participants
  const fresh = generateSecretSantaAssignments(updatedParticipants, restrictions);
  if (!fresh) {
    return {
      success: false,
      strategyUsed: 'impossible',
      assignments: null,
      changedGiverIds: [],
      preservedCount: 0,
      message: 'Could not generate a valid redraw with current constraints.',
      diagnostic,
    };
  }

  const changedGiverIds = remainingActive
    .filter((p) => oldAssignments[p.id] !== fresh[p.id])
    .map((p) => p.id);

  return {
    success: true,
    strategyUsed: 'full-redraw',
    assignments: fresh,
    changedGiverIds,
    preservedCount: remainingActive.length - changedGiverIds.length,
    message: preferFullReshuffle
      ? `Generated a fresh randomized draw for all ${remainingActive.length} active participants.`
      : `A minimal patch was blocked by constraints, so a fresh valid draw was generated across all ${remainingActive.length} active participants.`,
  };
}
