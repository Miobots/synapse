import { useEffect, useState } from 'react'
import { Pressable, Text, View } from 'react-native'
import { ShieldCheck } from 'lucide-react-native'
import { useTheme } from '../context/ThemeContext'
import { font } from '../theme'
import type { LiveLink } from '../capabilities/hooks'
import { argumentLines, secondsLeft } from '../approvals/format'
import { DemoStamp, SurfaceCard } from './DesignPrimitives'

export function ApprovalCard({ live, previewMode = false }: { live: LiveLink; previewMode?: boolean }) {
  const { theme: C } = useTheme()
  const [now, setNow] = useState(() => Date.now())
  const pending = live.approvals.filter((approval) => secondsLeft(approval.expires_at, now) !== undefined)
  const current = pending[0]

  useEffect(() => {
    if (!current) return
    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [current])

  if (!current) return previewMode ? <DemoApprovalCard /> : null
  const left = secondsLeft(current.expires_at, now)
  const answer = (approve: boolean) => live.answerApproval(current.approval_id, approve)

  return (
    <SurfaceCard accessibilityRole="alert" style={{ gap: 12 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#F9EAB0', borderRadius: 999, paddingHorizontal: 9, paddingVertical: 5 }}>
          <ShieldCheck size={13} color="#795E10" />
          <Text style={{ color: '#624D12', fontSize: 10, ...font(700) }}>Approval requested</Text>
        </View>
        <Text style={{ color: C.muted, fontSize: 12, ...font(500) }}>{left}s left</Text>
      </View>

      <Text style={{ color: C.text, fontSize: 20, ...font(700) }}>{approvalTitle(current.tool_name)}</Text>
      <Text style={{ color: C.muted, fontSize: 13, lineHeight: 19, ...font(500) }}>
        A paired device is requesting permission to use this tool.
      </Text>

      <View style={{ borderWidth: 1, borderColor: C.border, borderRadius: 15, padding: 12, gap: 6 }}>
        <Text style={{ color: C.text, fontSize: 12, ...font(700) }}>Exact tool and arguments</Text>
        <Text style={{ color: C.primary, fontSize: 13, ...font(600) }}>{current.tool_name}</Text>
        {argumentLines(current.args).map((line) => (
          <Text key={line} selectable style={{ color: C.muted, fontSize: 12, fontFamily: 'monospace' }}>{line}</Text>
        ))}
      </View>

      {pending.length > 1 && (
        <Text style={{ color: C.muted, fontSize: 11, ...font(500) }}>{pending.length - 1} more request(s) waiting</Text>
      )}
      <ApprovalActions onReject={() => answer(false)} onApprove={() => answer(true)} />
    </SurfaceCard>
  )
}

function DemoApprovalCard() {
  const { theme: C } = useTheme()
  const [outcome, setOutcome] = useState<string>()
  return (
    <SurfaceCard style={{ gap: 12 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#F9EAB0', borderRadius: 999, paddingHorizontal: 9, paddingVertical: 5 }}>
          <ShieldCheck size={13} color="#795E10" />
          <Text style={{ color: '#624D12', fontSize: 10, ...font(700) }}>Approval requested</Text>
        </View>
        <Text style={{ color: C.muted, fontSize: 12, ...font(500) }}>46s left</Text>
      </View>
      <Text style={{ color: C.text, fontSize: 20, ...font(700) }}>Open Calculator?</Text>
      <Text style={{ color: C.muted, fontSize: 13, lineHeight: 19, ...font(500) }}>
        Study laptop is requesting permission to open an application.
      </Text>
      <View style={{ borderWidth: 1, borderColor: C.border, borderRadius: 15, padding: 12, gap: 6 }}>
        <Text style={{ color: C.text, fontSize: 12, ...font(700) }}>Exact tool and arguments</Text>
        <Text style={{ color: C.primary, fontSize: 13, ...font(600) }}>open_app_or_url</Text>
        <Text selectable style={{ color: C.muted, fontSize: 12, fontFamily: 'monospace' }}>name: "Calculator"</Text>
      </View>
      <DemoStamp label="SAMPLE REQUEST · NOT LIVE" />
      {outcome ? (
        <Text style={{ color: C.muted, fontSize: 12, ...font(600) }}>{outcome}</Text>
      ) : (
        <ApprovalActions
          onReject={() => setOutcome('Demo rejected — no request was sent.')}
          onApprove={() => setOutcome('Demo approved — no request was sent.')}
        />
      )}
    </SurfaceCard>
  )
}

function ApprovalActions({ onReject, onApprove }: { onReject: () => void; onApprove: () => void }) {
  const { theme: C } = useTheme()
  return (
    <View style={{ gap: 8 }}>
      <Pressable
        onPress={onApprove}
        accessibilityRole="button"
        style={{ borderRadius: 13, paddingVertical: 13, alignItems: 'center', backgroundColor: C.primary }}
      >
        <Text style={{ color: '#FFFFFF', fontSize: 14, ...font(700) }}>Approve once</Text>
      </Pressable>
      <Pressable
        onPress={onReject}
        accessibilityRole="button"
        style={{ borderRadius: 13, paddingVertical: 13, alignItems: 'center', backgroundColor: '#E6EBFF' }}
      >
        <Text style={{ color: C.primary, fontSize: 14, ...font(700) }}>Reject request</Text>
      </Pressable>
    </View>
  )
}

function approvalTitle(tool: string) {
  const names: Record<string, string> = {
    open_app_or_url: 'Open this application?',
  }
  return names[tool] ?? `Allow ${tool}?`
}
