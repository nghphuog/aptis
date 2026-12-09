import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";

// Run from the repository root. Python and the Kokoro weights are only needed to regenerate MP3s.
const [python, modelDirectory, ...requested] = process.argv.slice(2);
if (!python || !modelDirectory) {
  console.error("Usage: node scripts/render-listening.mjs <python> <model-directory> [audio-id...]");
  process.exit(1);
}

const server = await createServer({ configFile: false, server: { middlewareMode: true, ws: false } });
try {
  const { audioBank } = await server.ssrLoadModule("/src/assessment-bank.ts");
  const { dialogueIntroductions, dialogueLines } = await server.ssrLoadModule("/src/exam-listening.ts");
  const { strictAudioScripts } = await server.ssrLoadModule("/src/strict-listening.ts");
  const exam = new Map(strictAudioScripts.map((clip) => [clip.id, clip]));
  const { practiceAudioScripts } = await server.ssrLoadModule("/src/practice-listening.ts");
  const practice = new Map(practiceAudioScripts.map((clip) => [clip.id, clip]));
  const voices = ["bf_emma", "bm_george", "af_heart", "am_michael", "bf_isabella", "am_fenrir"];
  const casts = [
    { slt: "bf_emma", rms: "bm_george" },
    { slt: "af_heart", rms: "am_michael" },
    { slt: "bf_isabella", rms: "am_fenrir" },
  ];
  const ids = Object.keys(audioBank);
  if (requested.some((id) => !ids.includes(id))) throw new Error("Unknown audio ID");
  const clips = ids.flatMap((id, index) => {
    if (requested.length && !requested.includes(id)) return [];
    if (exam.has(id)) return [exam.get(id)];
    const level = id.slice(0, 2).toUpperCase();
    if (dialogueLines[id]) {
      return [{
        id, level,
        lines: [
          ["bf_emma", dialogueIntroductions[id]],
          ...dialogueLines[id].map(([role, text]) => [
            casts[0][role], text.replace(/^\w+:\s*/, ""),
          ]),
        ],
      }];
    }
    const script = practice.get(id);
    const cast = casts[index % casts.length];
    const lines = script
      ? script.lines.map(([role, text]) => [cast[role], text])
      : [[voices[index % voices.length], audioBank[id].transcript]];
    return [{ id, level, lines }];
  });
  const renderer = fileURLToPath(new URL("./render-listening.py", import.meta.url));
  const result = spawnSync(python, [renderer, modelDirectory], {
    input: JSON.stringify(clips),
    stdio: ["pipe", "inherit", "inherit"],
  });
  if (result.error) throw result.error;
  process.exitCode = result.status ?? 1;
} finally {
  await server.close();
}
