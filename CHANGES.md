# Wasel - changes

## New: "One-minute random topic" (دقيقة كلام)
- 108 topics (ar/en/fr), 3 levels, 6 categories. A topic never comes back before all others in the level were drawn.
- 10 s optional think time, 60 s timer with 10-40-10 hints, live mic level, silent-mic warning.
- Recording stays on the device only (IndexedDB). Play, download, delete. Never uploaded.
- Optional daily habit: a take of 20 s+ ticks it (+15 XP). Works without recording too.
- Files: SpeakingView.tsx, data/speakingTopics.ts, utils/{topicPicker,recordingStore,voiceRecorder}.ts

## Fixes
- Streak: one grace day per calendar week (was only the last 7 days); no more 91-day cap.
- Pausing a habit no longer rewrites past days (Habit.pauses).
- Sync: cloud no longer overwrites unsynced local edits or guest progress (merge); sign-out uploads first, then clears the device.
- Sync: dailyNotes/sleepLogs trimmed to the 400 entries the rules allow; sync doc is replaced, not merged.
- Removed public/assets/aistudio/* and wasel-app.zip from the published build. Absolute og:image.

## Update 2: Sport
- Reps vs time: push-ups, squats, lunges, pulls are by REPETITIONS (target range per level, "Set done" button, no countdown). Plank and arm circles stay timed.
- Before each exercise an intro screen shows target, 3 how-to steps and the common mistake. A whole-session overview comes first.
- Fixed: skip counted as a done set; "finish now" gave full XP; repeating a plan gave XP again; weekly counter never reset; timer drifted/restarted every second; resume ring total.
- XP is proportional to completed sets (0 for repeats in the same week). The habit ticks only at 50%+ of sets.
- Files: WorkoutPlayer.tsx (new), WorkoutsView.tsx, data/workouts.ts.

## Update 3: Speaking is now its own tab (like Sport), with video
- New bottom-nav tab "الكلام / Speak / Parler"; a running take survives switching tabs.
- Optional video: mirrored self-view during prep and recording; falls back to audio-only if the camera is refused. Video stays on the device (IndexedDB), uses more space (storage shown in the list).
- After each take: self-rating (fluency, clarity, confidence, presence), a coaching tip aimed at the weakest rating, a note, and up to 3 focus goals shown before the next take.
- Progress panel: sessions, minutes, average rating of the last 5 vs the previous 5.
- A short guide on how to practise and what to listen for.
- Files: SpeakingView.tsx, TakeFeedback.tsx, MediaPlayer.tsx, data/speakingCoach.ts.

## Update 4: Email sign-in and error handling
- Fixed: the landing "Log in" button opened the Sign-up form. It now opens Log in.
- Fixed: right after a successful login/sign-up the dialog jumped back to its first step (it re-initialised when the stored account changed).
- Login no longer enforces the 6-char rule client-side; stricter email check; offline check before calling Firebase.
- Sign-up with an existing email switches to Log in automatically. A failed verification e-mail is now reported instead of silently ignored.
- Added friendly messages: no network, too many attempts, disabled account, popup blocked, unauthorized domain, account exists with another method, missing email/password.
- Email/password inputs now have autocomplete, no auto-capitalisation or autocorrect (mobile keyboards were altering the email).
- Stale "reset link sent" notice cleared when switching modes.
- ErrorBoundary: a crash shows a recovery screen instead of a blank page. A damaged local save is validated, kept as iltizem_app_v2_corrupt, and the app starts fresh instead of crashing.
