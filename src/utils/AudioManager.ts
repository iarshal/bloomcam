class AudioManager {
  private ctx: AudioContext | null = null;

  public init() {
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
    const bufferSize = ctx.sampleRate * 0.1;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
    const noiseSource = ctx.createBufferSource();
    noiseSource.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass'; filter.frequency.setValueAtTime(1000, time); filter.Q.value = 1.5;
    const envelope = ctx.createGain();
    envelope.gain.setValueAtTime(1, time); envelope.gain.exponentialRampToValueAtTime(0.01, time + 0.1);
    noiseSource.connect(filter); filter.connect(envelope); envelope.connect(ctx.destination);
    noiseSource.start(time);
  }

  // 2. Motorized Gear Whir
  public playMotorWhir(duration: number = 0.8) {
    const ctx = this.init();
    const time = ctx.currentTime;
    const osc = ctx.createOscillator(); osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(40, time); osc.frequency.linearRampToValueAtTime(120, time + duration * 0.2);
    osc.frequency.setValueAtTime(120, time + duration * 0.8); osc.frequency.linearRampToValueAtTime(40, time + duration);
    const filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.setValueAtTime(800, time);
    const envelope = ctx.createGain();
    envelope.gain.setValueAtTime(0, time); envelope.gain.linearRampToValueAtTime(0.3, time + 0.1);
    envelope.gain.setValueAtTime(0.3, time + duration - 0.1); envelope.gain.linearRampToValueAtTime(0, time + duration);
    osc.connect(filter); filter.connect(envelope); envelope.connect(ctx.destination);
    osc.start(time); osc.stop(time + duration);
  }

  // 3. Low-frequency Tactile Snap
  public playSnap() {
    const ctx = this.init();
    const time = ctx.currentTime;
    const osc = ctx.createOscillator(); osc.type = 'sine';
    osc.frequency.setValueAtTime(150, time); osc.frequency.exponentialRampToValueAtTime(40, time + 0.1);
    const envelope = ctx.createGain();
    envelope.gain.setValueAtTime(1, time); envelope.gain.exponentialRampToValueAtTime(0.01, time + 0.15);
    osc.connect(envelope); envelope.connect(ctx.destination);
    osc.start(time); osc.stop(time + 0.2);
  }

  // 4. Magical Sparkle
  public playSparkle() {
    const ctx = this.init();
    const time = ctx.currentTime;
    const notes = [1046.50, 1318.51, 1567.98, 2093.00, 2637.02];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, time + i * 0.1);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0, time + i * 0.1);
      gain.gain.linearRampToValueAtTime(0.2, time + i * 0.1 + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.01, time + i * 0.1 + 0.3);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(time + i * 0.1);
      osc.stop(time + i * 0.1 + 0.4);
    });
  }

  // 5. Siri Paste
  public playSiriPaste() {
    const ctx = this.init();
    const time = ctx.currentTime;
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    osc1.type = 'sine'; osc2.type = 'sine';
    osc1.frequency.setValueAtTime(800, time);
    osc1.frequency.exponentialRampToValueAtTime(1200, time + 0.1);
    osc2.frequency.setValueAtTime(1200, time + 0.1);
    osc2.frequency.exponentialRampToValueAtTime(1600, time + 0.2);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, time);
    gain.gain.linearRampToValueAtTime(0.3, time + 0.05);
    gain.gain.linearRampToValueAtTime(0, time + 0.25);
    osc1.connect(gain); osc2.connect(gain); gain.connect(ctx.destination);
    osc1.start(time); osc1.stop(time + 0.1);
    osc2.start(time + 0.1); osc2.stop(time + 0.25);
  }

  // 6. Flutter Effect (Rapid Wings)
  public playFlutter() {
    const ctx = this.init();
    const time = ctx.currentTime;
    for (let i = 0; i < 15; i++) {
      const bufferSize = ctx.sampleRate * 0.05;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let j = 0; j < bufferSize; j++) data[j] = Math.random() * 2 - 1;
      const noiseSource = ctx.createBufferSource();
      noiseSource.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 400 + Math.random() * 200;
      filter.Q.value = 1.0;
      const envelope = ctx.createGain();
      envelope.gain.setValueAtTime(0, time + i * 0.1);
      envelope.gain.linearRampToValueAtTime(0.1, time + i * 0.1 + 0.02);
      envelope.gain.exponentialRampToValueAtTime(0.01, time + i * 0.1 + 0.08);
      noiseSource.connect(filter); filter.connect(envelope); envelope.connect(ctx.destination);
      noiseSource.start(time + i * 0.1);
    }
  }

  // 7. Egg Pop
  public playPop() {
    const ctx = this.init();
    const time = ctx.currentTime;
    const osc = ctx.createOscillator(); osc.type = 'sine';
    osc.frequency.setValueAtTime(800, time); osc.frequency.exponentialRampToValueAtTime(300, time + 0.1);
    const envelope = ctx.createGain();
    envelope.gain.setValueAtTime(0, time);
    envelope.gain.linearRampToValueAtTime(0.5, time + 0.02);
    envelope.gain.exponentialRampToValueAtTime(0.01, time + 0.1);
    osc.connect(envelope); envelope.connect(ctx.destination);
    osc.start(time); osc.stop(time + 0.15);
  }

  // 8. Crack
  public playCrack() {
    const ctx = this.init();
    const time = ctx.currentTime;
    const bufferSize = ctx.sampleRate * 0.1;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
    const noiseSource = ctx.createBufferSource();
    noiseSource.buffer = buffer;
    const filter = ctx.createBiquadFilter(); filter.type = 'highpass'; filter.frequency.value = 2000;
    const envelope = ctx.createGain();
    envelope.gain.setValueAtTime(0, time);
    envelope.gain.linearRampToValueAtTime(0.5, time + 0.01);
    envelope.gain.exponentialRampToValueAtTime(0.01, time + 0.1);
    noiseSource.connect(filter); filter.connect(envelope); envelope.connect(ctx.destination);
    noiseSource.start(time);
  }
}

export const audioManager = new AudioManager();
