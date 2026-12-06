export const soundEffects = {
  jump: [{ frequency: 420, endFrequency: 820, duration: 0.16, type: "triangle", peak: 0.38 }],
  landing: [{ frequency: 190, endFrequency: 90, duration: 0.12, type: "triangle", peak: 0.34 }],
  running: [{ frequency: 115, endFrequency: 75, duration: 0.09, type: "triangle", peak: 0.14 }],
  coin: [
    { frequency: 740, endFrequency: 880, duration: 0.12, type: "sine", peak: 0.32 },
    { frequency: 990, endFrequency: 1180, duration: 0.16, type: "sine", peak: 0.3, delay: 75 },
  ],
  shield: [
    { frequency: 520, endFrequency: 680, duration: 0.2, type: "sine", peak: 0.32 },
    { frequency: 780, endFrequency: 1040, duration: 0.28, type: "sine", peak: 0.3, delay: 120 },
  ],
  speed: [
    { frequency: 320, endFrequency: 640, duration: 0.18, type: "sawtooth", peak: 0.3 },
    { frequency: 640, endFrequency: 960, duration: 0.18, type: "triangle", peak: 0.32, delay: 100 },
  ],
  collision: [{ frequency: 220, endFrequency: 72, duration: 0.42, type: "sawtooth", peak: 0.4 }],
  gameOver: [
    { frequency: 330, endFrequency: 220, duration: 0.35, type: "triangle", peak: 0.3 },
    { frequency: 220, endFrequency: 110, duration: 0.5, type: "triangle", peak: 0.34, delay: 220 },
  ],
  menu: [{ frequency: 560, endFrequency: 700, duration: 0.07, type: "sine", peak: 0.18 }],
  character: [
    { frequency: 660, endFrequency: 740, duration: 0.08, type: "sine", peak: 0.2 },
    { frequency: 880, endFrequency: 990, duration: 0.1, type: "sine", peak: 0.2, delay: 70 },
  ],
  start: [
    { frequency: 440, endFrequency: 660, duration: 0.16, type: "triangle", peak: 0.3 },
    { frequency: 660, endFrequency: 880, duration: 0.2, type: "triangle", peak: 0.34, delay: 120 },
  ],
  test: [
    { frequency: 523.25, endFrequency: 528, duration: 0.2, type: "sine", peak: 0.4 },
    { frequency: 659.25, endFrequency: 665, duration: 0.2, type: "sine", peak: 0.4, delay: 180 },
    { frequency: 783.99, endFrequency: 792, duration: 0.2, type: "sine", peak: 0.4, delay: 360 },
  ],
};
