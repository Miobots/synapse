import { useCallback, useEffect, useRef, useState } from 'react'
import type { ComponentRef } from 'react'
import { Alert, ScrollView, Switch, Text, TextInput, View } from 'react-native'
import { Topics, type AuditView, type PairedDevice } from '@miobots/protocol'
import { AlertTriangle, Bell, CheckCircle2, FileText, Laptop, Plus, Shield } from 'lucide-react-native'
import { auditLine, chainBanner } from '../approvals/format'
import { pairingCode } from '../pairing/code'
import { DESKTOP_APPROVAL_RISK, desktopApprovalSwitch } from '../pairing/desktopApproval'
import type { LiveLink } from '../capabilities/hooks'
import { useDesignTokens } from '../design-system/DesignSystemProvider'
import type { ExistingScreen } from '../navigation/routes'
import { BottomSheet } from '../components/ui'
import {
  PrototypeBanner,
  PrototypeButton,
  PrototypeCard,
  PrototypeListCard,
  PrototypePageTitle,
  PrototypePill,
  PrototypeRow,
  PrototypeSectionTitle,
} from '../components/prototype/Primitives'

interface DevicesScreenProps {
  live: LiveLink
  pushStatus: string
  focusAudit?: boolean
  onNavigate: (screen: ExistingScreen) => void
}

/**
 * Pair a laptop (S9.2). The laptop shows a six-digit code after `bun run pair`; typing it here is
 * what lets the Brain issue that laptop its own token. Finding a laptop on the network never is.
 */
export function DevicesScreen({ live, pushStatus, focusAudit = false, onNavigate }: DevicesScreenProps) {
  const tokens = useDesignTokens()
  const [input, setInput] = useState('')
  const [outcome, setOutcome] = useState<string>()
  const [busy, setBusy] = useState(false)
  const [pairingOpen, setPairingOpen] = useState(false)
  const code = pairingCode(input)
  const connected = live.status === 'connected'
  const { command } = live

  const pair = useCallback(async () => {
    if (!code) return
    setBusy(true)
    setOutcome('Asking the Brain…')
    const result = await command(Topics.SYS_PAIR_CONFIRM, { code })
    setBusy(false)
    if (result.status === 'accepted') {
      setInput('')
      setOutcome(`Paired: ${result.name ?? 'your laptop'}. It can now connect on its own.`)
    } else {
      setOutcome(result.status === 'rejected' ? `Not paired: ${result.reason ?? 'the Brain said no.'}` : result.reason)
    }
  }, [code, command])

  const canPair = connected && !!code && !busy

  // The kill switch (S5.3): its state is the Brain's, shown from `sys.devices`, never assumed here.
  const [switching, setSwitching] = useState(false)
  const [switchError, setSwitchError] = useState<string>()
  const laptopAccess = !live.killswitchActive
  const setLaptopAccess = useCallback(async (allow: boolean) => {
    setSwitching(true)
    setSwitchError(undefined)
    const result = await command(Topics.SYS_KILLSWITCH, { active: !allow })
    setSwitching(false)
    if (result.status !== 'accepted') setSwitchError(result.reason ?? 'The Brain said no.')
  }, [command])

  // "Approve on this laptop" (BRAIN_DECISIONS 31): like the kill switch, the Brain's state from
  // `sys.devices`, never assumed after a tap. Turning it on asks first; turning it off never does.
  const [approvalSwitching, setApprovalSwitching] = useState<string>()
  const [approvalError, setApprovalError] = useState<string>()
  const sendDesktopApproval = useCallback(async (deviceId: string, enabled: boolean) => {
    setApprovalSwitching(deviceId)
    setApprovalError(undefined)
    const result = await command(Topics.SYS_DESKTOP_APPROVAL, { device_id: deviceId, enabled })
    setApprovalSwitching(undefined)
    if (result.status !== 'accepted') setApprovalError(result.reason ?? 'The Brain said no.')
  }, [command])
  const toggleDesktopApproval = useCallback((device: PairedDevice, enabled: boolean) => {
    if (!enabled) return void sendDesktopApproval(device.device_id, false)
    Alert.alert(`Approve on ${device.name}?`, DESKTOP_APPROVAL_RISK, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Turn on', style: 'destructive', onPress: () => void sendDesktopApproval(device.device_id, true) },
    ])
  }, [sendDesktopApproval])

  // The activity log (S5.2) is fetched every time and kept only while this screen shows it: a copy
  // of a tamper-evident log defeats its purpose.
  const [log, setLog] = useState<AuditView>()
  const [logError, setLogError] = useState<string>()
  const scrollRef = useRef<ComponentRef<typeof ScrollView> | null>(null)
  const auditOffset = useRef<number | undefined>(undefined)
  const loadLog = useCallback(async () => {
    setLogError(undefined)
    const result = await command(Topics.SYS_AUDIT, { limit: 50 })
    if (result.status === 'accepted' && result.audit) setLog(result.audit)
    else {
      setLog(undefined)
      setLogError(result.status === 'accepted' ? 'The Brain sent no log.' : result.reason ?? "The activity log isn't available.")
    }
  }, [command])
  useEffect(() => {
    if (connected) void loadLog()
    else setLog(undefined)
  }, [connected, loadLog, live.killswitchActive])
  useEffect(() => {
    if (!focusAudit) return
    const timer = setTimeout(() => {
      if (auditOffset.current !== undefined) scrollRef.current?.scrollTo({ y: auditOffset.current, animated: true })
    }, 100)
    return () => clearTimeout(timer)
  }, [focusAudit])

  return (
    <>
      <ScrollView
        ref={scrollRef}
        style={{ flex: 1, backgroundColor: tokens.colors.background }}
        contentContainerStyle={{
          paddingHorizontal: tokens.spacing.screenPadding,
          paddingTop: tokens.spacing.lg,
          paddingBottom: 30,
          gap: 13,
        }}
      >
        <PrototypePageTitle>{focusAudit ? 'Activity log' : 'Laptop access'}</PrototypePageTitle>

        <PrototypeCard style={{ gap: tokens.spacing.sm }}>
          <Text
            style={{
              color: tokens.colors.text,
              fontFamily: tokens.typography.fontFamily.bold,
              fontSize: tokens.typography.sizes.title,
            }}
          >
            Laptop access
          </Text>
          <Text
            style={{
              color: tokens.colors.textSecondary,
              fontFamily: tokens.typography.fontFamily.regular,
              fontSize: tokens.typography.sizes.bodySmall,
              lineHeight: 20,
            }}
          >
            Pausing disconnects paired laptops and blocks new laptop actions.
          </Text>
          <PrototypeButton
            variant={laptopAccess ? 'danger' : 'soft'}
            disabled={!connected || switching}
            onPress={() => setLaptopAccess(!laptopAccess)}
            icon={laptopAccess
              ? <Shield size={18} color={tokens.colors.onBrand} />
              : <CheckCircle2 size={18} color={tokens.colors.brand} />}
          >
            {switching ? 'Updating…' : laptopAccess ? 'Pause laptop access' : 'Resume laptop access'}
          </PrototypeButton>
          {!connected && (
            <PrototypeBanner tone="warning" icon={<AlertTriangle size={17} color={tokens.colors.warning} />}>
              Connect to the Brain to change laptop access.
            </PrototypeBanner>
          )}
          {switchError && <PrototypeBanner tone="danger">{switchError}</PrototypeBanner>}
        </PrototypeCard>

        <PrototypeCard style={{ gap: tokens.spacing.sm }}>
          <PrototypeSectionTitle title="Paired laptops" />
          {live.pairedDevices.length === 0 ? (
            <Text style={{ color: tokens.colors.textSecondary, fontSize: tokens.typography.sizes.bodySmall }}>
              {connected ? 'No laptop is paired yet.' : 'Connect to the Brain to see paired laptops.'}
            </Text>
          ) : (
            live.pairedDevices.map((device, index) => {
              // A list kept from before the link dropped can't say who is online now.
              const online = connected && device.online
              const status = online ? 'Online' : connected ? 'Offline' : 'Status unknown'
              const approval = desktopApprovalSwitch(device, connected)
              return (
                <View key={device.device_id}>
                  <PrototypeRow
                    icon={<Laptop size={20} color={tokens.colors.text} />}
                    tint="sky"
                    title={device.name}
                    detail={`${status} · paired ${new Date(device.paired_at).toLocaleDateString()}`}
                    end={<PrototypePill tone={online ? 'mint' : 'plain'}>{status}</PrototypePill>}
                    last
                  />
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: tokens.spacing.md, paddingBottom: tokens.spacing.sm }}>
                    <View style={{ flex: 1, gap: tokens.spacing.xxs }}>
                      <Text style={{ color: tokens.colors.text, fontFamily: tokens.typography.fontFamily.semibold, fontSize: tokens.typography.sizes.bodySmall }}>
                        Approve on this laptop
                      </Text>
                      <Text style={{ color: tokens.colors.textSecondary, fontSize: tokens.typography.sizes.caption, lineHeight: 17 }}>
                        {approvalSwitching === device.device_id ? 'Updating…' : approval.detail}
                      </Text>
                    </View>
                    <Switch
                      value={approval.on}
                      disabled={!!approval.disabledReason || approvalSwitching !== undefined}
                      onValueChange={(enabled) => toggleDesktopApproval(device, enabled)}
                      accessibilityLabel={`Approve on ${device.name}`}
                    />
                  </View>
                  {index < live.pairedDevices.length - 1 && <View style={{ height: 1, backgroundColor: tokens.colors.border }} />}
                </View>
              )
            })
          )}
          {approvalError && <PrototypeBanner tone="danger">{approvalError}</PrototypeBanner>}
          <PrototypeButton
            variant="soft"
            onPress={() => {
              setOutcome(undefined)
              setPairingOpen(true)
            }}
            icon={<Plus size={18} color={tokens.colors.brand} />}
          >
            Pair a laptop
          </PrototypeButton>
          {outcome && !pairingOpen && (
            <PrototypeBanner tone={outcome.startsWith('Paired:') ? 'info' : 'warning'}>
              {outcome}
            </PrototypeBanner>
          )}
        </PrototypeCard>

        <PrototypeListCard>
          <PrototypeRow
            icon={<Shield size={20} color={tokens.colors.text} />}
            tint="sky"
            title="Approvals"
            detail={`${live.approvals.length} waiting`}
            onPress={() => onNavigate('approvals')}
          />
          <PrototypeRow
            icon={<FileText size={20} color={tokens.colors.text} />}
            tint="lavender"
            title="Audit"
            detail="Tamper-evident activity log"
            onPress={() => onNavigate('audit')}
            last
          />
        </PrototypeListCard>

        <View
          onLayout={(event) => {
            auditOffset.current = event.nativeEvent.layout.y
          }}
        >
          <PrototypeSectionTitle
            title="Activity log"
            action={connected ? 'Refresh' : undefined}
            onAction={() => {
              if (connected) void loadLog()
            }}
          />
          {!connected ? (
            <PrototypeBanner tone="warning" icon={<AlertTriangle size={17} color={tokens.colors.warning} />}>
              Connect to the Brain to see what Mio did on your laptop.
            </PrototypeBanner>
          ) : logError ? (
            <PrototypeBanner tone="danger">{logError}</PrototypeBanner>
          ) : !log ? (
            <PrototypeCard>
              <Text style={{ color: tokens.colors.textSecondary, fontSize: tokens.typography.sizes.bodySmall }}>
                Loading activity log…
              </Text>
            </PrototypeCard>
          ) : (
            <View style={{ gap: tokens.spacing.sm }}>
              <PrototypeBanner
                tone={log.chain.ok ? 'info' : 'danger'}
                icon={log.chain.ok
                  ? <CheckCircle2 size={17} color={tokens.colors.brand} />
                  : <AlertTriangle size={17} color={tokens.colors.danger} />}
              >
                {chainBanner(log.chain)}
              </PrototypeBanner>
              {log.entries.length === 0 && (
                <PrototypeCard>
                  <Text style={{ color: tokens.colors.textSecondary, fontSize: tokens.typography.sizes.bodySmall }}>
                    Nothing yet.
                  </Text>
                </PrototypeCard>
              )}
              {log.entries.map((entry) => {
                const line = auditLine(entry)
                const bad = !log.chain.ok && log.chain.first_bad_id !== undefined && entry.id >= log.chain.first_bad_id
                return (
                  <PrototypeCard
                    key={entry.id}
                    style={{
                      gap: tokens.spacing.xxs,
                      borderColor: bad ? tokens.colors.danger : tokens.colors.border,
                    }}
                  >
                    <Text style={{ color: tokens.colors.text, fontFamily: tokens.typography.fontFamily.semibold, fontSize: tokens.typography.sizes.body }}>
                      {line.title}
                    </Text>
                    <Text style={{ color: tokens.colors.textSecondary, fontSize: tokens.typography.sizes.caption }}>
                      #{entry.id} · {new Date(entry.at_ms).toLocaleString()} · {line.detail}
                    </Text>
                  </PrototypeCard>
                )
              })}
            </View>
          )}
        </View>

        <PrototypeCard style={{ gap: tokens.spacing.xs }}>
          <PrototypeSectionTitle title="Approval notifications" />
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: tokens.spacing.md }}>
            <Bell size={20} color={tokens.colors.textSecondary} />
            <Text style={{ flex: 1, color: tokens.colors.textSecondary, fontSize: tokens.typography.sizes.bodySmall, lineHeight: 19 }}>
              {pushStatus}
            </Text>
          </View>
        </PrototypeCard>
      </ScrollView>

      <BottomSheet
        visible={pairingOpen}
        title="Pair a laptop"
        onClose={() => setPairingOpen(false)}
      >
        <Text style={{ color: tokens.colors.textSecondary, fontSize: tokens.typography.sizes.bodySmall, lineHeight: 20 }}>
          On the laptop, run "bun run pair". Enter the six-digit code it shows. The code works once, for five minutes.
        </Text>
        <View style={{ gap: tokens.spacing.xs }}>
          <Text style={{ color: tokens.colors.text, fontFamily: tokens.typography.fontFamily.semibold, fontSize: tokens.typography.sizes.label }}>
            Pairing code
          </Text>
          <TextInput
            value={input}
            onChangeText={setInput}
            placeholder="418 902"
            placeholderTextColor={tokens.colors.textSecondary}
            keyboardType="number-pad"
            maxLength={7}
            accessibilityLabel="Pairing code"
            style={{
              minHeight: 58,
              borderWidth: tokens.shape.borderWidth,
              borderColor: tokens.colors.border,
              borderRadius: tokens.shape.fieldRadius,
              paddingVertical: tokens.spacing.md,
              paddingHorizontal: tokens.spacing.lg,
              backgroundColor: tokens.colors.surface,
              color: tokens.colors.text,
              fontFamily: tokens.typography.fontFamily.bold,
              fontSize: tokens.typography.sizes.display,
              letterSpacing: 6,
              textAlign: 'center',
            }}
          />
        </View>
        {outcome ? (
          <PrototypeBanner tone={outcome.startsWith('Paired:') ? 'info' : 'warning'}>
            {outcome}
          </PrototypeBanner>
        ) : !connected ? (
          <PrototypeBanner tone="warning">
            Connect to the Brain before pairing.
          </PrototypeBanner>
        ) : (
          <Text style={{ color: tokens.colors.textSecondary, fontSize: tokens.typography.sizes.caption }}>
            {code ? 'Code ready.' : 'Enter all six digits.'}
          </Text>
        )}
        <PrototypeButton disabled={!canPair} onPress={pair}>
          {busy ? 'Pairing…' : 'Confirm pairing'}
        </PrototypeButton>
      </BottomSheet>
    </>
  )
}
