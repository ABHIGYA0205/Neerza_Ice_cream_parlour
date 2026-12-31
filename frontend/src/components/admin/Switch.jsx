'use client';

export default function Switch({ on, onChange, label, disabled }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} disabled={disabled}
      className="admin-switch" onClick={() => onChange(!on)}>
      <span>{on ? 'On' : 'Off'}</span><i aria-hidden="true" />
    </button>
  );
}
