# My Workouts

A simple workout log for iPhone, installed from Safari instead of the App Store.

Everything she logs is saved **only on her phone**. Nothing is sent anywhere.

---

## 1. Put it online with GitHub Pages (one time, about 10 minutes)

You can do all of this on the GitHub website. You don't need any programs.

1. Sign in at https://github.com.
2. Click **+** (top right), then **New repository**.
   - Name it something like `workouts`.
   - Choose **Public**. Free GitHub Pages needs a public repository. Anyone could see the app's code and the six starting logs in `js/data.js`, but nothing she logs later ever goes there.
   - Click **Create repository**.
3. On the new repository page, click **uploading an existing file**.
4. Open this folder in File Explorer. Select **everything inside it** (`index.html`, `styles.css`, `sw.js`, `manifest.webmanifest`, and the `js`, `icons` and `tools` folders) and drag it all onto the GitHub page. Then click **Commit changes**.
5. Go to **Settings**, then **Pages** in the left menu.
   - Under **Build and deployment**, set **Source** to **Deploy from a branch**.
   - Set **Branch** to `main` and the folder to `/ (root)`, then click **Save**.
6. Wait 1–2 minutes and refresh that page. It will show the address, for example:
   `https://YOUR-USERNAME.github.io/workouts/`

## 2. Install it on her iPhone

1. Open that address in **Safari**. It has to be Safari, not Chrome.
2. Tap the **Share** button (the square with an arrow pointing up).
3. Scroll down and tap **Add to Home Screen**, then **Add**.
4. Open it from the new **Workouts** icon on the Home Screen. Always use the icon from now on, not Safari.

After the first open it works with no internet.

## 3. Things to know

- **Rest timer:** ticking off a set ✓ starts a 60-second timer. You can change the time in Settings. When it ends, the phone beeps and the screen flashes.
  - The app keeps the screen on during a workout so the alert isn't missed.
  - If the phone is **locked** or she switches to another app, the beep can't play. When she comes back she'll see "Rest is over".
  - The beep follows the ring/silent switch, so it won't sound if the phone is on silent.
- **Backups:** go to Settings and tap **Save a backup**, then save it to Files/iCloud Drive or email it. Do this every few weeks. If the app is deleted from the Home Screen, its data is deleted too. **Restore from a backup** brings it back.
- **Don't clear Safari's website data** (Settings → Safari → Clear History and Website Data). That can wipe the app's data. Another reason to keep backups.

## 4. Updating the app later

1. Upload the changed files to the same GitHub repository. Use **Add file**, then **Upload files**, and replace the old ones.
2. In `sw.js`, change `VERSION = 'v1'` to `'v2'`, then `'v3'` next time, and so on.
3. On her phone, open the app, close it fully, and open it again. The update loads in the background on the first open and shows on the second.

Her saved workouts are not affected by updates.

## Files

| File | What it is |
|---|---|
| `index.html` | The page that loads the app |
| `styles.css` | Look and layout |
| `js/data.js` | Built-in exercises, tips, routines and the six starting logs (3–8 Dec 2026) |
| `js/figures.js` | The exercise drawings |
| `js/app.js` | Everything else: workouts, timer, history, charts, backup |
| `sw.js` | Makes it work offline |
| `manifest.webmanifest`, `icons/` | App name and Home Screen icon |
| `tools/make-icons.js` | Re-draws the icons (`node tools/make-icons.js`) |

To try it on a PC, run `python -m http.server 8765` in this folder and open http://localhost:8765.
