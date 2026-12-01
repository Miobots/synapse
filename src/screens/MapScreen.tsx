import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native'
import Svg, { Circle, Path, Rect, Text as SvgText } from 'react-native-svg'
import { useTheme } from '../context/ThemeContext'
import { font } from '../theme'
import { formatTime } from '../utils/format'
import { MapView } from '../components/MapView'
import { CapabilityStateText } from '../components/CapabilityStateText'
import { DemoStamp, Pill, SurfaceCard } from '../components/DesignPrimitives'
import { countCells } from '../map/grid'
import { mapGoalBlockReason } from '../map/goal'
import { useDevMapFeed, useFrameRate, useMap } from '../map/hooks'
import { useCapabilities, type LiveLink } from '../capabilities/hooks'
import { HeartCapabilities, Topics, generateUlid, type NavGotoPayload } from '../protocol'
import type { CapabilityState } from '../capabilities/merge'
import type { MapSource, OccupancyGrid } from '../map/types'

const SIZES = [64, 128, 256] as const
const SAMPLE_POINTS: [number, number][] = [[56, 57], [118, 53], [121, 139], [51, 138]]

interface PreviewDrawing {
  tool: string
  label: string
  points: [number, number][]
}

/**
 * M-84 / S2.3 — tap the map and the app asks the Brain to send the robot there.
 *
 * The app asks, it never drives (CLAUDE.md): the tap builds a `nav.goto` command and hands it to the
 * Brain. The control is the tap itself, so it is gated by the robot's `driving` capability — and
 * gated *out loud*. If driving is unavailable, the reason is on screen and a tap repeats it rather
 * than doing nothing, because a dead tap reads as a broken app.
 */
export function MapScreen({ live, previewMode }: { live: LiveLink; previewMode: boolean }) {
  const { theme: C } = useTheme()

  const [connected, setConnected] = useState(true)
  const [ticking, setTicking] = useState(true)
  const [size, setSize] = useState<(typeof SIZES)[number]>(128)
  const [perCell, setPerCell] = useState(false)
  const [outcome, setOutcome] = useState<string>()
  const [previewTool, setPreviewTool] = useState('Go to')
  const [previewRoom, setPreviewRoom] = useState('Living room')
  const [previewGoal, setPreviewGoal] = useState<string>()
  const [activeGoal, setActiveGoal] = useState<{ id: string; target: string }>()

  const { items } = useCapabilities(live)
  const driving = items.find((item) => item.id === HeartCapabilities.DRIVING)

  // A capability the robot never announced is not ours to assume, so an absent `driving` gates the
  // map just like an unavailable one — with a reason that is true rather than invented.
  const driveState: CapabilityState = driving?.state ?? {
    status: 'unavailable',
    // With the link down no manifest could have arrived, so that — not the robot's silence — is
    // the true reason.
    reason:
      live.status === 'connected'
        ? "Brian hasn't said it can drive yet."
        : "Can't reach the Brain right now.",
  }

  // The fallback grid is a dev fixture, and its coordinates are made up. A tap on it
  // must not become a real goal by accident — a dev build is exactly what gets pointed at the real
  // robot — so sending from it is opt-in, from the dev HUD, for runs against the Fake Heart.
  // Real map taps are sent; this switch governs the fixture only.
  const [demoTaps, setDemoTaps] = useState(false)
  const latestGoal = useRef<string | undefined>(undefined)

  // A production build holds no fabricated map. The fixture moves only until a live map arrives.
  const feed = useDevMapFeed({
    connected: __DEV__ && connected,
    ticking: __DEV__ && ticking && !live.map,
    size,
  })

  const source = useMemo<MapSource>(() => {
    // The fixture exists only in development. A production build must never draw a fabricated map
    // or invent a robot position just because a link came up (CLAUDE.md: the app holds no
    // authority). A real pose is never placed on the fixture's invented coordinates.
    const grid = live.map ?? (__DEV__ ? feed.snapshot?.grid : undefined)
    const pose = live.map
      ? (live.poseFresh ? live.pose : undefined)
      : (__DEV__ ? feed.snapshot?.pose : undefined)
    // A stale pose disappears while the map is fresh; if the map itself goes stale, the entire
    // last-known scene is marked cached by useMap.
    const fresh = live.map ? live.mapFresh : __DEV__ && connected
    return grid || pose
      ? {
          fresh,
          snapshot: { grid, pose },
          lastSeenAtMs: live.mapAtMs && live.poseAtMs
            ? Math.min(live.mapAtMs, live.poseAtMs)
            : live.mapAtMs ?? live.poseAtMs ?? (__DEV__ ? feed.lastSeenAtMs : undefined),
        }
      : { fresh: false }
  }, [feed.snapshot, feed.lastSeenAtMs, live.map, live.mapAtMs, live.mapFresh, live.pose, live.poseAtMs, live.poseFresh, connected])

  const { grid, pose, fresh, lastSeenAtMs } = useMap(source)

  const { command } = live

  const ask = useCallback(
    async (point: { x: number; y: number }) => {
      const blocked = mapGoalBlockReason(!!live.map, live.mapFresh, demoTaps)
      if (blocked) {
        setOutcome(blocked)
        return
      }

      if (driveState.status === 'unavailable') {
        // Never a silent no-op: acknowledge the tap. The reason itself is already on screen, via the
        // shared `CapabilityStateText`, so this line only confirms nothing was sent.
        setOutcome('Not sent — driving is unavailable.')
        return
      }
      if (activeGoal) {
        setOutcome('A goal is already active. Cancel navigation before choosing another destination.')
        return
      }

      const goal: NavGotoPayload = { goal_id: generateUlid(), x: point.x, y: point.y }
      latestGoal.current = goal.goal_id
      setOutcome('Asking the Brain…')

      // Writing to the socket is not an answer. Only the Brain's ACK says whether the robot is
      // going, and a refusal or a silence has to be said as plainly as a yes (ENVELOPE.md §3).
      const result = await command(Topics.NAV_GOTO, goal)
      // A slow answer to an earlier tap must not overwrite the newer one's.
      if (latestGoal.current !== goal.goal_id) return
      if (result.status === 'accepted') {
        setActiveGoal({ id: goal.goal_id, target: `Map point · ${point.x.toFixed(1)}, ${point.y.toFixed(1)}` })
        setOutcome('Mio accepted the navigation request.')
      } else {
        setOutcome(result.status === 'rejected'
          ? `Mio refused the destination${result.reason ? `: ${result.reason}` : '.'}`
          : result.reason)
      }
    },
    [driveState.status, command, demoTaps, live.map, live.mapFresh, activeGoal],
  )

  const cancelNavigation = useCallback(async () => {
    if (!activeGoal) return
    setOutcome('Asking Mio to cancel navigation…')
    const result = await command(Topics.NAV_CANCEL, { goal_id: activeGoal.id })
    if (latestGoal.current !== activeGoal.id) return
    if (result.status === 'accepted') {
      setActiveGoal(undefined)
      setOutcome('Mio accepted the stop request.')
    } else {
      setOutcome(result.status === 'rejected'
        ? `Mio refused to stop${result.reason ? `: ${result.reason}` : '.'}`
        : result.reason)
    }
  }, [activeGoal, command])

  const choosePreviewDestination = (destination: string) => {
    if (previewTool !== 'Go to') {
      setOutcome(`${previewTool} point added. Demo only · no map changes were sent.`)
      return
    }
    setPreviewGoal(destination)
    setOutcome(`Mio is navigating to ${destination}. Demo only · no request was sent.`)
  }

  // A result from one capability state must not outlive it: if driving goes from available to
  // unavailable, "Asked Brian to go there." is no longer the truth and must not linger.
  useEffect(() => {
    setOutcome(undefined)
  }, [driveState.status, demoTaps, live.mapFresh])

  if (previewMode || !live.map) {
    return (
      <MapDesignPreview
        activeTool={previewTool}
        selectedRoom={previewRoom}
        goal={previewGoal}
        outcome={outcome}
        onTool={setPreviewTool}
        onRoom={setPreviewRoom}
        onDestination={choosePreviewDestination}
        onCancel={() => {
          setPreviewGoal(undefined)
          setOutcome('Mio confirmed the stop. Demo only · no command was sent.')
        }}
        onArrival={() => {
          if (!previewGoal) return
          setPreviewRoom(previewGoal)
          setPreviewGoal(undefined)
          setOutcome(`Arrival received from Mio. Demo only · ${previewGoal} selected.`)
        }}
      />
    )
  }

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <View style={{ paddingHorizontal: 16, paddingTop: 12 }}>
        <Text style={{ color: C.text, fontSize: 26, ...font(700) }}>Map</Text>
      </View>
      <View style={{ paddingHorizontal: 16, paddingTop: 10, gap: 7 }}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
          <Pill label="Go to" active onPress={() => setOutcome(undefined)} />
          <Pill label="Room" disabled />
          <Pill label="No-go zone" disabled />
          <Pill label="Patrol route" disabled />
        </ScrollView>
        <Text style={{ color: C.muted, fontSize: 11, ...font(500) }}>
          Named rooms and route layers are sample-only; enable Preview to explore them.
        </Text>
      </View>
      <View
        style={{
          flex: 1,
          margin: 16,
          borderRadius: 16,
          borderWidth: 1,
          borderColor: C.border,
          overflow: 'hidden',
          backgroundColor: C.mapUnknown,
        }}
      >
        {grid ? (
          <MapView grid={grid} pose={pose} perCell={perCell} onTap={ask} />
        ) : (
          <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ color: C.muted, fontSize: 14, ...font(500) }}>
              Waiting for the robot's map…
            </Text>
          </View>
        )}

        {!fresh && grid && (
          <View
            style={{
              position: 'absolute',
              top: 12,
              left: 12,
              borderRadius: 8,
              paddingVertical: 4,
              paddingHorizontal: 10,
              backgroundColor: C.surface,
              borderWidth: 1,
              borderColor: C.yellow,
            }}
          >
            <Text style={{ color: C.yellow, fontSize: 12, ...font(700) }}>
              Cached · {formatTime(lastSeenAtMs)}
            </Text>
          </View>
        )}
      </View>

      {activeGoal && (
        <LiveNavigationCard
          target={activeGoal.target}
          outcome={outcome}
          onCancel={cancelNavigation}
        />
      )}
      <DriveStatus state={driveState} gridPresent={!!grid} demo={!live.map && !demoTaps} staleMap={!!live.map && !live.mapFresh} outcome={activeGoal ? undefined : outcome} />

      {__DEV__ && (
        <DevHud
          grid={grid}
          size={size}
          perCell={perCell}
          connected={connected}
          ticking={ticking}
          demoTaps={demoTaps}
          liveMap={!!live.map}
          onSize={setSize}
          onPerCell={setPerCell}
          onConnect={setConnected}
          onTick={setTicking}
          onDemoTaps={setDemoTaps}
        />
      )}
    </View>
  )
}

function MapDesignPreview({
  activeTool,
  selectedRoom,
  goal,
  outcome,
  onTool,
  onRoom,
  onDestination,
  onCancel,
  onArrival,
}: {
  activeTool: string
  selectedRoom: string
  goal?: string
  outcome?: string
  onTool: (tool: string) => void
  onRoom: (room: string) => void
  onDestination: (destination: string) => void
  onCancel: () => void
  onArrival: () => void
}) {
  const { theme: C } = useTheme()
  const [points, setPoints] = useState<[number, number][]>([])
  const [drawings, setDrawings] = useState<PreviewDrawing[]>([])
  const [roomName, setRoomName] = useState('')
  const [editingIndex, setEditingIndex] = useState<number>()
  const tools = ['Go to', 'Room', 'No-go zone', 'Patrol route']
  const rooms = ['Living room', 'Kitchen', 'Study', ...drawings.filter((drawing) => drawing.tool === 'Room').map((drawing) => drawing.label)]
  const minimumPoints = activeTool === 'Patrol route' ? 2 : 3
  const saveReason = points.length < minimumPoints
    ? `Add ${minimumPoints === 2 ? 'two' : 'three'} points to save.`
    : activeTool === 'Room' && !roomName.trim()
      ? 'Enter a name for this room.'
      : undefined

  const addSamplePoint = () => {
    setPoints((current) => [...current, SAMPLE_POINTS[current.length % SAMPLE_POINTS.length]])
  }

  const saveDrawing = () => {
    if (saveReason) return
    const label = activeTool === 'Room' ? roomName.trim() : `${activeTool} ${drawings.length + 1}`
    const drawing = { tool: activeTool, label, points: [...points] }
    setDrawings((current) => editingIndex === undefined
      ? [...current, drawing]
      : current.map((item, index) => index === editingIndex ? drawing : item))
    if (activeTool === 'Room') onRoom(label)
    setEditingIndex(undefined)
    setPoints([])
    setRoomName('')
  }

  const editDrawing = (drawing: PreviewDrawing, index: number) => {
    onTool(drawing.tool)
    setEditingIndex(index)
    setPoints([...drawing.points])
    setRoomName(drawing.tool === 'Room' ? drawing.label : '')
  }

  const selectTool = (tool: string) => {
    onTool(tool)
    setPoints([])
    setEditingIndex(undefined)
    setRoomName('')
  }

  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={{ padding: 16, gap: 14, paddingBottom: 24 }}>
      <Text style={{ color: C.text, fontSize: 26, ...font(700) }}>Map</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
        {tools.map((tool) => (
          <Pill key={tool} label={tool} active={activeTool === tool} onPress={() => selectTool(tool)} />
        ))}
      </ScrollView>

      <SurfaceCard style={{ padding: 14 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Text style={{ color: C.text, fontSize: 14, ...font(700) }}>Ground floor</Text>
          <DemoStamp label="MIO'S MAP · DEMO" />
        </View>
        <Pressable
          onPress={() => activeTool === 'Go to' ? onDestination(selectedRoom) : addSamplePoint()}
          accessibilityRole="button"
          accessibilityLabel={activeTool === 'Go to' ? 'Choose a destination on the demo floor plan' : `Add a ${activeTool.toLowerCase()} sample point`}
        >
          <FloorPlan selectedRoom={selectedRoom} activeTool={activeTool} points={points} drawings={drawings} />
        </Pressable>
        <Text style={{ color: C.muted, fontSize: 12, ...font(500) }}>
          {activeTool === 'Go to'
            ? 'Tap a destination or choose a named room.'
            : `Tap the map or add sample points to draw a ${activeTool.toLowerCase()}. Demo only · no changes are sent to Mio.`}
        </Text>
      </SurfaceCard>
      {activeTool !== 'Go to' && (
        <SurfaceCard style={{ gap: 10 }}>
          {activeTool === 'Room' && (
            <TextInput
              accessibilityLabel="Room name"
              placeholder="Name this room"
              placeholderTextColor={C.muted}
              value={roomName}
              onChangeText={setRoomName}
              style={{ borderWidth: 1, borderColor: C.border, borderRadius: 12, color: C.text, paddingHorizontal: 12, paddingVertical: 10 }}
            />
          )}
          <PreviewAction label="Add sample point" onPress={addSamplePoint} />
          {points.length > 0 && (
            <PreviewAction
              label="Clear points"
              onPress={() => { setPoints([]); setEditingIndex(undefined); setRoomName('') }}
              disabled={false}
            />
          )}
          <PreviewAction label={`Save ${activeTool.toLowerCase()}`} onPress={saveDrawing} disabled={!!saveReason} />
          {saveReason && <Text style={{ color: C.muted, fontSize: 11, ...font(500) }}>{saveReason}</Text>}
        </SurfaceCard>
      )}
      <SurfaceCard style={{ padding: 4, gap: 0 }}>
        {rooms.map((room, index) => (
          <Pressable
            key={room}
            onPress={() => {
              onRoom(room)
              if (activeTool === 'Go to') onDestination(room)
            }}
            accessibilityRole="button"
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 12,
              minHeight: 55,
              paddingHorizontal: 10,
              borderBottomWidth: index < rooms.length - 1 ? 1 : 0,
              borderBottomColor: C.border,
            }}
          >
            <View style={{ width: 34, height: 34, borderRadius: 11, backgroundColor: selectedRoom === room ? '#E2E9FF' : '#EDF0F4', alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ color: C.primary, fontSize: 15, ...font(700) }}>⌖</Text>
            </View>
            <Text style={{ flex: 1, color: C.text, fontSize: 14, ...font(600) }}>{room}</Text>
            <Text style={{ color: C.muted, fontSize: 19 }}>›</Text>
          </Pressable>
        ))}
        <View style={{ padding: 10 }}>
          <DemoStamp label="SAMPLE ROOM LABELS" />
        </View>
      </SurfaceCard>
      {drawings.length > 0 && (
        <SurfaceCard style={{ padding: 4, gap: 0 }}>
          {drawings.map((drawing, index) => (
            <Pressable
              key={`${drawing.label}-${index}`}
              onPress={() => editDrawing(drawing, index)}
              accessibilityRole="button"
              style={{ flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, borderBottomWidth: index < drawings.length - 1 ? 1 : 0, borderBottomColor: C.border }}
            >
              <Text style={{ flex: 1, color: C.text, fontSize: 13, ...font(600) }}>{drawing.label}</Text>
              <Text style={{ color: C.muted, fontSize: 11, ...font(500) }}>
                {drawing.points.length} points · tap to edit
              </Text>
            </Pressable>
          ))}
          <View style={{ padding: 10 }}>
            <DemoStamp label="SAMPLE MAP EDITS" />
          </View>
        </SurfaceCard>
      )}
      {goal && (
        <SurfaceCard style={{ gap: 10 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Text style={{ color: C.text, fontSize: 14, ...font(700) }}>Navigating</Text>
            <DemoStamp label="PREVIEW ONLY" />
          </View>
          <Text style={{ color: C.muted, fontSize: 12, ...font(500) }}>Destination · {goal}</Text>
          <PreviewAction label="Cancel navigation" onPress={onCancel} danger />
          <PreviewAction label="Preview arrival" onPress={onArrival} />
        </SurfaceCard>
      )}
      {outcome && <Text style={{ color: C.muted, fontSize: 12, ...font(600) }}>{outcome}</Text>}
    </ScrollView>
  )
}

function LiveNavigationCard({
  target,
  outcome,
  onCancel,
}: {
  target: string
  outcome?: string
  onCancel: () => void
}) {
  const { theme: C } = useTheme()
  return (
    <SurfaceCard style={{ marginHorizontal: 16, marginBottom: 8, gap: 9 }}>
      <Text style={{ color: C.text, fontSize: 14, ...font(700) }}>Navigating</Text>
      <Text style={{ color: C.muted, fontSize: 12, ...font(500) }}>Destination · {target}</Text>
      <PreviewAction label="Cancel navigation" onPress={onCancel} danger />
      <View>
        <PreviewAction label="Preview arrival" onPress={() => undefined} disabled />
        <Text style={{ color: C.muted, fontSize: 11, ...font(500) }}>
          Arrival is reported by Mio; this preview action is only available in design preview.
        </Text>
      </View>
      {outcome && <Text accessibilityLiveRegion="polite" style={{ color: C.muted, fontSize: 12, ...font(500) }}>{outcome}</Text>}
    </SurfaceCard>
  )
}

function PreviewAction({
  label,
  onPress,
  disabled = false,
  danger = false,
}: {
  label: string
  onPress: () => void
  disabled?: boolean
  danger?: boolean
}) {
  const { theme: C } = useTheme()
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={{
        alignItems: 'center',
        borderRadius: 12,
        backgroundColor: disabled ? C.card : danger ? '#F6E4E2' : '#E6EBFF',
        paddingVertical: 11,
        paddingHorizontal: 14,
        opacity: disabled ? 0.65 : 1,
      }}
    >
      <Text style={{ color: disabled ? C.muted : danger ? C.danger : C.primary, fontSize: 13, ...font(700) }}>
        {label}
      </Text>
    </Pressable>
  )
}

function FloorPlan({
  selectedRoom,
  activeTool,
  points,
  drawings,
}: {
  selectedRoom: string
  activeTool: string
  points: [number, number][]
  drawings: PreviewDrawing[]
}) {
  const { theme: C } = useTheme()
  const selectedColor = '#E5EBFF'
  const pathFor = (vertices: [number, number][], close: boolean) =>
    `${vertices.map(([x, y], index) => `${index === 0 ? 'M' : 'L'}${x} ${y}`).join(' ')}${close ? ' Z' : ''}`
  const shouldClose = (tool: string) => tool === 'Room' || tool === 'No-go zone'
  return (
    <View style={{ aspectRatio: 1.52, overflow: 'hidden', borderRadius: 14, backgroundColor: '#E8EEE8' }}>
      <Svg width="100%" height="100%" viewBox="0 0 300 200">
        <Rect x="14" y="12" width="272" height="176" rx="8" fill="#F8F8F1" stroke="#4A6069" strokeWidth="5" />
        <Rect x="24" y="24" width="120" height="145" fill={selectedRoom === 'Living room' ? selectedColor : '#F4F4EC'} />
        <Rect x="151" y="24" width="122" height="62" fill={selectedRoom === 'Kitchen' ? selectedColor : '#F4F4EC'} />
        <Rect x="151" y="97" width="122" height="72" fill={selectedRoom === 'Study' ? selectedColor : '#F4F4EC'} />
        <Path d="M148 14V88 M148 96V187 M148 90H185 M214 90H286 M205 94V126" fill="none" stroke="#4A6069" strokeWidth="5" />
        <Rect x="27" y="26" width="47" height="23" rx="4" fill="#E5CE75" />
        <Rect x="249" y="28" width="21" height="42" rx="3" fill="#C9D7CC" />
        <Rect x="249" y="118" width="21" height="37" rx="3" fill="#D9CDE5" />
        {drawings.map((drawing, index) => (
          <Path
            key={`${drawing.label}-${index}`}
            d={pathFor(drawing.points, shouldClose(drawing.tool))}
            fill={drawing.tool === 'Room' ? '#3854BF18' : drawing.tool === 'No-go zone' ? '#C34F5730' : 'none'}
            stroke={drawing.tool === 'No-go zone' ? '#C34F57' : '#3854BF'}
            strokeWidth="3"
            strokeDasharray={drawing.tool === 'Patrol route' ? '7 5' : undefined}
          />
        ))}
        {points.length > 1 && (
          <Path
            d={pathFor(points, shouldClose(activeTool))}
            fill={activeTool === 'Room' ? '#3854BF18' : activeTool === 'No-go zone' ? '#C34F5730' : 'none'}
            stroke={activeTool === 'No-go zone' ? '#C34F57' : '#3854BF'}
            strokeWidth="3"
            strokeDasharray={activeTool === 'Patrol route' ? '7 5' : undefined}
          />
        )}
        {points.map(([x, y], index) => (
          <Circle key={`${x}-${y}-${index}`} cx={x} cy={y} r="5" fill="#3854BF" stroke="#FFFFFF" strokeWidth="2" />
        ))}
        <Circle cx="88" cy="89" r="8" fill="#3854BF" stroke="#FFFFFF" strokeWidth="3" />
        <SvgText x="65" y="116" fill={C.text} fontSize="10" textAnchor="middle">Living room</SvgText>
        <SvgText x="215" y="69" fill={C.text} fontSize="10" textAnchor="middle">Kitchen</SvgText>
        <SvgText x="215" y="148" fill={C.text} fontSize="10" textAnchor="middle">Study</SvgText>
      </Svg>
    </View>
  )
}

/**
 * The driving control's one visible line: what it does, or why it will not.
 *
 * Always on screen — the reason is there *before* a tap, not only after a silent one (CLAUDE.md: a
 * dead control with no explanation is a bug). The note/reason itself comes from the shared
 * `CapabilityStateText`, so the copy and colours are the same ones Home's capability buttons use.
 */
function DriveStatus({
  state,
  gridPresent,
  demo,
  staleMap,
  outcome,
}: {
  state: CapabilityState
  gridPresent: boolean
  /** The map on screen is the fixture and taps on it are not being sent. */
  demo: boolean
  staleMap: boolean
  outcome?: string
}) {
  const { theme: C } = useTheme()

  return (
    <View style={{ paddingHorizontal: 16, paddingBottom: 10, gap: 4 }}>
      <Text
        style={{
          color: C.muted,
          fontSize: 11,
          ...font(700),
          textTransform: 'uppercase',
          letterSpacing: 0.8,
        }}
      >
        Driving
      </Text>

      {!gridPresent ? (
        <Text style={{ color: C.muted, fontSize: 12, ...font(500) }}>
          Waiting for a map to send Brian to.
        </Text>
      ) : demo ? (
        <Text style={{ color: C.muted, fontSize: 12, ...font(500) }}>
          This is a demo map, so taps are not sent.
        </Text>
      ) : staleMap ? (
        <Text style={{ color: C.muted, fontSize: 12, ...font(500) }}>
          This map is out of date. Taps are not sent until it updates.
        </Text>
      ) : state.status === 'available' ? (
        <Text style={{ color: C.muted, fontSize: 12, ...font(500) }}>
          Tap the map to send Brian there.
        </Text>
      ) : (
        <CapabilityStateText state={state} />
      )}

      {outcome && <Text style={{ color: C.text, fontSize: 13, ...font(600) }}>{outcome}</Text>}
    </View>
  )
}

interface DevHudProps {
  grid?: OccupancyGrid
  size: (typeof SIZES)[number]
  perCell: boolean
  connected: boolean
  ticking: boolean
  demoTaps: boolean
  liveMap: boolean
  onSize: (size: (typeof SIZES)[number]) => void
  onPerCell: (perCell: boolean) => void
  onConnect: (connected: boolean) => void
  onTick: (ticking: boolean) => void
  onDemoTaps: (demoTaps: boolean) => void
}

function DevHud({
  grid,
  size,
  perCell,
  connected,
  ticking,
  demoTaps,
  liveMap,
  onSize,
  onPerCell,
  onConnect,
  onTick,
  onDemoTaps,
}: DevHudProps) {
  const { theme: C } = useTheme()
  const fps = useFrameRate()
  const counts = useMemo(() => (grid ? countCells(grid) : undefined), [grid])

  return (
    <View
      style={{
        borderTopWidth: 1,
        borderTopColor: C.border,
        backgroundColor: C.surface,
        paddingHorizontal: 12,
        paddingVertical: 10,
        gap: 8,
      }}
    >
      <Text style={{ color: C.muted, fontSize: 11, ...font(600) }}>
        {fps} fps · {grid ? `${grid.width}×${grid.height}` : `${size}×${size}`}
        {counts ? ` · free ${counts.free} · occupied ${counts.occupied} · unknown ${counts.unknown}` : ''}
        {perCell ? ' · per-cell rects' : ' · batched path'}
      </Text>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        <Chip label={perCell ? 'Batched path' : 'Per-cell rects'} active={perCell} onPress={() => onPerCell(!perCell)} />
        {!liveMap && <>
          <Chip label={connected ? 'Disconnect' : 'Reconnect'} active={!connected} onPress={() => onConnect(!connected)} />
          <Chip label={ticking ? 'Pause' : 'Play'} active={!ticking} onPress={() => onTick(!ticking)} />
          <Chip label={demoTaps ? 'Stop sending taps' : 'Send taps (Fake Heart)'} active={demoTaps} onPress={() => onDemoTaps(!demoTaps)} />
          {SIZES.map((s) => (
            <Chip key={s} label={`${s}²`} active={size === s} onPress={() => onSize(s)} />
          ))}
        </>}
      </View>
    </View>
  )
}

function Chip({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  const { theme: C } = useTheme()
  return (
    <Pressable
      onPress={onPress}
      style={{
        borderRadius: 8,
        paddingVertical: 6,
        paddingHorizontal: 10,
        backgroundColor: active ? C.primary : C.card,
      }}
    >
      <Text style={{ color: active ? '#FFFFFF' : C.text, fontSize: 12, ...font(600) }}>{label}</Text>
    </Pressable>
  )
}
