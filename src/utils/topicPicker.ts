import { SPEAKING_TOPICS, SpeakingTopic, TopicLevel } from '../data/speakingTopics';

const SEEN_KEY = 'wasel_topics_seen_v1';

export interface SeenState {
  seen: string[]; // topic ids already drawn in the current round
  rounds: number; // how many full rounds were completed
}

export function readSeen(storage: Pick<Storage, 'getItem'> = localStorage): SeenState {
  try {
    const raw = storage.getItem(SEEN_KEY);
    if (!raw) return { seen: [], rounds: 0 };
    const p = JSON.parse(raw) as Partial<SeenState>;
    return {
      seen: Array.isArray(p.seen) ? p.seen.filter((x): x is string => typeof x === 'string') : [],
      rounds: typeof p.rounds === 'number' ? p.rounds : 0,
    };
  } catch {
    return { seen: [], rounds: 0 };
  }
}

export function writeSeen(s: SeenState, storage: Pick<Storage, 'setItem'> = localStorage): void {
  try {
    storage.setItem(SEEN_KEY, JSON.stringify(s));
  } catch {
    // Ignore storage errors: worst case a topic can repeat
  }
}

/**
 * Draws a random topic that was not drawn yet in the current round.
 * A round ends only when every topic in the chosen difficulty was drawn, then it restarts,
 * so a topic can never come back before all the others did.
 * Pure: pass the state in, get the new state out.
 */
export function drawTopic(
  state: SeenState,
  level: TopicLevel | 'all',
  rng: () => number = Math.random,
  topics: SpeakingTopic[] = SPEAKING_TOPICS,
  avoidId?: string
): { topic: SpeakingTopic; next: SeenState } {
  const pool = topics.filter((t) => level === 'all' || t.level === level);
  const seenSet = new Set(state.seen);
  let fresh = pool.filter((t) => !seenSet.has(t.id));
  let rounds = state.rounds;
  let seen = state.seen;

  if (fresh.length === 0) {
    // Pool exhausted: start a new round for this pool only
    const poolIds = new Set(pool.map((t) => t.id));
    seen = seen.filter((id) => !poolIds.has(id));
    fresh = pool;
    rounds += 1;
  }
  // Avoid showing the same topic twice in a row right after a reset
  const candidates = fresh.length > 1 && avoidId ? fresh.filter((t) => t.id !== avoidId) : fresh;
  const topic = candidates[Math.min(candidates.length - 1, Math.floor(rng() * candidates.length))];
  return { topic, next: { seen: [...seen, topic.id], rounds } };
}

export function remainingInRound(state: SeenState, level: TopicLevel | 'all', topics = SPEAKING_TOPICS): number {
  const seen = new Set(state.seen);
  return topics.filter((t) => (level === 'all' || t.level === level) && !seen.has(t.id)).length;
}
