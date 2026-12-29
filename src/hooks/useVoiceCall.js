"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { WS_URL } from "@/lib/api";

const downsampleTo16kHzPCM = (inputBuffer, inputSampleRate) => {
  const targetRate = 16000;
  if (inputSampleRate === targetRate) {
    const pcm = new Int16Array(inputBuffer.length);
    for (let i = 0; i < inputBuffer.length; i++) {
      const s = Math.max(-1, Math.min(1, inputBuffer[i]));
      pcm[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
    }
    return pcm;
  }

  const ratio = inputSampleRate / targetRate;
  const newLength = Math.round(inputBuffer.length / ratio);
  const result = new Int16Array(newLength);
  let offsetResult = 0;
  let offsetBuffer = 0;

  while (offsetResult < result.length) {
    const nextOffsetBuffer = Math.round((offsetResult + 1) * ratio);
    let accum = 0;
    let count = 0;
    for (
      let i = offsetBuffer;
      i < nextOffsetBuffer && i < inputBuffer.length;
      i++
    ) {
      accum += inputBuffer[i];
      count++;
    }
    const sample = count > 0 ? accum / count : 0;
    const clamped = Math.max(-1, Math.min(1, sample));
    result[offsetResult] = clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff;
    offsetResult++;
    offsetBuffer = nextOffsetBuffer;
  }
  return result;
};

const computeRmsEnergy = (samples) => {
  let sum = 0;
  for (let i = 0; i < samples.length; i++) {
    sum += samples[i] * samples[i];
  }
  return Math.sqrt(sum / samples.length);
};

export function useVoiceCall({ onOrderUpdated, onCallCompleted } = {}) {
  const [status, setStatus] = useState("idle");
  const [thinkingStage, setThinkingStage] = useState("");
  const [callId, setCallId] = useState(null);
  const [transcript, setTranscript] = useState([]);
  const [partialText, setPartialText] = useState("");
  const [handoff, setHandoff] = useState(null);
  const [error, setError] = useState(null);
  const [micActive, setMicActive] = useState(false);
  const [completedRecord, setCompletedRecord] = useState(null);

  const wsRef = useRef(null);
  const streamRef = useRef(null);
  const audioCtxRef = useRef(null);
  const processorRef = useRef(null);
  const playbackAudioRef = useRef(null);
  const statusRef = useRef("idle");
  const speechFramesRef = useRef(0);
  const speakingStartedAtRef = useRef(0);
  const callAttemptRef = useRef(0);
  const endTimeoutRef = useRef(null);
  const onOrderUpdatedRef = useRef(onOrderUpdated);
  const onCallCompletedRef = useRef(onCallCompleted);

  useEffect(() => {
    statusRef.current = status;
  }, [status]);

  useEffect(() => {
    onOrderUpdatedRef.current = onOrderUpdated;
    onCallCompletedRef.current = onCallCompleted;
  }, [onOrderUpdated, onCallCompleted]);

  const stopPlayback = useCallback(() => {
    if (playbackAudioRef.current) {
      playbackAudioRef.current.pause();
      playbackAudioRef.current.currentTime = 0;
      playbackAudioRef.current = null;
    }
  }, []);

  const stopMicrophone = useCallback(() => {
    if (processorRef.current) {
      processorRef.current.disconnect();
      processorRef.current.onaudioprocess = null;
      processorRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    speechFramesRef.current = 0;
    setMicActive(false);
  }, []);

  const cleanup = useCallback(() => {
    callAttemptRef.current += 1;
    if (endTimeoutRef.current) {
      clearTimeout(endTimeoutRef.current);
      endTimeoutRef.current = null;
    }
    stopPlayback();
    stopMicrophone();
    if (wsRef.current) {
      const ws = wsRef.current;
      wsRef.current = null;
      if (
        ws.readyState === WebSocket.OPEN ||
        ws.readyState === WebSocket.CONNECTING
      ) {
        ws.close();
      }
    }
  }, [stopMicrophone, stopPlayback]);

  useEffect(() => {
    return () => cleanup();
  }, [cleanup]);

  const playFillerAudio = useCallback(
    (audioBase64, mimeType = "audio/wav") => {
      // Only play filler if no main audio is already playing
      if (playbackAudioRef.current) return;
      const audio = new Audio(`data:${mimeType};base64,${audioBase64}`);
      playbackAudioRef.current = audio;
      audio.onended = () => {
        if (playbackAudioRef.current === audio) {
          playbackAudioRef.current = null;
        }
        // Do NOT emit playback.done — wait for the real reply!
      };
      audio.onerror = () => {
        if (playbackAudioRef.current === audio) {
          playbackAudioRef.current = null;
        }
      };
      audio.play().catch(() => {});
    },
    []
  );

  const playBase64Audio = useCallback(
    (audioBase64, mimeType = "audio/wav") => {
      stopPlayback();
      const audio = new Audio(`data:${mimeType};base64,${audioBase64}`);
      playbackAudioRef.current = audio;
      speakingStartedAtRef.current = Date.now();
      speechFramesRef.current = 0;

      audio.onended = () => {
        if (playbackAudioRef.current === audio) {
          playbackAudioRef.current = null;
        }
        if (wsRef.current?.readyState === WebSocket.OPEN) {
          wsRef.current.send(JSON.stringify({ type: "playback.done" }));
        }
      };

      audio.onerror = () => {
        playbackAudioRef.current = null;
        if (wsRef.current?.readyState === WebSocket.OPEN) {
          wsRef.current.send(JSON.stringify({ type: "playback.done" }));
        }
      };

      audio.play().catch((err) => {
        setError(
          `Browser blocked audio playback (${err.message}). Click anywhere on the page and try again.`
        );
        if (wsRef.current?.readyState === WebSocket.OPEN) {
          wsRef.current.send(JSON.stringify({ type: "playback.done" }));
        }
      });
    },
    [stopPlayback]
  );

  const startMicrophone = useCallback(async () => {
    if (!navigator?.mediaDevices?.getUserMedia) {
      setError(
        "Microphone API is unavailable in this browser. Use Chrome on localhost/HTTPS — or type messages below to test."
      );
      return false;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
      streamRef.current = stream;

      const audioCtx = new AudioContext();
      audioCtxRef.current = audioCtx;
      const source = audioCtx.createMediaStreamSource(stream);
      const processor = audioCtx.createScriptProcessor(4096, 1, 1);
      processorRef.current = processor;

      processor.onaudioprocess = (event) => {
        const ws = wsRef.current;
        if (!ws || ws.readyState !== WebSocket.OPEN) return;

        const input = event.inputBuffer.getChannelData(0);
        const rms = computeRmsEnergy(input);

        // Ignore light background noise and speaker echo:
        // - wait 700ms after playback begins (startup echo guard)
        // - require sustained loud speech (rms > 0.095 for 4 consecutive frames)
        const msSinceSpeaking = Date.now() - speakingStartedAtRef.current;
        if (statusRef.current === "speaking" && msSinceSpeaking > 700) {
          if (rms > 0.095) {
            speechFramesRef.current += 1;
            if (speechFramesRef.current >= 4) {
              speechFramesRef.current = 0;
              stopPlayback();
              ws.send(JSON.stringify({ type: "barge_in" }));
            }
          } else {
            speechFramesRef.current = 0;
          }
        } else {
          speechFramesRef.current = 0;
        }

        const pcm = downsampleTo16kHzPCM(input, audioCtx.sampleRate);
        ws.send(pcm.buffer);
      };

      source.connect(processor);
      processor.connect(audioCtx.destination);
      setMicActive(true);
      return true;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Microphone permission denied.";
      setError(
        `Microphone unavailable: ${message}. Allow mic access in your browser bar, or type messages below to continue testing.`
      );
      return false;
    }
  }, [stopPlayback]);

  const startCall = useCallback(
    async (initialSettings) => {
      cleanup();
      const attemptId = callAttemptRef.current;
      setError(null);
      setTranscript([]);
      setPartialText("");
      setHandoff(null);
      setCompletedRecord(null);
      setCallId(null);
      setStatus("connecting");

      await startMicrophone();

      // Guard against ghost call if user clicked End Call while granting mic permission
      if (callAttemptRef.current !== attemptId) {
        stopMicrophone();
        return;
      }

      try {
        const ws = new WebSocket(WS_URL);
        ws.binaryType = "arraybuffer";
        wsRef.current = ws;

        ws.onopen = () => {
          ws.send(
            JSON.stringify({
              type: "call.start",
              settings: {
                speed: initialSettings.speed,
                tone: initialSettings.tone,
                voiceId: initialSettings.voiceId,
                language: initialSettings.language,
                replyLength: initialSettings.replyLength,
                customInstructions: initialSettings.customInstructions,
              },
            })
          );
        };

        ws.onmessage = (event) => {
          try {
            const msg = JSON.parse(event.data);

            switch (msg.type) {
              case "call.started":
                setCallId(msg.callId || null);
                break;
              case "call.status":
                setStatus(msg.status);
                if (msg.status !== "thinking") {
                  setThinkingStage("");
                }
                break;
              case "call.stage":
                setThinkingStage(msg.stage || "");
                break;
              case "assistant.filler_audio":
                if (msg.audioBase64) {
                  playFillerAudio(msg.audioBase64, msg.mimeType || "audio/wav");
                }
                break;
              case "transcript.partial":
                setPartialText(msg.text || "");
                break;
              case "transcript.entry":
                setPartialText("");
                setTranscript((prev) => [...prev, msg.entry]);
                break;
              case "assistant.audio":
                if (msg.audioBase64) {
                  playBase64Audio(msg.audioBase64, msg.mimeType || "audio/wav");
                }
                break;
              case "assistant.stop_audio":
                stopPlayback();
                break;
              case "order.updated":
                onOrderUpdatedRef.current?.(msg.orderId, msg.status);
                break;
              case "handoff.created":
                setThinkingStage("");
                setHandoff(msg.handoff);
                break;
              case "call.completed":
                if (endTimeoutRef.current) {
                  clearTimeout(endTimeoutRef.current);
                  endTimeoutRef.current = null;
                }
                setThinkingStage("");
                setStatus("ended");
                stopMicrophone();
                if (msg.record) {
                  setCompletedRecord(msg.record);
                  onCallCompletedRef.current?.(msg.record);
                }
                break;
              case "settings.applied":
                break;
              case "error":
                setError(msg.message || "A voice provider error occurred.");
                break;
              default:
                break;
            }
          } catch {
            // ignore malformed JSON
          }
        };

        ws.onerror = () => {
          setError(
            `Cannot connect to voice backend (${WS_URL}). Make sure the Express server is running.`
          );
          setStatus("ended");
          stopMicrophone();
        };

        ws.onclose = () => {
          if (statusRef.current !== "ended" && statusRef.current !== "idle") {
            setStatus("ended");
          }
          stopMicrophone();
        };
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to start WebSocket."
        );
        setStatus("idle");
        stopMicrophone();
      }
    },
    [cleanup, playBase64Audio, playFillerAudio, startMicrophone, stopMicrophone, stopPlayback]
  );

  const endCall = useCallback(() => {
    callAttemptRef.current += 1;
    stopPlayback();
    stopMicrophone();
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: "call.end" }));
      setStatus("thinking");
      if (endTimeoutRef.current) clearTimeout(endTimeoutRef.current);
      endTimeoutRef.current = setTimeout(() => {
        if (statusRef.current === "thinking") {
          if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
            wsRef.current.close();
          }
          setStatus("ended");
        }
      }, 12000);
    } else {
      setStatus("ended");
    }
  }, [stopMicrophone, stopPlayback]);

  const sendTextTurn = useCallback(
    (text) => {
      const trimmed = text.trim();
      if (!trimmed) return;
      if (wsRef.current?.readyState === WebSocket.OPEN) {
        stopPlayback();
        wsRef.current.send(JSON.stringify({ type: "user.text", text: trimmed }));
      } else {
        setError("Start a call first before sending a message.");
      }
    },
    [stopPlayback]
  );

  const sendLiveSettings = useCallback((settings) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(
        JSON.stringify({
          type: "settings.update",
          settings: {
            speed: settings.speed,
            tone: settings.tone,
            voiceId: settings.voiceId,
            language: settings.language,
            replyLength: settings.replyLength,
            customInstructions: settings.customInstructions,
          },
        })
      );
    }
  }, []);

  const clearCompletedRecord = useCallback(() => {
    setCompletedRecord(null);
  }, []);

  const isCallActive =
    status === "connecting" ||
    status === "listening" ||
    status === "thinking" ||
    status === "speaking";

  return {
    status,
    thinkingStage,
    callId,
    transcript,
    partialText,
    handoff,
    error,
    setError,
    micActive,
    isCallActive,
    completedRecord,
    clearCompletedRecord,
    startCall,
    endCall,
    sendTextTurn,
    sendLiveSettings,
  };
}
