package io.github.simtimj.gauntwatch;

import android.content.Context;

import androidx.concurrent.futures.CallbackToFutureAdapter;
import androidx.wear.protolayout.ActionBuilders;
import androidx.wear.protolayout.ColorBuilders;
import androidx.wear.protolayout.DimensionBuilders;
import androidx.wear.protolayout.LayoutElementBuilders;
import androidx.wear.protolayout.ModifiersBuilders;
import androidx.wear.protolayout.ResourceBuilders;
import androidx.wear.protolayout.TimelineBuilders;
import androidx.wear.tiles.RequestBuilders;
import androidx.wear.tiles.TileBuilders;
import androidx.wear.tiles.TileService;

import com.google.common.util.concurrent.ListenableFuture;

import org.json.JSONArray;
import org.json.JSONObject;

import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/* Timer Tile (2026-12-19, NOTES "Watch timer remote"): swipe from the watch face → the running part + ✓ Next · ■ Stop ·
   🎤 (opens the app into the mic); idle → ▶ the first Up next block (or today's first routine) + 🎤 Start. Tap the
   text = open the app. Buttons act right here (LoadAction → onTileRequest runs the action, then redraws). */
public class TimerTile extends TileService {
    private static final String RES = "1";
    private final ExecutorService net = Executors.newSingleThreadExecutor();

    static void refresh(Context c) {
        try { TileService.getUpdater(c).requestUpdate(TimerTile.class); } catch (Exception ignored) { }
    }

    @Override protected ListenableFuture<TileBuilders.Tile> onTileRequest(RequestBuilders.TileRequest req) {
        String clicked = "";
        try { clicked = req.getCurrentState().getLastClickableId(); } catch (Exception ignored) { }
        final String id = clicked == null ? "" : clicked;
        return CallbackToFutureAdapter.getFuture(done -> {
            net.execute(() -> {
                JSONObject v = Api.kept(this); String note = "";
                if (!Api.key(this).isEmpty()) {
                    try { v = Api.timer(this, action(id)); if (!id.isEmpty()) Api.buzz(this, new long[] { 40 }); }
                    catch (Exception e) { note = e instanceof java.io.IOException ? "Offline" : String.valueOf(e.getMessage()); }
                } else note = "Open to pair";
                try { done.set(tile(v, note)); } catch (Exception e) { done.setException(e); }
            });
            return "timer tile";
        });
    }

    @Override protected ListenableFuture<ResourceBuilders.Resources> onTileResourcesRequest(RequestBuilders.ResourcesRequest req) {
        return CallbackToFutureAdapter.getFuture(done -> { done.set(new ResourceBuilders.Resources.Builder().setVersion(RES).build()); return "res"; });
    }

    /* Clickable ids are "<action>|<arg>|<nonce>"; the nonce changes every redraw, and the last one done is remembered,
       so a later refresh that still reports the old click never repeats it. */
    private JSONObject action(String id) throws Exception {
        if (!id.contains("|") || id.equals(Api.prefs(this).getString("tileDone", ""))) return null;
        Api.prefs(this).edit().putString("tileDone", id).apply();
        String[] p = id.split("\\|", -1);
        JSONObject o = new JSONObject().put("do", p[0]);
        if (p[0].equals("go")) o.put("bid", p[1]);
        if (p[0].equals("routine")) o.put("tag", p[1]);
        if (p[0].equals("lgo")) o.put("id", p[1]); // 12/24: a Later row (↷ task) on top
        return o;
    }

    private TileBuilders.Tile tile(JSONObject v, String note) {
        String nonce = Long.toString(System.currentTimeMillis(), 36);
        LayoutElementBuilders.Column.Builder col = new LayoutElementBuilders.Column.Builder()
            .setWidth(DimensionBuilders.expand())
            .setHorizontalAlignment(LayoutElementBuilders.HORIZONTAL_ALIGN_CENTER);
        JSONObject run = v.optJSONObject("run");
        LayoutElementBuilders.Row.Builder row = new LayoutElementBuilders.Row.Builder();
        if (run != null) {
            if (!run.optString("bn").isEmpty()) col.addContent(text(run.optString("bn"), 11, 0xFF9AA0A6, false, 1));
            col.addContent(text(run.optString("n").isEmpty() ? "(no name)" : run.optString("n"), 16, 0xFFFFFFFF, true, 2));
            long since = run.optLong("since");
            if (since > 0) col.addContent(text("since " + new SimpleDateFormat("h:mm a", Locale.US).format(new Date(since)), 12, 0xFF81C995, false, 1));
            row.addContent(round("✓", 0xFF137333, load("next||" + nonce)));
            row.addContent(space(6));
            row.addContent(round("■", 0xFF8C1D18, load("stop||" + nonce)));
            row.addContent(space(6));
            row.addContent(round("🎤", 0xFF1A73E8, open(true)));
        } else {
            col.addContent(text("Nothing running", 14, 0xFFFFFFFF, true, 1));
            JSONArray next = v.optJSONArray("next"), rs = v.optJSONArray("routines");
            JSONObject b = next != null && next.length() > 0 ? next.optJSONObject(0) : null;
            JSONObject r = b == null && rs != null && rs.length() > 0 ? rs.optJSONObject(0) : null;
            if (b != null) row.addContent(chip("▶ " + b.optString("n"), load((b.optBoolean("later") ? "lgo|" + b.optString("lid") : "go|" + b.optString("bid")) + "|" + nonce)));
            else if (r != null) row.addContent(chip("▶ " + r.optString("n").replaceAll("\\[\\s*\\]\\s*", ""), load("routine|" + r.optString("tag") + "|" + nonce)));
            row.addContent(space(6));
            row.addContent(round("🎤", 0xFF1A73E8, open(true)));
        }
        col.addContent(new LayoutElementBuilders.Spacer.Builder().setHeight(DimensionBuilders.dp(8)).build());
        col.addContent(row.build());
        if (!note.isEmpty()) col.addContent(text(note, 11, 0xFFFDD663, false, 1));
        LayoutElementBuilders.Box root = new LayoutElementBuilders.Box.Builder()
            .setWidth(DimensionBuilders.expand()).setHeight(DimensionBuilders.expand())
            .setModifiers(new ModifiersBuilders.Modifiers.Builder().setClickable(open(false)).build())
            .addContent(col.build())
            .build();
        return new TileBuilders.Tile.Builder()
            .setResourcesVersion(RES)
            .setFreshnessIntervalMillis(60000)
            .setTileTimeline(TimelineBuilders.Timeline.fromLayoutElement(root))
            .build();
    }

    private static LayoutElementBuilders.Text text(String s, int sp, int color, boolean bold, int lines) {
        return new LayoutElementBuilders.Text.Builder()
            .setText(s)
            .setMaxLines(lines)
            .setFontStyle(new LayoutElementBuilders.FontStyle.Builder()
                .setSize(DimensionBuilders.sp(sp))
                .setColor(ColorBuilders.argb(color))
                .setWeight(bold ? LayoutElementBuilders.FONT_WEIGHT_BOLD : LayoutElementBuilders.FONT_WEIGHT_NORMAL)
                .build())
            .build();
    }

    private static LayoutElementBuilders.Spacer space(int w) { return new LayoutElementBuilders.Spacer.Builder().setWidth(DimensionBuilders.dp(w)).build(); }

    private static ModifiersBuilders.Clickable load(String id) {
        return new ModifiersBuilders.Clickable.Builder().setId(id).setOnClick(new ActionBuilders.LoadAction.Builder().build()).build();
    }

    private ModifiersBuilders.Clickable open(boolean say) {
        ActionBuilders.AndroidActivity.Builder a = new ActionBuilders.AndroidActivity.Builder()
            .setPackageName(getPackageName()).setClassName(MainActivity.class.getName());
        if (say) a.addKeyToExtraMapping("say", new ActionBuilders.AndroidStringExtra.Builder().setValue("1").build());
        return new ModifiersBuilders.Clickable.Builder().setId(say ? "open-say" : "open")
            .setOnClick(new ActionBuilders.LaunchAction.Builder().setAndroidActivity(a.build()).build()).build();
    }

    private static ModifiersBuilders.Modifiers look(int color, ModifiersBuilders.Clickable c) {
        return new ModifiersBuilders.Modifiers.Builder()
            .setClickable(c)
            .setBackground(new ModifiersBuilders.Background.Builder()
                .setColor(ColorBuilders.argb(color))
                .setCorner(new ModifiersBuilders.Corner.Builder().setRadius(DimensionBuilders.dp(24)).build())
                .build())
            .build();
    }

    private static LayoutElementBuilders.Box round(String s, int color, ModifiersBuilders.Clickable c) {
        return new LayoutElementBuilders.Box.Builder()
            .setWidth(DimensionBuilders.dp(48)).setHeight(DimensionBuilders.dp(48))
            .setModifiers(look(color, c))
            .addContent(text(s, 18, 0xFFFFFFFF, true, 1))
            .build();
    }

    private static LayoutElementBuilders.Box chip(String s, ModifiersBuilders.Clickable c) {
        return new LayoutElementBuilders.Box.Builder()
            .setWidth(DimensionBuilders.dp(120)).setHeight(DimensionBuilders.dp(48))
            .setModifiers(look(0xFFFFA24D, c)) // 12/24: orange = starts a timer
            .addContent(text(s, 13, 0xFFFFFFFF, false, 2))
            .build();
    }
}
