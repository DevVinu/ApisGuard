// Friendly setup guide rendered when required VITE_FIREBASE_* env vars are missing.
import React from 'react';
import { Icon } from '@iconify/react';
import beeLogo from '../assets/bee-logo.svg';
import { InkFrame } from './InkFrame';

interface FirebaseSetupScreenProps {
  missingKeys: string[];
}

export const FirebaseSetupScreen: React.FC<FirebaseSetupScreenProps> = ({ missingKeys }) => {
  return (
    <div className="min-h-screen ll-desk text-[var(--ll-ink)] flex items-center justify-center p-4">
      <div className="relative isolate w-full max-w-lg ll-paper p-6 space-y-4">
        <InkFrame seed={870} strokeWidth={1.8} doublePass className="text-[var(--ll-ink)]" />

        <div className="flex items-center gap-3">
          <img
            src={beeLogo}
            alt="ApisGuard Logo"
            className="w-9 h-9 rounded-[4px] border-[1.5px] border-[var(--ll-ink)]"
          />
          <div>
            <h1 className="font-script text-2xl font-bold leading-none">ApisGuard Setup Required</h1>
            <p className="text-xs text-[var(--ll-ink-muted)] mt-0.5">
              Firebase environment variables are missing.
            </p>
          </div>
        </div>

        <div className="p-3 rounded-lg bg-[var(--ll-sticky-pink)] border border-[var(--ll-red)] text-xs text-[var(--ll-red)] space-y-1.5">
          <div className="font-bold flex items-center gap-1.5">
            <Icon icon="lucide:alert-circle" className="w-4 h-4" />
            Missing keys in <code>frontend/.env</code>:
          </div>
          <ul className="list-disc list-inside font-mono text-[11px] space-y-0.5">
            {missingKeys.map((key) => (
              <li key={key}>{key}</li>
            ))}
          </ul>
        </div>

        <div className="text-xs text-[var(--ll-ink-muted)] space-y-2 leading-relaxed">
          <p>
            Copy <code>frontend/.env.example</code> to <code>frontend/.env</code>, fill in your
            Firebase project credentials, and restart <code>npm run dev</code>.
          </p>
        </div>
      </div>
    </div>
  );
};
