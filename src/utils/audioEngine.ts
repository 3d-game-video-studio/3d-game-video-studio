import type { StudioSettings, VoiceLanguage } from '../types/studio'

class StudioAudioEngine {
  private ctx: AudioContext | null = null
  private masterGain: GainNode | null = null
  private sfxGain: GainNode | null = null
  private musicGain: GainNode | null = null
  private streamDest: MediaStreamAudioDestinationNode | null = null
  private musicTimer: number | null = null
  private musicActive = false
  private lastTickTime = 0

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!AudioCtx) return null

    if (!this.ctx) {
      this.ctx = new AudioCtx()
      this.masterGain = this.ctx.createGain()
      this.sfxGain = this.ctx.createGain()
      this.musicGain = this.ctx.createGain()
      this.streamDest = this.ctx.createMediaStreamDestination()

      this.sfxGain.connect(this.masterGain)
      this.musicGain.connect(this.masterGain)

      this.masterGain.connect(this.ctx.destination)
      this.masterGain.connect(this.streamDest)
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => undefined)
    }
    return this.ctx
  }

  public syncSettings(settings: StudioSettings): void {
    const ctx = this.ensureContext()
    if (!ctx || !this.masterGain || !this.sfxGain || !this.musicGain) return
    const now = ctx.currentTime
    this.masterGain.gain.setTargetAtTime(settings.masterVolume, now, 0.03)
    this.sfxGain.gain.setTargetAtTime(settings.sfxEnabled ? 0.9 : 0, now, 0.03)
    this.musicGain.gain.setTargetAtTime(settings.musicEnabled ? 0.24 : 0, now, 0.08)
  }

  public getRecordingAudioStream(settings: StudioSettings): MediaStream | null {
    this.syncSettings(settings)
    return this.streamDest ? this.streamDest.stream : null
  }

  public startMusic(settings: StudioSettings): void {
    this.syncSettings(settings)
    if (!settings.musicEnabled || this.musicActive) return
    const ctx = this.ensureContext()
    if (!ctx || !this.musicGain) return

    this.musicActive = true
    const chords = [
      [220, 261.63, 329.63, 392.0], // Am7
      [174.61, 220, 261.63, 349.23], // Fmaj7
      [196.0, 246.94, 293.66, 392.0], // G6
      [164.81, 196.0, 246.94, 329.63], // Em7
    ]
    let step = 0

    const playBar = () => {
      if (!this.musicActive || !this.ctx || !this.musicGain) return
      const now = this.ctx.currentTime
      const chord = chords[step % chords.length]
      step += 1

      // Warm luxury pad
      chord.forEach((freq, idx) => {
        if (!this.ctx || !this.musicGain) return
        const osc = this.ctx.createOscillator()
        const filter = this.ctx.createBiquadFilter()
        const gain = this.ctx.createGain()

        osc.type = idx === 0 ? 'triangle' : 'sine'
        osc.frequency.setValueAtTime(freq, now)
        filter.type = 'lowpass'
        filter.frequency.setValueAtTime(950, now)

        gain.gain.setValueAtTime(0.0001, now)
        gain.gain.exponentialRampToValueAtTime(0.08, now + 0.35)
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.35)

        osc.connect(filter)
        filter.connect(gain)
        gain.connect(this.musicGain)

        osc.start(now)
        osc.stop(now + 2.4)
      })
    }

    playBar()
    this.musicTimer = window.setInterval(playBar, 2200)
  }

  public stopMusic(): void {
    this.musicActive = false
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer)
      this.musicTimer = null
    }
  }

  public playWheelTick(pitchFactor = 1): void {
    const ctx = this.ensureContext()
    if (!ctx || !this.sfxGain) return
    const now = ctx.currentTime
    if (now - this.lastTickTime < 0.042) return
    this.lastTickTime = now

    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'triangle'
    osc.frequency.setValueAtTime(880 * pitchFactor, now)
    osc.frequency.exponentialRampToValueAtTime(240, now + 0.032)

    gain.gain.setValueAtTime(0.24, now)
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.038)

    osc.connect(gain)
    gain.connect(this.sfxGain)
    osc.start(now)
    osc.stop(now + 0.042)
  }

  public playCupShuffle(): void {
    const ctx = this.ensureContext()
    if (!ctx || !this.sfxGain) return
    const now = ctx.currentTime

    const osc = ctx.createOscillator()
    const filter = ctx.createBiquadFilter()
    const gain = ctx.createGain()

    osc.type = 'sawtooth'
    osc.frequency.setValueAtTime(160, now)
    osc.frequency.exponentialRampToValueAtTime(320, now + 0.14)

    filter.type = 'bandpass'
    filter.frequency.setValueAtTime(520, now)
    filter.Q.setValueAtTime(2.5, now)

    gain.gain.setValueAtTime(0.001, now)
    gain.gain.linearRampToValueAtTime(0.14, now + 0.04)
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18)

    osc.connect(filter)
    filter.connect(gain)
    gain.connect(this.sfxGain)
    osc.start(now)
    osc.stop(now + 0.19)
  }

  public playDiceBounce(intensity = 0.7): void {
    const ctx = this.ensureContext()
    if (!ctx || !this.sfxGain) return
    const now = ctx.currentTime

    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(260 + intensity * 180, now)
    osc.frequency.exponentialRampToValueAtTime(75, now + 0.065)

    gain.gain.setValueAtTime(0.32 * Math.min(1, intensity), now)
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.075)

    osc.connect(gain)
    gain.connect(this.sfxGain)
    osc.start(now)
    osc.stop(now + 0.08)
  }

  public playLotteryRattle(): void {
    const ctx = this.ensureContext()
    if (!ctx || !this.sfxGain) return
    const now = ctx.currentTime
    if (now - this.lastTickTime < 0.08) return
    this.lastTickTime = now

    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(620 + Math.random() * 480, now)
    osc.frequency.exponentialRampToValueAtTime(320, now + 0.04)

    gain.gain.setValueAtTime(0.12, now)
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045)

    osc.connect(gain)
    gain.connect(this.sfxGain)
    osc.start(now)
    osc.stop(now + 0.05)
  }

  public playLotteryPop(): void {
    const ctx = this.ensureContext()
    if (!ctx || !this.sfxGain) return
    const now = ctx.currentTime
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(320, now)
    osc.frequency.exponentialRampToValueAtTime(920, now + 0.14)
    gain.gain.setValueAtTime(0.3, now)
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2)
    osc.connect(gain)
    gain.connect(this.sfxGain)
    osc.start(now)
    osc.stop(now + 0.22)
  }

  public playCountdownBeep(isGo = false): void {
    const ctx = this.ensureContext()
    if (!ctx || !this.sfxGain) return
    const now = ctx.currentTime

    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = isGo ? 'triangle' : 'sine'
    osc.frequency.setValueAtTime(isGo ? 1046.5 : 660, now)

    gain.gain.setValueAtTime(0.001, now)
    gain.gain.linearRampToValueAtTime(isGo ? 0.3 : 0.24, now + 0.02)
    gain.gain.exponentialRampToValueAtTime(0.001, now + (isGo ? 0.36 : 0.18))

    osc.connect(gain)
    gain.connect(this.sfxGain)
    osc.start(now)
    osc.stop(now + (isGo ? 0.38 : 0.2))
  }

  public playSuspensePulse(): void {
    const ctx = this.ensureContext()
    if (!ctx || !this.sfxGain) return
    const now = ctx.currentTime

    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(92, now)
    osc.frequency.exponentialRampToValueAtTime(52, now + 0.26)

    gain.gain.setValueAtTime(0.32, now)
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28)

    osc.connect(gain)
    gain.connect(this.sfxGain)
    osc.start(now)
    osc.stop(now + 0.3)
  }

  public playRevealFanfare(): void {
    const ctx = this.ensureContext()
    if (!ctx || !this.sfxGain) return
    const now = ctx.currentTime

    const notes = [523.25, 659.25, 783.99, 1046.5] // C5 E5 G5 C6
    notes.forEach((freq, idx) => {
      if (!this.ctx || !this.sfxGain) return
      const start = now + idx * 0.085
      const osc = this.ctx.createOscillator()
      const gain = this.ctx.createGain()
      osc.type = 'triangle'
      osc.frequency.setValueAtTime(freq, start)

      gain.gain.setValueAtTime(0.001, start)
      gain.gain.linearRampToValueAtTime(0.24, start + 0.03)
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.72)

      osc.connect(gain)
      gain.connect(this.sfxGain)
      osc.start(start)
      osc.stop(start + 0.75)
    })
  }

  public getAvailableVoices(): SpeechSynthesisVoice[] {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return []
    return window.speechSynthesis.getVoices()
  }

  public speak(text: string, settings: StudioSettings): void {
    if (!settings.voiceEnabled) return
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return

    try {
      window.speechSynthesis.cancel()
      const utter = new SpeechSynthesisUtterance(text)
      const langTagMap: Record<VoiceLanguage, string> = {
        en: 'en-IN',
        hi: 'hi-IN',
        mr: 'mr-IN',
      }
      const targetLang = langTagMap[settings.language]
      utter.lang = targetLang
      utter.volume = Math.max(0, Math.min(1, settings.masterVolume))
      utter.rate = 0.98
      utter.pitch = 1.02

      const voices = window.speechSynthesis.getVoices()
      if (settings.selectedVoiceURI) {
        const chosen = voices.find((v) => v.voiceURI === settings.selectedVoiceURI)
        if (chosen) utter.voice = chosen
      } else {
        const exact = voices.find((v) =>
          v.lang.toLowerCase().startsWith(settings.language.toLowerCase()),
        )
        if (exact) utter.voice = exact
      }

      window.speechSynthesis.speak(utter)
    } catch {
      // Ignore synthesis blocks gracefully
    }
  }

  public stopSpeech(): void {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel()
      } catch {
        // Ignore
      }
    }
  }
}

export const audioEngine = new StudioAudioEngine()
