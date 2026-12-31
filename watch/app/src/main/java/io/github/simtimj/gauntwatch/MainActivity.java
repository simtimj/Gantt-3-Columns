package io.github.simtimj.gauntwatch;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.graphics.Color;
import android.graphics.Paint;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.os.SystemClock;
import android.speech.RecognizerIntent;
import android.text.Editable;
import android.text.InputType;
import android.text.TextUtils;
import android.text.TextWatcher;
import android.view.Gravity;
import android.view.InputDevice;
import android.view.MotionEvent;
import android.view.View;
import android.view.ViewConfiguration;
import android.view.ViewGroup;
import android.view.inputmethod.EditorInfo;
import android.widget.Button;
import android.widget.EditText;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.IOException;
import java.text.SimpleDateFormat;
import java.util.ArrayList;
import java.util.Date;
import java.util.List;
import java.util.Locale;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/* Gaunt watch timer remote (2026-12-19, Julius: "I wake up, I look at my watch, I can go to the timer. I can select tasks
   or blocks… quickly start… small edits… append to an existing task… mostly through mic"; NOTES "Watch timer remote").
   One scrolling screen (turn the bezel): the running part + its block (parts: tap = switch to it, double tap = done, hold = Later / → Next block /
   Start / Delete), the input box, then Later (tap ▶ = start, hold = remove), today's routines (repeating
   comma events not loaded yet), ↻.
   Input box (12/20, Julius: "start something… make it an input… a transparent mic… left of the send button… like in my app…
   see the next blocks underneath… press start or append"; "add to calendar… unnecessary", he uses the watch assistant):
   type or 🎤 (the words land in the box), then ➤ = Start (idle) / Append to the running block, or ＋ Up next.
   12/23 (Julius: "no send button if there's already a timer running… just a plus… to append… a small single line button
   for later… I can go without the next button… the stop button… near the bottom of the active timer task list"):
   running = ＋ in the box (append), one thin "Add to Later" line under it; ✓ Next dropped (tap the ● part = next);
   ■ Stop under the parts + box (12/24: moved right of the clock). "Up next" reads "Later" (the phone merged the two lists 12/23).
   Reads / writes the same timer as the phone through the function (watchTimer / watchTimerDo, functions/timer-core.mjs). */
public class MainActivity extends Activity {
    private static final int SAY = 11, PAIR = 14;
    private static final int GREY = Color.parseColor("#9AA0A6"), GREEN = Color.parseColor("#81C995"), YELLOW = Color.parseColor("#FDD663"),
        BLUE = Color.parseColor("#1A73E8"), ORANGE = Color.parseColor("#FFA24D") /* 12/24: lighter ("it's too much") */, DARK = Color.parseColor("#303134"), RED = Color.parseColor("#8C1D18");
    private final ExecutorService net = Executors.newSingleThreadExecutor();
    private final Handler ui = new Handler(Looper.getMainLooper());
    private ScrollView sv;
    private LinearLayout col;
    private TextView status, clock;
    private LinearLayout box, boxActs;
    private EditText boxIn;
    private Button boxGo, actLater;
    private JSONObject view = new JSONObject();
    private long viewAt = 0;
    private boolean busy = false;
    private String tapId = ""; private long tapAt = 0; private Runnable oneTap = () -> { };
    private final Runnable tick = new Runnable() { @Override public void run() { paintClock(); ui.postDelayed(this, 1000); } };
    private final Runnable poll = new Runnable() { @Override public void run() { if (!busy && (boxIn == null || !boxIn.hasFocus())) load(false); ui.postDelayed(this, 30000); } }; // no redraw while typing (it would drop the keyboard)

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        sv = new ScrollView(this);
        /* 12/20 Julius: "it opens the keyboard for a second and then closes it": the input box took focus on open
           (first focusable view), then the first redraw dropped it. The scroll view holds focus instead (bezel too);
           the box only focuses on a tap. */
        sv.setFocusableInTouchMode(true);
        sv.setDescendantFocusability(ViewGroup.FOCUS_BEFORE_DESCENDANTS);
        getWindow().setSoftInputMode(android.view.WindowManager.LayoutParams.SOFT_INPUT_STATE_ALWAYS_HIDDEN);
        col = new LinearLayout(this);
        col.setOrientation(LinearLayout.VERTICAL);
        col.setGravity(Gravity.CENTER_HORIZONTAL);
        col.setPadding(dp(22), dp(30), dp(22), dp(48));
        sv.addView(col);
        setContentView(sv);
        view = Api.kept(this); viewAt = Api.prefs(this).getLong("timerAt", 0);
        if (Api.prefs(this).getLong("timerWall", 0) < System.currentTimeMillis() - 10 * 60000) view = new JSONObject(); // too old to show
        demo = getIntent().getStringExtra("demo");
        if (demo != null) { showDemo(demo); return; }
        paint("");
        if (Api.key(this).isEmpty()) pair();
        else fromTile(getIntent());
    }

    @Override protected void onNewIntent(Intent i) { super.onNewIntent(i); setIntent(i); fromTile(i); }

    // The Tile's 🎤 opens the app straight into the mic.
    private void fromTile(Intent i) {
        if (i == null || !"1".equals(i.getStringExtra("say"))) return;
        i.removeExtra("say");
        listen();
    }

    @Override protected void onResume() {
        super.onResume();
        sv.requestFocus();
        ui.post(tick);
        if (demo == null && !Api.key(this).isEmpty()) { load(false); ui.postDelayed(poll, 30000); }
    }

    /* Demo screens for the build's screenshots (12/24, Julius: "give me a screenshot of what it would look like on my watch…
       so I don't need to debug every update"): `adb shell am start … --es demo idle|run|open` draws made-up sample data,
       never calls Gaunt and never pairs. watch.yaml "screens" job runs them on a Wear OS emulator. */
    private String demo = null;

    private void showDemo(String kind) {
        try {
            long now = System.currentTimeMillis();
            JSONArray next = new JSONArray()
                .put(new JSONObject().put("bid", "d1").put("n", "email Bo, call mom, laundry").put("items", new JSONArray()
                    .put(new JSONObject().put("id", "a").put("n", "email Bo").put("s", 0))
                    .put(new JSONObject().put("id", "b").put("n", "call mom").put("s", 0))
                    .put(new JSONObject().put("id", "c").put("n", "laundry").put("s", 0))))
                .put(new JSONObject().put("bid", "d2").put("n", "groceries").put("task", true).put("items", new JSONArray()
                    .put(new JSONObject().put("id", "g").put("n", "groceries").put("s", 0))))
                .put(new JSONObject().put("bid", "").put("lid", "v").put("later", true).put("task", true).put("n", "vacuum").put("items", new JSONArray()
                    .put(new JSONObject().put("id", "v").put("n", "vacuum").put("s", 0))));
            JSONArray rs = new JSONArray().put(new JSONObject().put("tag", "t").put("n", "[] coffee, [] meds, [] yoga").put("at", now + 3 * 3600e3).put("end", 0));
            JSONArray td = new JSONArray().put(new JSONObject().put("id", "e1").put("n", "pay rent").put("ad", true).put("at", 0))
                .put(new JSONObject().put("id", "e2").put("n", "dentist").put("ad", false).put("at", now + 2 * 3600e3))
                .put(new JSONObject().put("id", "e3").put("n", "walk").put("ad", false).put("at", now + 5 * 3600e3));
            JSONObject v = new JSONObject().put("now", now).put("next", next).put("routines", rs).put("today", td);
            if (kind.equals("run")) v.put("run", new JSONObject().put("id", "y").put("n", "yoga").put("ms", 754000).put("since", now - 754000)
                .put("bid", "k").put("bn", "coffee, meds, yoga, stretch").put("end", 0).put("items", new JSONArray()
                    .put(new JSONObject().put("id", "w").put("n", "coffee").put("s", 1))
                    .put(new JSONObject().put("id", "x").put("n", "meds").put("s", 2))
                    .put(new JSONObject().put("id", "y").put("n", "yoga").put("s", 3))
                    .put(new JSONObject().put("id", "z").put("n", "stretch").put("s", 0))));
            
            view = v; viewAt = SystemClock.elapsedRealtime();
            paint("");
        } catch (Exception ignored) { }
    }

    @Override protected void onPause() { super.onPause(); ui.removeCallbacks(tick); ui.removeCallbacks(poll); }

    // Bezel / crown: scroll the screen (when the list itself didn't take the turn).
    @Override public boolean onGenericMotionEvent(MotionEvent ev) {
        if (ev.getAction() == MotionEvent.ACTION_SCROLL && ev.isFromSource(InputDevice.SOURCE_ROTARY_ENCODER)) {
            float d = -ev.getAxisValue(MotionEvent.AXIS_SCROLL) * ViewConfiguration.get(this).getScaledVerticalScrollFactor();
            sv.smoothScrollBy(0, Math.round(d));
            return true;
        }
        return super.onGenericMotionEvent(ev);
    }

    private void pair() {
        Intent i = new Intent(this, AddActivity.class).putExtra("pairOnly", true);
        startActivityForResult(i, PAIR);
    }

    // ---- talking to Gaunt
    private void load(boolean shout) { run(null, shout ? "Refreshing…" : ""); }

    private void act(JSONObject op) { run(op, "…"); }

    private void run(JSONObject op, String note) {
        if (demo != null) { setStatus("Demo — not connected", GREY); return; }
        if (!note.isEmpty()) setStatus(note, GREY);
        busy = true;
        net.execute(() -> {
            JSONObject v = null; String err = ""; int errColor = YELLOW; boolean unpaired = false;
            try {
                // Taps that couldn't go earlier go first, in order.
                JSONArray q = Api.waiting(this);
                for (int i = 0; i < q.length(); i++) {
                    try { v = Api.timer(this, q.getJSONObject(i)); }
                    catch (IOException e) { throw e; }
                    catch (Api.Unpaired e) { throw e; }
                    catch (Exception e) { /* refused (already done / gone): drop it */ }
                    Api.waitDrop(this);
                }
                v = Api.timer(this, op);
            } catch (Api.Unpaired e) { unpaired = true; }
            catch (IOException e) {
                if (op != null) { Api.waitPut(this, op); err = "No connection — it goes when you’re back online"; }
                else err = "No connection — showing the last view";
            } catch (Exception e) { err = e.getMessage() == null ? "Didn’t work" : e.getMessage(); }
            final JSONObject nv = v; final String fe = err; final int fc = errColor; final boolean up = unpaired;
            ui.post(() -> {
                busy = false;
                if (up) { pair(); return; }
                if (nv != null) { view = nv; viewAt = Api.prefs(this).getLong("timerAt", SystemClock.elapsedRealtime()); }
                paint(fe);
                if (!fe.isEmpty()) status.setTextColor(fc);
                TimerTile.refresh(this);
            });
        });
    }

    // ---- 🎤
    private void listen() {
        Intent i = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
        i.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
        i.putExtra(RecognizerIntent.EXTRA_LANGUAGE, "en-US");
        i.putExtra(RecognizerIntent.EXTRA_PROMPT, view.optJSONObject("run") != null ? "Add to this block?" : "Start what?");
        try { startActivityForResult(i, SAY); }
        catch (ActivityNotFoundException e) { setStatus("No speech on this watch — turn on Google / Samsung voice input", YELLOW); }
    }

    @Override protected void onActivityResult(int req, int res, Intent data) {
        super.onActivityResult(req, res, data);
        if (req == PAIR) { if (!Api.key(this).isEmpty()) load(true); else setStatus("Not paired yet", YELLOW); return; }
        if (req != SAY) return;
        ArrayList<String> got = data == null ? null : data.getStringArrayListExtra(RecognizerIntent.EXTRA_RESULTS);
        if (res != RESULT_OK || got == null || got.isEmpty() || got.get(0).trim().isEmpty()) { setStatus("Didn’t catch that", YELLOW); return; }
        // Said words go into the box (added after what's there); Start / Append / Up next sends them.
        String had = boxIn.getText().toString().trim(), said = got.get(0).trim();
        boxIn.setText(had.isEmpty() ? said : had + ", " + said);
        boxIn.setSelection(boxIn.getText().length());
    }

    // ---- input box (built once, so a redraw never drops what's typed)
    private void buildBox() {
        box = new LinearLayout(this);
        box.setOrientation(LinearLayout.VERTICAL);
        box.setLayoutParams(new LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT));
        LinearLayout row = new LinearLayout(this);
        row.setOrientation(LinearLayout.HORIZONTAL);
        row.setGravity(Gravity.CENTER_VERTICAL);
        LinearLayout.LayoutParams rp = new LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT);
        rp.topMargin = dp(8);
        row.setLayoutParams(rp);
        GradientDrawable bg = new GradientDrawable(); bg.setColor(DARK); bg.setCornerRadius(dp(22));
        row.setBackground(bg);
        row.setPadding(dp(12), dp(2), dp(4), dp(2));
        boxIn = new EditText(this);
        boxIn.setHint("Start or add…");
        boxIn.setHintTextColor(GREY); boxIn.setTextColor(Color.WHITE); boxIn.setTextSize(15);
        boxIn.setBackground(null);
        boxIn.setInputType(InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_FLAG_CAP_SENTENCES);
        boxIn.setImeOptions(EditorInfo.IME_ACTION_SEND);
        boxIn.setMaxLines(3);
        boxIn.setLayoutParams(new LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f));
        boxIn.setOnEditorActionListener((v, id, ev) -> { send(false); return true; });
        boxIn.addTextChangedListener(new TextWatcher() {
            @Override public void beforeTextChanged(CharSequence c, int a, int b, int d) { }
            @Override public void onTextChanged(CharSequence c, int a, int b, int d) { }
            @Override public void afterTextChanged(Editable e) { boxActs.setVisibility(e.toString().trim().isEmpty() ? View.GONE : View.VISIBLE); }
        });
        Button mic = new Button(this); // see-through, left of send (like the phone's ＋ mic)
        mic.setText("🎤"); mic.setTextSize(16); mic.setBackground(null); mic.setPadding(0, 0, 0, 0);
        mic.setLayoutParams(new LinearLayout.LayoutParams(dp(40), dp(40)));
        mic.setOnClickListener(v -> listen());
        Button go = boxGo = new Button(this);
        go.setText("➤"); go.setTextSize(15); go.setTextColor(Color.WHITE); go.setPadding(0, 0, 0, 0);
        GradientDrawable gb = new GradientDrawable(); gb.setColor(BLUE); gb.setCornerRadius(dp(18)); go.setBackground(gb);
        go.setLayoutParams(new LinearLayout.LayoutParams(dp(36), dp(36)));
        go.setOnClickListener(tap(v -> send(false)));
        row.addView(boxIn); row.addView(mic); row.addView(go);
        boxActs = new LinearLayout(this);
        boxActs.setOrientation(LinearLayout.HORIZONTAL);
        actLater = button("⏳ Later", DARK, tap(v -> send(true)), 1f); // one thin line
        actLater.setTextSize(13); actLater.setSingleLine(true);
        actLater.getLayoutParams().height = dp(32);
        ((LinearLayout.LayoutParams) actLater.getLayoutParams()).topMargin = dp(4);
        /* 12/28 Julius: "if I click the send button on the start something input box, by default… it starts the timer. But… I can
           make it a calendar event. Like when I do that in the Gaunt phone app": 📅 beside ⏳ (and hold ➤ / ＋ = the same choices)
           sends the words to the phone's Add to calendar (watchAdd: Gaunt AI, like the ＋ Add to calendar box). */
        Button actCal = button("📅 Calendar", DARK, tap(v -> toCal()), 1f);
        actCal.setTextSize(13); actCal.setSingleLine(true);
        actCal.getLayoutParams().height = dp(32);
        ((LinearLayout.LayoutParams) actCal.getLayoutParams()).topMargin = dp(4);
        boxActs.addView(actCal); boxActs.addView(actLater);
        go.setOnLongClickListener(v -> {
            if (boxIn.getText().toString().trim().isEmpty()) return false;
            flash(v);
            boolean running = view.optJSONObject("run") != null;
            new AlertDialog.Builder(this).setTitle(boxIn.getText().toString().trim())
                .setItems(new String[] { running ? "＋ Add to this block" : "▶ Start timer", "📅 Add to calendar", "⏳ Add to Later" }, (d, w) -> {
                    Api.buzz(this, new long[] { 25 }); if (w == 0) send(false); else if (w == 1) toCal(); else send(true); })
                .setNegativeButton("Cancel", null).show();
            return true;
        });
        boxActs.setVisibility(View.GONE);
        box.addView(row); box.addView(boxActs);
    }

    // ➤ / ▶ Start / ＋ Append: idle = start it now, running = add to the running block. toNext = a new Up next block.
    private void send(boolean toNext) {
        String t = boxIn.getText().toString().trim();
        // 12/31 Julius: empty box + send = start a blank timer (running: ＋ with nothing = the mic, as before).
        if (t.isEmpty()) { if (!toNext && view.optJSONObject("run") == null) act(op("blank")); else listen(); return; }
        try {
            JSONObject op = new JSONObject().put("do", "say").put("text", t);
            if (toNext) op.put("to", "next"); else op.put("start", true);
            boxIn.setText("");
            boxIn.clearFocus();
            picked.clear(); picking = false;
            act(op);
        } catch (Exception ignored) { }
    }

    private void toCal() {
        final String t = boxIn.getText().toString().trim();
        if (t.isEmpty()) { listen(); return; }
        if (demo != null) { setStatus("Demo — not connected", GREY); return; }
        boxIn.setText(""); boxIn.clearFocus(); picked.clear(); picking = false;
        setStatus("Adding to calendar…", GREY);
        final String id = Long.toString(System.currentTimeMillis(), 36);
        net.execute(() -> {
            String msg; int c;
            try {
                JSONObject r = Api.post(new JSONObject().put("fn", "watchAdd").put("text", t).put("id", id), Api.key(this));
                if (r.optInt("_status") == 401) { msg = "Pair again"; c = YELLOW; }
                else if (!r.optBoolean("ok")) { msg = r.optString("e", "Couldn’t add"); c = YELLOW; }
                else { JSONObject o = r.optJSONObject("r"); boolean ask = o == null || o.optBoolean("clarify") || o.optInt("n") == 0;
                    msg = (ask ? "Say it again? " : "📅 Added ✓ ") + (o == null ? "" : o.optString("reply", "").replaceAll("(?m)^✓ ", "").trim()); c = ask ? YELLOW : GREEN; }
            } catch (Exception e) { msg = "No connection — not added"; c = YELLOW; ui.post(() -> { if (boxIn.getText().length() == 0) boxIn.setText(t); }); }
            final String fm = msg; final int fc = c;
            ui.post(() -> { paint(""); setStatus(fm, fc); });
        });
    }

    private View boxView(boolean running) {
        if (box == null) buildBox();
        if (box.getParent() != null) ((ViewGroup) box.getParent()).removeView(box);
        boxGo.setText(running ? "＋" : "➤");
        GradientDrawable gbg = new GradientDrawable(); gbg.setColor(running ? BLUE : ORANGE); gbg.setCornerRadius(dp(18)); boxGo.setBackground(gbg); // orange = starts a timer
        boxGo.setTextSize(running ? 20 : 15);
        // Placeholder in a smaller font than typed text (12/24: "Add to this block" was cut off).
        android.text.SpannableString hint = new android.text.SpannableString(running ? "Add to this block…" : "Start something…");
        hint.setSpan(new android.text.style.AbsoluteSizeSpan(12, true), 0, hint.length(), 0);
        boxIn.setHint(hint);
        return box;
    }

    // ---- drawing
    private void setStatus(String s, int color) { if (status != null) { status.setText(s); status.setTextColor(color); status.setVisibility(s.isEmpty() ? View.GONE : View.VISIBLE); } }

    private void paint(String err) {
        col.removeAllViews();
        status = label("", 13, GREY, false);
        col.addView(status);
        setStatus(err, YELLOW);
        JSONObject run = view.optJSONObject("run");
        if (run != null) paintRun(run);
        else {
            clock = null;
            if (!view.has("now")) col.addView(label("Loading…", 15, GREY, false)); // 12/24: no "Nothing running" header
            col.addView(boxView(false));
        }
        paintNext();
        paintRoutines();
        paintToday();
        col.addView(gap(14));
        col.addView(button("↻ Refresh", DARK, v -> load(true), null));
        if (view.has("now")) col.addView(label("Updated " + new SimpleDateFormat("h:mm a", Locale.US).format(new Date(Api.prefs(this).getLong("timerWall", 0))), 11, GREY, false));
    }

    private void paintRun(JSONObject run) {
        /* 12/24 Julius: "the 2 sections, there's a gray small version with everything and a white one right underneath it. Make it
           just the white one. But if there's a lot of text, make it a smaller font… if it's like a short task… the original font";
           "the stop button should be on the right of the timer". */
        String n = run.optString("n").isEmpty() ? "(no name)" : run.optString("n");
        col.addView(label(n, n.length() > 40 ? 14 : n.length() > 22 ? 16 : 19, Color.WHITE, true));
        LinearLayout top = new LinearLayout(this);
        top.setOrientation(LinearLayout.HORIZONTAL);
        top.setGravity(Gravity.CENTER);
        clock = label("", 26, GREEN, true);
        clock.setLayoutParams(new LinearLayout.LayoutParams(LinearLayout.LayoutParams.WRAP_CONTENT, LinearLayout.LayoutParams.WRAP_CONTENT));
        Button stop = new Button(this);
        stop.setText("■"); stop.setTextSize(15); stop.setTextColor(Color.WHITE); stop.setPadding(0, 0, 0, 0);
        GradientDrawable sb = new GradientDrawable(); sb.setColor(RED); sb.setCornerRadius(dp(20)); stop.setBackground(sb);
        LinearLayout.LayoutParams sl = new LinearLayout.LayoutParams(dp(40), dp(40)); sl.leftMargin = dp(12);
        stop.setLayoutParams(sl);
        stop.setContentDescription("Stop");
        stop.setOnClickListener(tap(v -> act(op("stop"))));
        top.addView(clock); top.addView(stop);
        col.addView(top);
        paintClock();
        col.addView(boxView(true)); // 12/24 Julius: right above the first task, easy to reach (was under the parts)
        col.addView(gap(8)); // 12/24 Julius: the tasks under the input bar were touching it
        JSONArray items = run.optJSONArray("items");
        if (items != null) for (int i = 0; i < items.length(); i++) col.addView(partRow(items.optJSONObject(i)));
    }

    private void paintClock() {
        JSONObject run = view.optJSONObject("run");
        if (clock != null && run != null) clock.setText(Api.clock(Api.runMs(run, viewAt)));
    }

    // One part of the running block. ● running · ○ open · ✓ done · ↷ later.
    private View partRow(JSONObject it) {
        final String id = it.optString("id"); final int s = it.optInt("s");
        String mark = s == 3 ? "●" : s == 1 ? "✓" : s == 2 ? "↷" : "○";
        TextView t = label(mark + "  " + (it.optString("n").isEmpty() ? "(no name)" : it.optString("n")), 15, s == 3 ? GREEN : s == 0 ? Color.WHITE : GREY, s == 3);
        t.setGravity(Gravity.START | Gravity.CENTER_VERTICAL);
        t.setMinHeight(dp(40));
        if (s == 1 || s == 2) t.setPaintFlags(t.getPaintFlags() | Paint.STRIKE_THRU_TEXT_FLAG);
        /* 12/23 Julius: "when I click a task, it should just start that timer… whatever I'm on, it switches to that. It shouldn't
           close it by default. For close, I can double click it." One tap = switch the timer to this part (the running one
           stays); two quick taps = done (a done / later part opens again). */
        if (s == 3) { // 12/24 (B): the running task's row = a green tint, so it's clear what's on
            GradientDrawable rb = new GradientDrawable(); rb.setColor(Color.parseColor("#1F3A2A")); rb.setCornerRadius(dp(12)); rb.setStroke(dp(1), Color.parseColor("#3C6E4F"));
            t.setBackground(rb); t.setPadding(dp(10), dp(3), dp(6), dp(3));
        }
        t.setOnClickListener(v -> {
            flash(v);
            ui.removeCallbacks(oneTap);
            long now = SystemClock.uptimeMillis();
            if (id.equals(tapId) && now - tapAt < 350) { tapId = ""; act(s == 0 || s == 3 ? op("item", "id", id, "v", 1) : op("item", "id", id, "v", 0)); return; }
            tapId = id; tapAt = now;
            oneTap = () -> { tapId = ""; if (s != 3) act(op("start", "id", id)); };
            ui.postDelayed(oneTap, 350);
        });
        t.setOnLongClickListener(v -> { partMenu(it); return true; });
        return t;
    }

    private void partMenu(JSONObject it) {
        final String id = it.optString("id"); final int s = it.optInt("s");
        List<String> names = new ArrayList<>(); List<JSONObject> ops = new ArrayList<>();
        if (s == 0 || s == 3 || s == 2) { names.add("✓ Done"); ops.add(op("item", "id", id, "v", 1)); }
        if (s != 2) { names.add("↷ Later"); ops.add(op("item", "id", id, "v", 2)); }
        names.add("↷ → Next block"); ops.add(op("later", "id", id));
        if (s != 3) { names.add("▶ Start this"); ops.add(op("start", "id", id)); }
        if (s == 1 || s == 2) { names.add("○ Not done"); ops.add(op("item", "id", id, "v", 0)); }
        names.add("🗑 Delete"); ops.add(op("del", "id", id));
        menu(it.optString("n"), names, ops);
    }

    /* Later + routines (12/24 Julius: "put the later text on the left… make them into tables that can be expanded… make it clear
       what is a button to click to start… they should be orange… confusing whether it's the start button or the drop down
       arrow"): each block = one boxed row. Left part (▸ / ▾ + name + count) opens / closes its tasks; the round orange ▶ on the
       right is the only thing that starts it. Orange = starts a timer, nothing else is orange. Open rows are kept by key. */
    private final java.util.Set<String> shut = new java.util.HashSet<>(); // 12/24: rows start open; this = the ones closed by hand

    private void paintNext() {
        JSONArray next = view.optJSONArray("next");
        col.addView(header("Later"));
        if (next != null) for (int i = 0; i < next.length(); i++) {
            final JSONObject b = next.optJSONObject(i); final String bid = b.optString("bid");
            JSONArray items = b.optJSONArray("items");
            List<String> parts = new ArrayList<>();
            if (items != null) for (int k = 0; k < items.length(); k++) { JSONObject p = items.optJSONObject(k); if (p.optInt("s") == 0) parts.add(p.optString("n")); }
            String title = items != null && items.length() > 1 ? firstPart(b.optString("n"), items) : b.optString("n");
            if (b.optBoolean("later")) {
                /* 12/24 Julius: "I only see the blocks. I don't see the tasks in the watch, but I see it in the phone app": the
                   phone's Later rows (↷ tasks put off, Later blocks) now come too. ▶ = start it now; hold = ＋ add to this block / ✕ clear. */
                final String lid = b.optString("lid"); final boolean running = view.optJSONObject("run") != null;
                if (items != null && items.length() > 1) title = items.optJSONObject(0).optString("n") + " +" + (items.length() - 1);
                col.addView(blockRow("l:" + lid, "↷ " + title, parts.size() > 1 ? parts : new ArrayList<>(), v -> act(op("lgo", "id", lid)), v -> {
                    List<String> n = new ArrayList<>(); List<JSONObject> o = new ArrayList<>();
                    n.add("▶ Start now"); o.add(op("lgo", "id", lid));
                    if (running) { n.add("＋ Add to this block"); o.add(op("lgo", "id", lid, "to", "add")); }
                    n.add("✕ Clear from Later"); o.add(op("lx", "id", lid));
                    menu(b.optString("n"), n, o); return true; }));
                continue;
            }
            col.addView(blockRow(bid, title, parts.size() > 1 ? parts : new ArrayList<>(), v -> act(op("go", "bid", bid)), v -> {
                List<String> n = new ArrayList<>(); List<JSONObject> o = new ArrayList<>();
                n.add("▶ Start"); o.add(op("go", "bid", bid));
                n.add("🗑 Remove from Later"); o.add(op("drop", "bid", bid));
                menu(b.optString("n"), n, o); return true; }));
        }
    }

    /* 12/28 Julius: "underneath all the later stuff, put a dividing line, and then put the events that are going on for today.
       Basically, the upper left section… if I hold click, I can bulk select a couple of them… give me an option to add to current
       timer… pick like 3 things. And then I'll start a timer with those 3. And then that's automatically appended into the input
       box with the same functions of commas". Tap = Start now / ＋ Add to current timer / Pick several; hold = picking starts
       with that one. While picking, a tap picks / unpicks, and the box (top) holds what was there + the picks, comma-joined;
       the bar under "Today" starts them (or adds them to the running block) the same way the box's ➤ / ＋ does. */
    private final java.util.LinkedHashMap<String, String> picked = new java.util.LinkedHashMap<>();
    private boolean picking = false; private String pickBase = "";

    private static String plain(String n) { return n.replaceAll("\\[\\s*[xX✓✔]?\\s*\\]\\s*", "").trim(); }

    private void pickSync() {
        String j = TextUtils.join(", ", picked.values());
        boxIn.setText(pickBase.isEmpty() ? j : j.isEmpty() ? pickBase : pickBase + ", " + j);
        boxIn.setSelection(boxIn.getText().length());
    }

    private void pickStart(String id, String n) {
        if (!picking) { picking = true; pickBase = boxIn.getText().toString().trim(); picked.clear(); }
        if (picked.containsKey(id)) picked.remove(id); else picked.put(id, n);
        pickSync(); paint("");
    }

    private void paintToday() {
        JSONArray ev = view.optJSONArray("today");
        if (ev == null || ev.length() == 0) return;
        View line = new View(this); line.setBackgroundColor(Color.parseColor("#5F6368"));
        LinearLayout.LayoutParams ll = new LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, dp(1)); ll.topMargin = dp(16);
        line.setLayoutParams(ll);
        col.addView(line);
        col.addView(header(picking ? "Today · picking " + picked.size() : "Today"));
        final boolean running = view.optJSONObject("run") != null;
        if (picking) {
            LinearLayout bar = new LinearLayout(this); bar.setOrientation(LinearLayout.HORIZONTAL);
            Button go = button(running ? "＋ Add " + picked.size() : "▶ Start " + picked.size(), running ? BLUE : ORANGE, tap(v -> send(false)), 1f);
            Button x = button("✕", DARK, tap(v -> { picked.clear(); picking = false; boxIn.setText(pickBase); paint(""); }), null);
            x.setLayoutParams(new LinearLayout.LayoutParams(dp(48), dp(48)));
            bar.addView(go); bar.addView(x);
            col.addView(bar);
        }
        SimpleDateFormat hm = new SimpleDateFormat("h:mm", Locale.US);
        for (int i = 0; i < ev.length(); i++) {
            final JSONObject e = ev.optJSONObject(i); final String id = e.optString("id"), n = plain(e.optString("n"));
            final boolean on = picked.containsKey(id);
            String when = e.optBoolean("ad") ? "" : hm.format(new Date(e.optLong("at"))) + "  ";
            TextView t = label((picking ? (on ? "☑ " : "☐ ") : "") + when + n, 14, on ? GREEN : Color.WHITE, on);
            t.setGravity(Gravity.START | Gravity.CENTER_VERTICAL);
            t.setMinHeight(dp(40));
            t.setPadding(dp(8), dp(3), dp(6), dp(3));
            if (on) { GradientDrawable rb = new GradientDrawable(); rb.setColor(Color.parseColor("#1F3A2A")); rb.setCornerRadius(dp(12)); t.setBackground(rb); }
            t.setOnClickListener(v -> {
                flash(v);
                if (picking) { pickStart(id, n); return; }
                List<String> names = new ArrayList<>(); List<JSONObject> ops = new ArrayList<>();
                names.add("▶ Start now"); ops.add(op("say", "text", n, "start", true, "to", running ? "new" : ""));
                if (running) { names.add("＋ Add to current timer"); ops.add(op("say", "text", n)); }
                names.add("☑ Pick several"); ops.add(null);
                new AlertDialog.Builder(this).setTitle(n)
                    .setItems(names.toArray(new String[0]), (d, w) -> { if (ops.get(w) == null) pickStart(id, n); else { Api.buzz(this, new long[] { 25 }); act(ops.get(w)); } })
                    .setNegativeButton("Cancel", null).show();
            });
            t.setOnLongClickListener(v -> { flash(v); pickStart(id, n); return true; });
            col.addView(t);
        }
    }

    // A block's own name is its whole comma list; the open row lists the parts, so the title = a short name.
    private String firstPart(String title, JSONArray items) {
        String t = title.trim();
        if (t.contains(",") || t.startsWith("[")) {
            String first = t.replaceAll("^\\[\\s*\\]\\s*", "").split("[,\\[]")[0].trim();
            return first.isEmpty() ? items.length() + " tasks" : first + " +" + (items.length() - 1);
        }
        return t;
    }

    private void paintRoutines() {
        JSONArray rs = view.optJSONArray("routines");
        if (rs == null || rs.length() == 0) return;
        col.addView(header("Routines today"));
        SimpleDateFormat hm = new SimpleDateFormat("h:mm", Locale.US);
        for (int i = 0; i < rs.length(); i++) {
            final JSONObject r = rs.optJSONObject(i); final String tag = r.optString("tag");
            String clean = r.optString("n").replaceAll("\\[\\s*[xX✓✔]?\\s*\\]\\s*", "");
            List<String> parts = new ArrayList<>();
            for (String p : clean.split(",")) if (!p.trim().isEmpty()) parts.add(p.trim());
            String title = hm.format(new Date(r.optLong("at"))) + "  " + (parts.isEmpty() ? clean : parts.get(0) + (parts.size() > 1 ? " +" + (parts.size() - 1) : ""));
            col.addView(blockRow("r:" + tag, title, parts.size() > 1 ? parts : new ArrayList<>(), v -> act(op("routine", "tag", tag)), v -> {
                List<String> n = new ArrayList<>(); List<JSONObject> o = new ArrayList<>();
                n.add("▶ Start now"); o.add(op("routine", "tag", tag));
                n.add("＋ Put in Later"); o.add(op("routine", "tag", tag, "start", false));
                menu(r.optString("n"), n, o); return true; }));
        }
    }

    private View blockRow(String key, String title, List<String> parts, View.OnClickListener start, View.OnLongClickListener hold) {
        LinearLayout boxed = new LinearLayout(this);
        boxed.setOrientation(LinearLayout.VERTICAL);
        GradientDrawable bg = new GradientDrawable(); bg.setColor(DARK); bg.setCornerRadius(dp(16)); bg.setStroke(dp(1), Color.parseColor("#5F6368"));
        boxed.setBackground(bg);
        boxed.setPadding(dp(10), dp(4), dp(4), dp(4));
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT);
        lp.topMargin = dp(8);
        boxed.setLayoutParams(lp);
        LinearLayout head = new LinearLayout(this);
        head.setOrientation(LinearLayout.HORIZONTAL);
        head.setGravity(Gravity.CENTER_VERTICAL);
        final boolean isOpen = !shut.contains(key), canOpen = !parts.isEmpty();
        TextView name = label((canOpen ? (isOpen ? "▾ " : "▸ ") : "") + title, 14, Color.WHITE, false);
        name.setGravity(Gravity.START | Gravity.CENTER_VERTICAL);
        name.setMaxLines(2); name.setEllipsize(TextUtils.TruncateAt.END);
        name.setMinHeight(dp(40));
        name.setLayoutParams(new LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f));
        if (canOpen) name.setOnClickListener(v -> { if (!shut.remove(key)) shut.add(key); paint(""); });
        name.setOnLongClickListener(hold);
        Button go = new Button(this);
        go.setText("▶"); go.setTextSize(15); go.setTextColor(Color.WHITE); go.setPadding(0, 0, 0, 0);
        GradientDrawable gb = new GradientDrawable(); gb.setColor(ORANGE); gb.setCornerRadius(dp(20)); go.setBackground(gb);
        LinearLayout.LayoutParams gl = new LinearLayout.LayoutParams(dp(40), dp(40)); gl.leftMargin = dp(6);
        go.setLayoutParams(gl);
        go.setOnClickListener(tap(start));
        go.setOnLongClickListener(hold);
        head.addView(name); head.addView(go);
        boxed.addView(head);
        if (isOpen) for (String p : parts) {
            TextView t = label("○  " + p, 13, GREY, false);
            t.setGravity(Gravity.START);
            t.setPadding(dp(14), dp(2), dp(4), dp(4));
            boxed.addView(t);
        }
        return boxed;
    }

    private void menu(String title, List<String> names, List<JSONObject> ops) {
        new AlertDialog.Builder(this)
            .setTitle(title)
            .setItems(names.toArray(new String[0]), (d, w) -> { Api.buzz(this, new long[] { 25 }); act(ops.get(w)); })
            .setNegativeButton("Cancel", null)
            .show();
    }

    /* 12/24 (D): a tap registers = a short buzz + a green flash on what was tapped, right away (the server answer comes after). */
    private void flash(View v) {
        Api.buzz(this, new long[] { 25 });
        if (v.getWidth() <= 0) return;
        GradientDrawable g = new GradientDrawable(); g.setColor(0x7781C995); g.setCornerRadius(dp(16));
        g.setBounds(0, 0, v.getWidth(), v.getHeight());
        v.getOverlay().add(g);
        v.postDelayed(() -> v.getOverlay().remove(g), 200);
    }

    private View.OnClickListener tap(View.OnClickListener l) { return v -> { flash(v); l.onClick(v); }; }

    // {do: kind, k1: v1, …}
    private static JSONObject op(String kind, Object... kv) {
        JSONObject o = new JSONObject();
        try { o.put("do", kind); for (int i = 0; i + 1 < kv.length; i += 2) o.put(String.valueOf(kv[i]), kv[i + 1]); } catch (Exception ignored) { }
        return o;
    }

    private TextView header(String s) {
        TextView t = label(s, 13, GREY, true);
        t.setGravity(Gravity.START); // 12/24: section names on the left
        t.setPadding(0, dp(14), 0, dp(4));
        return t;
    }

    private View gap(int h) { View v = new View(this); v.setLayoutParams(new LinearLayout.LayoutParams(1, dp(h))); return v; }

    private TextView label(String s, int sp, int color, boolean bold) {
        TextView t = new TextView(this);
        t.setText(s); t.setTextSize(sp); t.setTextColor(color); t.setGravity(Gravity.CENTER);
        if (bold) t.setTypeface(Typeface.DEFAULT_BOLD);
        t.setPadding(0, dp(3), 0, dp(3));
        t.setLayoutParams(new LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT));
        return t;
    }

    // weight != null = a half of a row.
    private Button button(String s, int bg, View.OnClickListener on, Float weight) {
        Button btn = new Button(this);
        btn.setText(s); btn.setAllCaps(false); btn.setTextSize(15); btn.setTextColor(Color.WHITE);
        GradientDrawable d = new GradientDrawable(); d.setColor(bg); d.setCornerRadius(dp(22));
        btn.setBackground(d);
        btn.setPadding(dp(14), dp(6), dp(14), dp(6));
        LinearLayout.LayoutParams lp = weight == null ? new LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, dp(48))
            : new LinearLayout.LayoutParams(0, dp(48), weight);
        lp.topMargin = dp(6);
        if (weight != null) { lp.leftMargin = dp(3); lp.rightMargin = dp(3); }
        btn.setLayoutParams(lp);
        btn.setOnClickListener(on);
        return btn;
    }

    private int dp(int v) { return Math.round(v * getResources().getDisplayMetrics().density); }
}
