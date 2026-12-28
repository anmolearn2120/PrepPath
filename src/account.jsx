import React, { useEffect, useState, useRef } from 'react'
import { LockKeyhole, Eye, EyeOff, LogOut, CloudCheck } from 'lucide-react'
import { Modal } from './ui.jsx'
import { initial, load, restoreProgress } from './engine.js'

export const offline = location.protocol === 'file:' || !!window.__PP_OFFLINE
async function request(path, body) {
  const response = await fetch('/api/' + path, {
    credentials: 'same-origin',
    cache: 'no-store',
    // Changing a password runs two scrypt operations and rotates the session.
    signal: AbortSignal.timeout(path === 'password' ? 60000 : 20000),
    ...(body
      ? {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'X-PrepPath': '1' },
          body: JSON.stringify(body),
        }
      : {}),
  })
  if (!response.headers.get('content-type')?.includes('application/json'))
    throw new Error('Account service unavailable. Try again later.')
  const value = await response.json()
  if (!response.ok) throw new Error(value.error || 'Connection failed. Try again.')
  return value
}
export function AccountShell({ children: App }) {
  const [account, set] = useState(offline ? { user: null } : null)
  useEffect(() => {
    if (!offline)
      request('session')
        .then(set)
        .catch(() => set({ user: null, unavailable: true }))
  }, [])
  if (!account)
    return (
      <div className="loadingBrand">
        <img src="/logo.svg" width="45" alt="" />
        PrepPath
      </div>
    )
  function change(value) {
    history.replaceState(null, '', location.pathname)
    set(value)
  }
  return <App key={account.user?.id || 'guest'} account={account} change={change} />
}
export function useProgress(account, change) {
  const [data, setData] = useState(() => (account.user ? restoreProgress(account.data) : load()))
  const [error, setError] = useState(
    account.unavailable ? 'Could not check your account. Guest mode is active.' : '',
  )
  const [saving, setSaving] = useState(false)
  const ref = useRef({ revision: account.revision, last: data, busy: null, queued: null })
  const state = ref.current
  async function save() {
    if (state.busy) return state.busy
    if (!state.queued) return
    setSaving(true)
    state.busy = (async () => {
      while (state.queued) {
        const snapshot = state.queued
        const reply = await request('progress', {
          data: snapshot,
          uid: account.user.id,
          revision: state.revision,
        })
        state.revision = reply.revision
        state.last = snapshot
        if (state.queued === snapshot) state.queued = null
      }
      setError('')
    })()
      .catch((e) => setError('Not synced. ' + e.message))
      .finally(() => {
        state.busy = null
        setSaving(false)
      })
    return state.busy
  }
  useEffect(() => {
    if (!account.user) {
      try {
        localStorage.setItem('prepPath.v1', JSON.stringify(data))
      } catch {
        setError('Local storage is full or unavailable. Guest progress may not persist.')
      }
    } else if (state.last !== data) {
      state.queued = data
      save()
    }
  }, [data])
  useEffect(() => {
    const warn = (e) => {
      if (state.queued) {
        e.preventDefault()
        e.returnValue = true
      }
    }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [])
  const logout = async () => {
    await save()
    if (
      state.queued &&
      !window.confirm('Some changes are not synced. Log out and discard unsynced changes?')
    )
      return
    try {
      await request('logout', {})
      state.queued = null
      change({ user: null })
    } catch {
      setError('Could not log out. Check your connection and retry.')
    }
  }
  return {
    data,
    setData,
    err: error && (
      <>
        {error}
        {account.user && (
          <button className="link" onClick={save}>
            Retry sync
          </button>
        )}
      </>
    ),
    saving,
    logout,
  }
}
export function LoginModal({ app, mode }) {
  const [signup, setSignup] = useState(mode === 'signup')
  const [show, setShow] = useState(false),
    [busy, setBusy] = useState(false),
    [error, setError] = useState('')
  const hasStudy =
    app.data.completed.length +
      app.data.customChapters.length +
      Object.keys(app.data.revisions).length +
      app.data.sessions.length +
      app.data.saved.length || app.data.active
  async function submit(e) {
    e.preventDefault()
    if (busy) return
    const form = new FormData(e.currentTarget)
    const name = form.get('name')?.trim()
    if (signup && !name) {
      setError('Enter your name.')
      return
    }
    const migrate = signup && (!hasStudy || form.has('migrate'))
    setBusy(true)
    setError('')
    try {
      const result = await request(signup ? 'signup' : 'login', {
        email: form.get('email'),
        password: form.get('password'),
        ...(signup ? { data: { ...(migrate ? app.data : initial), name } } : {}),
      })
      if (migrate) {
        try {
          localStorage.removeItem('prepPath.v1')
        } catch {}
      }
      app.change(result)
    } catch (e) {
      setError(e.message.includes('JSON') ? 'Login service unavailable. Try again later.' : e.message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <Modal
      title={signup ? 'Create your account' : 'Log in to PrepPath'}
      onClose={() => {
        if (!busy) app.close()
      }}
    >
      <div className="accountArt">
        <img src="/logo.svg" alt="" />
        <strong>{signup ? 'Keep your progress across devices' : 'Pick up where you left off'}</strong>
      </div>
      <form onSubmit={submit} className="authForm">
        {signup && (
          <label className="field">
            Name
            <input
              autoComplete="name"
              name="name"
              maxLength={20}
              required
              placeholder="Your name"
              defaultValue={app.data.name === 'Aspirant' ? '' : app.data.name}
            />
          </label>
        )}
        <label className="field">
          Email
          <input
            type="email"
            name="email"
            autoComplete="email"
            maxLength={254}
            placeholder="you@example.com"
            required
          />
        </label>
        <label className="field">
          Password
          <div className="pw">
            <input
              type={show ? 'text' : 'password'}
              name="password"
              autoComplete={signup ? 'new-password' : 'current-password'}
              required
              minLength={8}
              maxLength={128}
              placeholder="At least 8 characters"
            />
            <button
              className="iconbtn"
              type="button"
              aria-label={show ? 'Hide password' : 'Show password'}
              onClick={() => setShow(!show)}
            >
              {show ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </label>
        {signup && !!hasStudy && (
          <label className="migrate">
            <input type="checkbox" name="migrate" defaultChecked /> Move guest progress into this account
          </label>
        )}
        {!signup && !!hasStudy && (
          <p className="hint">Your guest progress stays on this device, separate from your account.</p>
        )}
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        <button disabled={busy} className="btn">
          <LockKeyhole size={16} />
          {busy ? 'Please wait…' : signup ? 'Create account' : 'Log in'}
        </button>
      </form>
      <p className="switchAuth">
        {signup ? 'Already registered?' : 'New to PrepPath?'}{' '}
        <button
          className="link"
          disabled={busy}
          onClick={() => {
            setSignup(!signup)
            setError('')
          }}
        >
          {signup ? 'Log in' : 'Sign up'}
        </button>
      </p>
    </Modal>
  )
}
export function AccountButtons({ app }) {
  if (offline) return null
  return app.user ? (
    <button
      className="userChip"
      onClick={() => app.dialog('settings')}
      aria-label="Account settings"
      title={app.user.email}
    >
      {app.data.name.slice(0, 1).toUpperCase()}
    </button>
  ) : (
    <div className="accountButtons">
      <button className="link" onClick={() => app.dialog('login')}>
        Log in
      </button>
      <button className="btn mini" onClick={() => app.dialog('signup')}>
        Sign up
      </button>
    </div>
  )
}
export function AccountInfo({ app }) {
  if (app.user)
    return (
      <div className="accountInfo">
        <div className="flex">
          <CloudCheck size={20} />
          <div className="grow">
            <strong>{app.user.email}</strong>
            <p>{app.saving ? 'Saving…' : app.err ? 'Sync needs attention' : 'Progress synced'}</p>
          </div>
        </div>
        <button type="button" className="link" onClick={() => app.dialog('password')}>
          <LockKeyhole size={15} /> Change password
        </button>
        <button type="button" className="link" onClick={app.logout}>
          <LogOut size={15} />
          Log out
        </button>
      </div>
    )
  return (
    <p className="note">
      Guest progress stays in this browser.{' '}
      {!offline && (
        <button className="link" type="button" onClick={() => app.dialog('signup')}>
          Create an account to sync
        </button>
      )}
    </p>
  )
}

export function PasswordModal({ app }) {
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState(false)
  const [error, setError] = useState('')
  const [show, setShow] = useState(false)
  async function submit(event) {
    event.preventDefault()
    if (busy) return
    const form = new FormData(event.currentTarget)
    const current = form.get('current'),
      replacement = form.get('replacement')
    if (replacement !== form.get('repeat')) return setError('New passwords do not match.')
    if (current === replacement) return setError('Choose a different password.')
    setBusy(true)
    setError('')
    try {
      await request('password', { uid: app.user.id, current, replacement })
      setDone(true)
    } catch (err) {
      setError(
        err.name === 'TimeoutError'
          ? 'Could not confirm the change. Try signing in with your new password before retrying.'
          : err.message,
      )
    } finally {
      setBusy(false)
    }
  }
  return (
    <Modal title={done ? 'Password changed' : 'Change password'} onClose={() => !busy && app.close()}>
      {done ? (
        <>
          <p role="status">Your new password is active. You’re signed out on all other devices.</p>
          <div className="actions">
            <button className="btn" onClick={app.close}>
              Done
            </button>
          </div>
        </>
      ) : (
        <form onSubmit={submit}>
          <p>Use 8–128 characters. Other devices will be signed out.</p>
          <input name="username" type="hidden" autoComplete="username" value={app.user.email} />
          {[
            ['current', 'Current password'],
            ['replacement', 'New password'],
            ['repeat', 'Confirm new password'],
          ].map(([name, label]) => (
            <label className="field" key={name}>
              {label}
              <input
                name={name}
                type={show ? 'text' : 'password'}
                autoComplete={name === 'current' ? 'current-password' : 'new-password'}
                minLength={name === 'current' ? 1 : 8}
                maxLength={128}
                required
              />
            </label>
          ))}
          <label className="show-password">
            <input type="checkbox" checked={show} onChange={(e) => setShow(e.target.checked)} />
            Show passwords
          </label>
          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}
          <div className="actions">
            <button type="button" className="btn white" disabled={busy} onClick={app.close}>
              Cancel
            </button>
            <button className="btn" disabled={busy}>
              {busy ? 'Updating…' : 'Update password'}
            </button>
          </div>
        </form>
      )}
    </Modal>
  )
}
