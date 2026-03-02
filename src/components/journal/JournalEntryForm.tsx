'use client'

import { useState, useRef, useEffect } from 'react'
import { useRouter } from 'next/navigation'

declare global {
  interface Window {
    SpeechRecognition: typeof SpeechRecognition
    webkitSpeechRecognition: typeof SpeechRecognition
  }
}

export default function JournalEntryForm() {
  const router = useRouter()
  const [content, setContent] = useState('')
  const [isRecording, setIsRecording] = useState(false)
  const [transcript, setTranscript] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [speechSupported, setSpeechSupported] = useState(false)
  const recognitionRef = useRef<SpeechRecognition | null>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    const SpeechRecognitionAPI =
      window.SpeechRecognition || window.webkitSpeechRecognition
    if (SpeechRecognitionAPI) {
      setSpeechSupported(true)
    }
  }, [])

  const startRecording = () => {
    const SpeechRecognitionAPI =
      window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SpeechRecognitionAPI) return

    const recognition = new SpeechRecognitionAPI()
    recognition.continuous = true
    recognition.interimResults = true
    recognition.lang = 'en-US'

    recognition.onstart = () => {
      setIsRecording(true)
      setTranscript('')
    }

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      let interimTranscript = ''
      let finalTranscript = ''

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i]
        if (result.isFinal) {
          finalTranscript += result[0].transcript
        } else {
          interimTranscript += result[0].transcript
        }
      }

      if (finalTranscript) {
        setContent((prev) => {
          const separator = prev && !prev.endsWith(' ') && !prev.endsWith('\n') ? ' ' : ''
          return prev + separator + finalTranscript
        })
        setTranscript(interimTranscript)
      } else {
        setTranscript(interimTranscript)
      }
    }

    recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
      console.error('Speech recognition error:', event.error)
      setIsRecording(false)
      setTranscript('')
    }

    recognition.onend = () => {
      setIsRecording(false)
      setTranscript('')
    }

    recognitionRef.current = recognition
    recognition.start()
  }

  const stopRecording = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop()
      recognitionRef.current = null
    }
    setIsRecording(false)
    setTranscript('')
  }

  const toggleRecording = () => {
    if (isRecording) {
      stopRecording()
    } else {
      startRecording()
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const finalContent = content.trim()
    if (!finalContent) {
      setError('Please write something before submitting.')
      return
    }

    setIsSubmitting(true)
    setError(null)

    try {
      const res = await fetch('/api/journal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content: finalContent,
          inputMethod: transcript ? 'voice' : 'text',
        }),
      })

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || 'Failed to create entry')
      }

      const entry = await res.json()
      router.push('/journal/' + entry.id)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="relative">
        <textarea
          ref={textareaRef}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Write your journal entry here... What happened today? Who did you meet? What are you thinking about?"
          className="w-full min-h-[200px] px-4 py-3 bg-white border border-slate-200 rounded-lg text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-300 focus:border-indigo-400 resize-y text-sm leading-relaxed"
          disabled={isSubmitting}
        />

        {transcript && (
          <div className="mt-2 px-3 py-2 bg-purple-50 border border-purple-100 rounded text-xs text-purple-700 italic">
            Hearing: {transcript}
          </div>
        )}
      </div>

      {isRecording && (
        <div className="flex items-center gap-2 text-red-600">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500" />
          </span>
          <span className="text-xs font-medium">Recording...</span>
        </div>
      )}

      {error && (
        <p className="text-sm text-red-600">{error}</p>
      )}

      <div className="flex items-center gap-3">
        {speechSupported && (
          <button
            type="button"
            onClick={toggleRecording}
            className={
              'inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ' +
              (isRecording
                ? 'bg-red-100 text-red-700 hover:bg-red-200 border border-red-200'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-200')
            }
            disabled={isSubmitting}
          >
            <span>{isRecording ? 'Stop' : '🎤'}</span>
            <span>{isRecording ? 'Stop Recording' : 'Voice Input'}</span>
          </button>
        )}

        <button
          type="submit"
          disabled={isSubmitting || content.trim().length === 0}
          className="flex-1 inline-flex justify-center items-center px-6 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {isSubmitting ? (
            <span className="flex items-center gap-2">
              <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
              </svg>
              Submitting...
            </span>
          ) : (
            'Analyse Entry'
          )}
        </button>
      </div>

      <p className="text-xs text-slate-400">
        Your entry will be analysed by AI to extract people, events, and key insights.
      </p>
    </form>
  )
}
