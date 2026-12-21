import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const code = searchParams.get('code')

  if (code) {
    const supabase = await createClient()
    const { error } = await supabase.auth.exchangeCodeForSession(code)

    if (!error) {
      return NextResponse.redirect(new URL('/', request.url))
    }

    return redirectToLogin(request, error.message)
  }

  // No code: the user clicked Cancel on Discord, or something else failed.
  // Supabase passes the reason along as error_description.
  const reason = searchParams.get('error_description') ?? 'Unknown error'
  return redirectToLogin(request, reason)
}

function redirectToLogin(request: Request, reason: string) {
  const url = new URL('/login', request.url)
  url.searchParams.set('error', reason)
  return NextResponse.redirect(url)
}
