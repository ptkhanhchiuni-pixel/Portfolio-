/* ==========================================================================
   Soundtrack Audio Engine
   Supports built-in Web Audio API indie chord loops + user-uploaded singing audio
   ========================================================================== */

(function () {
  class SoundtrackPlayer {
    constructor(tracks) {
      this.tracks = tracks || [];
      this.currentIndex = 0;
      this.isPlaying = false;
      this.volume = 0.7;
      this.duration = 48;
      this.elapsed = 0;

      // Custom singing audio support
      this.customAudioUrl = null;
      this.customAudioName = null;
      this.audioElement = new Audio();
      this.audioElement.crossOrigin = "anonymous";
      this.audioElement.volume = this.volume;

      // Web Audio API synth state
      this.ctx = null;
      this.masterGain = null;
      this.analyser = null;
      this.mediaSource = null;
      this.chordTimer = null;
      this.tickTimer = null;
      this.chordStep = 0;
      this.rafId = null;

      this.listeners = new Set();

      this.audioElement.addEventListener("ended", () => {
        this.isPlaying = false;
        this.elapsed = 0;
        this.emit();
      });

      this.audioElement.addEventListener("timeupdate", () => {
        if (this.isUsingCustomAudio()) {
          this.elapsed = this.audioElement.currentTime || 0;
          this.duration = Number.isFinite(this.audioElement.duration)
            ? this.audioElement.duration
            : 0;
          this.emit();
        }
      });
    }

    isUsingCustomAudio() {
      return Boolean(this.customAudioUrl && this.currentIndex === -1);
    }

    onChange(fn) {
      this.listeners.add(fn);
      return () => this.listeners.delete(fn);
    }

    emit() {
      const state = this.getState();
      this.listeners.forEach((fn) => fn(state));
    }

    getState() {
      const track =
        this.currentIndex === -1
          ? {
              id: "custom-vocal",
              title: this.customAudioName || "My Singing Recording",
              subtitle: "Personal Vocal Track · Uploaded Audio",
              durationLabel: this.formatTime(this.duration)
            }
          : this.tracks[this.currentIndex] || {
              title: "This Is My Frequency",
              subtitle: "Side A",
              durationLabel: "0:48"
            };

      return {
        isPlaying: this.isPlaying,
        currentIndex: this.currentIndex,
        track,
        elapsed: this.elapsed,
        duration: this.duration,
        volume: this.volume,
        hasCustomAudio: Boolean(this.customAudioUrl),
        customAudioName: this.customAudioName
      };
    }

    ensureContext() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return false;
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = this.volume * 0.35;

        this.analyser = this.ctx.createAnalyser();
        this.analyser.fftSize = 64;

        this.masterGain.connect(this.analyser);
        this.analyser.connect(this.ctx.destination);
      }
      if (this.ctx.state === "suspended") {
        this.ctx.resume();
      }
      return true;
    }

    setCustomVocalFile(file) {
      if (!file) return;
      if (this.customAudioUrl) {
        URL.revokeObjectURL(this.customAudioUrl);
      }
      this.stopSynth();
      this.customAudioUrl = URL.createObjectURL(file);
      this.customAudioName = file.name.replace(/\.[^/.]+$/, "");
      this.audioElement.src = this.customAudioUrl;
      this.currentIndex = -1;
      this.elapsed = 0;
      this.duration = 0;

      if (this.ensureContext() && !this.mediaSource) {
        try {
          this.mediaSource = this.ctx.createMediaElementSource(this.audioElement);
          this.mediaSource.connect(this.analyser);
          this.analyser.connect(this.ctx.destination);
        } catch (err) {
          // Fallback: native audio element playback still works
        }
      }

      this.play();
    }

    selectTrack(index) {
      if (index < 0 || index >= this.tracks.length) return;
      this.pause();
      this.currentIndex = index;
      this.elapsed = 0;
      this.duration = 48;
      this.chordStep = 0;
      this.play();
    }

    togglePlay() {
      if (this.isPlaying) {
        this.pause();
      } else {
        this.play();
      }
    }

    play() {
      if (this.isUsingCustomAudio()) {
        this.stopSynth();
        this.ensureContext();
        this.audioElement.volume = this.volume;
        this.audioElement.play().catch(() => {});
        this.isPlaying = true;
        this.emit();
        return;
      }

      if (!this.ensureContext()) return;
      this.audioElement.pause();
      this.isPlaying = true;
      this.startSynthLoop();
      this.emit();
    }

    pause() {
      this.isPlaying = false;
      this.audioElement.pause();
      this.stopSynth();
      this.emit();
    }

    next() {
      if (this.hasCustomAudio() && this.currentIndex !== -1) {
        this.pause();
        this.currentIndex = -1;
        this.play();
        return;
      }
      const nextIdx = this.currentIndex === -1 ? 0 : (this.currentIndex + 1) % this.tracks.length;
      this.selectTrack(nextIdx);
    }

    prev() {
      if (this.currentIndex === -1) {
        this.selectTrack(this.tracks.length - 1);
        return;
      }
      const prevIdx = (this.currentIndex - 1 + this.tracks.length) % this.tracks.length;
      this.selectTrack(prevIdx);
    }

    hasCustomAudio() {
      return Boolean(this.customAudioUrl);
    }

    seek(seconds) {
      const clamped = Math.max(0, Math.min(seconds, this.duration || 48));
      this.elapsed = clamped;
      if (this.isUsingCustomAudio() && Number.isFinite(this.audioElement.duration)) {
        this.audioElement.currentTime = clamped;
      }
      this.emit();
    }

    setVolume(val) {
      this.volume = Math.max(0, Math.min(1, val));
      this.audioElement.volume = this.volume;
      if (this.masterGain && this.ctx) {
        this.masterGain.gain.setTargetAtTime(this.volume * 0.35, this.ctx.currentTime, 0.05);
      }
      this.emit();
    }

    startSynthLoop() {
      this.stopSynth();
      const track = this.tracks[this.currentIndex] || this.tracks[0];
      if (!track) return;

      const beatMs = (60 / (track.bpm || 80)) * 4 * 1000;
      const playCurrentChord = () => {
        if (!this.isPlaying || !this.ctx) return;
        const chord = track.chords[this.chordStep % track.chords.length];
        this.playWarmChord(chord, beatMs / 1000);
        this.chordStep += 1;
      };

      playCurrentChord();
      this.chordTimer = setInterval(playCurrentChord, beatMs);
      this.tickTimer = setInterval(() => {
        if (!this.isPlaying) return;
        this.elapsed += 0.5;
        if (this.elapsed >= this.duration) {
          this.elapsed = 0;
        }
        this.emit();
      }, 500);
    }

    stopSynth() {
      if (this.chordTimer) {
        clearInterval(this.chordTimer);
        this.chordTimer = null;
      }
      if (this.tickTimer) {
        clearInterval(this.tickTimer);
        this.tickTimer = null;
      }
    }

    playWarmChord(frequencies, durationSec) {
      if (!this.ctx || !this.masterGain) return;
      const now = this.ctx.currentTime;

      frequencies.forEach((freq, idx) => {
        const osc = this.ctx.createOscillator();
        const filter = this.ctx.createBiquadFilter();
        const env = this.ctx.createGain();

        osc.type = idx % 2 === 0 ? "triangle" : "sine";
        osc.frequency.setValueAtTime(freq, now);

        filter.type = "lowpass";
        filter.frequency.setValueAtTime(920, now);

        const stagger = idx * 0.045;
        env.gain.setValueAtTime(0.0001, now + stagger);
        env.gain.linearRampToValueAtTime(0.18 / frequencies.length, now + stagger + 0.14);
        env.gain.exponentialRampToValueAtTime(0.0008, now + durationSec * 0.95);

        osc.connect(filter);
        filter.connect(env);
        env.connect(this.masterGain);

        osc.start(now + stagger);
        osc.stop(now + durationSec + 0.05);
      });
    }

    getFrequencyLevels(barCount) {
      if (!this.isPlaying) {
        return new Array(barCount).fill(0.18);
      }
      if (this.analyser) {
        const data = new Uint8Array(this.analyser.frequencyBinCount);
        this.analyser.getByteFrequencyData(data);
        const levels = [];
        for (let i = 0; i < barCount; i++) {
          const val = data[i % data.length] || 0;
          const norm = Math.max(0.18, Math.min(1, val / 190));
          levels.push(norm);
        }
        // Fallback gentle wave if MediaElementSource isn't feeding analyser
        const sum = levels.reduce((a, b) => a + b, 0);
        if (sum > barCount * 0.2) return levels;
      }

      const t = Date.now() / 240;
      return Array.from({ length: barCount }, (_, i) => {
        return 0.28 + 0.55 * Math.abs(Math.sin(t + i * 0.45));
      });
    }

    formatTime(sec) {
      if (!Number.isFinite(sec) || sec <= 0) return "0:00";
      const m = Math.floor(sec / 60);
      const s = Math.floor(sec % 60);
      return `${m}:${s.toString().padStart(2, "0")}`;
    }
  }

  window.SoundtrackPlayer = SoundtrackPlayer;
})();
