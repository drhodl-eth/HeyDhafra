import { useEffect, useRef, useState } from "react";

async function post(path, data, signal) {
  const response = await fetch("/api/" + path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
    signal,
  });
  if (response.status === 429) throw Error("limit");
  if (!response.ok) throw Error("Voice service unavailable");
  return response;
}

// Send mono PCM to the edge. The server bounds the actual byte count and builds the WAV header.
async function cloudClip(blob) {
  const decoded = await new OfflineAudioContext(1, 1, 16000).decodeAudioData(await blob.arrayBuffer());
  const samples = decoded.getChannelData(0).subarray(0, 24 * 16000);
  if (!samples.length) throw Error("silence");
  const bytes = new Uint8Array(samples.length * 2);
  const view = new DataView(bytes.buffer);
  for (let i = 0; i < samples.length; i++) {
    view.setInt16(2 * i, Math.round(Math.max(-1, Math.min(1,samples[i])) * 32767), true);
  }
  let binary = "";
  for (let i = 0; i < bytes.length; i += 8192) {
    binary += String.fromCharCode(...bytes.subarray(i, i + 8192));
  }
  return {audio:btoa(binary), format:"pcm16"};
}

function record(stream, context, signal, controls) {
  return new Promise((resolve, reject) => {
    const recorder = new MediaRecorder(stream, { audioBitsPerSecond: 64000 });
    const input = context.createMediaStreamSource(stream);
    const analyser = context.createAnalyser();
    input.connect(analyser);
    const samples = new Float32Array(analyser.fftSize);
    const chunks = [];
    let voiced = 0;
    let lastVoice = 0;
    const start = performance.now();
    const finish = () => {
      if (recorder.state === "recording") recorder.stop();
    };
    const timer = setInterval(() => {
      analyser.getFloatTimeDomainData(samples);
      let power = 0;
      for (const sample of samples) power += sample * sample;
      const now = performance.now();
      if (Math.sqrt(power / samples.length) > 0.017) {
        voiced++;
        lastVoice = now;
      }
      if (
        (voiced >= 3 && now - lastVoice > 1050) ||
        now - start > 22000 ||
        (voiced < 3 && now - start > 9000)
      )
        finish();
    }, 70);
    function cleanup() {
      clearInterval(timer);
      input.disconnect();
      analyser.disconnect();
      signal.removeEventListener("abort", finish);
      controls.finish = null;
    }
    controls.finish = finish;
    signal.addEventListener("abort", finish, { once: true });
    recorder.ondataavailable = (e) => chunks.push(e.data);
    recorder.onerror = () => {
      cleanup();
      reject(Error("record"));
    };
    recorder.onstop = () => {
      cleanup();
      if (signal.aborted || voiced < 2) {
        reject(Error("silence"));
        return;
      }
      if (location.hostname === "heydhafra.com") {
        cloudClip(new Blob(chunks, {type:recorder.mimeType})).then(resolve, reject);
        return;
      }
      const reader = new FileReader();
      reader.onerror = () => reject(Error("record"));
      reader.onload = () =>
        resolve({
          audio: reader.result.split(",")[1],
          format: recorder.mimeType.split(";")[0].split("/")[1],
        });
      reader.readAsDataURL(new Blob(chunks, { type: recorder.mimeType }));
    };
    try {
      recorder.start();
    } catch (error) {
      cleanup();
      reject(error);
    }
  });
}

export function useVoice({ ar, onDraft, onTurn, t }) {
  const current = useRef(null);
  const context = useRef(null);
  const cache = useRef(new Map());
  const callback = useRef(onTurn);
  callback.current = onTurn;
  const [phase, setPhase] = useState("");
  const [spoken, setSpoken] = useState("");
  const [error, setError] = useState("");
  const [live, setLive] = useState(false);

  function stop() {
    const task = current.current;
    current.current = null;
    task?.controller.abort();
    task?.stream?.getTracks().forEach((track) => track.stop());
    task?.source?.stop();
    setPhase("");
    setSpoken("");
    setLive(false);
  }
  useEffect(() => {
    const hidden = () => {
      if (document.hidden) stop();
    };
    document.addEventListener("visibilitychange", hidden);
    return () => {
      document.removeEventListener("visibilitychange", hidden);
      stop();
      context.current?.close();
    };
  }, []);
  async function play(task, text, arabic) {
    const key = (arabic ? "ar" : "en") + text;
    const signal = task.controller.signal;
    setPhase("loading");
    setSpoken(text);
    let buffer = cache.current.get(key);
    if (!buffer) {
      const res = await post("voice", { text, ar: arabic }, signal);
      buffer = await context.current.decodeAudioData(await res.arrayBuffer());
      if (cache.current.size >= 5)
        cache.current.delete(cache.current.keys().next().value);
      cache.current.set(key, buffer);
    }
    signal.throwIfAborted();
    const source = context.current.createBufferSource();
    task.source = source;
    source.buffer = buffer;
    source.connect(context.current.destination);
    setPhase("playing");
    await new Promise((resolve) => {
      source.onended = resolve;
      source.start();
    });
    task.source = null;
    if (!signal.aborted) setSpoken("");
  }
  async function start(mode, text, arabic = ar) {
    if (mode === "read" && spoken === text) {
      stop();
      return;
    }
    if (mode === "dictate" && current.current?.finish) {
      current.current.finish();
      return;
    }
    stop();
    setError("");
    const task = { controller: new AbortController() };
    const signal = task.controller.signal;
    current.current = task;
    setLive(mode === "live");
    try {
      context.current ??= new AudioContext();
      await context.current.resume();
      signal.throwIfAborted();
      if (mode === "read") {
        await play(task, text, arabic);
        return;
      }
      setPhase("permission");
      task.stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true },
      });
      if (signal.aborted) {
        task.stream.getTracks().forEach((track) => track.stop());
        return;
      }
      while (!signal.aborted) {
        setPhase("listening");
        const clip = await record(task.stream, context.current, signal, task);
        signal.throwIfAborted();
        setPhase("processing");
        const result = await (
          await post("transcribe", { ...clip, ar }, signal)
        ).json();
        signal.throwIfAborted();
        if (!result.text) throw Error("silence");
        if (mode === "dictate") {
          onDraft(result.text);
          return;
        }
        const reply = await callback.current(result.text);
        if (!reply || signal.aborted) break;
        await play(task, reply, ar);
      }
    } catch (e) {
      if (signal.aborted) return;
      if (e.message === "limit")
        setError(
          t(
            "Voice limit reached. Try again later.",
            "تم بلوغ حد الصوت. حاول لاحقاً.",
          ),
        );
      else if (e.message === "silence")
        setError(
          t(
            "I didn’t catch that. Tap to try again.",
            "لم أسمعك بوضوح. حاول مرة أخرى.",
          ),
        );
      else if (
        ["NotAllowedError", "NotFoundError", "NotReadableError"].includes(
          e.name,
        )
      )
        setError(
          t(
            "Check microphone access and try again.",
            "تحقق من إذن الميكروفون.",
          ),
        );
      else
        setError(
          t(
            "Voice unavailable. Try again or type a message.",
            "الصوت غير متاح، حاول مجدداً أو اكتب رسالتك.",
          ),
        );
    } finally {
      if (current.current === task) stop();
    }
  }
  return { phase, live, spoken, error, clear: () => setError(""), start, stop };
}
