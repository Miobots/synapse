/**
 * Reminders screen logic (S3.1), kept out of the JSX so it runs under `npm test`.
 *
 * The Brain owns every reminder: the app only words what the Brain sent, and turns a filled-in
 * form into a `reminder.upsert`. Rules and times are the protocol's (local `HH:MM`, `mon`…`sun`).
 */

import {
  LOCAL_DATE_PATTERN,
  LOCAL_TIME_PATTERN,
  WEEKDAYS,
  type Reminder,
  type ReminderEntry,
  type ReminderFiring,
  type ReminderRule,
  type ReminderView,
  type Weekday,
} from '../protocol/index.ts'
import type { CommandOutcome, LinkStatus } from '../link/client.ts'

export const DAY_LABEL: Record<Weekday, string> = { mon: 'Mon', tue: 'Tue', wed: 'Wed', thu: 'Thu', fri: 'Fri', sat: 'Sat', sun: 'Sun' }
const WEEKDAY_OF_DATE = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const MONTH = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const pad = (n: number) => String(n).padStart(2, '0')

/** `"2026-12-31"` → `"Thu 31 Dec 2026"`. */
function dateInWords(date: string): string {
  const [y, m, d] = date.split('-').map(Number) as [number, number, number]
  return `${WEEKDAY_OF_DATE[new Date(Date.UTC(y, m - 1, d)).getUTCDay()]} ${d} ${MONTH[m - 1]} ${y}`
}

/** How the rule reads in the list: "Every day at 21:00", "Every Mon, Thu at 07:00". */
export function ruleInWords(rule: ReminderRule): string {
  switch (rule.freq) {
    case 'once':
      return `Once, ${dateInWords(rule.date)} at ${rule.time}`
    case 'daily':
      return `Every day at ${rule.time}`
    case 'weekdays':
      return `Weekdays at ${rule.time}`
    case 'weekly':
      if (rule.days.length === WEEKDAYS.length) return `Every day at ${rule.time}`
      return `Every ${WEEKDAYS.filter((d) => rule.days.includes(d)).map((d) => DAY_LABEL[d]).join(', ')} at ${rule.time}`
  }
}

/** An instant in the phone's own clock: "today 21:00", "yesterday 08:00", "Mon 7 Dec 09:30". */
export function whenInWords(ms: number, nowMs: number): string {
  const at = new Date(ms)
  const now = new Date(nowMs)
  const days = Math.round(
    (new Date(at.getFullYear(), at.getMonth(), at.getDate()).getTime() -
      new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()) / 86_400_000,
  )
  const time = `${pad(at.getHours())}:${pad(at.getMinutes())}`
  if (days === 0) return `today ${time}`
  if (days === 1) return `tomorrow ${time}`
  if (days === -1) return `yesterday ${time}`
  const year = at.getFullYear() === now.getFullYear() ? '' : ` ${at.getFullYear()}`
  return `${WEEKDAY_OF_DATE[at.getDay()]} ${at.getDate()} ${MONTH[at.getMonth()]}${year} ${time}`
}

/** The second line of a reminder's row: when next, and when it last spoke. */
export function reminderDetail(entry: ReminderEntry, view: ReminderView, nowMs: number): string {
  const next = entry.next_due_ms === undefined ? 'No more times' : `Next ${whenInWords(entry.next_due_ms, nowMs)}`
  const last = lastFiring(view, entry.reminder_id)
  return last ? `${next} · last announced ${whenInWords(last.fired_at_ms, nowMs)}` : next
}

/** The newest firing of one reminder. The Brain sends firings newest first. */
export function lastFiring(view: ReminderView, reminderId: string): ReminderFiring | undefined {
  return view.firings.find((f) => f.reminder_id === reminderId)
}

/** Whether a snooze may be offered for this firing: only the latest of a reminder that still exists. */
export function canSnooze(view: ReminderView, firing: ReminderFiring): boolean {
  return view.reminders.some((r) => r.reminder_id === firing.reminder_id) &&
    lastFiring(view, firing.reminder_id)?.occurrence_id === firing.occurrence_id
}

/** The zone to show beside a time, or undefined when it is the phone's own. */
export function zoneNote(tz: string, phone: string = phoneZone()): string | undefined {
  return tz === phone ? undefined : `${tz} time`
}

/** What the form holds. Strings throughout, as typed; checked only on save. */
export interface ReminderDraft {
  /**
   * Minted when a new reminder's form opens and kept across every Save tap, so a create retried
   * after a timeout is the same reminder, not a second one.
   */
  reminder_id: string
  /** False for a new reminder. */
  existing: boolean
  /**
   * Kept when editing, so an edit does not move a reminder to the phone's zone. A new one takes the
   * phone's zone: the Brain does not tell the app the household's, so the form shows which it is.
   */
  tz: string
  text: string
  freq: ReminderRule['freq']
  date: string
  time: string
  days: Weekday[]
}

export function draftFrom(
  entry: ReminderEntry | undefined,
  nowMs: number,
  tz: string = phoneZone(),
  mintId: () => string = () => newReminderId(nowMs),
): ReminderDraft {
  const today = new Date(nowMs)
  const date = `${today.getFullYear()}-${pad(today.getMonth() + 1)}-${pad(today.getDate())}`
  if (!entry) return { reminder_id: mintId(), existing: false, tz, text: '', freq: 'once', date, time: '', days: [] }
  const { rule } = entry
  return {
    reminder_id: entry.reminder_id,
    existing: true,
    tz: entry.tz,
    text: entry.text,
    freq: rule.freq,
    date: rule.freq === 'once' ? rule.date : date,
    time: rule.time,
    days: rule.freq === 'weekly' ? rule.days : [],
  }
}

/** The protocol's limits on a reminder (protocol `Reminder`); the Brain refuses anything else. */
export const REMINDER_ID = /^[A-Za-z0-9_-]{1,64}$/
export const MAX_REMINDER_TEXT = 200

/** The form as a `reminder.upsert`, or what to fix first. */
export function reminderFromDraft(draft: ReminderDraft, nowMs: number): { reminder: Reminder } | { error: string } {
  const text = draft.text.trim()
  if (!text) return { error: 'Say what to remind.' }
  if (text.length > MAX_REMINDER_TEXT) return { error: `Keep it to ${MAX_REMINDER_TEXT} characters.` }
  if (!REMINDER_ID.test(draft.reminder_id)) return { error: 'This reminder has an id the Brain cannot take. Close the form and start again.' }
  const time = draft.time.trim()
  if (!LOCAL_TIME_PATTERN.test(time)) return { error: 'Time is 24-hour HH:MM, like 07:30 or 21:00.' }
  let rule: ReminderRule
  if (draft.freq === 'once') {
    const date = draft.date.trim()
    const [y, m, d] = date.split('-').map(Number) as [number, number, number]
    const [hh, mm] = time.split(':').map(Number) as [number, number]
    const at = new Date(y, m - 1, d, hh, mm)
    if (!LOCAL_DATE_PATTERN.test(date) || at.getMonth() !== m - 1 || at.getDate() !== d) {
      return { error: 'Date is YYYY-MM-DD, like 2026-12-31.' }
    }
    // ponytail: checked on the phone's clock; the Brain works in `tz`. They differ only if the
    // phone is in another zone from the reminder it is editing.
    if (at.getTime() <= nowMs) return { error: 'That time has already passed.' }
    rule = { freq: 'once', date, time }
  } else if (draft.freq === 'weekly') {
    if (draft.days.length === 0) return { error: 'Pick at least one day.' }
    rule = { freq: 'weekly', time, days: WEEKDAYS.filter((d) => draft.days.includes(d)) }
  } else {
    rule = { freq: draft.freq, time }
  }
  return { reminder: { reminder_id: draft.reminder_id, text, rule, tz: draft.tz } }
}

const CROCKFORD = '0123456789ABCDEFGHJKMNPQRSTVWXYZ'

/**
 * A ULID: 10 characters of time, 16 of randomness. The app mints the id so that a create sent
 * twice is one reminder (protocol `Reminder.reminder_id`).
 */
export function newReminderId(nowMs: number = Date.now(), random: () => number = Math.random): string {
  // ponytail: Math.random, since Hermes has no crypto.getRandomValues without a polyfill; 80 bits of
  // it is plenty for one household's reminder ids.
  let time = ''
  for (let t = nowMs, i = 0; i < 10; i++, t = Math.floor(t / 32)) time = CROCKFORD[t % 32] + time
  let rest = ''
  for (let i = 0; i < 16; i++) rest += CROCKFORD[Math.floor(random() * 32)]
  return time + rest
}

/** The phone's IANA zone, sent with a new reminder. */
export function phoneZone(): string {
  // ponytail: falls back to the Brain's default household zone if the engine cannot say.
  return Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Karachi'
}

/** Whether the list may be changed now, and what to tell the user about what they are seeing. */
export function remindersState(
  status: LinkStatus,
  view: ReminderView | undefined,
  atMs: number | undefined,
  nowMs: number,
): { editable: boolean; note?: string } {
  if (status === 'connected') {
    return view ? { editable: true } : { editable: false, note: 'Loading reminders from the Brain…' }
  }
  const robot = 'The robot still announces the reminders it already has.'
  const change = 'Adding, changing and snoozing need the Brain.'
  if (!view || atMs === undefined) return { editable: false, note: `Can't reach the Brain, and no list is saved yet. ${robot} ${change}` }
  return { editable: false, note: `Can't reach the Brain. Showing the list as of ${whenInWords(atMs, nowMs)}. ${robot} ${change}` }
}

/** A command's ending, as one line for the user; undefined when it worked. */
export function outcomeText(outcome: CommandOutcome): string | undefined {
  if (outcome.status === 'accepted') return undefined
  if (outcome.status === 'failed') return outcome.reason
  if (outcome.reason === 'unknown_tz') return "The Brain doesn't recognise this phone's time zone."
  return outcome.reason ?? 'The Brain said no.'
}
