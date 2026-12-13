#!/usr/bin/env python3
"""Mechanically prepare the approved HKU visual masters for the runtime.

No source is overwritten. Requires Pillow. See docs/asset-processing.md.
"""
from __future__ import annotations

import argparse
import json
from pathlib import Path
from typing import Iterable

from PIL import Image, ImageDraw


DEFAULT_SOURCE = Path('/workspace/scratch/f0d0931a00af/hku_runtime_materials/HKU_Visual_Assets_V1')
PROJECT = Path(__file__).resolve().parents[1]
ALPHA_BOUNDS = 80
POSES = ['front', 'back', 'idle_right', 'idle_left', 'run0', 'run1', 'run2', 'run3',
         'jump', 'stumble', 'climb', 'victory', 'sleep0', 'sleep1', 'wake', 'portrait']
ACTORS = ['M01', 'F01', 'M02', 'F02']
CLASS_POSES = ['class_idle', 'class_notes', 'class_water', 'class_thinking',
               'class_laptop', 'class_book', 'class_eye', 'class_called']
TOP_POSES = ['top_down0', 'top_down1', 'top_up0', 'top_up1',
             'top_left0', 'top_left1', 'top_right0', 'top_right1']
PROF_POSES = ['teach', 'scan_left', 'scan_right', 'lock', 'mic', 'close', 'forget', 'smile']
STUDENT_POSES = ['phone', 'homework', 'books_pick', 'card_drop', 'wait', 'thanks',
                 'card_pick', 'door_open', 'class_neutral', 'class_smart', 'class_betray', 'class_read']

# The master images are arranged by eye, rather than on an exact atlas grid.
# These manually inspected row gutters avoid the shoes in C03's first row.
ACTOR_ROWS = {
    'C01': [0, 318, 613, 943, 1246],
    'C02': [0, 344, 660, 990, 1322],
    'C03': [0, 344, 640, 989, 1292],
    'C04': [0, 315, 621, 941, 1244],
}


def clean_rgba(im: Image.Image) -> Image.Image:
    """Preserve visible source alpha while removing invisible RGB payload."""
    im = im.convert('RGBA')
    alpha = im.getchannel('A').point(lambda a: 0 if a < 16 else a)
    im.putalpha(alpha)
    # The source has saturated RGB in alpha-zero pixels. Zero those pixels so
    # texture filtering never introduces a coloured rectangular matte.
    zero = alpha.point(lambda a: 255 if a == 0 else 0)
    im.paste((0, 0, 0, 0), (0, 0), zero)
    return im


def grid_regions(im: Image.Image, cols: int, rows: int,
                 y_edges: list[int] | None = None) -> list[tuple[int, int, int, int]]:
    xs = [round(i * im.width / cols) for i in range(cols + 1)]
    ys = y_edges or [round(i * im.height / rows) for i in range(rows + 1)]
    return [(xs[c], ys[r], xs[c + 1], ys[r + 1]) for r in range(rows) for c in range(cols)]


def trim_region(im: Image.Image, region: tuple[int, int, int, int]) -> tuple[Image.Image, list[int]]:
    local = im.crop(region)
    # Alpha >80 finds the actual illustration rather than near-invisible RGB
    # speckles. Two source pixels preserve the antialiased contour.
    b = local.getchannel('A').point(lambda a: 255 if a > ALPHA_BOUNDS else 0).getbbox()
    if b is None:
        raise ValueError(f'Empty asset region {region}')
    b = (max(0, b[0] - 2), max(0, b[1] - 2), min(local.width, b[2] + 2), min(local.height, b[3] + 2))
    absolute = [region[0] + b[0], region[1] + b[1], region[0] + b[2], region[1] + b[3]]
    return clean_rgba(local.crop(b)), absolute


def clear_m01_spectacles(im: Image.Image) -> Image.Image:
    """Mask only the three unwanted mattress-corner spectacles in C01.

    Copy the colour/alpha of the adjacent clear mattress on each scan line.
    The polygons avoid the face, arm, pillow outline, and blanket outline.
    This is a local mechanical fill, not generated replacement artwork.
    """
    im = im.copy()
    first = [(42, 1160), (57, 1155), (70, 1151), (84, 1151), (93, 1155),
             (96, 1164), (91, 1171), (82, 1174), (69, 1172), (63, 1179),
             (53, 1181), (43, 1176), (39, 1169)]
    second = [(x + 313, y) for x, y in first]
    wake = [(663, 1173), (677, 1169), (691, 1165), (702, 1165), (708, 1169),
            (711, 1177), (704, 1184), (692, 1185), (685, 1193), (674, 1195),
            (663, 1189), (659, 1181)]
    for polygon, sample_x in [(first, 36), (second, 349), (wake, 660)]:
        mask = Image.new('L', im.size, 0)
        ImageDraw.Draw(mask).polygon(polygon, fill=255)
        box = mask.getbbox()
        assert box
        patch = Image.new('RGBA', (box[2] - box[0], box[3] - box[1]))
        drawer = ImageDraw.Draw(patch)
        for y in range(box[1], box[3]):
            drawer.line((0, y - box[1], patch.width, y - box[1]), fill=im.getpixel((sample_x, y)))
        im.paste(patch, box[:2], mask.crop(box))
    return im


def normalized(im: Image.Image, size: tuple[int, int], baseline: int,
               scale: float | None = None, margin: int = 4) -> Image.Image:
    scale = min(scale or 1000, (size[0] - 2 * margin) / im.width, (baseline - margin) / im.height)
    scaled = im.resize((max(1, round(im.width * scale)), max(1, round(im.height * scale))), Image.Resampling.LANCZOS)
    out = Image.new('RGBA', size, (0, 0, 0, 0))
    out.alpha_composite(scaled, ((size[0] - scaled.width) // 2, baseline - scaled.height))
    return out


def shared_scale(images: Iterable[Image.Image], max_width: int, max_height: int) -> float:
    images = list(images)
    return min(max_width / max(i.width for i in images), max_height / max(i.height for i in images))


class Processor:
    def __init__(self, source: Path, dest: Path):
        self.source, self.dest = source, dest
        self.items: list[dict] = []
        self.source_files: dict[str, Path] = {}
        for p in source.rglob('*.png'):
            if p.stem.startswith(('B', 'C', 'N', 'P', 'U')) and len(p.stem) == 3:
                self.source_files[p.stem] = p

    def load(self, source_id: str) -> Image.Image:
        return Image.open(self.source_files[source_id]).convert('RGBA')

    def save(self, key: str, im: Image.Image, source_id: str, folder: str,
             crop: list[int] | None = None, note: str | None = None, webp: bool = False):
        suffix = '.webp' if webp else '.png'
        rel = Path(folder) / f'{key}{suffix}'
        target = self.dest / rel
        target.parent.mkdir(parents=True, exist_ok=True)
        if webp:
            im.convert('RGB').save(target, 'WEBP', quality=91, method=6)
        else:
            im.save(target, 'PNG', optimize=True)
        entry = {'key': key, 'url': '/assets/' + rel.as_posix(), 'width': im.width,
                 'height': im.height, 'sourceId': source_id}
        if crop:
            entry['sourceCrop'] = crop
        if note:
            entry['note'] = note
        self.items.append(entry)

    def backgrounds(self):
        for n in range(1, 14):
            sid = f'B{n:02}'
            src = self.load(sid)
            self.save(f'bg-{sid}', src.resize((1280, 720), Image.Resampling.LANCZOS), sid,
                      'backgrounds', [0, 0, src.width, src.height],
                      'Combined source board retained for provenance; use the split keys during play.' if sid in ['B03', 'B06'] else None,
                      webp=True)
        # Exclude the white gutters and borders of the review boards.
        src = self.load('B03')
        for i, box in enumerate([(8, 8, 830, 466), (842, 8, 1665, 466),
                                 (8, 478, 830, 932), (842, 478, 1665, 932)]):
            self.save(f'bg-B03-{i}', src.crop(box).resize((1280, 720), Image.Resampling.LANCZOS),
                      'B03', 'backgrounds', list(box), webp=True)
        src = self.load('B06')
        for route, box in [('admiralty', (3, 3, 1669, 465)), ('hku', (3, 478, 1669, 938))]:
            self.save(f'bg-B06-{route}', src.crop(box).resize((1280, 720), Image.Resampling.LANCZOS),
                      'B06', 'backgrounds', list(box),
                      'Panel fitted to runtime 16:9 plate. Accurate station text is a live UI overlay.', webp=True)

    def main_actors(self):
        for j, actor in enumerate(ACTORS):
            sid = f'C{j + 1:02}'
            src = self.load(sid)
            if sid == 'C01':
                src = clear_m01_spectacles(src)
            slices = [trim_region(src, r) for r in grid_regions(src, 4, 4, ACTOR_ROWS[sid])]
            body = [slices[i][0] for i in range(4)]
            body_scale = shared_scale(body, 152, 226)
            sleep_scale = shared_scale([slices[i][0] for i in [12, 13, 14]], 312, 208)
            for i, pose in enumerate(POSES):
                note = None
                # An escalator is entangled with the generated climb artwork.
                # Reuse the same actor's raised-knee running frame rather than
                # ship attached scenery or invent missing body pixels.
                source_index = 5 if pose == 'climb' else i
                art, box = slices[source_index]
                if pose == 'portrait':
                    out = normalized(art, (192, 192), 190, margin=2)
                elif pose in ['sleep0', 'sleep1', 'wake']:
                    out = normalized(art, (320, 224), 216, sleep_scale)
                    if actor == 'M01':
                        note = 'Extra bedside spectacles removed with local mattress-colour scan-line masks; face and blanket preserved.'
                else:
                    out = normalized(art, (160, 240), 234, body_scale)
                    if pose == 'climb':
                        note = 'Uses the approved run1 raised-knee pose, with runtime vertical tween. Original climb cell excluded because it contains attached escalator scenery.'
                self.save(f'char-{actor}-{pose}', out, sid, 'characters', box, note)

    def top_down(self):
        src = self.load('C05')
        regions = grid_regions(src, 8, 4)
        for j, actor in enumerate(ACTORS):
            slices = [trim_region(src, regions[j * 8 + i]) for i in range(8)]
            scale = shared_scale([s[0] for s in slices], 120, 146)
            for pose, (art, box) in zip(TOP_POSES, slices):
                self.save(f'char-{actor}-{pose}', normalized(art, (128, 160), 154, scale),
                          'C05', 'characters', box)

    def classes_and_professor(self):
        for j, actor in enumerate(ACTORS):
            sid = f'C{j + 6:02}'
            src = self.load(sid)
            slices = [trim_region(src, r) for r in grid_regions(src, 4, 2)]
            scale = shared_scale([s[0] for s in slices], 376, 304)
            for pose, (art, box) in zip(CLASS_POSES, slices):
                self.save(f'char-{actor}-{pose}', normalized(art, (384, 320), 312, scale), sid,
                          'characters', box)
        src = self.load('C10')
        slices = [trim_region(src, r) for r in grid_regions(src, 4, 2)]
        scale = shared_scale([s[0] for s in slices], 312, 304)
        for pose, (art, box) in zip(PROF_POSES, slices):
            self.save(f'prof-{pose}', normalized(art, (320, 320), 312, scale), 'C10',
                      'characters', box, 'Approved half-body professor; suitable behind the lectern or in close view.')

    def npcs(self):
        src = self.load('N01')
        regions = grid_regions(src, 4, 6)
        for row in range(6):
            slices = [trim_region(src, regions[row * 4 + i]) for i in range(4)]
            scale = shared_scale([s[0] for s in slices], 120, 146)
            for direction, (art, box) in zip(['down', 'up', 'left', 'right'], slices):
                self.save(f'npc-{row}-{direction}', normalized(art, (128, 160), 154, scale),
                          'N01', 'npcs', box)
        src = self.load('N02')
        slices = [trim_region(src, r) for r in grid_regions(src, 4, 3)]
        for index, (pose, (art, box)) in enumerate(zip(STUDENT_POSES, slices)):
            out = normalized(art, (384, 320), 312) if index >= 8 else normalized(art, (160, 240), 234)
            self.save(f'student-{pose}', out, 'N02', 'npcs', box)

    def props_and_ui(self):
        for sid, cols, rows, folder in [('P01', 4, 4, 'props'), ('P02', 4, 4, 'props'),
                                        ('P03', 4, 4, 'props'), ('P04', 4, 4, 'props'),
                                        ('P05', 4, 3, 'props'), ('U01', 4, 4, 'ui'),
                                        ('U02', 6, 6, 'ui')]:
            src = self.load(sid)
            prefix = 'prop' if sid.startswith('P') else 'ui'
            y_edges = {'P01': [0, 340, 650, 945, 1199],
                       'P04': [0, 380, 680, 980, 1274],
                       'U02': [0, 231, 422, 637, 825, 1020, 1247]}.get(sid)
            regions = grid_regions(src, cols, rows, y_edges)
            if sid == 'U02':
                # The book, laptop, and reward icons straddle nominal 1/6
                # boundaries. These inspected per-row gutters exclude them.
                xs_rows = [[0, 225, 435, 635, 825, 1035, 1261],
                           [0, 235, 435, 630, 830, 1035, 1261],
                           [0, 235, 415, 620, 825, 1040, 1261],
                           [0, 225, 425, 625, 840, 1040, 1261],
                           [0, 225, 425, 625, 830, 1040, 1261],
                           [0, 225, 415, 635, 835, 1040, 1261]]
                regions = [(xs_rows[r][c], y_edges[r], xs_rows[r][c + 1], y_edges[r + 1])
                           for r in range(6) for c in range(6)]
            for i, region in enumerate(regions):
                art, box = trim_region(src, region)
                self.save(f'{prefix}-{sid}-{i}', art, sid, folder, box)

    def run(self):
        self.backgrounds()
        self.main_actors()
        self.top_down()
        self.classes_and_professor()
        self.npcs()
        self.props_and_ui()
        keys = [e['key'] for e in self.items]
        assert len(keys) == len(set(keys)) == 319
        self.dest.mkdir(parents=True, exist_ok=True)
        (self.dest / 'manifest.json').write_text(json.dumps(self.items, ensure_ascii=False, indent=2) + '\n')
        print(f'Prepared {len(self.items)} runtime assets at {self.dest}')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--source', type=Path, default=DEFAULT_SOURCE)
    parser.add_argument('--dest', type=Path, default=PROJECT / 'public/assets')
    args = parser.parse_args()
    Processor(args.source, args.dest).run()


if __name__ == '__main__':
    main()
