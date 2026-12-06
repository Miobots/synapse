import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import {
  canSnooze,
  draftFrom,
  newReminderId,
  outcomeText,
  reminderDetail,
  reminderFromDraft,
  remindersState,
  ruleInWords,
  whenInWords,
  zoneNote,
} from './format.ts'

// Phone-local instants, so these hold in any zone the tests run in.
const NOW = new Date(2026, 11, 5, 10, 0).getTime() // Sat 5 Dec 2026 10:00
const at = (d: number, h: number, m = 0) => new Date(2026, 11, d, h, m).getTime()

describe('rules in words (S3.1)', () => {
  it('reads each rule the way a person would say it', () => {
    assert.equal(ruleInWords({ freq: 'once', date: '2026-12-31', time: '09:30' }), 'Once, Thu 31 Dec 2026 at 09:30')
    assert.equal(ruleInWords({ freq: 'daily', time: '21:00' }), 'Every day at 21:00')
    assert.equal(ruleInWords({ freq: 'weekdays', time: '08:00' }), 'Weekdays at 08:00')
    assert.equal(ruleInWords({ freq: 'weekly', time: '07:00', days: ['thu', 'mon'] }), 'Every Mon, Thu at 07:00')
    assert.equal(ruleInWords({ freq: 'weekly', time: '07:00', days: ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] }), 'Every day at 07:00')
  })

  it('says when, relative to today', () => {
    assert.equal(whenInWords(at(5, 21), NOW), 'today 21:00')
    assert.equal(whenInWords(at(6, 8, 5), NOW), 'tomorrow 08:05')
    assert.equal(whenInWords(at(4, 21), NOW), 'yesterday 21:00')
    assert.equal(whenInWords(at(7, 9, 30), NOW), 'Mon 7 Dec 09:30')
    assert.equal(whenInWords(new Date(2027, 0, 2, 9, 0).getTime(), NOW), 'Sat 2 Jan 2027 09:00')
  })

  it('shows next time and the last announcement, or that none are left', () => {
    const entry = { reminder_id: 'a', text: 'tea', rule: { freq: 'daily' as const, time: '21:00' }, tz: 'Asia/Karachi', next_due_ms: at(5, 21) }
    const view = { reminders: [entry], firings: [{ occurrence_id: 'a@1', reminder_id: 'a', text: 'tea', fired_at_ms: at(4, 21) }] }
    assert.equal(reminderDetail(entry, view, NOW), 'Next today 21:00 · last announced yesterday 21:00')
    const { next_due_ms: _gone, ...done } = entry
    assert.equal(reminderDetail(done, { reminders: [done], firings: [] }, NOW), 'No more times')
  })
})

describe('the form', () => {
  const draft = { ...draftFrom(undefined, NOW, 'Asia/Karachi', () => 'ID1'), text: ' Water the plants ', time: '18:30' }

  it('a new one-off defaults to today and becomes a reminder.upsert with a minted id and the phone zone', () => {
    assert.equal(draft.date, '2026-12-05')
    assert.equal(draft.existing, false)
    assert.deepEqual(reminderFromDraft(draft, NOW), {
      reminder: { reminder_id: 'ID1', text: 'Water the plants', rule: { freq: 'once', date: '2026-12-05', time: '18:30' }, tz: 'Asia/Karachi' },
    })
  })

  it('the id is minted once when the form opens, so a retried Save is the same reminder', () => {
    let minted = 0
    const fresh = { ...draftFrom(undefined, NOW, 'UTC', () => `ID${++minted}`), text: 'tea', freq: 'daily' as const, time: '17:00' }
    const first = reminderFromDraft(fresh, NOW)
    const retry = reminderFromDraft(fresh, NOW + 5_000)
    assert.equal(minted, 1)
    assert.ok('reminder' in first && 'reminder' in retry)
    assert.equal(first.reminder.reminder_id, retry.reminder.reminder_id)
    assert.match(draftFrom(undefined, NOW).reminder_id, /^[0-9A-HJKMNP-TV-Z]{26}$/)
  })

  it("holds to the protocol's limits: 1 to 200 characters after trimming, and a well-formed id", () => {
    assert.ok('reminder' in reminderFromDraft({ ...draft, text: ` ${'a'.repeat(200)} ` }, NOW))
    assert.deepEqual(reminderFromDraft({ ...draft, text: 'a'.repeat(201) }, NOW), { error: 'Keep it to 200 characters.' })
    assert.ok('error' in reminderFromDraft({ ...draft, text: ' \n\t ' }, NOW))
    for (const reminder_id of ['', 'a b', 'x'.repeat(65), 'r@1']) assert.ok('error' in reminderFromDraft({ ...draft, reminder_id }, NOW), reminder_id)
  })

  it('refuses what the Brain would: no words, a bad time, a past or impossible date, weekly with no day', () => {
    const error = (d: Partial<typeof draft>) => 'error' in reminderFromDraft({ ...draft, ...d }, NOW)
    assert.ok(error({ text: '  ' }))
    assert.ok(error({ time: '7:30' }))
    assert.ok(error({ time: '24:00' }))
    assert.ok(error({ time: '09:00' }), 'already passed today')
    assert.ok(error({ date: '2026-02-30' }))
    assert.ok(error({ freq: 'weekly', days: [] }))
    assert.ok(!error({ freq: 'daily', time: '09:00' }), 'a repeating time earlier today is fine')
  })

  it('an edit keeps its id and zone, and weekly days go out in mon…sun order', () => {
    const entry = { reminder_id: 'R9', text: 'bins', rule: { freq: 'weekly' as const, time: '07:00', days: ['mon' as const] }, tz: 'Europe/London' }
    const edit = { ...draftFrom(entry, NOW, 'Asia/Karachi'), days: ['sun' as const, 'mon' as const] }
    assert.equal(edit.existing, true)
    assert.deepEqual(reminderFromDraft(edit, NOW), {
      reminder: { reminder_id: 'R9', text: 'bins', rule: { freq: 'weekly', time: '07:00', days: ['mon', 'sun'] }, tz: 'Europe/London' },
    })
  })

  it('mints a 26-character ULID that sorts by time', () => {
    const a = newReminderId(1_000)
    const b = newReminderId(2_000)
    assert.match(a, /^[0-9A-HJKMNP-TV-Z]{26}$/)
    assert.ok(a < b)
  })
})

describe('snooze and zones', () => {
  it('offers snooze only on the latest firing of a reminder that still exists', () => {
    const entry = { reminder_id: 'a', text: 'tea', rule: { freq: 'daily' as const, time: '21:00' }, tz: 'UTC' }
    const newest = { occurrence_id: 'a@2', reminder_id: 'a', text: 'tea', fired_at_ms: at(5, 9) }
    const older = { occurrence_id: 'a@1', reminder_id: 'a', text: 'tea', fired_at_ms: at(4, 21) }
    const gone = { occurrence_id: 'b@1', reminder_id: 'b', text: 'bins', fired_at_ms: at(5, 8) }
    const view = { reminders: [entry], firings: [newest, gone, older] }
    assert.deepEqual(view.firings.map((f) => canSnooze(view, f)), [true, false, false])
  })

  it("names the zone only when it is not the phone's", () => {
    assert.equal(zoneNote('Asia/Karachi', 'Asia/Karachi'), undefined)
    assert.equal(zoneNote('Europe/London', 'Asia/Karachi'), 'Europe/London time')
  })
})

describe('what the screen may do', () => {
  const view = { reminders: [], firings: [] }

  it('edits only while connected with a list in hand', () => {
    assert.deepEqual(remindersState('connected', view, NOW, NOW), { editable: true })
    assert.equal(remindersState('connected', undefined, undefined, NOW).editable, false)
  })

  it('offline, it is read-only and says how old the list is and that the robot still fires', () => {
    const offline = remindersState('offline', view, at(5, 9, 45), NOW)
    assert.equal(offline.editable, false)
    assert.match(offline.note!, /as of today 09:45/)
    assert.match(offline.note!, /robot still announces/)
    assert.match(remindersState('connecting', undefined, undefined, NOW).note!, /no list is saved yet/)
  })

  it("words a command's ending for the user", () => {
    assert.equal(outcomeText({ status: 'accepted' }), undefined)
    assert.equal(outcomeText({ status: 'rejected', reason: 'unknown_tz' }), "The Brain doesn't recognise this phone's time zone.")
    assert.equal(outcomeText({ status: 'rejected', reason: 'No such reminder.' }), 'No such reminder.')
    assert.equal(outcomeText({ status: 'failed', reason: "Can't reach the Brain right now." }), "Can't reach the Brain right now.")
  })
})
