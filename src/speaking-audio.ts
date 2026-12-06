import { maxSpeakingSeconds, minSpeakingSeconds, speakingSampleRate } from "./speaking-feedback";

export async function prepareSpeakingAudio(recording: Blob) {
  if (recording.size > 12_000_000)
    throw new Error("Bản thu quá lớn. Hãy giữ bài nói trong 125 giây.");
  const reader = new AudioContext();
  let audio: AudioBuffer;
  try {
    audio = await reader.decodeAudioData(await recording.arrayBuffer());
  } catch {
    throw new Error(
      "Trình duyệt chưa đọc được bản thu. Hãy thu lại hoặc mở bằng Chrome, Edge hay Safari mới.",
    );
  } finally {
    await reader.close();
  }
  if (audio.duration < minSpeakingSeconds || audio.duration > maxSpeakingSeconds) {
    throw new Error("Hãy thu bài nói dài từ 3 đến 125 giây.");
  }
  const frameCount = Math.round(audio.duration * speakingSampleRate);
  const mixer = new OfflineAudioContext(1, frameCount, speakingSampleRate);
  const source = mixer.createBufferSource();
  source.buffer = audio;
  source.connect(mixer.destination);
  source.start();
  const mono = (await mixer.startRendering()).getChannelData(0);
  const windowSize = speakingSampleRate / 20;
  const levels: number[] = [];
  for (let start = 0; start < mono.length; start += windowSize) {
    let square = 0;
    const end = Math.min(start + windowSize, mono.length);
    for (let i = start; i < end; i++) square += mono[i] ** 2;
    levels.push(Math.sqrt(square / (end - start)));
  }
  // A volume gate identifies silent recordings and approximate quiet gaps, not words.
  const threshold = Math.max(0.0025, Math.min(0.012, Math.max(...levels) * 0.11));
  const active = levels.map((value) => value >= threshold);
  if (active.filter(Boolean).length < 16) {
    throw new Error("Bản thu quá nhỏ hoặc có quá ít tiếng nói. Hãy thu lại gần mic.");
  }
  let gaps = 0;
  let quietWindows = 0;
  const lastActive = active.lastIndexOf(true);
  for (const sounding of active.slice(active.indexOf(true) + 1, lastActive + 1)) {
    if (sounding) {
      if (quietWindows >= 20) gaps++;
      quietWindows = 0;
    } else quietWindows++;
  }

  const bytes = new ArrayBuffer(44 + frameCount * 2);
  const pcm = new DataView(bytes);
  const label = (offset: number, value: string) => {
    for (let i = 0; i < value.length; i++) pcm.setUint8(offset + i, value.charCodeAt(i));
  };
  label(0, "RIFF");
  pcm.setUint32(4, bytes.byteLength - 8, true);
  label(8, "WAVEfmt ");
  pcm.setUint32(16, 16, true);
  pcm.setUint16(20, 1, true);
  pcm.setUint16(22, 1, true);
  pcm.setUint32(24, speakingSampleRate, true);
  pcm.setUint32(28, speakingSampleRate * 2, true);
  pcm.setUint16(32, 2, true);
  pcm.setUint16(34, 16, true);
  label(36, "data");
  pcm.setUint32(40, frameCount * 2, true);
  for (let i = 0; i < mono.length; i++) {
    const value = Math.min(1, Math.max(-1, mono[i]));
    pcm.setInt16(44 + i * 2, value * (value < 0 ? 32768 : 32767), true);
  }
  return {
    wav: new Blob([bytes], { type: "audio/wav" }),
    seconds: frameCount / speakingSampleRate,
    gaps,
  };
}
