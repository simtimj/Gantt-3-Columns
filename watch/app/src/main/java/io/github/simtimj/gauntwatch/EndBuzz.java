package io.github.simtimj.gauntwatch;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.os.Build;

import org.json.JSONObject;

/* Buzz when the running block's time is up (2026-12-19, Julius picked "yes, if the block has a length"): a block loaded
   from a calendar event (routine / Auto Up next) carries the event's end; each new timer view re-plans one alarm.
   Exact when the watch allows it (Settings → Apps → Gaunt Add → Alarms & reminders), else within a few minutes. */
public class EndBuzz extends BroadcastReceiver {
    @Override public void onReceive(Context c, Intent i) {
        JSONObject v = Api.kept(c), run = v.optJSONObject("run");
        // Still the same running part (a stop / next since then cancels the alarm, but a stale view could slip through).
        if (run == null || !run.optString("id").equals(i.getStringExtra("id"))) return;
        Api.buzz(c, new long[] { 0, 400, 200, 400, 200, 400 });
    }

    static void plan(Context c, JSONObject v) {
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return;
        JSONObject run = v.optJSONObject("run");
        long end = run == null ? 0 : run.optLong("end");
        Intent i = new Intent(c, EndBuzz.class).putExtra("id", run == null ? "" : run.optString("id"));
        PendingIntent pi = PendingIntent.getBroadcast(c, 7, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        am.cancel(pi);
        if (end <= System.currentTimeMillis()) return;
        try {
            if (Build.VERSION.SDK_INT < 31 || am.canScheduleExactAlarms()) am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, end, pi);
            else am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, end, pi);
        } catch (SecurityException e) { am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, end, pi); }
    }
}
