import { useState } from 'react'
import { Pressable, Text, View } from 'react-native'
import { Capability } from './Capability'
import { PrototypeCard, PrototypeSectionTitle } from './prototype/Primitives'
import { useDesignTokens } from '../design-system/DesignSystemProvider'
import { commandState, stopState } from '../capabilities/merge'
import { useCapabilities, type LiveLink } from '../capabilities/hooks'
import { describeDock, describePatrol } from '../robot/runs'
import { HeartCapabilities, Topics, generateUlid } from '../protocol'
import type { CommandOutcome } from '../link/client'

/**
 * ponytail: the sim house's rooms. The app has no region list yet (the region-label screen is not
 * built); replace this with the map's confirmed regions once it exists.
 */
const PLACES = ['kitchen', 'dining room', 'living room', 'bedroom', 'gym', 'front door']

function say(outcome: CommandOutcome, yes: string): string {
  if (outcome.status === 'accepted') return yes
  if (outcome.status === 'rejected') return `Mio said no${outcome.reason ? `: ${outcome.reason}` : '.'}`
  return outcome.reason
}

/** S4 — dock, undock and patrol, gated on the robot's `docking` and `patrol` capabilities. */
export function RunControls({ live }: { live: LiveLink }) {
  const tokens = useDesignTokens()
  const { items } = useCapabilities(live)
  const linkUp = live.status === 'connected'
  const docking = commandState(items, HeartCapabilities.DOCKING, linkUp)
  const patrolling = commandState(items, HeartCapabilities.PATROL, linkUp)
  const [places, setPlaces] = useState<string[]>(['kitchen', 'living room'])
  const [outcome, setOutcome] = useState<string>()
  const { dock, patrol } = live.runs
  // Progress is only live while the robot's half is; otherwise it is the last thing we heard.
  const lastKnown = live.heart.fresh ? '' : 'Last known: '
  const patrolActive = !!patrol && !patrol.result

  const send = async (ask: () => Promise<CommandOutcome>, yes: string) => {
    setOutcome('Asking the Brain…')
    setOutcome(say(await ask(), yes))
  }

  const startPatrol = () => {
    if (places.length === 0) {
      setOutcome('Pick at least one place.')
      return
    }
    void send(
      () => live.startPatrol({ patrol_id: generateUlid(), waypoints: places.map((region) => ({ region })) }),
      'Accepted — Mio is starting the patrol.',
    )
  }

  const toggle = (place: string) =>
    setPlaces((current) => (current.includes(place) ? current.filter((p) => p !== place) : [...current, place]))

  const line = (text: string) => (
    <Text style={{ color: tokens.colors.text, fontFamily: tokens.typography.fontFamily.semibold, fontSize: tokens.typography.sizes.bodySmall }}>
      {text}
    </Text>
  )

  return (
    <PrototypeCard style={{ gap: tokens.spacing.md }}>
      <PrototypeSectionTitle title="Docking and patrol" />

      {dock && line(lastKnown + describeDock(dock))}
      <View style={{ flexDirection: 'row', gap: tokens.spacing.sm }}>
        <Capability
          style={{ flex: 1 }}
          name="Dock"
          title="Dock"
          state={docking}
          onPress={() => void send(() => live.command(Topics.DOCK_START, {}), 'Accepted — Mio is heading to the dock.')}
        />
        <Capability
          style={{ flex: 1 }}
          name="Undock"
          title="Undock"
          state={docking}
          onPress={() => void send(() => live.command(Topics.DOCK_UNDOCK, {}), 'Accepted — Mio is leaving the dock.')}
        />
      </View>

      {patrol && line(lastKnown + describePatrol(patrol))}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
        {PLACES.map((place) => {
          const on = places.includes(place)
          return (
            <Pressable
              key={place}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: on }}
              onPress={() => toggle(place)}
              style={{
                paddingHorizontal: 12,
                paddingVertical: 8,
                borderRadius: tokens.shape.buttonRadius,
                borderWidth: tokens.shape.borderWidth,
                borderColor: on ? tokens.colors.brand : tokens.colors.border,
                backgroundColor: on ? tokens.colors.selected : tokens.colors.surface,
              }}
            >
              <Text style={{ color: on ? tokens.colors.brand : tokens.colors.textSecondary, fontSize: tokens.typography.sizes.caption }}>
                {place}
              </Text>
            </Pressable>
          )
        })}
      </View>
      <Capability name={`Patrol · ${places.length} place${places.length === 1 ? '' : 's'}`} title="Start patrol" state={patrolling} onPress={startPatrol} />
      {patrolActive && (
        <Capability
          name="Current patrol"
          title="Stop patrol"
          state={stopState(linkUp)}
          onPress={() => void send(() => live.command(Topics.PATROL_STOP, { patrol_id: patrol.patrol_id }), 'Accepted — Mio is stopping.')}
        />
      )}

      {outcome && line(outcome)}
    </PrototypeCard>
  )
}
