import { useCallback, useEffect, useState } from 'react'
import { ScrollView, Text, View } from 'react-native'
import { WebView } from 'react-native-webview'
import { AlertTriangle, Camera, RefreshCw } from 'lucide-react-native'
import { HeartCapabilities, Topics } from '../protocol'
import { useCapabilities, type LiveLink } from '../capabilities/hooks'
import { useDesignTokens } from '../design-system/DesignSystemProvider'
import { CapabilityStateText } from '../components/CapabilityStateText'
import { PrototypeBanner, PrototypeButton, PrototypeCard } from '../components/prototype/Primitives'
import {
  TICKET_REFUSED,
  afterRequest,
  atTime,
  onViewerMessage,
  openStream,
  streamOrigin,
  streamVerdict,
  timeLeft,
  viewBlockReason,
  viewerHtml,
  type StreamReport,
  type ViewState,
} from '../view/state'

/**
 * SIM.H7 / UC-5 — what Brian sees, live.
 *
 * The app asks the Brain; the Brain gets the robot to accept a ten-minute ticket; the picture then
 * comes straight from the robot on the home Wi-Fi (MJPEG in a WebView `<img>`, which React Native's
 * own Image cannot play on Android). The app decides nothing: every refusal shown is the Brain's or
 * the robot's own words. "Live" is shown only while pictures keep arriving.
 */
export function CameraScreen({ live }: { live: LiveLink }) {
  const tokens = useDesignTokens()
  const { items } = useCapabilities(live)
  const camera = items.find((item) => item.id === HeartCapabilities.CAMERA_VIEW)
  const blocked = viewBlockReason(camera?.state, live.status)
  const { command } = live

  const [state, setState] = useState<ViewState>({ phase: 'idle' })
  const [report, setReport] = useState<StreamReport>(() => openStream(Date.now()))
  // One automatic re-ask when the robot refuses the ticket; a second refusal is shown, not looped on.
  const [reasked, setReasked] = useState(false)
  const [now, setNow] = useState(() => Date.now())

  const watch = useCallback(async () => {
    setState({ phase: 'asking' })
    const outcome = await command(Topics.VIEW_REQUEST, {})
    setReport(openStream(Date.now()))
    setState(afterRequest(outcome))
  }, [command])

  // The countdown, and the end of the view when the ticket runs out: the robot closes the stream
  // then, and a frozen last frame must not pass for live.
  useEffect(() => {
    if (state.phase !== 'watching') return
    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [state.phase])
  const shown = atTime(state, now)
  const verdict = shown.phase === 'watching' ? streamVerdict(report, now) : undefined
  const streaming = verdict !== undefined && verdict.kind !== 'over' && verdict.kind !== 'ticket'

  const ticketRefused = verdict?.kind === 'ticket'
  useEffect(() => {
    if (!ticketRefused || reasked) return
    setReasked(true)
    void watch()
  }, [ticketRefused, reasked, watch])

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: tokens.colors.background }}
      contentContainerStyle={{ paddingHorizontal: tokens.spacing.screenPadding, paddingTop: tokens.spacing.lg, paddingBottom: 30, gap: 13 }}
    >
      <PrototypeCard style={{ gap: tokens.spacing.md }}>
        {camera && <CapabilityStateText state={camera.state} />}
        {shown.phase === 'watching' && streaming ? (
          <View style={{ overflow: 'hidden', borderRadius: tokens.shape.cardRadius, height: 240, backgroundColor: '#000' }}>
            <WebView
              // A new ticket is a new page: the old stream is dropped, not left half-open.
              key={shown.uri}
              originWhitelist={['*']}
              // The stream's own origin, so the page's fetch of it is same-origin.
              source={{ html: viewerHtml(shown.uri), baseUrl: streamOrigin(shown.uri) }}
              mixedContentMode="always"
              scrollEnabled={false}
              onMessage={(event) => {
                const data = event.nativeEvent.data
                setReport((current) => onViewerMessage(current, data, Date.now()))
              }}
              onError={() => setReport((current) => onViewerMessage(current, 'error', Date.now()))}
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
        {shown.phase === 'watching' && streaming && (
          <Text style={{ color: tokens.colors.textSecondary, fontSize: tokens.typography.sizes.caption }}>
            {verdict.kind === 'live' ? 'Live' : verdict.kind === 'connecting' ? 'Connecting…' : 'Not live'} ·{' '}
            {timeLeft(shown.view, now)} · home Wi-Fi only
          </Text>
        )}

        {blocked && shown.phase !== 'watching' && (
          <PrototypeBanner tone="warning" icon={<AlertTriangle size={17} color={tokens.colors.warning} />}>
            {blocked}
          </PrototypeBanner>
        )}
        {verdict?.kind === 'stale' && <PrototypeBanner tone="warning">{verdict.text}</PrototypeBanner>}
        {verdict?.kind === 'over' && <PrototypeBanner tone="danger">{verdict.text}</PrototypeBanner>}
        {verdict?.kind === 'ticket' && reasked && <PrototypeBanner tone="danger">{TICKET_REFUSED}</PrototypeBanner>}
        {(shown.phase === 'refused' || shown.phase === 'failed') && (
          <PrototypeBanner tone="danger">{shown.reason}</PrototypeBanner>
        )}
        {shown.phase === 'ended' && <PrototypeBanner tone="info">{shown.reason}</PrototypeBanner>}

        <PrototypeButton
          // Disabled only with the reason on screen above it, never silently.
          disabled={!!blocked || shown.phase === 'asking'}
          onPress={() => {
            setReasked(false)
            void watch()
          }}
          icon={<RefreshCw size={18} color={tokens.colors.onBrand} />}
        >
          {shown.phase === 'asking' ? 'Asking Brian…' : streaming ? 'Refresh' : 'Watch live'}
        </PrototypeButton>
      </PrototypeCard>
    </ScrollView>
  )
}
