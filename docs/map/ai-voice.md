# Gaunt AI, voice add, watch — `where ai-voice` · `where watch`

- **AI**: `fwAiRun(op, args)` → Cloud Function `aiCommand` (functions/ai-core.mjs, Groq gpt-oss-120b); takes `day`, `defColor`.
- **Voice add**: tools/pwa/ai.js.txt screen `#fwVoice` (vopen / vlisten / vsend; "… track X" → Tracks line via `vtrackAdd`; Undo); open by holding ＋, `?voice=1` (manifest shortcut), or setting fwVoiceOnOpen. Quick-add 🎤 in the All day box (one task; rambles split by AI).
- **Watch**: watch/ (Wear OS Java app, offline queue) built by .github/workflows/watch.yaml (APK artifact gaunt-watch-apk); routes in functions/index.mjs (watchPair / watchAdd / watchUndo unauthenticated with SHA-256 device keys; watchPairStart / watchList / watchUnpair owner-only), functions/watch-core.mjs.
- **Tests**: functions-test.mjs, smoke calendar (mic), pwa.
