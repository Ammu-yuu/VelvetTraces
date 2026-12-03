import type {
  BreakthroughConfig,
  InterviewConfig,
  LabConfig,
  ReportConfig,
} from '../../types'

/** The six results the rest of the case depends on. */
export const lab: LabConfig = {
  prompt:
    'Everything you seized is booked in. The bench has one working day before the first review. Work through the exhibits, then take stock. Anything you leave unexamined is a gap the defence will find.',
  keyExhibits: ['RK/1', 'RK/2', 'RK/3', 'RK/4', 'RK/5', 'RK/10'],
}

export const breakthrough: BreakthroughConfig = {
  prompt:
    'The router log shows a randomised device in the flat on nine earlier weekends. The watch says Isla stopped moving at 23:34. Whose device was it?',
  options: [
    { id: 'vell', text: 'Professor Conrad Vell — her supervisor and secret partner' },
    { id: 'rhys', text: 'Rhys Calloway — the ex-boyfriend' },
    { id: 'kofi', text: 'Dr Kofi Brennan — her colleague and friend' },
    { id: 'stranger', text: 'A stranger — perhaps a burglary gone wrong' },
  ],
  correct: 'vell',
  supportingExhibit: 'RK/4',
  supportingFlag: 'routerLogLost',
  feedbackCorrect:
    'The device was there on nine earlier weekends. ANPR puts Vell’s Volvo on Ashgrove Road eleven minutes after it left the flat, and Vell told you he was home all night. That is a line of enquiry, not proof — but it is the right one.',
  feedbackWrong:
    'The device appeared on nine earlier weekends. That fits a secret partner who visited regularly: Rhys has a stag-do alibi, Kofi had no reason to hide, and a stranger would not have been there nine times before. Vell is the person whose account does not fit.',
  feedbackUnsupported:
    'Vell is the right line of enquiry, but you cannot support it. Without the router log you cannot show his device was ever in the flat, and without that the ANPR sighting is just a car on a road.',
}

export const interview: InterviewConfig = {
  prompt:
    'Vell arrives with a solicitor. Before the interview you must decide what to disclose. Disclose enough for a fair interview; do not hand him the whole file.',
  options: [
    {
      id: 'device',
      text: 'That a device was connecting to the flat’s Wi-Fi on earlier weekends.',
      sound: true,
      feedback:
        'Fair and specific. It puts the relationship in issue without revealing how you identified the device.',
    },
    {
      id: 'anpr',
      text: 'That his car was captured near the flat in the early hours.',
      sound: true,
      feedback: 'He needs the chance to explain the sighting. This is the right kind of disclosure.',
    },
    {
      id: 'watch',
      text: 'That the watch shows Isla stopped moving hours before the goodbye text.',
      sound: true,
      feedback:
        'This is the fact that matters. It tests whether she could have sent the message herself.',
    },
    {
      id: 'affair',
      text: 'That you know about the affair.',
      sound: false,
      feedback:
        'You have a rumour, not proof. Leading with the affair invites a denial and distracts from the physical evidence.',
    },
    {
      id: 'bluff',
      text: 'That a neighbour saw him entering the flat.',
      sound: false,
      feedback: 'Bluffing about evidence is improper and can collapse the interview.',
    },
    {
      id: 'nothing',
      text: 'Say nothing about the evidence and see what he says.',
      sound: false,
      feedback: 'An ambush interview is unfair, and the answers may be excluded.',
    },
  ],
  soundToPass: 3,
}

export const report: ReportConfig = {
  prompt:
    'The timeline is locked. Write the finding you would put your name to, and record the limitations the court will ask about.',
  wordings: [
    {
      id: 'murder',
      text: 'Conrad Vell murdered Isla Marchbank.',
      verdict: 'tooStrong',
      feedback:
        'The evidence places his device and car near the flat and contradicts his account. It does not prove who administered the drug. An expert report states findings, not guilt.',
    },
    {
      id: 'staged',
      text: 'Isla Marchbank’s death is consistent with a staged suicide. There is evidence linking Conrad Vell to the flat that night, but the evidence does not establish who administered the drug.',
      verdict: 'appropriate',
      feedback:
        'This is what the evidence supports: a suspicion strong enough for the CPS, stated without overclaiming.',
    },
    {
      id: 'suicide',
      text: 'Isla Marchbank took her own life.',
      verdict: 'tooWeak',
      feedback:
        'The watch, the laptop and the router all contradict suicide. Recording it would ignore the evidence.',
    },
    {
      id: 'none',
      text: 'There is not enough evidence to reach any conclusion.',
      verdict: 'tooWeak',
      feedback:
        'There is enough to open a line of enquiry. Refusing to state it leaves the death unexplained for no reason.',
    },
  ],
  limitations: [
    {
      id: 'phoneWiped',
      text: 'The phone was remotely erased before examination, so local messages and usage data may be incomplete.',
      whenFlag: 'phoneWiped',
      shouldAcknowledge: true,
      feedback: 'The erase is a real limitation. Say what was lost and what the cloud still showed.',
    },
    {
      id: 'phoneOff',
      text: 'The phone was powered off before its first unlock, limiting the extraction.',
      whenFlag: 'phoneOff',
      shouldAcknowledge: true,
      feedback: 'The encryption limit is a real gap. The report should not imply a full extraction.',
    },
    {
      id: 'routerLogLost',
      text: 'The router was powered down before its log could be exported, so the device record is incomplete.',
      whenFlag: 'routerLogLost',
      shouldAcknowledge: true,
      feedback: 'The lost log is central to the case. The court must know the device evidence is missing.',
    },
    {
      id: 'laptopLocked',
      text: 'BitLocker locked the laptop at shutdown, so the browser history and deleted folder could not be examined.',
      whenFlag: 'laptopLocked',
      shouldAcknowledge: true,
      feedback: 'The locked drive is a real limitation. Say which lines of enquiry it closed off.',
    },
    {
      id: 'notepadSpoiled',
      text: 'ESDA was not done before fingerprint treatment, so the indented writing could not be recovered.',
      whenFlag: 'notepadSpoiled',
      shouldAcknowledge: true,
      feedback: 'The lost indentations are a real limitation of the examination.',
    },
    {
      id: 'timeZones',
      text: 'Timestamps from different sources were normalised from mixed time zones; the conversion assumptions are stated above.',
      shouldAcknowledge: true,
      feedback: 'The court needs to see the assumptions behind every normalised timestamp.',
    },
    {
      id: 'postMortem',
      text: 'The pathologist’s final cause of death and toxicology are still awaited.',
      shouldAcknowledge: true,
      feedback: 'The medical evidence is not complete. Saying so protects the report.',
    },
    {
      id: 'cctv',
      text: 'There was no CCTV coverage inside the flat.',
      shouldAcknowledge: false,
      feedback:
        'The absence of internal CCTV is an investigative gap, not a limitation of your forensic examination. It does not belong in this section.',
    },
  ],
}
