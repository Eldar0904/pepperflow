import { useState, useRef, useEffect } from 'react'
import { Mic, Square, X, Loader2 } from 'lucide-react'
import { cn } from '@/lib/cn'
import { Button } from '@/components/ui'

interface VoiceRecorderProps {
  open: boolean
  onTranscript: (text: string) => void
  onCancel: () => void
}

type RecordingState = 'recording' | 'processing' | 'error'

/**
 * Voice recording overlay.
 * Captures WebM/Opus audio → sends to main process for Groq STT.
 */
export function VoiceRecorder({ open, onTranscript, onCancel }: VoiceRecorderProps) {
  const [state, setState] = useState<RecordingState>('recording')
  const [duration, setDuration] = useState(0)
  const [error, setError] = useState('')
  const mediaRecorder = useRef<MediaRecorder | null>(null)
  const chunks = useRef<Blob[]>([])
  const timerRef = useRef<number>(0)

  // Start recording on mount
  useEffect(() => {
    if (!open) return

    let stream: MediaStream | null = null

    const startRecording = async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true })
        const recorder = new MediaRecorder(stream, { mimeType: 'audio/webm;codecs=opus' })
        mediaRecorder.current = recorder
        chunks.current = []

        recorder.ondataavailable = (e) => {
          if (e.data.size > 0) chunks.current.push(e.data)
        }

        recorder.onstop = async () => {
          setState('processing')
          const blob = new Blob(chunks.current, { type: 'audio/webm' })

          try {
            // Convert to array buffer and send to main process
            const buffer = await blob.arrayBuffer()
            // TODO: IPC call to transcribe
            // const transcript = await window.pepperflow.voice.transcribe(buffer)
            // For now, simulate:
            await new Promise((r) => setTimeout(r, 1000))
            const transcript = '[Voice transcription will appear here]'
            onTranscript(transcript)
          } catch (e: any) {
            setState('error')
            setError(e.message || 'Transcription failed')
          }
        }

        recorder.start()
        setState('recording')
        setDuration(0)

        // Duration timer
        timerRef.current = window.setInterval(() => {
          setDuration((d) => d + 1)
        }, 1000)
      } catch (e: any) {
        setState('error')
        setError(e.message || 'Microphone unavailable')
      }
    }

    startRecording()

    return () => {
      clearInterval(timerRef.current)
      if (mediaRecorder.current?.state === 'recording') {
        mediaRecorder.current.stop()
      }
      stream?.getTracks().forEach((t) => t.stop())
    }
  }, [open])

  const handleStop = () => {
    clearInterval(timerRef.current)
    if (mediaRecorder.current?.state === 'recording') {
      mediaRecorder.current.stop()
    }
  }

  const handleCancel = () => {
    clearInterval(timerRef.current)
    if (mediaRecorder.current?.state === 'recording') {
      mediaRecorder.current.stop()
    }
    chunks.current = []
    onCancel()
  }

  const formatDuration = (s: number) => {
    const min = Math.floor(s / 60)
    const sec = s % 60
    return `${min}:${sec.toString().padStart(2, '0')}`
  }

  if (!open) return null

  return (
    <div className="border-t border-border bg-surface px-4 py-3">
      <div className="flex items-center gap-3 max-w-3xl mx-auto">
        {state === 'recording' && (
          <>
            {/* Recording indicator */}
            <div className="flex items-center gap-2 flex-1">
              <span className="w-3 h-3 rounded-full bg-red-500 animate-pulse" />
              <span className="text-body-sm text-foreground font-medium">
                Recording...
              </span>
              <span className="text-body-sm text-foreground-muted font-mono">
                {formatDuration(duration)}
              </span>
              {/* Simple waveform visualization */}
              <div className="flex items-center gap-0.5 flex-1 h-6">
                {Array.from({ length: 20 }).map((_, i) => (
                  <div
                    key={i}
                    className="w-1 bg-accent/60 rounded-full animate-pulse"
                    style={{
                      height: `${Math.random() * 16 + 4}px`,
                      animationDelay: `${i * 50}ms`,
                    }}
                  />
                ))}
              </div>
            </div>

            {/* Controls */}
            <Button variant="ghost" size="icon" onClick={handleCancel} title="Cancel">
              <X size={16} />
            </Button>
            <Button
              variant="primary"
              size="icon"
              onClick={handleStop}
              className="rounded-full"
              title="Stop & transcribe"
            >
              <Square size={14} />
            </Button>
          </>
        )}

        {state === 'processing' && (
          <div className="flex items-center gap-2 flex-1">
            <Loader2 size={16} className="text-accent animate-spin" />
            <span className="text-body-sm text-foreground-muted">Transcribing...</span>
          </div>
        )}

        {state === 'error' && (
          <div className="flex items-center gap-2 flex-1">
            <span className="text-body-sm text-error">⚠️ {error}</span>
            <Button variant="secondary" size="sm" onClick={onCancel}>
              Dismiss
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
