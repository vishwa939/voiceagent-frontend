"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { api } from "@/lib/api";
import { DEFAULT_SETTINGS, SETTINGS_STORAGE_KEY } from "@/lib/constants";
import { useVoiceCall } from "@/hooks/useVoiceCall";
import { Navbar } from "@/components/Navbar";
import { CallControls } from "@/components/CallControls";
import { HandoffCard } from "@/components/HandoffCard";
import { LiveTranscript } from "@/components/LiveTranscript";
import { VoiceControlPanel } from "@/components/VoiceControlPanel";
import { TestHelper } from "@/components/TestHelper";
import { CallRecordModal } from "@/components/CallRecordModal";

export default function LiveConsolePage() {
  const [backendOnline, setBackendOnline] = useState(null);
  const [missingProviders, setMissingProviders] = useState([]);
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [savingSettings, setSavingSettings] = useState(false);
  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [resettingOrders, setResettingOrders] = useState(false);

  const saveTimerRef = useRef(null);
  const liveSyncTimerRef = useRef(null);

  const refreshOrders = useCallback(async () => {
    try {
      const data = await api.listOrders();
      setOrders(data);
    } catch {
      // handled by health indicator
    } finally {
      setLoadingOrders(false);
    }
  }, []);

  const {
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
  } = useVoiceCall({
    onOrderUpdated: () => {
      refreshOrders();
    },
  });

  useEffect(() => {
    try {
      const cached = localStorage.getItem(SETTINGS_STORAGE_KEY);
      if (cached) {
        setSettings((prev) => ({ ...prev, ...JSON.parse(cached) }));
      }
    } catch {
      // ignore invalid cache
    }

    (async () => {
      try {
        const health = await api.health();
        setBackendOnline(true);
        setMissingProviders(health.missingProviders || []);
      } catch {
        setBackendOnline(false);
      }

      try {
        const remoteSettings = await api.getSettings();
        setSettings(remoteSettings);
        localStorage.setItem(
          SETTINGS_STORAGE_KEY,
          JSON.stringify(remoteSettings)
        );
      } catch {
        // keep defaults/local cache
      }

      await refreshOrders();
    })();
  }, [refreshOrders]);

  const handleSettingsChange = (updates) => {
    setSettings((prev) => {
      const next = { ...prev, ...updates };

      try {
        localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore storage quota errors
      }

      if (isCallActive) {
        const isContinuous =
          "speed" in updates || "customInstructions" in updates;
        if (liveSyncTimerRef.current) clearTimeout(liveSyncTimerRef.current);

        if (isContinuous) {
          // Debounce slider dragging / typing so transcript gets one clean marker
          liveSyncTimerRef.current = setTimeout(() => {
            sendLiveSettings(next);
          }, 350);
        } else {
          sendLiveSettings(next);
        }
      }

      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
      setSavingSettings(true);
      saveTimerRef.current = setTimeout(async () => {
        try {
          await api.updateSettings({
            speed: next.speed,
            tone: next.tone,
            voiceId: next.voiceId,
            language: next.language,
            replyLength: next.replyLength,
            customInstructions: next.customInstructions,
          });
        } catch {
          // ignore if backend offline
        } finally {
          setSavingSettings(false);
        }
      }, 350);

      return next;
    });
  };

  const handleResetSettings = async () => {
    if (saveTimerRef.current) {
      clearTimeout(saveTimerRef.current);
      saveTimerRef.current = null;
    }
    if (liveSyncTimerRef.current) {
      clearTimeout(liveSyncTimerRef.current);
      liveSyncTimerRef.current = null;
    }
    setSavingSettings(true);
    try {
      const reset = await api.resetSettings();
      setSettings(reset);
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(reset));
      if (isCallActive) {
        sendLiveSettings(reset);
      }
    } catch {
      setSettings(DEFAULT_SETTINGS);
      localStorage.setItem(
        SETTINGS_STORAGE_KEY,
        JSON.stringify(DEFAULT_SETTINGS)
      );
      if (isCallActive) {
        sendLiveSettings(DEFAULT_SETTINGS);
      }
    } finally {
      setSavingSettings(false);
    }
  };

  const handleResetOrders = async () => {
    setResettingOrders(true);
    try {
      const restored = await api.resetOrders();
      setOrders(restored);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to reset demo orders."
      );
    } finally {
      setResettingOrders(false);
    }
  };

  return (
    <div className="min-h-screen bg-porcelain">
      <Navbar
        backendOnline={backendOnline}
        missingProviders={missingProviders}
      />

      <main className="mx-auto max-w-[1440px] px-4 py-5 sm:px-6">
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <section className="space-y-4 lg:col-span-7 xl:col-span-8">
            <CallControls
              status={status}
              thinkingStage={thinkingStage}
              callId={callId}
              micActive={micActive}
              isCallActive={isCallActive}
              error={error}
              onDismissError={() => setError(null)}
              onStartCall={() => startCall(settings)}
              onEndCall={endCall}
            />

            {handoff && <HandoffCard handoff={handoff} />}

            <LiveTranscript
              transcript={transcript}
              partialText={partialText}
              isCallActive={isCallActive}
              onSendText={sendTextTurn}
            />
          </section>

          <aside className="space-y-4 lg:col-span-5 xl:col-span-4">
            <VoiceControlPanel
              settings={settings}
              isCallActive={isCallActive}
              saving={savingSettings}
              onChange={handleSettingsChange}
              onReset={handleResetSettings}
            />

            <TestHelper
              orders={orders}
              loading={loadingOrders}
              resetting={resettingOrders}
              isCallActive={isCallActive}
              onResetOrders={handleResetOrders}
              onRunScenario={sendTextTurn}
            />
          </aside>
        </div>
      </main>

      {completedRecord && (
        <CallRecordModal
          record={completedRecord}
          onClose={clearCompletedRecord}
        />
      )}
    </div>
  );
}
