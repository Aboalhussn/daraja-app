package com.aboalhussn.daraja;

import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.speech.tts.Voice;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Set;

/** Reads text aloud. Every call waits until the phone's speech engine is ready. All work runs on the main thread. */
@CapacitorPlugin(name = "Voice")
public class VoicePlugin extends Plugin {

    private static final long START_LIMIT_MS = 12000;
    private final Handler main = new Handler(Looper.getMainLooper());
    private final List<Runnable> waiting = new ArrayList<>();
    private TextToSpeech tts;
    private boolean ready = false;
    private boolean failed = false;
    private int count = 0;
    private String currentId;
    private PluginCall current;

    @Override
    public void load() {
        main.post(this::start);
    }

    private void start() {
        failed = false;
        ready = false;
        tts = new TextToSpeech(getContext(), status -> main.post(() -> settle(status == TextToSpeech.SUCCESS)));
        tts.setOnUtteranceProgressListener(
            new UtteranceProgressListener() {
                @Override
                public void onStart(String id) {}

                @Override
                public void onDone(String id) {
                    main.post(() -> finish(id, "done"));
                }

                @Override
                public void onError(String id) {
                    main.post(() -> finish(id, "error"));
                }

                @Override
                public void onStop(String id, boolean interrupted) {
                    main.post(() -> finish(id, "stopped"));
                }
            }
        );
        main.postDelayed(
            () -> {
                if (!ready && !failed) settle(false);
            },
            START_LIMIT_MS
        );
    }

    private void settle(boolean ok) {
        ready = ok;
        failed = !ok;
        List<Runnable> list = new ArrayList<>(waiting);
        waiting.clear();
        for (Runnable r : list) r.run();
    }

    private void whenReady(PluginCall call, Runnable work) {
        main.post(() -> {
            Runnable guarded = () -> {
                if (!ready) {
                    call.reject("Speech is not available");
                    return;
                }
                try {
                    work.run();
                } catch (Exception e) {
                    call.reject("Speech failed: " + e.getMessage());
                }
            };
            if (ready) {
                guarded.run();
            } else {
                waiting.add(guarded);
                if (failed || tts == null) {
                    if (tts != null) tts.shutdown();
                    start();
                }
            }
        });
    }

    private void finish(String id, String how) {
        if (current == null || !id.equals(currentId)) return;
        PluginCall call = current;
        current = null;
        currentId = null;
        if ("error".equals(how)) {
            call.reject("Speech failed");
        } else {
            JSObject result = new JSObject();
            result.put("finished", "done".equals(how));
            call.resolve(result);
        }
    }

    @PluginMethod
    public void voices(PluginCall call) {
        whenReady(call, () -> {
            JSArray list = new JSArray();
            Set<Voice> all = tts.getVoices();
            if (all != null) {
                for (Voice v : all) {
                    if (v == null || v.getLocale() == null || v.getFeatures() == null) continue;
                    if (v.getFeatures().contains(TextToSpeech.Engine.KEY_FEATURE_NOT_INSTALLED)) continue;
                    JSObject o = new JSObject();
                    o.put("name", v.getName());
                    o.put("lang", v.getLocale().toLanguageTag());
                    o.put("local", !v.isNetworkConnectionRequired());
                    list.put(o);
                }
            }
            JSObject result = new JSObject();
            result.put("voices", list);
            call.resolve(result);
        });
    }

    @PluginMethod
    public void speak(PluginCall call) {
        whenReady(call, () -> {
            if (currentId != null) finish(currentId, "stopped");
            tts.setLanguage(Locale.forLanguageTag(call.getString("lang", "en-GB")));
            String name = call.getString("voice", "");
            Set<Voice> all = tts.getVoices();
            if (all != null && name != null && !name.isEmpty()) {
                for (Voice v : all) {
                    if (v != null && name.equals(v.getName())) {
                        tts.setVoice(v);
                        break;
                    }
                }
            }
            tts.setSpeechRate(call.getFloat("rate", 1f));
            tts.setPitch(call.getFloat("pitch", 1f));
            String id = "d" + (++count);
            currentId = id;
            current = call;
            if (tts.speak(call.getString("text", ""), TextToSpeech.QUEUE_FLUSH, new Bundle(), id) != TextToSpeech.SUCCESS) {
                finish(id, "error");
                ready = false;
                failed = true;
            }
        });
    }

    @PluginMethod
    public void stop(PluginCall call) {
        main.post(() -> {
            if (tts != null && ready) tts.stop();
            if (currentId != null) finish(currentId, "stopped");
            call.resolve();
        });
    }

    @Override
    protected void handleOnDestroy() {
        if (tts != null) {
            tts.stop();
            tts.shutdown();
            tts = null;
        }
        ready = false;
    }
}
