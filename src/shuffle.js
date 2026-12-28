// A repeatable shuffle keeps named mock sets stable on retake.
export function shuffle(arr, seed) {
  let n = seed
  const out = [...arr]
  for (let i = out.length - 1; i > 0; i--) {
    n = (Math.imul(1664525, n) + 1013904223) >>> 0
    const j = n % (i + 1)
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}
