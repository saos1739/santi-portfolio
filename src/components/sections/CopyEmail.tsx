'use client';

import { useEffect, useRef, useState } from 'react';

type Props = { email: string; label: string; copied: string; failed: string };

export function CopyEmail({ email, label, copied, failed }: Props) {
  const [status, setStatus] = useState<'idle' | 'ok' | 'fail'>('idle');

  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setStatus('ok');
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setStatus('idle'), 3000);
    } catch {
      window.clearTimeout(timer.current);
      setStatus('fail');
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={copy}
        className="inline-flex h-12 items-center border border-bone/70 px-6 font-medium transition-colors hover:border-bone hover:bg-bone hover:text-carbon"
      >
        {label}
      </button>
      <p role="status" className="min-h-5 basis-full font-mono text-sm text-grey sm:basis-auto">
        {status === 'ok' ? copied : status === 'fail' ? failed : ''}
      </p>
    </>
  );
}
