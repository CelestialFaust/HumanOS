# HumanOS

[简体中文](README.md) / **English**

**Hell, even my beat-up computer gets weekends off.**

Monday. Your boss sends over a folder called “Tiny tweaks.” Estimated copy time: two days off.

You drag it straight to the trash.

[**▶ Play in your browser**](https://celestialfaust.github.io/HumanOS/) · [Windows x64](https://github.com/CelestialFaust/HumanOS/releases/latest/download/HumanOS.exe) · [Offline HTML](https://github.com/CelestialFaust/HumanOS/releases/latest/download/HumanOS.html)

Select **EN** on the bottom right to switch languages.

![HumanOS startup screen](screenshots/english.png)

HumanOS is a desktop sim about getting through one lousy week. You need sleep. You need dinner. You need money for dinner, so you take on extra work. Too much work and you blue-screen.

Then the band chat lights up for the first time in seven years. Chen wants to know if you’re free Sunday. Same rooftop. One last go at the song you never finished.

God, you’d love to.

Something in the trash clears its throat.

### Controls

- Click **Start life** or press F1. Choose with 1, 2 or 3. Enter or Space advances the story. On mobile, tap the buttons.
- Energy, mood, cash and bonds must all stay above zero. Each night restores 8 energy and costs 7 cash.
- Undo twice per week. Drag a window by its title bar onto Trash to ditch one problem a day. The last decision is yours.
- Press F2 for a fish break. Catch fish with the pointer, touch or arrow keys. Watch out for falling folders.
- There are 14 endings. Click a locked folder for a hint. Save a PNG souvenir at the end of a run.
- The system tray holds the sound and language switches. Restore windows from the taskbar or Start menu.

### Offline editions

[Downloads and SHA-256 checksums](https://github.com/CelestialFaust/HumanOS/releases/latest). Open the self-contained HTML in a modern browser. The unsigned Windows x64 launcher uses .NET Framework 4.8. It writes the embedded game to `%LOCALAPPDATA%\HumanOS\HumanOS.html` and opens an Edge app window, falling back to the default browser.

Progress and endings save in local browser storage. Online and offline editions, different browsers and different file locations may have separate saves. Private browsing or file restrictions may prevent persistence.

### Development

Open `docs/index.html` directly. Canvas draws the pixel art. Web Audio synthesizes the original score and sound effects. The game has no remote assets, frameworks or backend.

- With Node.js, run `node --test tests/engine.test.js` to verify the endings, undo and bonus logic. The test file contains spoilers.
- In Windows x64 PowerShell, run `.\tools\build.ps1` to create the offline editions and checksums in `dist`.

[Personal noncommercial license](LICENSE)
