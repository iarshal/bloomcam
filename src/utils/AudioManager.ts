class AudioManager {
  private ctx: AudioContext | null = null;

  private init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    return this.ctx;
  }

  // 1. Mechanical Shutter Click
  public playShutter() {
    const ctx = this.init();
    const time = ctx.currentTime;
    
    // Create a burst of white noise
    const bufferSize = ctx.sampleRate * 0.1; // 100ms
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    
    const noiseSource = ctx.createBufferSource();
    noiseSource.buffer = buffer;
    
    // Bandpass filter to make it sound mechanical/metallic
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1000, time);
    filter.Q.value = 1.5;
    
    const envelope = ctx.createGain();
    envelope.gain.setValueAtTime(1, time);
    envelope.gain.exponentialRampToValueAtTime(0.01, time + 0.1);
    
    noiseSource.connect(filter);
    filter.connect(envelope);
    envelope.connect(ctx.destination);
    
    noiseSource.start(time);
  }

  // 2. Motorized Gear Whir (for ejection)
  public playMotorWhir(duration: number = 0.8) {
    const ctx = this.init();
    const time = ctx.currentTime;
    
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    
    // Pitch modulation to sound like gears accelerating and decelerating
    osc.frequency.setValueAtTime(40, time);
    osc.frequency.linearRampToValueAtTime(120, time + duration * 0.2);
    osc.frequency.setValueAtTime(120, time + duration * 0.8);
    osc.frequency.linearRampToValueAtTime(40, time + duration);
    
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(800, time);
    
    const envelope = ctx.createGain();
    envelope.gain.setValueAtTime(0, time);
    envelope.gain.linearRampToValueAtTime(0.3, time + 0.1);
    envelope.gain.setValueAtTime(0.3, time + duration - 0.1);
    envelope.gain.linearRampToValueAtTime(0, time + duration);
    
    osc.connect(filter);
    filter.connect(envelope);
    envelope.connect(ctx.destination);
    
    osc.start(time);
    osc.stop(time + duration);
  }

  // 3. Low-frequency Tactile Snap (when developed)
  public playSnap() {
    const ctx = this.init();
    const time = ctx.currentTime;
    
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    
    // Deep punchy bass drop
    osc.frequency.setValueAtTime(150, time);
    osc.frequency.exponentialRampToValueAtTime(40, time + 0.1);
    
    const envelope = ctx.createGain();
    envelope.gain.setValueAtTime(1, time);
    envelope.gain.exponentialRampToValueAtTime(0.01, time + 0.15);
    
    osc.connect(envelope);
    envelope.connect(ctx.destination);
    
    osc.start(time);
    osc.stop(time + 0.2);
  }
}

export const audioManager = new AudioManager();
