export type SubtitleCue = {
  index: number;
  start: number;
  end: number;
  text: string;
};

function pad(value: number, size = 2): string {
  return String(Math.floor(value)).padStart(size, "0");
}

export function secondsToSrt(seconds: number): string {
  const safe = Math.max(0, seconds);
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const secs = Math.floor(safe % 60);
  const millis = Math.floor((safe - Math.floor(safe)) * 1000);
  return `${pad(hours)}:${pad(minutes)}:${pad(secs)},${pad(millis, 3)}`;
}

export function secondsToVtt(seconds: number): string {
  return secondsToSrt(seconds).replace(",", ".");
}

export function parseSrt(text: string): SubtitleCue[] {
  const blocks = text.replace(/\r/g, "").split(/\n{2,}/);
  const cues: SubtitleCue[] = [];
  for (const block of blocks) {
    const lines = block.split("\n").map((line) => line.trim()).filter(Boolean);
    if (lines.length < 2) continue;
    const timingIndex = lines.findIndex((line) => line.includes("-->"));
    if (timingIndex < 0) continue;
    const match = lines[timingIndex].match(/(\d{1,2}:\d{2}:\d{2},?\d{0,3})\s*-->\s*(\d{1,2}:\d{2}:\d{2},?\d{0,3})/);
    if (!match) continue;
    const toSeconds = (stamp: string) => {
      const normalized = stamp.replace(",", ".");
      const [hours, minutes, rest] = normalized.split(":");
      return Number(hours) * 3600 + Number(minutes) * 60 + Number(rest);
    };
    cues.push({
      index: cues.length + 1,
      start: toSeconds(match[1]),
      end: toSeconds(match[2]),
      text: lines.slice(timingIndex + 1).join("\n"),
    });
  }
  return cues;
}

export function toWebVtt(cues: SubtitleCue[]): string {
  return `WEBVTT\n\n${cues.map((cue) => `${cue.index}\n${secondsToVtt(cue.start)} --> ${secondsToVtt(cue.end)}\n${cue.text}`).join("\n\n")}\n`;
}
