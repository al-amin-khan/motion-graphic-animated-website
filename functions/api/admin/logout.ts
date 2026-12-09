import { sessionTokenFromCookie, sha256Hex } from '../../../src/lib/auth'
import type { Env } from '../../env'

export async function onRequestPost({
  request,
  env,
}: {
  request: Request
  env: Env
}): Promise<Response> {
  const token = sessionTokenFromCookie(request.headers.get('Cookie'))
  if (token && env.HAPI_ORDERS) {
    await env.HAPI_ORDERS.delete(`session:${await sha256Hex(token)}`)
  }

  const secure = new URL(request.url).protocol === 'https:'
  return new Response(JSON.stringify({ ok: true }), {
    status: 200,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store',
      'Set-Cookie': `hapi_admin=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0${
        secure ? '; Secure' : ''
      }`,
    },
  })
}
