/**
 * Declarative table of the six social-engineering levers and calm counter-verification scripts.
 * Collaborators: src/client/pages/SocialEngineeringPage.tsx
 * Governs: PROBLEM_ALIGNMENT.md › Social Engineering & Prevention
 */

/** Guide entry for one psychological manipulation tactic. */
export interface TacticGuide {
  readonly id: string;
  readonly name: string;
  readonly lever: string;
  readonly scamLine: string;
  readonly counterScript: string;
}

/** Six psychological manipulation levers explained in the Manipulation Lab. */
export const TACTIC_GUIDES: readonly TacticGuide[] = [
  {
    id: 'tactic-urgency',
    name: 'Artificial Countdown Urgency',
    lever: 'Stops rational verification by claiming hours or minutes remain.',
    scamLine: '"Your SIM / electricity / bank KYC will disconnect within 2 hours tonight."',
    counterScript:
      'Legitimate institutions give formal written notice—never a sudden 2-hour panic link.',
  },
  {
    id: 'tactic-authority',
    name: 'Authority & Police Impersonation',
    lever: 'Exploits respect and fear of law enforcement, RBI, CBI, or TRAI.',
    scamLine:
      '"Digital arrest warrant issued for customs parcel. Stay on Skype call for verification."',
    counterScript:
      'Hang up immediately. Indian police and agencies never conduct "digital arrests" over video calls.',
  },
  {
    id: 'tactic-greed',
    name: 'Guaranteed Return & Prize Lures',
    lever: 'Hooks attention with effortless daily pay or unexpected cashback.',
    scamLine: '"Earn ₹3,500 daily liking videos—pay ₹990 registration fee first."',
    counterScript: 'Never pay a fee or deposit money to unlock wages, jobs, or lottery prizes.',
  },
  {
    id: 'tactic-secrecy',
    name: 'Secrecy & Isolation Pressure',
    lever: 'Prevents victims from asking a family member before sending funds.',
    scamLine: '"Do not tell anyone at home—this RBI inquiry is confidential."',
    counterScript:
      'Whenever someone demands secrecy around money or OTPs, pause and call a trusted relative.',
  },
  {
    id: 'tactic-payment',
    name: 'UPI Collect & QR Reversal',
    lever: 'Flips the mental model of receiving vs. sending money.',
    scamLine: '"Scan this QR code and enter your UPI PIN to receive your ₹4,500 refund."',
    counterScript: 'Entering a UPI PIN only ever SENDS money out of your account—never to receive.',
  },
  {
    id: 'tactic-tech',
    name: 'Remote-Access & Spoofed Links',
    lever: 'Bypasses OTPs by taking screen control or mimicking login pages.',
    scamLine: '"Install AnyDesk QuickSupport so our agent can finish your refund."',
    counterScript:
      'Never install screen-sharing apps for customer support or bank representatives.',
  },
];
