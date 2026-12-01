import { useState } from 'react'
import { ImageBackground, Pressable, ScrollView, Text, View } from 'react-native'
import { Camera, LockKeyhole } from 'lucide-react-native'
import { DemoStamp, SurfaceCard } from '../components/DesignPrimitives'
import { useTheme } from '../context/ThemeContext'
import { font } from '../theme'

export function CameraScreen({ previewMode }: { previewMode: boolean }) {
  const { theme: C } = useTheme()
  const [recordingPreview, setRecordingPreview] = useState(false)
  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={{ padding: 20, gap: 14, paddingBottom: 28 }}>
      <View style={{ gap: 4 }}>
        <Text style={{ color: C.text, fontSize: 26, ...font(700) }}>Camera</Text>
        <Text style={{ color: C.muted, fontSize: 13, ...font(500) }}>A private view from Mio’s camera.</Text>
      </View>
      <SurfaceCard style={{ padding: 0, overflow: 'hidden', gap: 0 }}>
        <ImageBackground
          source={require('../../assets/living-room-preview.webp')}
          resizeMode="cover"
          style={{ aspectRatio: 1.5, justifyContent: 'space-between', padding: 12 }}
          accessibilityLabel="Sample view from Mio in the living room"
        >
          <View style={{ alignSelf: 'flex-start', borderRadius: 999, backgroundColor: '#FFFFFFE8', paddingHorizontal: 10, paddingVertical: 6 }}>
            <Text style={{ color: C.text, fontSize: 11, ...font(700) }}>
              {recordingPreview ? 'Recording · sample feed' : 'Living room · sample feed'}
            </Text>
          </View>
          <DemoStamp label="SAMPLE IMAGE · NOT A LIVE FEED" />
        </ImageBackground>
        <View style={{ padding: 14, gap: 9 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <View style={{ width: 40, height: 40, borderRadius: 13, backgroundColor: '#E6EBFF', alignItems: 'center', justifyContent: 'center' }}>
              <Camera size={19} color={C.primary} />
            </View>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={{ color: C.text, fontSize: 15, ...font(700) }}>
                {recordingPreview ? 'Recording preview' : 'Live view unavailable'}
              </Text>
              <Text style={{ color: C.muted, fontSize: 11, ...font(500) }}>The camera stream is not connected.</Text>
            </View>
          </View>
          <Text style={{ color: C.muted, fontSize: 12, lineHeight: 18, ...font(500) }}>
            {recordingPreview
              ? 'This is a local visual preview only. No video is being recorded.'
              : 'The sample image is for design preview only. No live camera feed is being displayed.'}
          </Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <LockKeyhole size={15} color={C.muted} />
            <Text style={{ color: C.muted, fontSize: 11, ...font(600) }}>
              {recordingPreview ? 'Sample state only · no video is being saved.' : 'No recording is active.'}
            </Text>
          </View>
          <Pressable
            accessibilityRole="button"
            onPress={() => setRecordingPreview((value) => !value)}
            style={{ alignItems: 'center', borderRadius: 12, backgroundColor: recordingPreview ? '#F6E4E2' : C.primary, padding: 13 }}
          >
            <Text style={{ color: recordingPreview ? C.danger : '#FFFFFF', fontSize: 13, ...font(700) }}>
              {recordingPreview ? 'Stop recording preview' : 'Start recording'}
            </Text>
          </Pressable>
          {previewMode && <DemoStamp label="PREVIEW ONLY · NO RECORDING" />}
        </View>
      </SurfaceCard>
    </ScrollView>
  )
}
