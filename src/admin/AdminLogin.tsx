import { useState, type FormEvent } from 'react'

export function AdminLogin({
  onSubmit,
}: {
  onSubmit: (password: string) => Promise<string | null>
}) {
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setBusy(true)
    setError(null)
    const message = await onSubmit(password)
    if (message) setError(message)
    setBusy(false)
  }

  return (
    <main className="flex min-h-[100svh] items-center justify-center bg-cream px-5 py-16 text-ink">
      <form onSubmit={submit} className="sticker w-full max-w-sm rounded-[1.75rem] bg-white/70 p-7">
        <p className="font-display text-[0.6rem] font-bold tracking-[0.24em] text-ink/45 uppercase">
          HAPI · Orders
        </p>
        <h1 className="mt-3 font-display text-3xl leading-tight font-extrabold tracking-tight">
          Admin sign in
        </h1>
        <p className="mt-2 text-[0.85rem] text-ink/60">
          One password. No public sign-up. Sessions expire after 24 hours.
        </p>
        <label
          htmlFor="admin-password"
          className="mt-7 block font-display text-[0.62rem] font-bold tracking-[0.2em] text-ink/50 uppercase"
        >
          Password
        </label>
        <input
          id="admin-password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className="mt-2 w-full rounded-full border-2 border-ink bg-white px-5 py-3 text-sm font-medium focus:outline-none"
        />
        <button
          type="submit"
          disabled={busy}
          className="btn-press mt-5 w-full rounded-full border-2 border-ink bg-butter px-6 py-3 font-display font-bold"
        >
          {busy ? 'Signing in…' : 'Sign in'}
        </button>
        {error && (
          <p role="alert" className="mt-4 text-center text-[0.78rem] font-semibold text-peach-600">
            {error}
          </p>
        )}
      </form>
    </main>
  )
}
