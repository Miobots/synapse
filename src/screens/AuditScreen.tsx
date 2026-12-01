import { useCallback, useEffect, useState } from 'react'
import { Pressable, ScrollView, Text, View } from 'react-native'
import { RotateCw } from 'lucide-react-native'
import { Topics, type AuditView } from '@miobots/protocol'
import { auditLine, chainBanner } from '../approvals/format'
import { DemoStamp, SurfaceCard } from '../components/DesignPrimitives'
import { useTheme } from '../context/ThemeContext'
import { font } from '../theme'
import type { LiveLink } from '../capabilities/hooks'

export function AuditScreen({ live, previewMode }: { live: LiveLink; previewMode: boolean }) {
  const { theme: C } = useTheme()
  const [log, setLog] = useState<AuditView>()
  const [logError, setLogError] = useState<string>()
  const [loading, setLoading] = useState(false)
  const connected = live.status === 'connected'
  const { command } = live

  const loadLog = useCallback(async () => {
    setLoading(true)
    setLogError(undefined)
    try {
      const result = await command(Topics.SYS_AUDIT, { limit: 50 })
      if (result.status === 'accepted' && result.audit) setLog(result.audit)
      else {
        setLog(undefined)
        setLogError(result.status === 'accepted' ? 'The Brain sent no log.' : result.reason ?? "The activity log isn't available.")
      }
    } finally {
      setLoading(false)
    }
  }, [command])

  useEffect(() => {
    if (connected) void loadLog()
    else setLog(undefined)
  }, [connected, loadLog, live.killswitchActive])

  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={{ padding: 20, gap: 14, paddingBottom: 28 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <View style={{ gap: 4 }}>
          <Text style={{ color: C.text, fontSize: 26, ...font(700) }}>Activity log</Text>
          <Text style={{ color: C.muted, fontSize: 13, ...font(500) }}>Fetched from the Brain when you open this screen.</Text>
        </View>
        <Pressable onPress={loadLog} disabled={!connected || loading} accessibilityRole="button" accessibilityLabel="Refresh activity log" hitSlop={8}>
          <RotateCw size={18} color={connected && !loading ? C.primary : C.muted} />
        </Pressable>
      </View>

      {previewMode && <DemoStamp label="LIVE LOG BELOW · DEMO ROWS ARE NOT ADDED" />}
      {!connected ? (
        <SurfaceCard>
          <Text style={{ color: C.muted, fontSize: 13, lineHeight: 19, ...font(500) }}>
            Connect to the Brain to see the verified activity log.
          </Text>
        </SurfaceCard>
      ) : logError ? (
        <SurfaceCard>
          <Text style={{ color: C.danger, fontSize: 13, ...font(600) }}>{logError}</Text>
        </SurfaceCard>
      ) : !log ? (
        <SurfaceCard>
          <Text style={{ color: C.muted, fontSize: 13, ...font(500) }}>{loading ? 'Loading activity log…' : 'No activity log loaded.'}</Text>
        </SurfaceCard>
      ) : (
        <>
          <SurfaceCard>
            <Text style={{ color: log.chain.ok ? C.green : C.danger, fontSize: 14, lineHeight: 20, ...font(700) }}>
              {chainBanner(log.chain)}
            </Text>
          </SurfaceCard>
          {log.entries.length === 0 && (
            <SurfaceCard>
              <Text style={{ color: C.muted, fontSize: 13, ...font(500) }}>Nothing yet.</Text>
            </SurfaceCard>
          )}
          {log.entries.map((entry) => {
            const line = auditLine(entry)
            const bad = !log.chain.ok && log.chain.first_bad_id !== undefined && entry.id >= log.chain.first_bad_id
            return (
              <SurfaceCard key={entry.id} style={{ borderColor: bad ? C.danger : C.border, gap: 4 }}>
                <Text style={{ color: C.text, fontSize: 14, ...font(700) }}>{line.title}</Text>
                <Text style={{ color: C.muted, fontSize: 11, ...font(500) }}>
                  #{entry.id} · {new Date(entry.at_ms).toLocaleString()} · {line.detail}
                </Text>
              </SurfaceCard>
            )
          })}
        </>
      )}
    </ScrollView>
  )
}
