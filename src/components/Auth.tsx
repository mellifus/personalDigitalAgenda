import { useState } from 'react';
import { supabase } from '../lib/supabaseClient';

export function Auth() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit() {
    setError('');
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) setError(error.message);
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
        boxSizing: 'border-box',
      }}
    >
      <div
        style={{
          width: 320,
          background: 'oklch(21% 0.006 80)',
          border: '1px solid oklch(30% 0.006 80)',
          borderRadius: 16,
          padding: 24,
        }}
      >
        <div
          style={{
            font: '600 18px/1.2 system-ui',
            color: 'oklch(94% 0.006 80)',
            marginBottom: 18,
          }}
        >
          Sign in
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email"
            style={inputStyle}
          />
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') submit();
            }}
            placeholder="Password"
            style={inputStyle}
          />
          {error && (
            <div style={{ font: '12px system-ui', color: 'oklch(70% 0.15 25)' }}>{error}</div>
          )}
          <button
            type="button"
            onClick={submit}
            disabled={loading || !email || !password}
            style={{
              border: 'none',
              borderRadius: 8,
              padding: '9px 14px',
              font: '600 13px system-ui',
              color: 'oklch(18% 0.006 80)',
              background: 'oklch(88% 0.02 250)',
              cursor: loading ? 'default' : 'pointer',
              opacity: loading ? 0.7 : 1,
            }}
          >
            {loading ? 'Signing in…' : 'Sign in'}
          </button>
        </div>
      </div>
    </div>
  );
}

const inputStyle = {
  border: '1px solid oklch(32% 0.006 80)',
  borderRadius: 8,
  padding: '9px 12px',
  font: '14px system-ui',
  color: 'oklch(90% 0.006 80)',
  background: 'oklch(23% 0.006 80)',
  outline: 'none',
} as const;
