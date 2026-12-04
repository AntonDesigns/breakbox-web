// BreakBox. Written by Max-Anton Horvat. Complex Software Systems (S6).
// Signature 0x4D414836 = "MAH6" in ASCII (my initials + semester 6). I wrote this.

import { useState } from 'react';
import { downloadTarget, submitFlag, type WardenView } from '../api';

// The arena panel for the native level (Overflow). There is no in-browser workbench to morph here: the
// target is a Linux ELF you reverse and pwn offline, not a managed assembly you patch in place. So this
// stands in for the workbench with the native loop - take the study copy, build the exploit, fire it at
// the hosted target, submit the flag - while the warden on the rail still presides over the fight. The
// arena download is tagged so the server records this as an arena target, and a solve rides the warden's
// reaction back exactly like the managed levels.
export function NativeArena({ level, onWarden, onSolved }: Readonly<{
  level: number;
  onWarden: (w: WardenView) => void;
  onSolved?: (level: number) => void;
}>) {
  const [downloading, setDownloading] = useState(false);
  const [flag, setFlag] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const [ok, setOk] = useState(false);

  const download = async () => {
    setDownloading(true); setNote(null);
    try {
      await downloadTarget(level, 'overflow.elf', ['arena']);
    } catch {
      setNote('download failed. is the backend running?');
    } finally {
      setDownloading(false);
    }
  };

  const submit = async () => {
    setSubmitting(true); setNote(null); setOk(false);
    try {
      const r = await submitFlag(level, flag.trim());
      if (r.warden) onWarden(r.warden);
      if (r.correct) {
        setOk(true);
        setNote('Flag accepted. The warden felt that.');
        onSolved?.(level);
      } else {
        setNote('That flag is not right for this target.');
      }
    } catch {
      setNote('submit failed. is the backend running?');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="wb nativewb" aria-label="native pwn workbench">
      <div className="wb-h"><span className="wb-file">Overflow &middot; native pwn</span></div>
      <div className="wb-term">
        <p className="nativewb-brief">
          A 64-bit Linux ELF with a planted stack overflow. There is nothing to patch in place: reverse the
          study copy, build your exploit, then fire it at the hosted target to make it print the flag.
        </p>
        <ol className="nativewb-steps">
          <li>
            Take the study copy (placeholder flag; it is for building the exploit, not reading the answer).
            <div>
              <button type="button" className="btn btn-dl" onClick={() => { void download(); }} disabled={downloading}>
                {downloading ? 'downloading...' : 'download overflow.elf'}
              </button>
            </div>
          </li>
          <li>Reverse it (Ghidra / gdb): the input overflows a fixed buffer onto the saved return address.</li>
          <li>Overwrite the return with <code>win()</code> and fire the exploit at the hosted target.</li>
          <li>Capture the <code>{'BR{…}'}</code> it prints and submit it. The warden is watching.</li>
        </ol>
        <form className="flag-form" onSubmit={(e) => { e.preventDefault(); void submit(); }}>
          <input className="flag-input" value={flag} onChange={(e) => setFlag(e.target.value)} placeholder="BR{...}" aria-label="flag" spellCheck={false} />
          <button type="submit" className="btn btn-dl" disabled={submitting || flag.trim() === ''}>{submitting ? 'checking...' : 'submit'}</button>
        </form>
        {note && <output className={ok ? 'nativewb-ok' : 'nativewb-note'}>{note}</output>}
      </div>
    </div>
  );
}
