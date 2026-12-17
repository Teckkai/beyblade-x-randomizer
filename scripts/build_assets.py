import html
import json
import os
import re
from pathlib import Path
from PIL import Image

SRC_DIR = Path(r"C:\Users\teckk\Desktop\BeybladeX\Bey Parts")
PROJECT_DIR = Path(r"C:\Users\teckk\Desktop\BeybladeX\beyblade-randomizer")
OUT_PUBLIC = PROJECT_DIR / "public" / "parts"
OUT_DATA = PROJECT_DIR / "src" / "data" / "parts.json"

MAX_SIZE = 320
WEBP_QUALITY = 86

UX_BLADES = {
    "Aero Pegasus",
    "Bison Burrow",
    "Bullet Griffon",
    "Clock Mirage",
    "Dran Buster",
    "Ghost Circle",
    "Glory Valkyrie",
    "Golem Rock",
    "Hells Hammer",
    "Hells Nether",
    "Impact Drake",
    "Knight Mail",
    "Leon Crest",
    "Meteor Dragoon",
    "Mummy Curse",
    "Orochi Cluster",
    "Phoenix Rudder",
    "Samurai Saber",
    "Scorpio Spear",
    "Shark Scale",
    "Shinobi Shadow",
    "Silver Wolf",
    "Wizard Rod",
    "Wyvern Hover",
}

RATCHET_INTEGRATED_BLADES = {
    "Bullet Griffon",
    "Glory Valkyrie",
    "Hells Nether",
}

COLLAB_BLADES = {
    "Bumblebee",
    "Captain America",
    "Chewbacca",
    "Darth Vader",
    "General Grievous",
    "Green Goblin",
    "Grogu",
    "Ironman",
    "Luke Skywalker",
    "Megatron",
    "Miles Morales",
    "Moff Gideon",
    "Mosasaurus",
    "Obi-Wan Kenobi",
    "Optimus Primal",
    "Optimus Prime",
    "Quetzalcoatlus",
    "Red Hulk",
    "Shockwave",
    "Spiderman",
    "Spinosaurus",
    "Starscream",
    "Stormtrooper",
    "T-Rex",
    "Thanos",
    "The Mandalorian",
    "Venom",
}

XOVER_BLADES = {
    "Draciel Shield",
    "Dragoon Storm",
    "Dranzer Spiral",
    "Driger Slash",
    "Lightning L-Drago (Rapid)",
    "Lightning L-Drago (Upper)",
    "Rock Leone",
    "Storm Pegasis",
    "Storm Spriggan",
    "Vanish Lucifer",
    "Victory Valkyrie",
    "Xeno Xcalibur",
}

SIMPLE_RATCHETS = {"3-85", "4-55", "9-65", "M-65", "M-85"}

# Official stock CX blade combos (Lock Chip + Main/Metal + optional Over + stock Assist)
CX_STOCK_COMBOS = [
    # Standard CX (Lock Chip + Main Blade + Assist Blade)
    {
        "name": "Dran Brave S",
        "shortName": "Dran Brave",
        "code": "S",
        "chip": "CX Lock Chip - Dran [chip-Dr].png",
        "main": "CX Main Blade - Brave.png",
        "over": None,
        "assist": "CX Assist - Slash.png",
        "partsLabel": "Dran • Brave • Slash",
    },
    {
        "name": "Wizard Arc R",
        "shortName": "Wizard Arc",
        "code": "R",
        "chip": "CX Lock Chip - Wizard.png",
        "main": "CX Main Blade - Arc.png",
        "over": None,
        "assist": "CX Assist - Round.png",
        "partsLabel": "Wizard • Arc • Round",
    },
    {
        "name": "Perseus Dark B",
        "shortName": "Perseus Dark",
        "code": "B",
        "chip": "CX Lock Chip - Perseus.png",
        "main": "CX Main Blade - Dark.png",
        "over": None,
        "assist": "CX Assist - Bumper.png",
        "partsLabel": "Perseus • Dark • Bumper",
    },
    {
        "name": "Hells Reaper T",
        "shortName": "Hells Reaper",
        "code": "T",
        "chip": "CX Lock Chip - Hells.png",
        "main": "CX Main Blade - Reaper.png",
        "over": None,
        "assist": "CX Assist - Turn.png",
        "partsLabel": "Hells • Reaper • Turn",
    },
    {
        "name": "Rhino Reaper C",
        "shortName": "Rhino Reaper",
        "code": "C",
        "chip": "CX Lock Chip - Rhino.png",
        "main": "CX Main Blade - Reaper.png",
        "over": None,
        "assist": "CX Assist - Charge.png",
        "partsLabel": "Rhino • Reaper • Charge",
    },
    {
        "name": "Fox Brush J",
        "shortName": "Fox Brush",
        "code": "J",
        "chip": "CX Lock Chip - Fox.png",
        "main": "CX Main Blade - Brush.png",
        "over": None,
        "assist": "CX Assist - Jaggy.png",
        "partsLabel": "Fox • Brush • Jaggy",
    },
    {
        "name": "Pegasus Blast A",
        "shortName": "Pegasus Blast",
        "code": "A",
        "chip": "CX Lock Chip - Pegasus.png",
        "main": "CX Main Blade - Blast.png",
        "over": None,
        "assist": "CX Assist - Assault.png",
        "partsLabel": "Pegasus • Blast • Assault",
    },
    {
        "name": "Cerberus Flame W",
        "shortName": "Cerberus Flame",
        "code": "W",
        "chip": "CX Lock Chip - Cerberus.png",
        "main": "CX Main Blade - Flame.png",
        "over": None,
        "assist": "CX Assist - Wheel.png",
        "partsLabel": "Cerberus • Flame • Wheel",
    },
    {
        "name": "Whale Flame M",
        "shortName": "Whale Flame",
        "code": "M",
        "chip": "CX Lock Chip - Whale.png",
        "main": "CX Main Blade - Flame.png",
        "over": None,
        "assist": "CX Assist - Massive.png",
        "partsLabel": "Whale • Flame • Massive",
    },
    {
        "name": "Sol Eclipse D",
        "shortName": "Sol Eclipse",
        "code": "D",
        "chip": "CX Lock Chip - Sol.png",
        "main": "CX Main Blade - Eclipse.png",
        "over": None,
        "assist": "CX Assist - Dual.png",
        "partsLabel": "Sol • Eclipse • Dual",
    },
    {
        "name": "Wolf Hunt F",
        "shortName": "Wolf Hunt",
        "code": "F",
        "chip": "CX Lock Chip - Wolf.png",
        "main": "CX Main Blade - Hunt.png",
        "over": None,
        "assist": "CX Assist - Free.png",
        "partsLabel": "Wolf • Hunt • Free",
    },
    {
        "name": "Emperor Might H",
        "shortName": "Emperor Might",
        "code": "H",
        "chip": "CX Lock Chip - Emperor.png",
        "main": "CX Main Blade - Might.png",
        "over": None,
        "assist": "CX Assist - Heavy.png",
        "partsLabel": "Emperor • Might • Heavy",
    },
    {
        "name": "Valkyrie Volt S",
        "shortName": "Valkyrie Volt",
        "code": "S",
        "chip": "CX Lock Chip - Valkyrie.png",
        "main": "CX Main Blade - Volt.png",
        "over": None,
        "assist": "CX Assist - Slash.png",
        "partsLabel": "Valkyrie • Volt • Slash",
    },
    {
        "name": "Leon Fang T",
        "shortName": "Leon Fang",
        "code": "T",
        "chip": "CX Lock Chip - Leon.png",
        "main": "CX Main Blade - Fang.png",
        "over": None,
        "assist": "CX Assist - Turn.png",
        "partsLabel": "Leon • Fang • Turn",
    },
    {
        "name": "Phoenix Flare Z",
        "shortName": "Phoenix Flare",
        "code": "Z",
        "chip": "CX Lock Chip - Phoenix [chip-Ph].png",
        "main": "CX Main Blade - Flare.png",
        "over": None,
        "assist": "CX Assist - Zillion.png",
        "partsLabel": "Phoenix • Flare • Zillion",
    },
    # CX Expand Blade (Lock Chip + Metal Blade + Over Blade + Assist Blade)
    {
        "name": "Bahamut Blitz BK",
        "shortName": "Bahamut Blitz",
        "code": "BK",
        "chip": "CX Lock Chip - Bahamut.png",
        "main": "CX Metal - Blitz.png",
        "over": "CX Over - Break.png",
        "assist": "CX Assist - Knuckle.png",
        "partsLabel": "Bahamut • Blitz • Break • Knuckle",
    },
    {
        "name": "Knight Fortress GV",
        "shortName": "Knight Fortress",
        "code": "GV",
        "chip": "CX Lock Chip - Knight.png",
        "main": "CX Metal - Fortress.png",
        "over": "CX Over - Guard.png",
        "assist": "CX Assist - Vertical.png",
        "partsLabel": "Knight • Fortress • Guard • Vertical",
    },
    {
        "name": "Ragna Rage FE",
        "shortName": "Ragna Rage",
        "code": "FE",
        "chip": "CX Lock Chip - Ragna.png",
        "main": "CX Metal - Rage.png",
        "over": "CX Over - Flow.png",
        "assist": "CX Assist - Erase.png",
        "partsLabel": "Ragna • Rage • Flow • Erase",
    },
    {
        "name": "Unicorn Delta PO",
        "shortName": "Unicorn Delta",
        "code": "PO",
        "chip": "CX Lock Chip - Unicorn.png",
        "main": "CX Metal - Delta.png",
        "over": "CX Over - Peak.png",
        "assist": "CX Assist - Odd.png",
        "partsLabel": "Unicorn • Delta • Peak • Odd",
    },
    {
        "name": "Brachio Whip OW",
        "shortName": "Brachio Whip",
        "code": "OW",
        "chip": "CX Lock Chip - Brachio.png",
        "main": "CX Metal - Whip.png",
        "over": "CX Over - O.png",
        "assist": "CX Assist - Wheel.png",
        "partsLabel": "Brachio • Whip • O • Wheel",
    },
    {
        "name": "Croco Tread TQ",
        "shortName": "Croco Tread",
        "code": "TQ",
        "chip": "CX Lock Chip - Croco.png",
        "main": "CX Metal - Tread.png",
        "over": "CX Over - Tough.png",
        "assist": "CX Assist - Quell.png",
        "partsLabel": "Croco • Tread • Tough • Quell",
    },
    {
        "name": "Phoenix Force WH",
        "shortName": "Phoenix Force",
        "code": "WH",
        "chip": "CX Lock Chip - Phoenix [chip-Ph-cx20].png",
        "main": "CX Metal - Force.png",
        "over": "CX Over - Weight.png",
        "assist": "CX Assist - Heavy.png",
        "partsLabel": "Phoenix • Force • Weight • Heavy",
    },
]


def slugify(text: str) -> str:
    s = html.unescape(text).lower()
    s = re.sub(r"[^a-z0-9]+", "-", s).strip("-")
    return s


def clean_blade_name(stem: str) -> str:
    name = html.unescape(stem).strip()
    if name.endswith(" Blade"):
        name = name[:-6].strip()
    return name


def trim_and_fit(img: Image.Image, target_size: int) -> Image.Image:
    im = img.convert("RGBA")
    bbox = im.getbbox()
    if bbox:
        im = im.crop(bbox)
    im.thumbnail((target_size, target_size), Image.Resampling.LANCZOS)
    canvas = Image.new("RGBA", (target_size, target_size), (0, 0, 0, 0))
    x = (target_size - im.width) // 2
    y = (target_size - im.height) // 2
    canvas.paste(im, (x, y), im)
    return canvas


def composite_cx_blade(blade_dir: Path, spec: dict, target_size: int = MAX_SIZE) -> Image.Image:
    canvas = Image.new("RGBA", (target_size, target_size), (0, 0, 0, 0))

    def paste_centered(filename: str, scale: float):
        im = Image.open(blade_dir / filename).convert("RGBA")
        bbox = im.getbbox()
        if bbox:
            im = im.crop(bbox)
        dim = int(target_size * scale)
        im.thumbnail((dim, dim), Image.Resampling.LANCZOS)
        x = (target_size - im.width) // 2
        y = (target_size - im.height) // 2
        canvas.alpha_composite(im, (x, y))

    # Layer order: Assist (base) -> Main/Metal -> Over (if Expand) -> Lock Chip (center top)
    paste_centered(spec["assist"], 0.90)
    paste_centered(spec["main"], 0.96)
    if spec["over"]:
        paste_centered(spec["over"], 0.84)
    paste_centered(spec["chip"], 0.44)
    return canvas


def main():
    for sub in ("blade", "ratchet", "bit"):
        (OUT_PUBLIC / sub).mkdir(parents=True, exist_ok=True)
    OUT_DATA.parent.mkdir(parents=True, exist_ok=True)

    blade_dir = SRC_DIR / "Blade"
    ratchet_dir = SRC_DIR / "Ratchet"
    bit_dir = SRC_DIR / "Bit"

    blades = []

    # 1. Process BX / UX / Collab blades
    for path in sorted(blade_dir.glob("*.png")):
        if path.name.startswith("CX "):
            continue
        name = clean_blade_name(path.stem)
        if name in COLLAB_BLADES:
            series = "COLLAB"
            sub_series = "Collab"
        elif name in UX_BLADES:
            series = "UX"
            sub_series = "Expand" if name in RATCHET_INTEGRATED_BLADES else None
        else:
            series = "BX"
            sub_series = "X-Over" if name in XOVER_BLADES else None

        slug = slugify(name)
        out_rel = f"parts/blade/{slug}.webp"
        img = trim_and_fit(Image.open(path), MAX_SIZE)
        img.save(OUT_PUBLIC / "blade" / f"{slug}.webp", "WEBP", quality=WEBP_QUALITY, method=6)

        entry = {
            "id": f"blade-{slug}",
            "name": name,
            "series": series,
            "image": out_rel,
        }
        if sub_series:
            entry["subSeries"] = sub_series
        if name == "Clock Mirage":
            entry["simpleRatchetOnly"] = True
        if name in RATCHET_INTEGRATED_BLADES:
            entry["ratchetIntegrated"] = True
        blades.append(entry)

    # 2. Process CX stock blade combos
    for spec in CX_STOCK_COMBOS:
        slug = f"cx-{slugify(spec['name'])}"
        out_rel = f"parts/blade/{slug}.webp"
        img = composite_cx_blade(blade_dir, spec, MAX_SIZE)
        img.save(OUT_PUBLIC / "blade" / f"{slug}.webp", "WEBP", quality=WEBP_QUALITY, method=6)

        blades.append({
            "id": f"blade-{slug}",
            "name": spec["name"],
            "series": "CX",
            "subSeries": "Expand" if spec["over"] else "Stock CX",
            "cxParts": spec["partsLabel"],
            "image": out_rel,
        })

    # 3. Process Ratchets
    ratchets = []
    for path in sorted(ratchet_dir.glob("*.png")):
        name = path.stem.strip()
        slug = slugify(name)
        out_rel = f"parts/ratchet/{slug}.webp"
        img = trim_and_fit(Image.open(path), MAX_SIZE)
        img.save(OUT_PUBLIC / "ratchet" / f"{slug}.webp", "WEBP", quality=WEBP_QUALITY, method=6)

        ratchets.append({
            "id": f"ratchet-{slug}",
            "name": name,
            "simpleType": name in SIMPLE_RATCHETS,
            "image": out_rel,
        })

    # 4. Process Bits
    bits = []
    for path in sorted(bit_dir.glob("*.png")):
        raw = path.stem.strip()
        m = re.match(r"^(.*?)\s*\(([^)]+)\)$", raw)
        if m:
            full_name = m.group(1).strip()
            code = m.group(2).strip()
        else:
            full_name = raw
            code = raw

        is_fused = full_name.lower() == "fused"
        display_name = f"Operate (Op)" if code == "Op" else (f"Turbo (Tr)" if code == "Tr" else raw)
        slug = slugify(raw)
        out_rel = f"parts/bit/{slug}.webp"
        img = trim_and_fit(Image.open(path), MAX_SIZE)
        img.save(OUT_PUBLIC / "bit" / f"{slug}.webp", "WEBP", quality=WEBP_QUALITY, method=6)

        bits.append({
            "id": f"bit-{slug}",
            "name": display_name,
            "shortName": full_name if not is_fused else ("Operate" if code == "Op" else "Turbo"),
            "code": code,
            "isFused": is_fused,
            "image": out_rel,
        })

    catalog = {
        "blades": blades,
        "ratchets": ratchets,
        "bits": bits,
    }
    OUT_DATA.write_text(json.dumps(catalog, indent=2), encoding="utf-8")

    # Summary stats
    series_counts = {}
    for b in blades:
        series_counts[b["series"]] = series_counts.get(b["series"], 0) + 1
    total_bytes = sum(p.stat().st_size for p in OUT_PUBLIC.rglob("*.webp"))
    print(f"Blades: {len(blades)} -> {series_counts}")
    print(f"Ratchets: {len(ratchets)}")
    print(f"Bits: {len(bits)}")
    print(f"Total WebP size: {total_bytes / (1024 * 1024):.2f} MB")


if __name__ == "__main__":
    main()
