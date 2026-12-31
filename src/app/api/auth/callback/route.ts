import { NextResponse, type NextRequest } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { RETURN_PATH_COOKIE, localPathOrHome } from '@/lib/utils/return-path'

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const code = searchParams.get('code')

  if (code) {
    const supabase = await createClient()
    const { error } = await supabase.auth.exchangeCodeForSession(code)

    if (!error) {
      // Back to the page they were opening before login, if any (see proxy.ts).
      const path = localPathOrHome(request.cookies.get(RETURN_PATH_COOKIE)?.value)
      const response = NextResponse.redirect(new URL(path, request.url))
      response.cookies.delete(RETURN_PATH_COOKIE)
      return response
    }

    return redirectToLogin(request, error.message)
  }

  // No code: the user clicked Cancel on Discord, or something else failed.
  // Supabase passes the reason along as error_description.
  const reason = searchParams.get('error_description') ?? 'Unknown error'
  return redirectToLogin(request, reason)
}

function redirectToLogin(request: NextRequest, reason: string) {
  const url = new URL('/login', request.url)
  url.searchParams.set('error', reason)
  return NextResponse.redirect(url)
}
