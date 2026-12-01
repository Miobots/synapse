import { useState } from 'react'
import { ImageBackground, Pressable, ScrollView, Text, View } from 'react-native'
import { Mic, MicOff, Phone, PhoneOff, Volume2 } from 'lucide-react-native'
import { DemoStamp, Pill, SurfaceCard } from '../components/DesignPrimitives'
import { useTheme } from '../context/ThemeContext'
import { font } from '../theme'

type CallMode = 'Ready' | 'Ringing' | 'Incoming' | 'In call' | 'Audio only' | 'Relayed' | 'Ended'

export function CallScreen({ previewMode }: { previewMode: boolean }) {
  const { theme: C } = useTheme()
  const [mode, setMode] = useState<CallMode>('Ready')
  const [muted, setMuted] = useState(false)
  const [direction, setDirection] = useState<'Left' | 'Center' | 'Right'>('Center')
  const active = ['In call', 'Audio only', 'Relayed'].includes(mode)
  const videoActive = active && mode !== 'Audio only'

  const beginCall = () => {
    if (!previewMode) return
    setMuted(false)
    setDirection('Center')
    setMode('Ringing')
  }

  const endCall = () => {
    setMode('Ended')
    setMuted(false)
  }

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: C.bg }}
      contentContainerStyle={{ padding: 20, gap: 14, paddingBottom: 28 }}
    >
      <View style={{ gap: 4 }}>
        <Text style={{ color: C.text, fontSize: 26, ...font(700) }}>Call Mio</Text>
        <Text style={{ color: C.muted, fontSize: 13, ...font(500) }}>Talk to Mio from your phone.</Text>
      </View>

      {videoActive ? (
        <SurfaceCard style={{ padding: 0, overflow: 'hidden', gap: 0 }}>
          <ImageBackground
            source={require('../../assets/living-room-preview.webp')}
            resizeMode="cover"
            style={{ aspectRatio: 1.5, justifyContent: 'space-between', padding: 12 }}
            accessibilityLabel="Sample view during a preview call"
          >
            <DemoStamp label="SAMPLE CALL · NOT LIVE" />
            <View style={{ alignSelf: 'flex-start', borderRadius: 999, backgroundColor: '#FFFFFFE8', paddingHorizontal: 10, paddingVertical: 6 }}>
              <Text style={{ color: C.text, fontSize: 11, ...font(600) }}>
                {mode === 'Relayed' ? 'Relay · sample call' : 'Peer to peer · sample call'}
              </Text>
            </View>
          </ImageBackground>
          <View style={{ padding: 14, gap: 12 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: C.green }} />
              <Text style={{ color: C.text, fontSize: 15, ...font(700) }}>Voice call connected · preview</Text>
            </View>
            <Text style={{ color: C.muted, fontSize: 12, ...font(500) }}>
              This local sample does not connect audio or video.
            </Text>
          </View>
        </SurfaceCard>
      ) : (
        <SurfaceCard style={{ alignItems: 'center', paddingVertical: 28, gap: 12 }}>
          <View style={{ width: 82, height: 82, borderRadius: 41, backgroundColor: '#E6EBFF', alignItems: 'center', justifyContent: 'center' }}>
            <Phone size={29} color={C.primary} />
          </View>
          <Text style={{ color: C.text, fontSize: 19, ...font(700) }}>
            {mode === 'Incoming' ? 'Mio is calling' : mode === 'Ringing' ? 'Ringing' : mode === 'Audio only' ? 'Audio-only call' : mode === 'Ended' ? 'Call ended' : 'Call the living room'}
          </Text>
          {mode === 'Ringing' ? (
            <Text style={{ color: C.muted, fontSize: 12, textAlign: 'center', lineHeight: 18, ...font(500) }}>
              Waiting for the other end to answer.
            </Text>
          ) : mode === 'Audio only' ? (
            <Text style={{ color: C.muted, fontSize: 12, textAlign: 'center', lineHeight: 18, ...font(500) }}>
              Video paused because the link is weak. Audio continues in this preview.
            </Text>
          ) : (
            <Text style={{ color: C.muted, fontSize: 12, textAlign: 'center', lineHeight: 18, ...font(500) }}>
              Voice calling is not connected yet. Preview controls do not place a real call.
            </Text>
          )}
          {previewMode && <DemoStamp label="CALL PREVIEW" />}
        </SurfaceCard>
      )}

      {active ? (
        <SurfaceCard style={{ gap: 12 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 18 }}>
            <RoundAction
              Icon={muted ? MicOff : Mic}
              label={muted ? 'Unmute microphone' : 'Mute microphone'}
              color="#E6EBFF"
              onPress={() => setMuted((value) => !value)}
            />
            <RoundAction Icon={Volume2} label="Audio" color="#E8E2F3" />
          </View>
          {videoActive && (
            <View style={{ gap: 12 }}>
              <View style={{ gap: 8 }}>
                <Text style={{ color: C.text, fontSize: 13, ...font(600) }}>Look around</Text>
                <View style={{ flexDirection: 'row', gap: 8 }}>
                  {(['Left', 'Center', 'Right'] as const).map((value) => (
                    <Pill key={value} label={value} active={direction === value} onPress={() => setDirection(value)} />
                  ))}
                </View>
              </View>
              <View style={{ gap: 8 }}>
                <Text style={{ color: C.text, fontSize: 13, ...font(600) }}>Connection</Text>
                <View style={{ flexDirection: 'row', gap: 8 }}>
                  <Pill label="Peer to peer" active={mode === 'In call'} onPress={() => setMode('In call')} />
                  <Pill label="Relayed" active={mode === 'Relayed'} onPress={() => setMode('Relayed')} />
                </View>
              </View>
            </View>
          )}
          {videoActive && (
            <Pressable
              accessibilityRole="button"
              onPress={() => setMode('Audio only')}
              style={{ alignItems: 'center', borderRadius: 12, backgroundColor: C.card, padding: 12 }}
            >
              <Text style={{ color: C.text, fontSize: 12, ...font(600) }}>Switch to audio only</Text>
            </Pressable>
          )}
          <CallAction label="Hang up" Icon={PhoneOff} onPress={endCall} danger />
        </SurfaceCard>
      ) : mode === 'Ringing' || mode === 'Incoming' ? (
        <View style={{ gap: 9 }}>
          <CallAction label={mode === 'Incoming' ? 'Answer call' : 'Preview answer'} Icon={Phone} onPress={() => setMode('In call')} />
          <CallAction label={mode === 'Incoming' ? 'Decline call' : 'Cancel call'} Icon={PhoneOff} onPress={endCall} secondary />
        </View>
      ) : (
        <View style={{ gap: 9 }}>
          <CallAction
            label="Call Mio"
            Icon={Phone}
            onPress={beginCall}
            disabled={!previewMode}
          />
          {!previewMode && (
            <Text style={{ color: C.muted, fontSize: 12, lineHeight: 18, ...font(500) }}>
              Enable Preview to explore the sample call flow. No real audio is sent.
            </Text>
          )}
          {previewMode && (
            <CallAction label="Preview incoming call" Icon={Phone} onPress={() => setMode('Incoming')} secondary />
          )}
        </View>
      )}
    </ScrollView>
  )
}

function CallAction({
  label,
  Icon,
  onPress,
  disabled = false,
  secondary = false,
  danger = false,
}: {
  label: string
  Icon: typeof Phone
  onPress: () => void
  disabled?: boolean
  secondary?: boolean
  danger?: boolean
}) {
  const { theme: C } = useTheme()
  const background = danger ? '#F6E4E2' : secondary || disabled ? C.card : C.primary
  const foreground = danger ? C.danger : secondary || disabled ? C.muted : '#FFFFFF'
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, borderRadius: 13, backgroundColor: background, paddingVertical: 13, opacity: disabled ? 0.7 : 1 }}
    >
      <Icon size={17} color={foreground} />
      <Text style={{ color: foreground, fontSize: 13, ...font(700) }}>{label}</Text>
    </Pressable>
  )
}

function RoundAction({
  Icon,
  label,
  color,
  onPress,
}: {
  Icon: typeof Phone
  label: string
  color: string
  onPress?: () => void
}) {
  const { theme: C } = useTheme()
  return (
    <View style={{ alignItems: 'center', gap: 6 }}>
      <Pressable
        onPress={onPress}
        accessibilityRole={onPress ? 'button' : undefined}
        accessibilityLabel={label}
        style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: color, alignItems: 'center', justifyContent: 'center' }}
      >
        <Icon size={18} color={C.text} />
      </Pressable>
      <Text style={{ color: C.muted, fontSize: 10, ...font(500) }}>{label}</Text>
    </View>
  )
}
