package io.github.simtimj.gauntwatch;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.graphics.Typeface;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.speech.RecognizerIntent;
import android.text.InputType;
import android.view.Gravity;
import android.view.View;
import android.widget.Button;
import android.widget.EditText;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/* Gaunt watch quick-add (2026-12-08; plan: docs/notes/2026-12.md "Watch quick-add route", built: "Watch app").
   Open (double-press the Home key once it's assigned) → it listens at once → what you say goes to the Gaunt Cloud
   Function (watchAdd: Gaunt AI, yellow unless you say an urgency) → "Added ✓" + buzz, Undo for 5 s, Again.
   First run: type the 6-digit code from Gaunt (Voice add → ⌚ Pair a watch). Offline: the words wait and go next time. */
public class MainActivity extends Activity {
    private static final String FN = "https://us-west1-gantt-2ee94.cloudfunctions.net/cal";
    private static final int SPEAK = 1;
    private final ExecutorService net = Executors.newSingleThreadExecutor();
    private final Handler ui = new Handler(Looper.getMainLooper());
    private SharedPreferences prefs;
    private TextView state, text;
    private Button main, undo, second;
    private EditText codeBox;
    private String lastId = "";
    private Runnable hideUndo;

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        prefs = getSharedPreferences("gaunt", MODE_PRIVATE);
        buildUi();
        if (key().isEmpty()) showPair(""); else start();
    }

    @Override protected void onNewIntent(Intent i) { super.onNewIntent(i); if (!key().isEmpty()) start(); }

    private String key() { return prefs.getString("key", ""); }

    private void buildUi() {
        ScrollView sv = new ScrollView(this);
        LinearLayout col = new LinearLayout(this);
        col.setOrientation(LinearLayout.VERTICAL);
        col.setGravity(Gravity.CENTER_HORIZONTAL);
        int pad = dp(18);
        col.setPadding(pad, dp(28), pad, dp(36));
        state = label(14, Color.parseColor("#9AA0A6"), false);
        text = label(20, Color.WHITE, true);
        codeBox = new EditText(this);
        codeBox.setInputType(InputType.TYPE_CLASS_NUMBER);
        codeBox.setHint("6-digit code");
        codeBox.setGravity(Gravity.CENTER);
        codeBox.setTextSize(22);
        main = button("🎤 Speak", true);
        undo = button("↩ Undo", false);
        second = button("Pair again", false);
        col.addView(state); col.addView(text); col.addView(codeBox); col.addView(main); col.addView(undo); col.addView(second);
        sv.addView(col);
        setContentView(sv);
        undo.setOnClickListener(v -> doUndo());
    }

    private TextView label(int sp, int color, boolean bold) {
        TextView t = new TextView(this);
        t.setTextSize(sp); t.setTextColor(color); t.setGravity(Gravity.CENTER);
        if (bold) t.setTypeface(Typeface.DEFAULT_BOLD);
        t.setPadding(0, dp(4), 0, dp(6));
        return t;
    }

    private Button button(String s, boolean primary) {
        Button btn = new Button(this);
        btn.setText(s); btn.setAllCaps(false); btn.setTextSize(16);
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, dp(52));
        lp.topMargin = dp(6);
        btn.setLayoutParams(lp);
        if (primary) { btn.setBackgroundColor(Color.parseColor("#1A73E8")); btn.setTextColor(Color.WHITE); }
        return btn;
    }

    private int dp(int v) { return Math.round(v * getResources().getDisplayMetrics().density); }

    private void show(String st, String tx, int color) { state.setText(st); text.setText(tx); text.setTextColor(color); }

    // ---- pairing
    private void showPair(String msg) {
        show(msg.isEmpty() ? "Pair with Gaunt" : msg, "In Gaunt: Voice add → ⌚ Pair a watch, then type the code here", Color.WHITE);
        codeBox.setVisibility(View.VISIBLE); codeBox.setText("");
        main.setText("Pair"); main.setVisibility(View.VISIBLE);
        main.setOnClickListener(v -> pair(codeBox.getText().toString()));
        undo.setVisibility(View.GONE); second.setVisibility(View.GONE);
    }

    private void pair(String code) {
        show("Pairing…", "", Color.WHITE);
        net.execute(() -> {
            try {
                JSONObject body = new JSONObject().put("fn", "watchPair").put("code", code.replaceAll("\\D", "")).put("name", Build.MODEL);
                JSONObject r = post(body, "");
                if (!r.optBoolean("ok")) { String e = r.optString("e", "Couldn’t pair"); ui.post(() -> showPair(e)); return; }
                prefs.edit().putString("key", r.getJSONObject("r").getString("key")).apply();
                ui.post(() -> { buzz(); codeBox.setVisibility(View.GONE); start(); });
            } catch (Exception e) { ui.post(() -> showPair("No connection — try again")); }
        });
    }

    // ---- speak → add
    private void start() {
        codeBox.setVisibility(View.GONE);
        second.setVisibility(View.GONE);
        JSONArray q = queue();
        if (q.length() > 0) { send(q.optString(0), true); return; }
        listen();
    }

    private void listen() {
        undo.setVisibility(View.GONE);
        main.setText("🎤 Speak"); main.setVisibility(View.VISIBLE); main.setOnClickListener(v -> listen());
        show("Listening…", "", Color.WHITE);
        Intent i = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
        i.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
        i.putExtra(RecognizerIntent.EXTRA_LANGUAGE, "en-US");
        i.putExtra(RecognizerIntent.EXTRA_PROMPT, "What to add?");
        try { startActivityForResult(i, SPEAK); }
        catch (ActivityNotFoundException e) { show("No speech on this watch", "Install or turn on Google / Samsung voice input", Color.parseColor("#FDD663")); }
    }

    @Override protected void onActivityResult(int req, int res, Intent data) {
        super.onActivityResult(req, res, data);
        if (req != SPEAK) return;
        ArrayList<String> got = data == null ? null : data.getStringArrayListExtra(RecognizerIntent.EXTRA_RESULTS);
        if (res != RESULT_OK || got == null || got.isEmpty() || got.get(0).trim().isEmpty()) { show("Didn’t catch that", "Tap 🎤 Speak", Color.parseColor("#FDD663")); return; }
        send(got.get(0).trim(), false);
    }

    // Offline queue (C5, 12/8): every add that couldn't go waits here (oldest first), sent one by one on the next open.
    private JSONArray queue() {
        try { JSONArray q = new JSONArray(prefs.getString("queue", "[]")); String old = prefs.getString("pending", ""); if (!old.isEmpty()) { q.put(old); prefs.edit().remove("pending").putString("queue", q.toString()).apply(); } return q; }
        catch (Exception e) { return new JSONArray(); }
    }
    private void queuePut(String words) { JSONArray q = queue(); q.put(words); prefs.edit().putString("queue", q.toString()).apply(); }
    private void queueDrop() { JSONArray q = queue(), out = new JSONArray(); for (int i = 1; i < q.length(); i++) out.put(q.optString(i)); prefs.edit().putString("queue", out.toString()).apply(); }

    private void send(String words, boolean fromQueue) {
        show("Adding…", words, Color.WHITE);
        main.setVisibility(View.GONE); undo.setVisibility(View.GONE);
        final String id = Long.toString(System.currentTimeMillis(), 36);
        net.execute(() -> {
            try {
                JSONObject r = post(new JSONObject().put("fn", "watchAdd").put("text", words).put("id", id), key());
                if (r.optInt("_status") == 401) { if (!fromQueue) queuePut(words); prefs.edit().remove("key").apply(); ui.post(() -> showPair("Pair again — your words are kept")); return; }
                if (fromQueue) queueDrop();
                if (!r.optBoolean("ok")) { String e = r.optString("e", "Couldn’t add"); ui.post(() -> done("Couldn’t add", e, false)); return; }
                JSONObject o = r.getJSONObject("r");
                lastId = o.optString("id", "");
                boolean ask = o.optBoolean("clarify") || o.optInt("n") == 0;
                String reply = o.optString("reply", "").replaceAll("(?m)^✓ ", "");
                final int left = queue().length();
                ui.post(() -> { done(ask ? "Say it again?" : "Added ✓", reply + (left > 0 ? "\n(" + left + " more waiting)" : ""), !ask);
                    if (left > 0) ui.postDelayed(() -> send(queue().optString(0), true), 1500); });
            } catch (Exception e) {
                if (!fromQueue) queuePut(words);
                final int n = queue().length();
                ui.post(() -> done("No connection", n + " waiting — they go next time you open this, or tap 🎤", false));
            }
        });
    }

    private void done(String st, String tx, boolean ok) {
        show(st, tx, ok ? Color.parseColor("#81C995") : Color.parseColor("#FDD663"));
        main.setText("🎤 Again"); main.setVisibility(View.VISIBLE); main.setOnClickListener(v -> listen());
        if (ok) {
            buzz();
            undo.setVisibility(View.VISIBLE);
            if (hideUndo != null) ui.removeCallbacks(hideUndo);
            hideUndo = () -> undo.setVisibility(View.GONE);
            ui.postDelayed(hideUndo, 5000);
        }
    }

    private void doUndo() {
        final String id = lastId; if (id.isEmpty()) return;
        undo.setVisibility(View.GONE); show("Undoing…", "", Color.WHITE);
        net.execute(() -> {
            try {
                JSONObject r = post(new JSONObject().put("fn", "watchUndo").put("id", id), key());
                String msg = r.optBoolean("ok") ? "Undone" : r.optString("e", "Couldn’t undo");
                ui.post(() -> show(msg, "", Color.WHITE));
            } catch (Exception e) { ui.post(() -> show("No connection", "Remove it in Gaunt", Color.parseColor("#FDD663"))); }
        });
    }

    private void buzz() {
        try {
            Vibrator v = (Vibrator) getSystemService(VIBRATOR_SERVICE);
            if (v != null) v.vibrate(VibrationEffect.createOneShot(60, VibrationEffect.DEFAULT_AMPLITUDE));
        } catch (Exception ignored) { }
    }

    // POST JSON to the function; adds "_status" to the answer.
    private JSONObject post(JSONObject body, String key) throws Exception {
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
}
