import { ImageBackground, Pressable, ScrollView, Text, View } from 'react-native'
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, WifiOff } from 'lucide-react-native'
import { DemoStamp, SurfaceCard } from '../components/DesignPrimitives'
import { useTheme } from '../context/ThemeContext'
import { font } from '../theme'

export function ControlsScreen({ previewMode }: { previewMode: boolean }) {
  const { theme: C } = useTheme()
  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: C.bg }}
      contentContainerStyle={{ padding: 20, gap: 14, paddingBottom: 28 }}
    >
      <View style={{ gap: 4 }}>
        <Text style={{ color: C.text, fontSize: 26, ...font(700) }}>Drive Mio</Text>
        <Text style={{ color: C.muted, fontSize: 13, ...font(500) }}>
          Manual driving is not currently available in Synapse.
        </Text>
      </View>

      <SurfaceCard style={{ padding: 0, overflow: 'hidden', gap: 0 }}>
        <ImageBackground
          source={require('../../assets/living-room-preview.webp')}
          resizeMode="cover"
          style={{ aspectRatio: 1.5, justifyContent: 'space-between', padding: 12 }}
          accessibilityLabel="Sample driver view, not a live feed"
        >
          <View style={{ alignSelf: 'flex-start', borderRadius: 999, backgroundColor: '#FFFFFFE8', paddingHorizontal: 10, paddingVertical: 6 }}>
            <Text style={{ color: C.text, fontSize: 11, ...font(700) }}>Driver view · sample feed</Text>
          </View>
          <DemoStamp label="SAMPLE FEED · NOT LIVE" />
        </ImageBackground>
        <View style={{ padding: 14, gap: 6 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7 }}>
            <WifiOff size={16} color={C.danger} />
            <Text style={{ color: C.danger, fontSize: 13, ...font(700) }}>Drive unavailable</Text>
          </View>
          <Text style={{ color: C.muted, fontSize: 12, lineHeight: 18, ...font(500) }}>
            This sample image is for the design preview only. No video is streaming and movement commands are disabled.
          </Text>
        </View>
      </SurfaceCard>

      <Text style={{ color: C.text, fontSize: 18, ...font(700) }}>Controls paused</Text>
      <Text style={{ color: C.muted, fontSize: 12, lineHeight: 18, ...font(500) }}>
        Hold to move. Release to stop. Mio enforces the stop if the connection drops.
      </Text>

      <View style={{ flexDirection: 'row', gap: 10 }}>
        <DrivePad title="Travel" controls={[
          { label: 'Forward', Icon: ArrowUp },
          { label: 'Reverse', Icon: ArrowDown },
        ]} />
        <DrivePad title="Steering" controls={[
          { label: 'Left', Icon: ArrowLeft },
          { label: 'Right', Icon: ArrowRight },
        ]} />
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Stop Mio unavailable"
        accessibilityState={{ disabled: true }}
        disabled
        style={{ alignItems: 'center', borderRadius: 14, backgroundColor: '#F6E4E2', padding: 14, opacity: 0.75 }}
      >
        <Text style={{ color: C.danger, fontSize: 14, ...font(700) }}>Stop Mio</Text>
      </Pressable>
      <Text style={{ color: C.muted, fontSize: 11, ...font(500) }}>
        Stop control is unavailable because phone driving is not connected.
      </Text>
      {previewMode && <DemoStamp label="PREVIEW ONLY · NO COMMANDS SENT" />}
    </ScrollView>
  )
}

function DrivePad({
  title,
  controls,
}: {
  title: string
  controls: { label: string; Icon: typeof ArrowUp }[]
}) {
  const { theme: C } = useTheme()
  return (
    <SurfaceCard style={{ flex: 1, alignItems: 'center', paddingHorizontal: 6, gap: 10 }}>
      <Text style={{ color: C.text, fontSize: 13, ...font(600) }}>{title}</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8 }}>
        {controls.map(({ label, Icon }) => (
          <Pressable
            key={label}
            accessibilityRole="button"
            accessibilityLabel={`Hold ${label.toLowerCase()} · unavailable`}
            accessibilityState={{ disabled: true }}
            disabled
            style={{ width: 60, height: 46, backgroundColor: C.card, borderRadius: 18, alignItems: 'center', justifyContent: 'center', opacity: 0.7 }}
          >
            <Icon size={20} color={C.muted} />
          </Pressable>
        ))}
      </View>
    </SurfaceCard>
  )
}
