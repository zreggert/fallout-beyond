// Where to go after logging in. When a logged-out visitor opens a page (say
// an invite link), the proxy keeps its path in this cookie, and the login
// callback sends them back there.
export const RETURN_PATH_COOKIE = 'return_path'

// Long enough to log in with Discord, short enough not to surprise anyone later.
export const RETURN_PATH_MAX_AGE = 60 * 10

// The path to go back to, if it's a page on this site, or '/' otherwise.
// '//example.com' and '/\example.com' are other sites to a browser, so they
// don't count: a crafted cookie or link can't use login to send people away.
export function localPathOrHome(path: string | undefined): string {
  if (!path || !path.startsWith('/') || path.startsWith('//') || path.startsWith('/\\')) {
    return '/'
  }
  return path
}
