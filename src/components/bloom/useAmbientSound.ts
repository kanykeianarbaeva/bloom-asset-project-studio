import { useCallback, useEffect, useRef, useState } from "react";

interface AmbientAudio {
  context: AudioContext;
  gain: GainNode;
}

function createAmbientAudio(): AmbientAudio {
  const context = new AudioContext();
  const buffer = context.createBuffer(1, context.sampleRate * 4, context.sampleRate);
  const channel = buffer.getChannelData(0);
  let lastValue = 0;

  for (let index = 0; index < channel.length; index += 1) {
    const whiteNoise = Math.random() * 2 - 1;
    lastValue = (lastValue + 0.02 * whiteNoise) / 1.02;
    channel[index] = lastValue * 3.2;
  }

  const source = context.createBufferSource();
  source.buffer = buffer;
  source.loop = true;

  const filter = context.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 620;

  const gain = context.createGain();
  gain.gain.value = 0;

  source.connect(filter);
  filter.connect(gain);
  gain.connect(context.destination);
  source.start();

  return { context, gain };
}

export function useAmbientSound() {
  const [soundEnabled, setSoundEnabled] = useState(false);
  const audioRef = useRef<AmbientAudio | null>(null);

  const toggleSound = useCallback(async () => {
    if (soundEnabled) {
      const audio = audioRef.current;
      if (audio) {
        const now = audio.context.currentTime;
        audio.gain.gain.cancelScheduledValues(now);
        audio.gain.gain.setTargetAtTime(0, now, 0.25);
      }
      setSoundEnabled(false);
      return;
    }

    try {
      const audio = audioRef.current ?? createAmbientAudio();
      audioRef.current = audio;
      await audio.context.resume();

      const now = audio.context.currentTime;
      audio.gain.gain.cancelScheduledValues(now);
      audio.gain.gain.setTargetAtTime(0.045, now, 0.55);
      setSoundEnabled(true);
    } catch {
      setSoundEnabled(false);
    }
  }, [soundEnabled]);

  useEffect(() => {
    return () => {
      if (audioRef.current) void audioRef.current.context.close();
      audioRef.current = null;
    };
  }, []);

  return { soundEnabled, toggleSound };
}
