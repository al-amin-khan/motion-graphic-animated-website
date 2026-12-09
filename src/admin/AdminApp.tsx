import { useCallback, useEffect, useReducer } from 'react'
import type { OrderRecord } from '../lib/orders'
import { AdminDashboard } from './AdminDashboard'
import { AdminLogin } from './AdminLogin'

type Status = 'loading' | 'loggedOut' | 'loggedIn' | 'unavailable'
type State = { status: Status; orders: OrderRecord[]; message: string | null }
type Action =
  | { type: 'loggedOut' }
  | { type: 'unavailable'; message: string }
  | { type: 'loggedIn'; orders: OrderRecord[] }

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'loggedOut':
      return { status: 'loggedOut', orders: [], message: null }
    case 'unavailable':
      return { status: 'unavailable', orders: [], message: action.message }
    case 'loggedIn':
      return { status: 'loggedIn', orders: action.orders, message: null }
    default:
      return state
  }
}

const INITIAL: State = { status: 'loading', orders: [], message: null }

export function AdminApp() {
  const [state, dispatch] = useReducer(reducer, INITIAL)

  const load = useCallback(async () => {
    try {
      const response = await fetch('/api/orders', { credentials: 'same-origin' })
      if (response.status === 401) {
        dispatch({ type: 'loggedOut' })
        return
      }
      if (!response.headers.get('content-type')?.includes('application/json')) {
        dispatch({ type: 'unavailable', message: 'The order store could not be reached.' })
        return
      }
      const data = (await response.json().catch(() => ({}))) as {
        orders?: OrderRecord[]
        error?: string
      }
      if (!response.ok) {
        dispatch({
          type: 'unavailable',
          message: data.error ?? 'The order store could not be reached.',
        })
        return
      }
      dispatch({ type: 'loggedIn', orders: data.orders ?? [] })
    } catch {
      dispatch({ type: 'unavailable', message: 'The order store could not be reached.' })
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  const signIn = async (password: string): Promise<string | null> => {
    try {
      const response = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ password }),
      })
      if (!response.ok) {
        const data = (await response.json().catch(() => ({}))) as { error?: string }
        return data.error ?? 'Sign-in failed. Try again.'
      }
      await load()
      return null
    } catch {
      return 'The sign-in service could not be reached.'
    }
  }

  const signOut = async () => {
    await fetch('/api/admin/logout', { method: 'POST', credentials: 'same-origin' }).catch(
      () => undefined,
    )
    dispatch({ type: 'loggedOut' })
  }

  if (state.status === 'loading') {
    return (
      <main className="grid min-h-[100svh] place-items-center bg-cream text-ink">Loading…</main>
    )
  }

  if (state.status === 'unavailable') {
    return (
      <main className="grid min-h-[100svh] place-items-center bg-cream px-5 text-center text-ink">
        <div>
          <h1 className="font-display text-3xl font-extrabold">Orders unavailable</h1>
          <p className="mt-3 text-[0.9rem] text-ink/60">{state.message}</p>
        </div>
      </main>
    )
  }

  if (state.status === 'loggedOut') return <AdminLogin onSubmit={signIn} />
  return <AdminDashboard orders={state.orders} onSignOut={signOut} />
}
