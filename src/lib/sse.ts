/** Decode complete SSE data events across UTF-8, line and network boundaries. */
export async function* eventData(body: ReadableStream<Uint8Array>) {
  const reader = body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''
  let data: string[] = []
  let eventSize = 0
  try {
    while (true) {
      const { value, done } = await reader.read()
      if (done) return // An incomplete event is never committed.
      buffer += decoder.decode(value, { stream: true })
      let start = 0
      for (let i = 0; i < buffer.length; i++) {
        const char = buffer[i]
        if (char !== '\r' && char !== '\n') continue
        if (char === '\r' && i === buffer.length - 1) break
        const line = buffer.slice(start, i)
        if (char === '\r' && buffer[i + 1] === '\n') i++
        start = i + 1
        if (!line) {
          if (data.length) yield data.join('\n')
          data = []
          eventSize = 0
        } else if (line === 'data' || line.startsWith('data:')) {
          const field = line.slice(5).replace(/^ /, '')
          eventSize += field.length + 1
          if (eventSize > 100_000) throw new Error('SSE event too large')
          data.push(field)
        }
      }
      buffer = buffer.slice(start)
      if (buffer.length > 100_000) throw new Error('SSE line too large')
    }
  } finally {
    await reader.cancel().catch(() => {})
    reader.releaseLock()
  }
}
