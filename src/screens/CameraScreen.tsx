import { useCallback, useEffect, useState } from 'react'
import { ScrollView, Text, View } from 'react-native'
import { WebView } from 'react-native-webview'
import { AlertTriangle, Camera, RefreshCw } from 'lucide-react-native'
import { HeartCapabilities, Topics } from '../protocol'
import { useCapabilities, type LiveLink } from '../capabilities/hooks'
import { useDesignTokens } from '../design-system/DesignSystemProvider'
import { CapabilityStateText } from '../components/CapabilityStateText'
import { PrototypeBanner, PrototypeButton, PrototypeCard } from '../components/prototype/Primitives'
import { STREAM_FAILED, afterRequest, atTime, timeLeft, viewBlockReason, viewerHtml, type ViewState } from '../view/state'

/**
 * SIM.H7 / UC-5 — what Brian sees, live.
 *
 * The app asks the Brain; the Brain gets the robot to accept a ten-minute ticket; the picture then
 * comes straight from the robot on the home Wi-Fi (MJPEG in a WebView `<img>`, which React Native's
 * own Image cannot play on Android). The app decides nothing: every refusal shown is the Brain's or
 * the robot's own words.
 */
export function CameraScreen({ live }: { live: LiveLink }) {
  const tokens = useDesignTokens()
  const { items } = useCapabilities(live)
  const camera = items.find((item) => item.id === HeartCapabilities.CAMERA_VIEW)
  const blocked = viewBlockReason(camera?.state, live.status)
  const { command } = live

  const [state, setState] = useState<ViewState>({ phase: 'idle' })
  const [streamError, setStreamError] = useState(false)
  const [now, setNow] = useState(() => Date.now())

  const watch = useCallback(async () => {
    setStreamError(false)
    setState({ phase: 'asking' })
    setState(afterRequest(await command(Topics.VIEW_REQUEST, {})))
  }, [command])

  // The countdown, and the end of the view when the ticket runs out: the robot closes the stream
  // then, and a frozen last frame must not pass for live.
  useEffect(() => {
    if (state.phase !== 'watching') return
    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [state.phase])
  const shown = atTime(state, now)

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: tokens.colors.background }}
      contentContainerStyle={{ paddingHorizontal: tokens.spacing.screenPadding, paddingTop: tokens.spacing.lg, paddingBottom: 30, gap: 13 }}
    >
      <PrototypeCard style={{ gap: tokens.spacing.md }}>
        {camera && <CapabilityStateText state={camera.state} />}
        {shown.phase === 'watching' && !streamError ? (
          <View style={{ overflow: 'hidden', borderRadius: tokens.shape.cardRadius, height: 240, backgroundColor: '#000' }}>
            <WebView
              // A new ticket is a new page: the old stream is dropped, not left half-open.
              key={shown.uri}
              originWhitelist={['*']}
              source={{ html: viewerHtml(shown.uri) }}
              mixedContentMode="always"
              scrollEnabled={false}
              onMessage={(event) => {
                if (event.nativeEvent.data === 'error') setStreamError(true)
              }}
              onError={() => setStreamError(true)}
              accessibilityLabel="Live view from Brian's camera"
            />
          </View>
        ) : (
          <View
            style={{
              height: 240,
              borderRadius: tokens.shape.cardRadius,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: tokens.colors.border,
            }}
          >
            <Camera size={32} color={tokens.colors.textSecondary} />
          </View>
        )}
        {shown.phase === 'watching' && (
          <Text style={{ color: tokens.colors.textSecondary, fontSize: tokens.typography.sizes.caption }}>
            Live · {timeLeft(shown.view, now)} · home Wi-Fi only
          </Text>
        )}

        {blocked && shown.phase !== 'watching' && (
          <PrototypeBanner tone="warning" icon={<AlertTriangle size={17} color={tokens.colors.warning} />}>
            {blocked}
          </PrototypeBanner>
        )}
        {streamError && shown.phase === 'watching' && <PrototypeBanner tone="danger">{STREAM_FAILED}</PrototypeBanner>}
        {(shown.phase === 'refused' || shown.phase === 'failed') && (
          <PrototypeBanner tone="danger">{shown.reason}</PrototypeBanner>
        )}
        {shown.phase === 'ended' && <PrototypeBanner tone="info">{shown.reason}</PrototypeBanner>}

        <PrototypeButton
          // Disabled only with the reason on screen above it, never silently.
          disabled={!!blocked || shown.phase === 'asking'}
          onPress={watch}
          icon={<RefreshCw size={18} color={tokens.colors.onBrand} />}
        >
          {shown.phase === 'asking' ? 'Asking Brian…' : shown.phase === 'watching' ? 'Refresh' : 'Watch live'}
        </PrototypeButton>
      </PrototypeCard>
    </ScrollView>
  )
}
