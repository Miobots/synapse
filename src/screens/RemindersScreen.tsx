import { useCallback, useEffect, useRef, useState } from 'react'
import { Pressable, ScrollView, Text, View } from 'react-native'
import { AlarmClock, AlertTriangle, CalendarDays, Plus } from 'lucide-react-native'
import { Topics, WEEKDAYS, type ReminderEntry, type ReminderRule } from '@miobots/protocol'
import type { LiveLink } from '../capabilities/hooks'
import { useDesignTokens } from '../design-system/DesignSystemProvider'
import { BottomSheet, FilterChip, FormField } from '../components/ui'
import {
  PrototypeBanner,
  PrototypeButton,
  PrototypeCard,
  PrototypeListCard,
  PrototypePageTitle,
  PrototypeRow,
  PrototypeSectionTitle,
} from '../components/prototype/Primitives'
import {
  DAY_LABEL,
  canSnooze,
  draftFrom,
  outcomeText,
  reminderDetail,
  reminderFromDraft,
  remindersState,
  ruleInWords,
  whenInWords,
  zoneNote,
  type ReminderDraft,
} from '../reminders/format'

const FREQS: { freq: ReminderRule['freq']; label: string }[] = [
  { freq: 'once', label: 'Once' },
  { freq: 'daily', label: 'Every day' },
  { freq: 'weekdays', label: 'Weekdays' },
  { freq: 'weekly', label: 'Weekly' },
]
const SNOOZE_MINUTES = 10

/**
 * Reminders (S3.1). The list is the Brain's, as its last `reminder.snapshot` showed it; every change
 * is a request the Brain answers. With the Brain unreachable the list stays on screen, read-only and
 * dated — the robot keeps announcing what it already holds either way.
 */
export function RemindersScreen({ live }: { live: LiveLink }) {
  const tokens = useDesignTokens()
  const { command, reminders: view } = live
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 30_000)
    return () => clearInterval(timer)
  }, [])
  const state = remindersState(live.status, view, live.remindersAtMs, now)

  const [draft, setDraft] = useState<ReminderDraft>()
  const [formError, setFormError] = useState<string>()
  const [busy, setBusy] = useState(false)
  const [snoozeNote, setSnoozeNote] = useState<string>()
  const [snoozing, setSnoozing] = useState(false)
  const snoozeInFlight = useRef(false) // a second tap before the re-render must not send a second snooze

  const open = useCallback((entry?: ReminderEntry) => {
    setFormError(undefined)
    setDraft(draftFrom(entry, Date.now()))
  }, [])
  const edit = (change: Partial<ReminderDraft>) => setDraft((d) => (d ? { ...d, ...change } : d))

  const save = useCallback(async () => {
    if (!draft) return
    const built = reminderFromDraft(draft, Date.now())
    if ('error' in built) return setFormError(built.error)
    setBusy(true)
    const failure = outcomeText(await command(Topics.REMINDER_UPSERT, built.reminder))
    setBusy(false)
    if (failure) setFormError(failure)
    else setDraft(undefined)
  }, [command, draft])

  const remove = useCallback(async () => {
    if (!draft?.existing) return
    setBusy(true)
    const failure = outcomeText(await command(Topics.REMINDER_DELETE, { reminder_id: draft.reminder_id }))
    setBusy(false)
    if (failure) setFormError(failure)
    else setDraft(undefined)
  }, [command, draft])

  const snooze = useCallback(async (occurrenceId: string) => {
    if (snoozeInFlight.current) return
    snoozeInFlight.current = true
    setSnoozing(true)
    setSnoozeNote(undefined)
    try {
      const failure = outcomeText(await command(Topics.REMINDER_SNOOZE, { occurrence_id: occurrenceId, minutes: SNOOZE_MINUTES }))
      setSnoozeNote(failure ?? `Snoozed: Mio will say it again in ${SNOOZE_MINUTES} minutes.`)
    } finally {
      snoozeInFlight.current = false
      setSnoozing(false)
    }
  }, [command])

  const text = (size: number, color = tokens.colors.textSecondary) => ({ color, fontSize: size, lineHeight: size + 6 })

  return (
    <>
      <ScrollView
        style={{ flex: 1, backgroundColor: tokens.colors.background }}
        contentContainerStyle={{ paddingHorizontal: tokens.spacing.screenPadding, paddingTop: tokens.spacing.lg, paddingBottom: 30, gap: 13 }}
      >
        <PrototypePageTitle>Reminders</PrototypePageTitle>

        {state.note && (
          <PrototypeBanner
            tone={live.status === 'connected' ? 'info' : 'warning'}
            icon={live.status === 'connected' ? undefined : <AlertTriangle size={17} color={tokens.colors.warning} />}
          >
            {state.note}
          </PrototypeBanner>
        )}

        <PrototypeButton disabled={!state.editable} onPress={() => open()} icon={<Plus size={18} color={state.editable ? tokens.colors.onBrand : tokens.colors.textSecondary} />}>
          New reminder
        </PrototypeButton>

        <PrototypeSectionTitle title="Coming up" />
        {!view ? null : view.reminders.length === 0 ? (
          <PrototypeCard>
            <Text style={text(tokens.typography.sizes.bodySmall)}>No reminders yet. Add one here, or ask Mio.</Text>
          </PrototypeCard>
        ) : (
          <PrototypeListCard>
            {view.reminders.map((entry, index) => (
              <PrototypeRow
                key={entry.reminder_id}
                icon={<CalendarDays size={20} color={tokens.colors.text} />}
                tint="butter"
                title={entry.text}
                detail={[ruleInWords(entry.rule), zoneNote(entry.tz), reminderDetail(entry, view, now)].filter(Boolean).join(' · ')}
                onPress={state.editable ? () => open(entry) : undefined}
                last={index === view.reminders.length - 1}
              />
            ))}
          </PrototypeListCard>
        )}

        <PrototypeSectionTitle title="Recently announced" />
        {snoozeNote && <PrototypeBanner tone={snoozeNote.startsWith('Snoozed') ? 'info' : 'danger'}>{snoozeNote}</PrototypeBanner>}
        {view && view.firings.length === 0 && (
          <PrototypeCard>
            <Text style={text(tokens.typography.sizes.bodySmall)}>Nothing announced yet.</Text>
          </PrototypeCard>
        )}
        {view && view.firings.length > 0 && (
          <PrototypeListCard>
            {view.firings.map((firing, index) => (
              <PrototypeRow
                key={firing.occurrence_id}
                icon={<AlarmClock size={20} color={tokens.colors.text} />}
                tint="mint"
                title={firing.text}
                detail={`Announced ${whenInWords(firing.fired_at_ms, now)}`}
                last={index === view.firings.length - 1}
                end={
                  state.editable && canSnooze(view, firing) ? (
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`Snooze ${firing.text} for ${SNOOZE_MINUTES} minutes`}
                      accessibilityState={{ disabled: snoozing, busy: snoozing }}
                      disabled={snoozing}
                      onPress={() => void snooze(firing.occurrence_id)}
                      style={{ minHeight: tokens.dimensions.touchTarget, justifyContent: 'center', paddingHorizontal: tokens.spacing.sm }}
                    >
                      <Text style={{ color: tokens.colors.brand, fontFamily: tokens.typography.fontFamily.bold, fontSize: tokens.typography.sizes.label }}>
                        {snoozing ? 'Snoozing…' : `Snooze ${SNOOZE_MINUTES} min`}
                      </Text>
                    </Pressable>
                  ) : undefined
                }
              />
            ))}
          </PrototypeListCard>
        )}
      </ScrollView>

      <BottomSheet visible={!!draft} title={draft?.existing ? 'Edit reminder' : 'New reminder'} onClose={() => setDraft(undefined)}>
        {draft && (
          <>
            <FormField label="What to remind" value={draft.text} onChangeText={(t) => edit({ text: t })} placeholder="Take your medicine" maxLength={200} />
            <View accessibilityRole="radiogroup" accessibilityLabel="How often" style={{ flexDirection: 'row', flexWrap: 'wrap', gap: tokens.spacing.xs }}>
              {FREQS.map(({ freq, label }) => (
                <FilterChip key={freq} label={label} selected={draft.freq === freq} onPress={() => edit({ freq })} />
              ))}
            </View>
            {draft.freq === 'once' && (
              <FormField label="Date" value={draft.date} onChangeText={(t) => edit({ date: t })} placeholder="2026-12-31" helperText="YYYY-MM-DD" keyboardType="numbers-and-punctuation" maxLength={10} />
            )}
            {draft.freq === 'weekly' && (
              <View accessibilityLabel="Days" style={{ flexDirection: 'row', flexWrap: 'wrap', gap: tokens.spacing.xs }}>
                {WEEKDAYS.map((day) => {
                  const on = draft.days.includes(day)
                  return (
                    <FilterChip
                      key={day}
                      label={DAY_LABEL[day]}
                      selected={on}
                      onPress={() => edit({ days: on ? draft.days.filter((d) => d !== day) : [...draft.days, day] })}
                    />
                  )
                })}
              </View>
            )}
            <FormField label="Time" value={draft.time} onChangeText={(t) => edit({ time: t })} placeholder="21:00" helperText={`24-hour HH:MM, ${draft.tz} time`} keyboardType="numbers-and-punctuation" maxLength={5} />
            {formError && <PrototypeBanner tone="danger">{formError}</PrototypeBanner>}
            {!state.editable && state.note && <PrototypeBanner tone="warning">{state.note}</PrototypeBanner>}
            <PrototypeButton disabled={busy || !state.editable} onPress={save}>
              {busy ? 'Saving…' : 'Save'}
            </PrototypeButton>
            {draft.existing && (
              <PrototypeButton variant="danger" disabled={busy || !state.editable} onPress={remove}>
                Delete reminder
              </PrototypeButton>
            )}
            {draft.existing && (
              <Text style={text(tokens.typography.sizes.caption)}>Deleting stops future times. What Mio already announced stays in the history.</Text>
            )}
          </>
        )}
      </BottomSheet>
    </>
  )
}
