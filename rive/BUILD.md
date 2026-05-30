# Desert Scene — Rive Build Guide

Complete step-by-step instructions for building `desert.riv` from the SVG assets
in `public/rive/assets/`. When done, place the exported file at
`public/rive/desert.riv` and set `VITE_USE_RIVE=true` in your `.env`.

---

## Prerequisites

- Rive account at rive.app (free tier works)
- Chrome or Firefox
- All SVG files in this folder

---

## PHASE 1 — Project setup

1. Go to **editor.rive.app** → **New File**
2. Name it `desert`
3. Click the default artboard → rename it to `Desert`
4. Set artboard size to **1440 × 810** (16:9, safe on all screens)
5. Set background color to `#1a0800` (dark, will be overridden by sky)

---

## PHASE 2 — Import SVG assets

For each file below, use **File > Import > SVG** (or drag the file onto the canvas).
After import, the SVG becomes a Group in the hierarchy. **Rename each group immediately.**

| File | Rename to | X | Y | W | H |
|------|-----------|---|---|---|---|
| `dunes-bg.svg` | `DunesBg` | 0 | 0 | 1440 | 810 |
| `palm-tree.svg` | `PalmTree` | 560 | 290 | 140 | 260 |
| `treasure-chest-1.svg` | `Chest1` | 620 | 560 | 140 | 120 |
| `treasure-chest-2.svg` | `Chest2` | 520 | 540 | 120 | 110 |
| `treasure-chest-3.svg` | `Chest3` | 580 | 550 | 160 | 130 |
| `mirage.svg` | `Mirage` | 900 | 480 | 240 | 140 |
| `storm-cloud.svg` | `StormCloud1` | 200 | 80 | 280 | 160 |
| `storm-cloud.svg` | `StormCloud2` | 580 | 40 | 240 | 140 |
| `storm-cloud.svg` | `StormCloud3` | 980 | 70 | 260 | 150 |
| `oasis-pool.svg` | `OasisPool` | 520 | 520 | 400 | 200 |
| `oasis-palm.svg` | `OasisPalmL` | 400 | 400 | 100 | 200 |
| `oasis-palm.svg` | `OasisPalmR` | 940 | 400 | 100 | 200 |
| `gem-reward.svg` | `GemCyan` | 650 | 400 | 100 | 112 |
| `gem-reward.svg` | `GemYellow` | 720 | 380 | 90 | 100 |
| `gem-reward.svg` | `GemPurple` | 780 | 410 | 80 | 90 |
| `sand-particles.svg` | `SandParticles` | 0 | 400 | 800 | 300 |

**To set exact position/size:** select the object → use Inspector panel (right side).

**OasisPalmR**: after import, set Scale X to -1 (flip horizontally) to mirror it.

**GemYellow color**: select all fills inside `GemYellow` group → change gradient
  stops to `#FFF9C4` / `#F59E0B` / `#B45309`.

**GemPurple color**: change to `#F3E8FF` / `#A855F7` / `#6B21A8`.

---

## PHASE 3 — Layer order (Hierarchy)

Drag items in the Hierarchy panel (left) to get this order (top = front):

```
Desert (artboard)
├── GemPurple
├── GemYellow
├── GemCyan
├── OasisPalmL
├── OasisPalmR
├── OasisPool
├── Mirage
├── Chest3
├── Chest2
├── Chest1
├── PalmTree
├── StormCloud3
├── StormCloud2
├── StormCloud1
├── SandParticles
└── DunesBg
```

---

## PHASE 4 — Animations (click "Animate" tab at bottom)

Click **+** next to "Animations" to create each clip. Set FPS to 60.

### `dunesIdle` — 4s loop
- Select `DunesBg > heatBand1` → at frame 0 set opacity 0.3, at frame 120 set opacity 0.7, at frame 240 opacity 0.3
- Select `DunesBg > heatBand2` → at frame 0 scale X 1.0, at frame 120 scale X 1.03, at frame 240 scale X 1.0
- Set loop mode: **Loop**

### `palmSway` — 3s loop
- Select `PalmTree > frond1` → frame 0 rotation 0, frame 90 rotation 6, frame 180 rotation -4, frame 270 rotation 0
- Select `PalmTree > frond2` → frame 0 rotation 0, frame 90 rotation -5, frame 180 rotation 3, frame 270 rotation 0
- Select `PalmTree > frond3` → frame 0 rotation 0, frame 90 rotation 3, frame 180 rotation -2, frame 270 rotation 0
- Repeat similar subtle rotations (±3–6°) for fronds 4–7 with different offsets
- Set loop mode: **Loop**

### `chestIdle` — 2s loop (applies to each chest)
Create 3 versions: `chest1Idle`, `chest2Idle`, `chest3Idle`

For `chest1Idle`:
- Select `Chest1 > glowRing` → frame 0 opacity 0.4, frame 60 opacity 0.9, frame 120 opacity 0.4
- Select `Chest1 > glowRing` → frame 0 scale 1.0, frame 60 scale 1.15, frame 120 scale 1.0
- Set loop: **Loop**

For `chest2Idle` (rock gem):
- Select `Chest2 > gemAura` → frame 0 scale 0.9 opacity 0.6, frame 60 scale 1.2 opacity 1.0, frame 120 scale 0.9 opacity 0.6
- Set loop: **Loop**

For `chest3Idle` (ancient):
- Select `Chest3 > glowAura` → frame 0 opacity 0.3, frame 60 opacity 0.8, frame 120 opacity 0.3
- Set loop: **Loop**

### `chestOpen` — 1.2s one-shot (create for each chest: `chest1Open`, `chest2Open`, `chest3Open`)
For `chest1Open`:
- Frame 0: `Chest1 > chestLid` rotation 0
- Frame 40: `Chest1 > chestLid` rotation -100 (lid swings open)
- Frame 50: `Chest1 > lightBurst` opacity 0
- Frame 55: `Chest1 > lightBurst` opacity 1
- Frame 72: `Chest1 > lightBurst` scale 1.8, opacity 0
- Set loop: **One-Shot**

### `mirageShimmer` — 2s loop
- Select `Mirage > shimmerLines` → frame 0 X 0, frame 60 X -20, frame 120 X 0
- Select `Mirage > sparkles` → frame 0 opacity 0.7, frame 30 opacity 1.0, frame 60 opacity 0.5, frame 90 opacity 0.9, frame 120 opacity 0.7
- Select `Mirage > mirageBody` → frame 0 scale X 1.0, frame 60 scale X 1.02, frame 120 scale X 1.0
- Set loop: **Loop**

### `stormBuild` — 3s one-shot
- Frame 0: `StormCloud1` X=200 opacity=0 scale=0.6
- Frame 80: `StormCloud1` X=200 opacity=1 scale=1
- Frame 0: `StormCloud2` X=700 opacity=0 scale=0.7
- Frame 60: `StormCloud2` X=580 opacity=1 scale=1
- Frame 0: `StormCloud3` X=1100 opacity=0 scale=0.65
- Frame 70: `StormCloud3` X=980 opacity=1 scale=1
- Frame 0: `DunesBg > sky` fill color `#FBBF24`
- Frame 180: `DunesBg > sky` fill color `#451A03`
- Set loop: **One-Shot**

### `stormLoop` — 4s loop
- Select `StormCloud1` → frame 0 X 200, frame 120 X 180, frame 240 X 200
- Select `StormCloud2` → frame 0 X 580, frame 120 X 598, frame 240 X 580
- Select `SandParticles > stormParticles` → animate each circle X from right to left
- Select `SandParticles > stormParticles` lightning → frame 0 opacity 0, frame 20 opacity 0.9, frame 26 opacity 0, frame 160 opacity 0, frame 180 opacity 1, frame 186 opacity 0
- Set loop: **Loop**

### `stormClear` — 2s one-shot
- Frame 0: `DunesBg > sky` fill `#451A03`
- Frame 120: `DunesBg > sky` fill `#D97706`
- Clouds animate opacity 1→0 and scale 1→0.5 over 120 frames
- Set loop: **One-Shot**

### `oasisReveal` — 2s one-shot
- Frame 0: `OasisPool` opacity 0, scale 0.5
- Frame 80: `OasisPool` opacity 1, scale 1
- Frame 0: `OasisPalmL` opacity 0, X 300
- Frame 80: `OasisPalmL` opacity 1, X 400
- Frame 0: `OasisPalmR` opacity 0, X 1040
- Frame 80: `OasisPalmR` opacity 1, X 940
- Frame 0: `DunesBg > sky` fill `#92400E`
- Frame 120: `DunesBg > sky` fill `#FBBF24`
- Set loop: **One-Shot**

### `oasisIdle` — 3s loop
- `OasisPool > ripple1` → frame 0 scale 0.6 opacity 0.7, frame 90 scale 1.2 opacity 0, reset
- `OasisPool > ripple2` → same pattern, start at frame 30
- `OasisPool > ripple3` → start at frame 60
- `OasisPool > ripple4` → start at frame 80
- Set loop: **Loop**

### `gemFloat` — 2s loop (for each gem)
Create `gem1Float`, `gem2Float`, `gem3Float`
- Frame 0: gem Y=0 rotation=0
- Frame 60: gem Y=-8 rotation=4
- Frame 120: gem Y=0 rotation=0
- Set loop: **Loop** (or Ping-Pong for extra smoothness)

### `gemCollected` — 0.8s one-shot
- Frame 0: gem scale 1 opacity 1
- Frame 20: gem scale 1.4 opacity 0.8
- `gem-reward > sparkles` opacity 0 at frame 0, opacity 1 at frame 10, opacity 0 at frame 48
- Frame 48: gem scale 2 opacity 0
- Set loop: **One-Shot**

---

## PHASE 5 — State Machine

Click the **State Machine** tab at the bottom → click **+** → name it `DesertGame`.

### Add Inputs (left panel)

| Name | Type | Default |
|------|------|---------|
| `stage` | Number | 0 |
| `mirageVisible` | Boolean | true |
| `t1Found` | Boolean | false |
| `t2Found` | Boolean | false |
| `t3Found` | Boolean | false |
| `stormActive` | Boolean | false |
| `stormIntensity` | Number | 0 |

### Add Layers

Use the Layers panel (bottom of SM panel). Create 5 layers.

#### Layer 1: `Environment`

Add these animation states (drag from animation list or right-click → "Add Animation State"):
- `dunesIdle` (set loop)
- `stormBuild` (one-shot)
- `stormLoop` (loop)
- `stormClear` (one-shot)
- `oasisReveal` (one-shot)
- `oasisIdle` (loop)

**Entry → dunesIdle** (immediate, no condition)

**dunesIdle → stormBuild**
  Condition: `stormActive == true`

**stormBuild → stormLoop**
  Exit time: checked (wait for animation to finish)

**stormLoop → stormClear**
  Condition: `stormActive == false`

**stormClear → dunesIdle**
  Exit time: checked

**Any State → oasisReveal**
  Condition: `stage >= 4`
  Duration: 0.3s

**oasisReveal → oasisIdle**
  Exit time: checked

#### Layer 2: `PalmAndChest1`

States:
- `idle` (create empty state, plays nothing)
- `chest1Idle`
- `chest1Open`

**Entry → idle** (immediate)

**idle → chest1Idle**
  Condition: `stage >= 1 AND t1Found == false`

**chest1Idle → chest1Open**
  Condition: `t1Found == true`

**chest1Open → idle**
  Exit time: checked

#### Layer 3: `Chest2Mirage`

States:
- `idle`
- `chest2Idle`
- `mirageShimmer`
- `chest2Open`

**Entry → idle**

**idle → chest2Idle**
  Condition: `stage >= 2 AND t2Found == false`

**idle → mirageShimmer**
  Condition: `stage == 2 AND mirageVisible == true`

**chest2Idle → chest2Open**
  Condition: `t2Found == true`

**mirageShimmer → idle**
  Condition: `mirageVisible == false`
  Duration: 0.5s

#### Layer 4: `Chest3`

States:
- `idle`
- `chest3Idle`
- `chest3Open`

**Entry → idle**

**idle → chest3Idle**
  Condition: `stage >= 3 AND t3Found == false AND stormActive == false`

**chest3Idle → chest3Open**
  Condition: `t3Found == true`

**chest3Open → idle**
  Exit time: checked

#### Layer 5: `Gems`

States:
- `idle`
- `gem1Float`
- `gem2Float`
- `gem3Float`
- `gem1Collected`
- `gem2Collected`
- `gem3Collected`

**Entry → idle**

**idle → gem1Float**  Condition: `stage >= 4`
**idle → gem2Float**  Condition: `stage >= 4`
**idle → gem3Float**  Condition: `stage >= 4`

**gem1Float → gem1Collected**  Condition: `t1Found == true`
**gem2Float → gem2Collected**  Condition: `t2Found == true`
**gem3Float → gem3Collected**  Condition: `t3Found == true`

---

## PHASE 6 — Listeners (click targets)

Select each treasure object and add a Listener in Inspector → "Add Listener":

| Object | Event | Action |
|--------|-------|--------|
| `Chest1` group | PointerDown | Fire Rive Event → `treasure1Click` |
| `Chest2` group | PointerDown | Fire Rive Event → `treasure2Click` |
| `Mirage` group | PointerDown | Fire Rive Event → `mirageClick` |
| `Chest3` group | PointerDown | Fire Rive Event → `treasure3Click` |

These fire the events that `RiveCanvas.tsx` listens to.

---

## PHASE 7 — Export

1. **File → Export → Rive Binary (.riv)**
2. Save as `desert.riv`
3. Place at `public/rive/desert.riv`
4. Set `VITE_USE_RIVE=true` in your `.env`
5. Restart dev server → the Rive scene replaces MockCanvas

---

## Tips

- **Test in editor first**: switch to State Machine mode, manually set `stage` input to 1, 2, 3, 4 using the inputs panel to verify transitions
- **Blend duration**: set transition Duration to 0.5–0.8s for smooth stage crossfades
- **Performance**: keep total path count under 300 for mobile. The provided SVGs are already optimized.
- **Touch events**: `RiveCanvas.tsx` sets `touchAction: none` — Rive handles all pointer events
- **File size**: target under 200KB. If larger, reduce animation keyframe density.
