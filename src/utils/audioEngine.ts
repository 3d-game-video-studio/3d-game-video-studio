import type { StudioSettings } from '../types/studio'

class StudioAudioEngine {
  private ctx: AudioContext | null = null
  private masterGain: GainNode | null = null
  private sfxGain: GainNode | null = null
  private musicGain: GainNode | null = null
  private streamDest: MediaStreamAudioDestinationNode | null = null
  private musicTimer: number | null = null
  private musicActive = false
  private lastTickTime = 0

  // Continuous spinning rotor sound nodes
  private spinActive = false
  private spinNoiseSrc: AudioBufferSourceNode | null = null
  private spinFilter: BiquadFilterNode | null = null
  private spinHumOsc: OscillatorNode | null = null
  private spinGain: GainNode | null = null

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
    const isMuted = settings.audioMode === 'muted'
    const allowSfx = !isMuted && settings.sfxEnabled
    const allowMusic = !isMuted && settings.audioMode === 'music-and-sfx'
    this.masterGain.gain.setTargetAtTime(isMuted ? 0 : settings.masterVolume, now, 0.03)
    this.sfxGain.gain.setTargetAtTime(allowSfx ? 0.95 : 0, now, 0.03)
    this.musicGain.gain.setTargetAtTime(allowMusic ? 0.24 : 0, now, 0.08)
  }

  public getRecordingAudioStream(settings: StudioSettings): MediaStream | null {
    this.syncSettings(settings)
    return this.streamDest ? this.streamDest.stream : null
  }

  public startMusic(settings: StudioSettings): void {
    this.syncSettings(settings)
    if (settings.audioMode !== 'music-and-sfx' || this.musicActive) return
    const ctx = this.ensureContext()
    if (!ctx || !this.musicGain) return

    this.musicActive = true
    const chords = [
      [220, 261.63, 329.63, 392.0],
      [174.61, 220, 261.63, 349.23],
      [196.0, 246.94, 293.66, 392.0],
      [164.81, 196.0, 246.94, 329.63],
    ]
    let step = 0

    const playBar = () => {
      if (!this.musicActive || !this.ctx || !this.musicGain) return
      const now = this.ctx.currentTime
      const chord = chords[step % chords.length]
      step += 1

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

  /**
   * Starts the realistic continuous spinning rotor/whirring sound in the background.
   */
  public startSpinSound(): void {
    const ctx = this.ensureContext()
    if (!ctx || !this.sfxGain || this.spinActive) return

    this.spinActive = true
    const now = ctx.currentTime

    // Create warm pink-ish noise buffer for wheel track / air swirl friction
    const sampleCount = Math.floor(ctx.sampleRate * 1.5)
    const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate)
    const data = buffer.getChannelData(0)
    let b0 = 0
    let b1 = 0
    let b2 = 0
    for (let i = 0; i < sampleCount; i++) {
      const white = Math.random() * 2 - 1
      b0 = 0.997 * b0 + white * 0.029
      b1 = 0.985 * b1 + white * 0.032
      b2 = 0.95 * b2 + white * 0.048
      data[i] = (b0 + b1 + b2 + white * 0.06) * 0.85
    }

    const noiseSrc = ctx.createBufferSource()
    noiseSrc.buffer = buffer
    noiseSrc.loop = true

    const filter = ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.setValueAtTime(420, now)
    filter.Q.setValueAtTime(1.5, now)

    const humOsc = ctx.createOscillator()
    humOsc.type = 'triangle'
    humOsc.frequency.setValueAtTime(105, now)

    const humGain = ctx.createGain()
    humGain.gain.setValueAtTime(0.28, now)

    const spinGain = ctx.createGain()
    spinGain.gain.setValueAtTime(0.001, now)
    spinGain.gain.linearRampToValueAtTime(0.18, now + 0.25)

    noiseSrc.connect(filter)
    filter.connect(spinGain)
    humOsc.connect(humGain)
    humGain.connect(spinGain)
    spinGain.connect(this.sfxGain)

    noiseSrc.start(now)
    humOsc.start(now)

    this.spinNoiseSrc = noiseSrc
    this.spinFilter = filter
    this.spinHumOsc = humOsc
    this.spinGain = spinGain
  }

  /**
   * Modulates the spinning rotor sound dynamically by current rotation speed (0..1).
   */
  public updateSpinSound(speedRatio: number): void {
    if (!this.spinActive || !this.ctx || !this.spinFilter || !this.spinHumOsc || !this.spinGain) {
      return
    }
    const s = Math.max(0, Math.min(1, speedRatio))
    const now = this.ctx.currentTime
    this.spinFilter.frequency.setTargetAtTime(240 + s * 1150, now, 0.06)
    this.spinHumOsc.frequency.setTargetAtTime(68 + s * 98, now, 0.06)
    this.spinGain.gain.setTargetAtTime(0.02 + s * 0.2, now, 0.06)
  }

  public stopSpinSound(): void {
    if (!this.spinActive) return
    this.spinActive = false
    const ctx = this.ctx
    const gain = this.spinGain
    const noise = this.spinNoiseSrc
    const osc = this.spinHumOsc

    this.spinNoiseSrc = null
    this.spinFilter = null
    this.spinHumOsc = null
    this.spinGain = null

    if (ctx && gain) {
      const now = ctx.currentTime
      gain.gain.setTargetAtTime(0.0001, now, 0.06)
      window.setTimeout(() => {
        try {
          noise?.stop()
          osc?.stop()
        } catch {
          // Ignore already stopped
        }
      }, 220)
    }
  }

  public playWheelTick(pitchFactor = 1): void {
    const ctx = this.ensureContext()
    if (!ctx || !this.sfxGain) return
    const now = ctx.currentTime
    if (now - this.lastTickTime < 0.04) return
    this.lastTickTime = now

    // Crisp mechanical peg click + warm woody resonance
    const osc = ctx.createOscillator()
    const bodyOsc = ctx.createOscillator()
    const gain = ctx.createGain()

    osc.type = 'triangle'
    osc.frequency.setValueAtTime(1050 * pitchFactor, now)
    osc.frequency.exponentialRampToValueAtTime(280, now + 0.028)

    bodyOsc.type = 'sine'
    bodyOsc.frequency.setValueAtTime(240 * pitchFactor, now)
    bodyOsc.frequency.exponentialRampToValueAtTime(95, now + 0.036)

    gain.gain.setValueAtTime(0.28, now)
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.042)

    osc.connect(gain)
    bodyOsc.connect(gain)
    gain.connect(this.sfxGain)
    osc.start(now)
    bodyOsc.start(now)
    osc.stop(now + 0.045)
    bodyOsc.stop(now + 0.045)
  }

  public playCupShuffle(): void {
    const ctx = this.ensureContext()
    if (!ctx || !this.sfxGain) return
    const now = ctx.currentTime

    // Realistic soft felt-slide swish sound when cups move across the table
    const sampleCount = Math.floor(ctx.sampleRate * 0.22)
    const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < sampleCount; i++) {
      data[i] = Math.random() * 2 - 1
    }

    const src = ctx.createBufferSource()
    src.buffer = buffer

    const filter = ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.setValueAtTime(620, now)
    filter.frequency.exponentialRampToValueAtTime(1150, now + 0.1)
    filter.frequency.exponentialRampToValueAtTime(480, now + 0.21)
    filter.Q.setValueAtTime(1.4, now)

    const gain = ctx.createGain()
    gain.gain.setValueAtTime(0.001, now)
    gain.gain.linearRampToValueAtTime(0.24, now + 0.05)
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.21)

    src.connect(filter)
    filter.connect(gain)
    gain.connect(this.sfxGain)
    src.start(now)
    src.stop(now + 0.22)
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

    gain.gain.setValueAtTime(0.14, now)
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

    const notes = [523.25, 659.25, 783.99, 1046.5]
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

  public playCardFlip(): void {
    const ctx = this.ensureContext()
    if (!ctx || !this.sfxGain) return
    const now = ctx.currentTime
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'triangle'
    osc.frequency.setValueAtTime(420, now)
    osc.frequency.exponentialRampToValueAtTime(190, now + 0.085)
    gain.gain.setValueAtTime(0.22, now)
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.095)
    osc.connect(gain)
    gain.connect(this.sfxGain)
    osc.start(now)
    osc.stop(now + 0.1)
  }
}

export const audioEngine = new StudioAudioEngine()
