import React from 'react';
import { spring, useCurrentFrame, useVideoConfig } from 'remotion';

export interface EmailComposerProps {
  /** Recipient display string (e.g. "Brad <brad@company.com>"). */
  to: string;
  /** Email subject line. */
  subject: string;
  /** Full body text (revealed progressively via `typewriterProgress`). */
  body: string;
  /** Text color (e.g. angry red '#DC2626' or corporate '#0F172A'). */
  bodyColor?: string;
  /** 0..1 fraction of `body` characters currently visible (default 1). */
  typewriterProgress?: number;
  /** Optional bold red rubber stamp text (e.g. "SENT MONDAY"). */
  stampText?: string;
  /** Frame when the stamp slams onto the card. */
  stampFrame?: number;
  /** Compact vertical padding for tight upper-safe placements. */
  compact?: boolean;
}

/**
 * Clean Gmail-style composer window supporting angry red typewriter text,
 * polite corporate text, and animated red rubber stamps.
 */
export const EmailComposer: React.FC<EmailComposerProps> = ({
  to,
  subject,
  body,
  bodyColor = '#0F172A',
  typewriterProgress = 1,
  stampText,
  stampFrame = 0,
  compact = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const charCount = Math.floor(
    Math.max(0, Math.min(1, typewriterProgress)) * body.length
  );
  const visibleBody = body.slice(0, charCount);
  const showCaret = typewriterProgress > 0 && typewriterProgress < 1 && frame % 12 < 7;

  const stampPop = stampText
    ? spring({
        frame: Math.max(0, frame - stampFrame),
        fps,
        config: { damping: 10, stiffness: 280, mass: 0.6 },
      })
    : 0;

  return (
    <div
      style={{
        position: 'relative',
        width: 860,
        borderRadius: 24,
        backgroundColor: '#FFFFFF',
        border: '4px solid #18181B',
        boxShadow: '0 16px 0 #18181B, 0 24px 48px rgba(15, 23, 42, 0.2)',
        overflow: 'hidden',
      }}
    >
      {/* Window header */}
      <div
        style={{
          padding: compact ? '12px 22px' : '16px 24px',
          backgroundColor: '#1E293B',
          color: '#F8FAFC',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          fontFamily: 'Inter, system-ui, sans-serif',
          fontSize: compact ? 20 : 22,
          fontWeight: 800,
        }}
      >
        <span>New Message</span>
        <div style={{ display: 'flex', gap: 8 }}>
          <span style={{ width: 14, height: 14, borderRadius: 99, backgroundColor: '#F87171' }} />
          <span style={{ width: 14, height: 14, borderRadius: 99, backgroundColor: '#FBBF24' }} />
          <span style={{ width: 14, height: 14, borderRadius: 99, backgroundColor: '#34D399' }} />
        </div>
      </div>

      {/* Metadata rows */}
      <div
        style={{
          padding: compact ? '10px 24px' : '14px 26px',
          borderBottom: '2px solid #E2E8F0',
          fontFamily: 'Inter, system-ui, sans-serif',
          fontSize: compact ? 22 : 24,
          color: '#475569',
        }}
      >
        <strong style={{ color: '#0F172A' }}>To:</strong> {to}
      </div>
      <div
        style={{
          padding: compact ? '10px 24px' : '14px 26px',
          borderBottom: '2px solid #E2E8F0',
          fontFamily: 'Inter, system-ui, sans-serif',
          fontSize: compact ? 22 : 24,
          color: '#475569',
        }}
      >
        <strong style={{ color: '#0F172A' }}>Subject:</strong> {subject}
      </div>

      {/* Body */}
      <div
        style={{
          minHeight: compact ? 86 : 120,
          padding: compact ? '14px 24px 16px' : '20px 26px 22px',
          fontFamily: 'Inter, system-ui, sans-serif',
          fontSize: compact ? 30 : 32,
          fontWeight: 700,
          lineHeight: 1.32,
          color: bodyColor,
        }}
      >
        {visibleBody}
        {showCaret && (
          <span
            style={{
              display: 'inline-block',
              width: 4,
              height: 34,
              marginLeft: 4,
              verticalAlign: 'middle',
              backgroundColor: bodyColor,
            }}
          />
        )}
      </div>

      {/* Animated Red Rubber Stamp */}
      {stampText && frame >= stampFrame && (
        <div
          style={{
            position: 'absolute',
            right: 34,
            bottom: 24,
            padding: '10px 22px',
            borderRadius: 12,
            border: '5px solid #DC2626',
            color: '#DC2626',
            backgroundColor: 'rgba(254, 226, 226, 0.85)',
            fontFamily: 'Inter, system-ui, sans-serif',
            fontSize: 30,
            fontWeight: 900,
            letterSpacing: '0.08em',
            transform: `rotate(-10deg) scale(${1.4 - stampPop * 0.4})`,
            opacity: Math.min(1, stampPop * 1.5),
          }}
        >
          {stampText}
        </div>
      )}
    </div>
  );
};
