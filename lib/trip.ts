export type Avatar =
  | { type: "photo"; src: string }
  | { type: "initial"; letter: string; bg: string; color: string };

export type Member = {
  id: string;
  name: string;
  avatar: Avatar;
  /** The current user — drives "My Expenses" and the "You owe X to Y" summary. */
  isMe?: boolean;
};

export const MEMBERS: Member[] = [
  { id: "ari", name: "Ari", avatar: { type: "photo", src: "/prototype/images/avatar-ari.jpg" }, isMe: true },
  { id: "jack", name: "Jack", avatar: { type: "initial", letter: "J", bg: "#D9CCFF", color: "#4000ff" } },
  { id: "nic", name: "Nic", avatar: { type: "initial", letter: "N", bg: "#FFEBCC", color: "#f90" } },
  { id: "raquel", name: "Raquel", avatar: { type: "photo", src: "/prototype/images/avatar-raquel.jpg" } },
];

export const ME_ID = MEMBERS.find((m) => m.isMe)!.id;

// Brand accent colors from app/globals.css (primary/highlight/success/attention) reused as an avatar
// palette — `warning` (#ffd600, pure yellow) is skipped because it's too low-contrast for avatar
// letter text. Each entry's `bg` is that same color at 20% opacity, matching the existing initial
// avatars (Jack: #D9CCFF over #4000ff, Nic: #FFEBCC over #f90 — both work out to color-at-20%-over-white).
const AVATAR_PALETTE: { color: string; bg: string }[] = [
  { color: "#6173d4", bg: "rgba(97,115,212,0.2)" }, // primary
  { color: "#c50296", bg: "rgba(197,2,150,0.2)" }, // highlight
  { color: "#4ccaa1", bg: "rgba(76,202,161,0.2)" }, // success
  { color: "#ff9b25", bg: "rgba(255,155,37,0.2)" }, // attention
];

/** Generates an "initial" avatar for a newly typed participant name — cycles through the brand
 * accent palette above by the participant's position (0-indexed) among newly added members. Return
 * type is narrowed to the "initial" branch (not the broader `Avatar` union) since that's always what
 * this actually produces — lets call sites read `.bg`/`.letter`/`.color` straight off the result. */
export function generateAvatarForName(name: string, position: number): Extract<Avatar, { type: "initial" }> {
  const { color, bg } = AVATAR_PALETTE[position % AVATAR_PALETTE.length];
  return { type: "initial", letter: name.trim().charAt(0).toUpperCase(), bg, color };
}

/** Adds a new participant from Edit group's "Add another participant" flow. Being new, they simply
 * don't appear in any past expense's `splitBetween`/`paidBy` — `getNetBalances` starts every member at
 * 0 and only moves that number for expenses that actually reference them, so past expenses don't
 * affect a newly added member with no code beyond just... adding them. */
export function addMember(name: string, avatar: Avatar): Member {
  // Includes a random suffix, not just Date.now() — adding several participants in one Save runs
  // synchronously in a loop, fast enough that two calls can land in the same millisecond and would
  // otherwise collide on id.
  const newMember: Member = { id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, name, avatar };
  MEMBERS.push(newMember);
  return newMember;
}

export type Attachment = {
  name: string;
  /** Object URL (from `URL.createObjectURL`) for image files — a real preview thumbnail. Null for
   * anything else (PDFs, docs, etc.), which shows a generic file icon instead. Valid for the lifetime
   * of the page (not tied to any component), so it still works once shown on Event detail. */
  previewUrl: string | null;
};

export type ItineraryItem = {
  id: string;
  emoji: string;
  title: string;
  location?: string;
  /** Matches the source design's per-item font choice for the location line (kept as-is, not unified). */
  locationFont?: "manrope" | "montserrat";
  time?: string;
  group: string;
  note?: string;
  attachments?: Attachment[];
  /** Which of Add event's three tabs this item came from — undefined/"activity" for anything typed
   * through the (fully built) Activity tab, matching every seed item except the two below. Only "stay"
   * and "transport" actually mean anything right now: Edit activity checks this to show a real "No
   * design for this tab yet." message (matching Add event's own Stay/Transport tabs) instead of the
   * Activity-shaped edit form for the flight and hotel-checkin items, since neither of those tabs has a
   * real form built yet — showing the Activity form for them would silently let you "edit" fields
   * (Direction, generic Title) that don't reflect what a real Stay/Transport edit screen would ask for. */
  type?: "activity" | "stay" | "transport";
  /** Set when this item was created from Add event's Poll chip rather than typed in directly. While
   * `status` isn't "closed", the Itinerary tab renders this item as the interactive `PollCard` (voting
   * UI) instead of a regular list row — the item's own `title`/`emoji` are just the poll question until
   * then. Once closed, the winning option becomes the item's real `title`/`emoji` and it behaves exactly
   * like any other event from that point on; `poll` stays attached as a permanent record of its origin,
   * which is what makes Edit activity show "Completed" instead of no chip at all. */
  poll?: {
    question: string;
    options: string[];
    /** memberId → chosen option index. Single choice — voting again just overwrites your own entry. */
    votes: Record<string, number>;
    status: "open" | "closing" | "closed";
    /** Timestamp (ms) the "closing" grace period ends — set when `status` becomes "closing". */
    closesAt?: number;
  };
};

export const ITINERARY_ITEMS: ItineraryItem[] = [
  { id: "beach", emoji: "🏖️", title: "Go to the beach", time: "10:30", group: "Today" },
  {
    id: "ceramics-museum",
    emoji: "🏺",
    title: "Ceramics Museum",
    location: "R. Me. Deus 4, 1900-312",
    locationFont: "manrope",
    time: "10:30",
    group: "Yesterday",
  },
  {
    id: "flight",
    emoji: "✈️",
    title: "Flight Madrid → Lisbon",
    location: "Av de la Hispanidad, 28042",
    locationFont: "montserrat",
    time: "08:45",
    group: "2 days ago",
    type: "transport",
  },
  {
    id: "checkin-hotel",
    emoji: "🏨",
    title: "Check-in hotel",
    location: "Tv. do Fala-Só 24B, 1250-109",
    locationFont: "montserrat",
    time: "15:00",
    group: "2 days ago",
    type: "stay",
  },
];

export function getItineraryItemById(id: string): ItineraryItem | undefined {
  return ITINERARY_ITEMS.find((i) => i.id === id);
}

/** Updates an existing itinerary item in place (used by Edit activity). */
export function updateItineraryItem(id: string, updates: Partial<Omit<ItineraryItem, "id">>): void {
  const item = ITINERARY_ITEMS.find((i) => i.id === id);
  if (item) Object.assign(item, updates);
}

/** Keyword → emoji, checked in order (first match wins) against the lowercased title. Not
 * exhaustive — covers common trip activities; falls back to a generic pin when nothing matches. */
const EMOJI_KEYWORDS: [string[], string][] = [
  [["beach", "sea", "sand"], "🏖️"],
  [["museum", "gallery", "exhibit"], "🏛️"],
  [["flight", "airport", "plane"], "✈️"],
  [["train"], "🚆"],
  [["bus"], "🚌"],
  [["taxi", "car", "rental", "drive"], "🚗"],
  [["boat", "cruise", "sail", "ferry"], "⛵"],
  [["hotel", "check-in", "checkin", "check in"], "🏨"],
  [["dinner", "restaurant", "lunch", "breakfast", "eat", "food"], "🍽️"],
  [["coffee", "cafe", "café"], "☕"],
  [["drink", "bar", "cocktail", "pub"], "🍸"],
  [["wine", "tasting", "vineyard"], "🍷"],
  [["shopping", "shop", "market", "mall"], "🛍️"],
  [["hike", "hiking", "trail", "mountain"], "🥾"],
  [["swim", "pool"], "🏊"],
  [["concert", "music", "show", "theater", "theatre"], "🎵"],
  [["party", "club", "dance"], "🎉"],
  [["park", "garden"], "🌳"],
  [["church", "cathedral"], "⛪"],
  [["castle", "palace"], "🏰"],
  [["spa", "massage"], "💆"],
  [["gym", "workout"], "🏋️"],
  [["photo", "photography"], "📷"],
  [["sunset"], "🌅"],
  [["picnic"], "🧺"],
  [["walk", "tour"], "🚶"],
];

/** Picks an emoji for a new itinerary card by scanning the title for known keywords — e.g. a title
 * containing "dinner" or "restaurant" gets 🍽️. Falls back to a generic pin when nothing matches,
 * since there's no icon-picker UI yet for the user to choose one directly. */
export function pickEmojiForTitle(title: string): string {
  const lower = title.toLowerCase();
  for (const [keywords, emoji] of EMOJI_KEYWORDS) {
    if (keywords.some((keyword) => lower.includes(keyword))) return emoji;
  }
  return "📍";
}

/** Adds a new event created from the Add event screen. Only `title` and `group` are required — the
 * rest (location, time) show on the card only when provided, per the design. */
export function addItineraryItem(item: Omit<ItineraryItem, "id">): ItineraryItem {
  const newItem: ItineraryItem = { ...item, id: `custom-${Date.now()}` };
  ITINERARY_ITEMS.push(newItem);
  return newItem;
}

/** How long a poll's "closing" grace period actually lasts once every eligible voter has voted with no
 * tie. Deliberately shorter than what the poll card's own copy says ("Poll closes in 1 min.") — per
 * user request, the real wait is 10s while the displayed text stays "1 min" (real Figma copy, left
 * unchanged). */
export const POLL_GRACE_PERIOD_MS = 10_000;

type PollData = NonNullable<ItineraryItem["poll"]>;

/** The option (or tied options) with the most votes. `tie` is true only when at least one vote has
 * been cast and more than one option shares the lead — a poll with zero votes isn't a "tie". */
export function getPollWinner(poll: PollData): { index: number; tie: boolean } {
  const counts = poll.options.map((_, i) => Object.values(poll.votes).filter((v) => v === i).length);
  const max = Math.max(...counts);
  const leaders = counts.reduce<number[]>((acc, c, i) => (c === max ? [...acc, i] : acc), []);
  return { index: leaders[0], tie: max > 0 && leaders.length > 1 };
}

/** Records (or changes) one member's vote — single choice, so voting again just overwrites their
 * previous pick. Only mutates the vote map; recomputing the poll's open/closing status is a separate
 * step (`recomputePollStatus`) since casting a vote and simulating the rest of the group both need it. */
export function castVote(itemId: string, memberId: string, optionIndex: number): void {
  const item = getItineraryItemById(itemId);
  if (!item?.poll) return;
  item.poll.votes[memberId] = optionIndex;
}

/** Re-derives a poll's `open`/`closing` status from its current votes — called after any vote change.
 * Moves to "closing" (starting the grace period) the moment every current member has voted with no
 * tie; drops back to "open" if a changed vote breaks that (e.g. the organizer switches their pick into
 * a tie) before the grace period has actually elapsed. Never touches an already-"closed" poll. A poll
 * that stays `allVoted && tie` simply sits "open" with no path forward from voting alone — that's the
 * real, designed "It's a tie" state `PollVotesSheet` shows a manual winner-picker for, not a bug to
 * paper over (an earlier pass had a `breakTieIfAny` that silently nudged a simulated vote to avoid this
 * ever happening; removed once a real UI for it existed). */
export function recomputePollStatus(itemId: string): void {
  const item = getItineraryItemById(itemId);
  if (!item?.poll || item.poll.status === "closed") return;
  const poll = item.poll;
  const allVoted = MEMBERS.every((m) => poll.votes[m.id] !== undefined);
  const settled = allVoted && !getPollWinner(poll).tie;
  if (settled && poll.status === "open") {
    poll.status = "closing";
    poll.closesAt = Date.now() + POLL_GRACE_PERIOD_MS;
  } else if (!settled && poll.status === "closing") {
    poll.status = "open";
    poll.closesAt = undefined;
  }
}

/** Closes a poll — the grace period timing out, the organizer tapping "End poll" early, or confirming
 * a winner from the manual tie-picker. `winnerIndex` lets that last case (`PollVotesSheet`'s "Confirm
 * winner") pick which of the tied options actually won, since a plain forced-close has no organizer
 * choice to go on and just falls back to `getPollWinner` (first among ties). The winning option becomes
 * the item's real title, so from this point it's a normal itinerary event; `poll` stays on the item as
 * a permanent record of its origin (`status: "closed"`), which is what Edit activity checks for the
 * "Completed" chip.
 *
 * The emoji is picked from the poll *question* first, falling back to the winning option's own name
 * only if the question doesn't match any keyword. A poll's options are usually proper names (a
 * restaurant, a venue) that don't themselves contain an activity keyword — e.g. "Sea Me Peixaria
 * Moderna" would otherwise wrongly match the "sea" → 🏖️ keyword through its own name — while the
 * question almost always states the actual activity ("Where shall we go for dinner?" → 🍽️ via
 * "dinner"), same as how a manually-typed event's title picks its own emoji. */
export function closePoll(itemId: string, winnerIndex?: number): void {
  const item = getItineraryItemById(itemId);
  if (!item?.poll || item.poll.status === "closed") return;
  const index = winnerIndex ?? getPollWinner(item.poll).index;
  const winningTitle = item.poll.options[index];
  const questionEmoji = pickEmojiForTitle(item.poll.question);
  item.title = winningTitle;
  item.emoji = questionEmoji !== "📍" ? questionEmoji : pickEmojiForTitle(winningTitle);
  item.poll.status = "closed";
  item.poll.closesAt = undefined;
}

// Every group label this prototype's data actually uses, oldest first — the itinerary reads
// chronologically top-to-bottom (oldest day first, "Today" last), per user request, unlike the
// Expenses tab's own groups, which are deliberately "Today"-first instead (most recent activity).
// This is a fixed lookup rather than real date parsing since groups here are just relative-day labels,
// not real dates; any label not in this list (shouldn't happen with the current data model) sorts last.
const ITINERARY_GROUP_ORDER = ["2 days ago", "Yesterday", "Today"];

/** Groups, oldest-first (see `ITINERARY_GROUP_ORDER`). Within each group, items are sorted
 * earliest-time-first; items with no time (not yet set) sort last. */
export function groupItineraryItems(items: ItineraryItem[]): { group: string; items: ItineraryItem[] }[] {
  const order: string[] = [];
  const byGroup = new Map<string, ItineraryItem[]>();
  for (const item of items) {
    if (!byGroup.has(item.group)) {
      order.push(item.group);
      byGroup.set(item.group, []);
    }
    byGroup.get(item.group)!.push(item);
  }
  order.sort((a, b) => {
    const rankA = ITINERARY_GROUP_ORDER.indexOf(a);
    const rankB = ITINERARY_GROUP_ORDER.indexOf(b);
    return (rankA === -1 ? ITINERARY_GROUP_ORDER.length : rankA) - (rankB === -1 ? ITINERARY_GROUP_ORDER.length : rankB);
  });
  return order.map((group) => ({
    group,
    items: [...byGroup.get(group)!].sort((a, b) => {
      if (!a.time && !b.time) return 0;
      if (!a.time) return 1;
      if (!b.time) return -1;
      return a.time.localeCompare(b.time);
    }),
  }));
}

export type Expense = {
  id: string;
  emoji: string;
  title: string;
  /** The itinerary event this expense is for, if any. When set, the linked event's title is shown
   * as the expense's description instead of free text — when absent, no description is shown at all. */
  itineraryItemId?: string;
  /** Amount in euros. */
  amount: number;
  paidBy: string;
  /** Member ids the cost is split evenly between. */
  splitBetween: string[];
  group: string;
};

export const EXPENSES: Expense[] = [
  {
    id: "museum-tickets",
    emoji: "🏺",
    title: "Museum tickets",
    itineraryItemId: "ceramics-museum",
    amount: 20,
    paidBy: "ari",
    splitBetween: ["ari", "jack", "nic", "raquel"],
    group: "Yesterday",
  },
  {
    id: "flight",
    emoji: "✈️",
    title: "Filght",
    itineraryItemId: "flight",
    amount: 235,
    paidBy: "nic",
    splitBetween: ["ari", "jack", "nic", "raquel"],
    group: "2 days ago",
  },
  {
    id: "hotel",
    emoji: "🏨",
    title: "Hotel",
    itineraryItemId: "checkin-hotel",
    amount: 350,
    paidBy: "nic",
    splitBetween: ["ari", "jack", "nic", "raquel"],
    group: "2 days ago",
  },
  {
    id: "supermarket",
    emoji: "🛒",
    title: "Supermarket",
    amount: 30,
    paidBy: "nic",
    splitBetween: ["ari", "jack", "nic", "raquel"],
    group: "2 days ago",
  },
];

/** The linked itinerary event's title, or undefined if this expense isn't linked to one. */
export function getExpenseDescription(expense: Expense): string | undefined {
  if (!expense.itineraryItemId) return undefined;
  return getItineraryItemById(expense.itineraryItemId)?.title;
}

/** All expenses linked to a given itinerary item — used by the Event detail screen. */
export function getExpensesForItineraryItem(itineraryItemId: string): Expense[] {
  return EXPENSES.filter((e) => e.itineraryItemId === itineraryItemId);
}

/** Adds a new expense from the "Add expense" modal. */
export function addExpense(expense: Omit<Expense, "id">): Expense {
  const newExpense: Expense = { ...expense, id: `custom-${Date.now()}` };
  EXPENSES.push(newExpense);
  return newExpense;
}

/** Marks one `Settlement` (from `simplifyDebts`) as paid, from the Balance detail sheet's "It's
 * paid!" button — recorded as a real "Refunds" expense (paid by the debtor, split with only the
 * creditor) rather than a separate "settled" flag, so it folds into `getNetBalances` the exact same
 * way any other expense does: the debtor's net rises by `amount` (they "paid" it), the creditor's net
 * falls by the same (they "consumed" it) — together canceling exactly that pairwise debt without
 * touching the original expense history it came from. */
export function settleDebt(from: string, to: string, amount: number): Expense {
  return addExpense({ title: "Refunds", emoji: "↩️", paidBy: from, splitBetween: [to], amount, group: "Today" });
}

export function formatCurrency(amount: number): string {
  const formatted = Math.abs(amount).toLocaleString("de-DE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `${amount < 0 ? "-" : ""}${formatted} €`;
}

export function getMemberById(id: string): Member | undefined {
  return MEMBERS.find((m) => m.id === id);
}

/** Whether a member is tied to any expense (as payer or in the split) — used to block removing them
 * from Edit group, per user feedback: a member with expenses already pinned to them can't be deleted,
 * but can still be renamed. */
export function memberHasExpenses(memberId: string): boolean {
  return EXPENSES.some((e) => e.paidBy === memberId || e.splitBetween.includes(memberId));
}

export function renameMember(id: string, name: string): void {
  const member = getMemberById(id);
  if (member) member.name = name;
}

export function removeMember(id: string): void {
  const index = MEMBERS.findIndex((m) => m.id === id);
  if (index !== -1) MEMBERS.splice(index, 1);
}

/** "By <Name>" / "By <Name> (me)" — shared by the Expenses tab and Event detail. */
export function getPayerLabel(memberId: string): string {
  const member = getMemberById(memberId);
  if (!member) return "";
  return `By ${member.name}${member.isMe ? " (me)" : ""}`;
}

/** Groups, in first-seen order — except "Today", which always leads regardless of where it was first
 * seen. Every seed expense predates "Today", so a newly added one (pushed to the end of `EXPENSES`)
 * would otherwise create a "Today" group that sorts last, even though it's the most recent thing that
 * happened. The itinerary's own "Today" group doesn't need this special case since its seed data
 * already starts with a "Today" item. */
export function groupExpenses(expenses: Expense[]): { group: string; items: Expense[] }[] {
  const order: string[] = [];
  const byGroup = new Map<string, Expense[]>();
  for (const expense of expenses) {
    if (!byGroup.has(expense.group)) {
      order.push(expense.group);
      byGroup.set(expense.group, []);
    }
    byGroup.get(expense.group)!.push(expense);
  }
  order.sort((a, b) => (a === "Today" ? -1 : b === "Today" ? 1 : 0));
  return order.map((group) => ({ group, items: byGroup.get(group)! }));
}

export function getTotalExpenses(expenses: Expense[]): number {
  return expenses.reduce((sum, e) => sum + e.amount, 0);
}

/** What a member personally owes across all expenses, based on their share of each split — not what they paid. */
export function getMemberShare(expenses: Expense[], memberId: string): number {
  return expenses.reduce((sum, e) => {
    if (!e.splitBetween.includes(memberId)) return sum;
    return sum + e.amount / e.splitBetween.length;
  }, 0);
}

/** Net balance per member: what they paid minus what they consumed. Positive = owed money, negative = owes money. */
export function getNetBalances(expenses: Expense[], members: Member[]): Record<string, number> {
  const balances: Record<string, number> = {};
  for (const member of members) balances[member.id] = 0;
  for (const expense of expenses) {
    const share = expense.amount / expense.splitBetween.length;
    for (const memberId of expense.splitBetween) {
      balances[memberId] -= share;
    }
    balances[expense.paidBy] += expense.amount;
  }
  return balances;
}

export type Settlement = { from: string; to: string; amount: number };

/** Greedy debt simplification: each debtor pays down the largest creditor(s) first, minimizing the number of transactions. */
export function simplifyDebts(balances: Record<string, number>): Settlement[] {
  const EPSILON = 0.005;
  const debtors = Object.entries(balances)
    .filter(([, amount]) => amount < -EPSILON)
    .map(([id, amount]) => ({ id, amount: -amount }))
    .sort((a, b) => b.amount - a.amount);
  const creditors = Object.entries(balances)
    .filter(([, amount]) => amount > EPSILON)
    .map(([id, amount]) => ({ id, amount }))
    .sort((a, b) => b.amount - a.amount);

  const settlements: Settlement[] = [];
  let i = 0;
  let j = 0;
  while (i < debtors.length && j < creditors.length) {
    const amount = Math.min(debtors[i].amount, creditors[j].amount);
    settlements.push({ from: debtors[i].id, to: creditors[j].id, amount });
    debtors[i].amount -= amount;
    creditors[j].amount -= amount;
    if (debtors[i].amount <= EPSILON) i++;
    if (creditors[j].amount <= EPSILON) j++;
  }
  return settlements;
}
