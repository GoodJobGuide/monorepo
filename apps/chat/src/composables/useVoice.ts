import { onUnmounted, ref } from 'vue'

export function useVoice() {
  const isRecording = ref(false)
  const duration = ref(0)
  const waveformData = ref<number[]>([])

  let mediaRecorder: MediaRecorder | null = null
  let audioContext: AudioContext | null = null
  let analyser: AnalyserNode | null = null
  let stream: MediaStream | null = null
  let chunks: BlobPart[] = []
  let durationTimer: ReturnType<typeof setInterval> | null = null
  let waveformTimer: ReturnType<typeof setInterval> | null = null
  let maxDurationTimer: ReturnType<typeof setTimeout> | null = null
  const capturedWaveform: number[] = []

  function cleanup() {
    if (durationTimer) {
      clearInterval(durationTimer)
      durationTimer = null
    }
    if (waveformTimer) {
      clearInterval(waveformTimer)
      waveformTimer = null
    }
    if (maxDurationTimer) {
      clearTimeout(maxDurationTimer)
      maxDurationTimer = null
    }
    if (audioContext) {
      audioContext.close().catch(() => {})
      audioContext = null
      analyser = null
    }
    if (stream) {
      stream.getTracks().forEach(t => t.stop())
      stream = null
    }
    mediaRecorder = null
    chunks = []
  }

  async function start(): Promise<void> {
    if (isRecording.value)
      return

    stream = await navigator.mediaDevices.getUserMedia({ audio: true })

    // Set up AnalyserNode for waveform
    audioContext = new AudioContext()
    analyser = audioContext.createAnalyser()
    analyser.fftSize = 128
    const source = audioContext.createMediaStreamSource(stream)
    source.connect(analyser)

    // Determine supported MIME type
    const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
      ? 'audio/webm;codecs=opus'
      : 'audio/webm'

    mediaRecorder = new MediaRecorder(stream, { mimeType })
    chunks = []
    capturedWaveform.length = 0

    mediaRecorder.ondataavailable = (e) => {
      if (e.data.size > 0)
        chunks.push(e.data)
    }

    mediaRecorder.start(100)
    isRecording.value = true
    duration.value = 0
    waveformData.value = []

    // Duration timer
    durationTimer = setInterval(() => {
      duration.value += 1
    }, 1000)

    // Waveform polling every 100ms — capture 50 frequency bins
    const freqData = new Uint8Array(analyser.frequencyBinCount)
    waveformTimer = setInterval(() => {
      if (!analyser)
        return
      analyser.getByteFrequencyData(freqData)
      const bins = 50
      const step = Math.floor(freqData.length / bins)
      const snapshot: number[] = []
      for (let i = 0; i < bins; i++) {
        const val = freqData[i * step] ?? 0
        snapshot.push(val / 255)
      }
      waveformData.value = snapshot
      capturedWaveform.push(...snapshot)
    }, 100)

    // Auto-stop at 60 seconds
    maxDurationTimer = setTimeout(() => {
      if (isRecording.value) {
        stop().catch(() => {})
      }
    }, 60_000)
  }

  function stop(): Promise<{ blob: Blob, duration: number, waveform: number[] }> {
    return new Promise((resolve, reject) => {
      if (!mediaRecorder || !isRecording.value) {
        reject(new Error('Not recording'))
        return
      }

      const finalDuration = duration.value
      const finalWaveform = [...capturedWaveform]

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunks, { type: mediaRecorder?.mimeType ?? 'audio/webm' })
        isRecording.value = false
        cleanup()
        resolve({ blob, duration: finalDuration, waveform: finalWaveform })
      }

      mediaRecorder.stop()
    })
  }

  function cancel(): void {
    if (!isRecording.value)
      return

    if (mediaRecorder && mediaRecorder.state !== 'inactive') {
      mediaRecorder.ondataavailable = null
      mediaRecorder.onstop = null
      mediaRecorder.stop()
    }

    isRecording.value = false
    cleanup()
  }

  onUnmounted(() => {
    cancel()
  })

  return { isRecording, duration, waveformData, start, stop, cancel }
}
