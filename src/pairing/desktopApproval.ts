import type { PairedDevice } from '../protocol/index.ts'

/**
 * "Approve on this laptop" (BRAIN_DECISIONS 31). The Brain lets a laptop answer approvals only
 * after a human turned this on here, and only for actions that run on that laptop.
 */

/** Shown before turning it on: what the human is handing over. */
export const DESKTOP_APPROVAL_RISK =
  'Anyone at this laptop could then approve actions Mio takes on it, without your phone. ' +
  'So could a program on the laptop that pretends to be you. ' +
  'It only covers actions on this laptop, never another one. ' +
  'The laptop also needs desktop approvals turned on in its own settings. ' +
  'You can turn it off here at any time.'

/** The switch for one laptop: the Brain's last word on it, never what the app assumes after a tap. */
export function desktopApprovalSwitch(device: PairedDevice, connected: boolean): { on: boolean; detail: string; disabledReason?: string } {
  const on = device.desktop_approval === true
  if (!connected) return { on, detail: 'Connect to the Brain to change this.', disabledReason: 'Connect to the Brain to change this.' }
  return {
    on,
    detail: on
      ? "This laptop's notification can approve or reject its own actions."
      : 'Only your phone can approve actions on this laptop.',
  }
}
