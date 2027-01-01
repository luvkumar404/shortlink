export function validCode(code: string) {
  return /^[a-zA-Z0-9_-]{1,48}$/.test(code) && !/^(_next|_vercel|_not-found|__clerk|dashboard)$/i.test(code);
}
