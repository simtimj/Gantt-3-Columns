package io.github.simtimj.gauntwatch;

import android.content.Context;
import android.content.SharedPreferences;
import android.os.SystemClock;
import android.os.VibrationEffect;
import android.os.Vibrator;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;

/* Shared by the timer screen, the quick-add screen, the Tile and the end-of-block buzz (2026-12-19, NOTES "Watch timer
   remote"): the function call with the paired key, and the last timer view kept on the watch (prefs "timer"). */
final class Api {
    static final String FN = "https://us-west1-gantt-2ee94.cloudfunctions.net/cal";

    static final class Unpaired extends Exception { Unpaired() { super("Pair again"); } }

    private Api() { }

    static SharedPreferences prefs(Context c) { return c.getSharedPreferences("gaunt", Context.MODE_PRIVATE); }
    static String key(Context c) { return prefs(c).getString("key", ""); }

    // POST JSON to the function; adds "_status" to the answer.
    static JSONObject post(JSONObject body, String key) throws Exception {
        HttpURLConnection c = (HttpURLConnection) new URL(FN).openConnection();
        c.setConnectTimeout(8000); c.setReadTimeout(20000);
        c.setRequestMethod("POST"); c.setDoOutput(true);
        c.setRequestProperty("Content-Type", "application/json");
        if (!key.isEmpty()) c.setRequestProperty("X-Gaunt-Watch", key);
        try (OutputStream o = c.getOutputStream()) { o.write(body.toString().getBytes(StandardCharsets.UTF_8)); }
        int code = c.getResponseCode();
        InputStream in = code >= 400 ? c.getErrorStream() : c.getInputStream();
        ByteArrayOutputStream buf = new ByteArrayOutputStream();
        if (in != null) { byte[] b = new byte[4096]; int n; while ((n = in.read(b)) > 0) buf.write(b, 0, n); in.close(); }
        JSONObject r;
        try { r = new JSONObject(buf.toString("UTF-8")); } catch (Exception e) { r = new JSONObject().put("ok", false).put("e", "Server error " + code); }
        r.put("_status", code);
        return r;
    }

    /* The timer view (op == null) or one action ({do: …}); answers the new view and keeps it on the watch.
       Throws Unpaired (key dropped) on 401, an Exception with the server's words when it refused, IOException offline. */
    static JSONObject timer(Context c, JSONObject op) throws Exception {
        JSONObject body = op == null ? new JSONObject().put("fn", "watchTimer") : new JSONObject(op.toString()).put("fn", "watchTimerDo");
        JSONObject r = post(body, key(c));
        if (r.optInt("_status") == 401) { prefs(c).edit().remove("key").apply(); throw new Unpaired(); }
        if (!r.optBoolean("ok")) throw new IllegalStateException(r.optString("e", "Didn’t work"));
        JSONObject v = r.getJSONObject("r");
        keep(c, v);
        return v;
    }

    // Last view + when it came (elapsedRealtime, so the running time keeps counting on the watch's own clock).
    static void keep(Context c, JSONObject v) {
        prefs(c).edit().putString("timer", v.toString()).putLong("timerAt", SystemClock.elapsedRealtime()).putLong("timerWall", System.currentTimeMillis()).apply();
        EndBuzz.plan(c, v);
    }
    static JSONObject kept(Context c) {
        try { return new JSONObject(prefs(c).getString("timer", "{}")); } catch (Exception e) { return new JSONObject(); }
    }
    // Running time now (ms) for a view fetched at `at` (elapsedRealtime).
    static long runMs(JSONObject run, long at) { return run == null ? 0 : run.optLong("ms") + Math.max(0, SystemClock.elapsedRealtime() - at); }

    static String clock(long ms) {
        long s = ms / 1000, h = s / 3600, m = (s / 60) % 60; s %= 60;
        return h > 0 ? h + ":" + (m < 10 ? "0" : "") + m + ":" + (s < 10 ? "0" : "") + s : m + ":" + (s < 10 ? "0" : "") + s;
    }

    // Actions that couldn't go (no connection), oldest first; sent before the next read.
    static JSONArray waiting(Context c) { try { return new JSONArray(prefs(c).getString("timerQ", "[]")); } catch (Exception e) { return new JSONArray(); } }
    static void waitPut(Context c, JSONObject op) { JSONArray q = waiting(c); q.put(op); prefs(c).edit().putString("timerQ", q.toString()).apply(); }
    static void waitDrop(Context c) { JSONArray q = waiting(c), out = new JSONArray(); for (int i = 1; i < q.length(); i++) out.put(q.opt(i)); prefs(c).edit().putString("timerQ", out.toString()).apply(); }

    static void buzz(Context c, long[] pattern) {
        try {
            Vibrator v = (Vibrator) c.getSystemService(Context.VIBRATOR_SERVICE);
            if (v == null) return;
            if (pattern.length == 1) v.vibrate(VibrationEffect.createOneShot(pattern[0], VibrationEffect.DEFAULT_AMPLITUDE));
            else v.vibrate(VibrationEffect.createWaveform(pattern, -1));
        } catch (Exception ignored) { }
    }
}
