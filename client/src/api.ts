const API_URL = 'http://127.0.0.1:8000'

export async function askTauru(message: string, signal?: AbortSignal): Promise<string> {
  const response = await fetch(`${API_URL}/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message }),
    signal,
  })
  if (!response.ok) throw new Error(`TauruAI API error ${response.status}`)
  const data: unknown = await response.json()
  if (!data || typeof data !== 'object' || !('reply' in data) || typeof data.reply !== 'string') {
    throw new Error('Invalid TauruAI API response')
  }
  return data.reply
}