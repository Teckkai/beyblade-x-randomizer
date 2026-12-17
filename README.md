# Bey X Zon — Beyblade X Combo Randomizer

Mobile-first Beyblade X Combo Randomizer built from your local `Bey Parts` library.

## Features
- **Series Filter (Multi-select):** Tick **BX** (includes X-Over), **UX**, **CX** (Stock CX & Expand Blades like Pegasus Blast, Bahamut Blitz), and optional **Collab** blades.
- **2-Second Slot-Machine Shuffle:** Staggered spring lock-in (`Blade → Ratchet → Bit` finishing at 2.0s) powered by `motion/react`.
- **Tap-to-Lock Parts:** Tap any Blade, Ratchet, or Bit to lock it and re-roll the remaining slots.
- **1 Bey & 3v3 Deck Modes:** Switch between a single combo or a tournament-legal 3-on-3 Deck (zero duplicate Blades, Ratchets, or Bits).
- **Beyblade X Rules Built-In:**
  - CX uses official stock blade assemblies (Lock Chip + Main/Metal + Over + Assist) while randomizing Ratchet & Bit.
  - Clock Mirage automatically pairs only with Simple-Type Ratchets (`3-85`, `4-55`, `9-65`, `M-65`, `M-85`).
  - Fused Ratchet-Integrated Bits (`Operate (Op)`, `Turbo (Tr)`) automatically occupy the Ratchet + Bit slots together.
- **Mobile Ready:** Compressed WebP assets, safe-area bottom dock, one-tap Copy Combo, and optional Sound + Vibration feedback.

## How to Publish on GitHub Pages (Phone Access)

1. Create a new **Public** repository on [GitHub](https://github.com/new) (e.g., `beyblade-x-randomizer`).
2. Open PowerShell inside this folder (`beyblade-randomizer`) and run:
   ```powershell
   git init
   git add .
   git commit -m "Initial commit: Bey X Zon Combo Randomizer"
   git branch -M main
   git remote add origin https://github.com/<YOUR-USERNAME>/<YOUR-REPO>.git
   git push -u origin main
   ```
3. On GitHub, open your repo → **Settings** → **Pages** → under **Build and deployment**, set **Source** to **GitHub Actions**.
4. Wait ~1 minute for the **Deploy Bey X Zon Randomizer to GitHub Pages** workflow to turn green.
5. Open `https://<YOUR-USERNAME>.github.io/<YOUR-REPO>/` on your phone (you can tap **Add to Home Screen** on iOS/Android to use it like a native app!).

## Local Development
```powershell
npm install
npm run dev
```

To regenerate WebP assets if you add new PNGs to `Bey Parts`:
```powershell
python scripts/build_assets.py
```
