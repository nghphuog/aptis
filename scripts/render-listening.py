"""Offline Kokoro 82M v1.0 renderer for the app's own listening scripts."""

import json
import subprocess
import sys
from pathlib import Path

import numpy as np
import onnxruntime as ort
import spacy
from kokoro_onnx import Kokoro
from misaki.en import G2P
from misaki.espeak import EspeakFallback


RATE = 24000
SPEED = {"B1": 0.94, "B2": 1.0, "C1": 1.04}


class SpeechSession(ort.InferenceSession):
    def run(self, output_names, input_feed, run_options=None):
        # The v1.1 export expects a float speed, while kokoro-onnx 0.5.0 passes an integer.
        inputs = {**input_feed, "speed": np.asarray(input_feed["speed"], dtype=np.float32)}
        return super().run(output_names, inputs, run_options)


def silence(seconds):
    return np.zeros(round(RATE * seconds), dtype=np.float32)


def voice_segment(engine, phonemizers, voice, text):
    british = voice.startswith("b")
    phones, _ = phonemizers[british](text)
    samples, sample_rate = engine.create(phones, voice=voice, is_phonemes=True)
    if sample_rate != RATE or len(samples) == 0 or not np.isfinite(samples).all():
        raise ValueError(f"Invalid speech for {voice}")
    active = np.flatnonzero(np.abs(samples) > 0.002)
    if len(active) < RATE // 10:
        raise ValueError(f"Speech is too quiet for {voice}")
    start = max(0, active[0] - round(RATE * 0.055))
    end = min(len(samples), active[-1] + round(RATE * 0.13))
    return samples[start:end]


def render(engine, phonemizers, clip):
    segments = [silence(0.16)]
    for voice, text in clip["lines"]:
        segments.append(voice_segment(engine, phonemizers, voice, text))
        segments.append(silence(0.24))
    pcm = np.concatenate(segments).astype("<f4", copy=False)
    output = Path("public/audio") / f"{clip['id']}.mp3"
    temporary = output.with_suffix(".new.mp3")
    subprocess.run(
        [
            "ffmpeg", "-nostdin", "-v", "error", "-y",
            "-f", "f32le", "-ar", str(RATE), "-ac", "1", "-i", "-",
            "-af", f"atempo={SPEED[clip['level']]},loudnorm=I=-18:TP=-1.8:LRA=7",
            "-ar", str(RATE), "-c:a", "libmp3lame", "-b:a", "48k",
            "-metadata", "comment=Bloom English original scripts rendered with Kokoro 82M v1.0",
            str(temporary),
        ],
        input=pcm.tobytes(),
        check=True,
    )
    temporary.replace(output)
    print(f"{clip['id']}: {len(pcm) / RATE / SPEED[clip['level']]:.1f}s", flush=True)


def main():
    ort.disable_telemetry_events()
    if not spacy.util.is_package("en_core_web_sm"):
        raise RuntimeError("Install spaCy's en_core_web_sm model before rendering offline")
    model_dir = Path(sys.argv[1])
    options = ort.SessionOptions()
    options.intra_op_num_threads = 3
    options.inter_op_num_threads = 1
    session = SpeechSession(
        str(model_dir / "kokoro-v1.0.onnx"),
        sess_options=options,
        providers=["CPUExecutionProvider"],
    )
    engine = Kokoro.from_session(session, str(model_dir / "voices-v1.0.bin"))
    phonemizers = {
        british: G2P(british=british, trf=False, fallback=EspeakFallback(british=british))
        for british in (False, True)
    }
    for clip in json.load(sys.stdin):
        render(engine, phonemizers, clip)


if __name__ == "__main__":
    main()
