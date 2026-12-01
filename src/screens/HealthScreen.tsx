import { useState } from 'react'
import { Alert, Pressable, ScrollView, Text, View } from 'react-native'
import { Battery, Camera, CheckCircle2, Compass, Cpu, Radio, ShieldAlert } from 'lucide-react-native'
import { DemoStamp, Pill, SurfaceCard } from '../components/DesignPrimitives'
import type { LiveLink } from '../capabilities/hooks'
import { useTheme } from '../context/ThemeContext'
import { font } from '../theme'

type HealthMode = 'Healthy' | 'Testing' | 'Report ready' | 'Sensor degraded' | 'Tip-over lock' | 'No readings'

const PREVIEW_MODES: HealthMode[] = ['Healthy', 'Sensor degraded', 'Tip-over lock', 'No readings']

const SENSOR_ROWS = [
  { title: 'Battery', Icon: Battery },
  { title: 'LiDAR', Icon: Radio },
  { title: 'Motor driver', Icon: Cpu },
  { title: 'Encoders', Icon: Compass },
  { title: 'Camera', Icon: Camera },
  { title: 'IMU', Icon: ShieldAlert },
]

export function HealthScreen({ live, previewMode }: { live: LiveLink; previewMode: boolean }) {
  const { theme: C } = useTheme()
  const [mode, setMode] = useState<HealthMode>('Healthy')
  const [message, setMessage] = useState<string>()
  const healthMode = previewMode ? mode : 'No readings'
  const tipOver = healthMode === 'Tip-over lock'

  const detailFor = (sensor: string) => {
    if (sensor === 'Battery') {
      if (previewMode && healthMode !== 'No readings') return '82% · sample'
      if (live.battery) {
        return `${live.battery.percentage}%${live.batteryFresh ? '' : ' · cached'}`
      }
      return 'Unknown'
    }
    if (!previewMode || healthMode === 'No readings') return 'Unknown'
    if (sensor === 'LiDAR' && healthMode === 'Sensor degraded') return 'Degraded · intermittent readings'
    if (sensor === 'IMU' && tipOver) return 'Tilt limit exceeded'
    return healthMode === 'Testing' ? 'Checking…' : 'Healthy'
  }

  const runSelfTest = () => {
    if (!previewMode) return
    setMode((current) => current === 'Testing' ? 'Report ready' : 'Testing')
    setMessage(undefined)
  }

  const requestMotionUnlock = () => {
    Alert.alert(
      'Request fault clearance?',
      'Check Mio in person first. Heart verifies that it can release the lock.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Request clearance',
          onPress: () => {
            setMode('Healthy')
            setMessage('Heart confirmed the lock cleared. Preview only; no command was sent.')
          },
        },
      ],
    )
  }

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: C.bg }}
      contentContainerStyle={{ padding: 20, gap: 14, paddingBottom: 28 }}
    >
      <View style={{ gap: 4 }}>
        <Text style={{ color: C.text, fontSize: 26, ...font(700) }}>Health</Text>
        <Text style={{ color: C.muted, fontSize: 13, lineHeight: 19, ...font(500) }}>
          {previewMode ? 'Sample sensor checks · not live readings.' : 'Live sensor diagnostics are not connected yet.'}
        </Text>
      </View>

      {previewMode && (
        <View style={{ gap: 8 }}>
          <DemoStamp label="SAMPLE DIAGNOSTICS" />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
            {PREVIEW_MODES.map((value) => (
              <Pill key={value} label={value} active={mode === value} onPress={() => { setMode(value); setMessage(undefined) }} />
            ))}
          </ScrollView>
        </View>
      )}

      {tipOver && (
        <SurfaceCard style={{ borderColor: C.danger, backgroundColor: '#FCE9E8' }}>
          <Text style={{ color: C.danger, fontSize: 14, ...font(700) }}>Tip-over detected</Text>
          <Text style={{ color: C.text, fontSize: 12, lineHeight: 18, ...font(500) }}>
            Mio has halted motion. Check that it is upright and the area is clear.
          </Text>
        </SurfaceCard>
      )}

      {healthMode === 'Testing' && (
        <SurfaceCard>
          <Text style={{ color: C.text, fontSize: 13, ...font(600) }}>
            Self-test in progress · checking sensors, motors and links.
          </Text>
        </SurfaceCard>
      )}
      {healthMode === 'Report ready' && (
        <SurfaceCard style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <CheckCircle2 size={17} color={C.green} />
          <Text style={{ color: C.green, fontSize: 13, ...font(700) }}>Self-test complete · 6 checks passed</Text>
        </SurfaceCard>
      )}

      <SurfaceCard style={{ padding: 4, gap: 0 }}>
        {SENSOR_ROWS.map(({ title, Icon }, index) => (
          <View key={title}>
            {index > 0 && <View style={{ height: 1, backgroundColor: C.border, marginLeft: 52 }} />}
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12 }}>
              <View style={{ width: 38, height: 38, borderRadius: 12, backgroundColor: '#E6EBFF', alignItems: 'center', justifyContent: 'center' }}>
                <Icon size={17} color={C.primary} />
              </View>
              <Text style={{ flex: 1, color: C.text, fontSize: 13, ...font(600) }}>{title}</Text>
              <Text style={{ color: detailFor(title).startsWith('Degraded') || detailFor(title).startsWith('Tilt') ? C.danger : C.muted, fontSize: 11, ...font(600) }}>
                {detailFor(title)}
              </Text>
            </View>
          </View>
        ))}
      </SurfaceCard>

      <Pressable
        accessibilityRole="button"
        accessibilityState={{ disabled: !previewMode }}
        disabled={!previewMode}
        onPress={runSelfTest}
        style={{
          alignItems: 'center',
          borderRadius: 14,
          backgroundColor: previewMode ? C.primary : C.card,
          paddingVertical: 14,
          paddingHorizontal: 16,
          opacity: previewMode ? 1 : 0.7,
        }}
      >
        <Text style={{ color: previewMode ? '#FFFFFF' : C.muted, fontSize: 14, ...font(700) }}>
          {healthMode === 'Testing' ? 'Preview test result' : 'Run self-test'}
        </Text>
      </Pressable>
      {!previewMode && (
        <Text style={{ color: C.muted, fontSize: 12, lineHeight: 18, ...font(500) }}>
          Self-test is unavailable until Mio exposes a diagnostics command.
        </Text>
      )}

      {tipOver && previewMode && (
        <Pressable
          accessibilityRole="button"
          onPress={requestMotionUnlock}
          style={{ alignItems: 'center', borderWidth: 1, borderColor: C.border, borderRadius: 14, padding: 13 }}
        >
          <Text style={{ color: C.text, fontSize: 13, ...font(700) }}>Request motion unlock</Text>
        </Pressable>
      )}

      <SurfaceCard>
        <Text style={{ color: C.text, fontSize: 14, ...font(700) }}>Fault history</Text>
        <Text style={{ color: C.muted, fontSize: 12, lineHeight: 18, ...font(500) }}>
          {previewMode ? '08:05 · LiDAR missed readings, then recovered.' : 'No live fault history is available.'}
        </Text>
        {previewMode && <DemoStamp label="SAMPLE HISTORY" />}
      </SurfaceCard>

      {message && (
        <Text accessibilityLiveRegion="polite" style={{ color: C.muted, fontSize: 12, lineHeight: 18, ...font(500) }}>
          {message}
        </Text>
      )}
    </ScrollView>
  )
}
