#!/usr/bin/env python3
"""
สร้างภาพห้องสำหรับส่วน "จัดห้องแบบนี้สิ" พร้อมพิกัด hotspot
==========================================================================

    python tools/make-scenes.py

ทำไมต้องเรนเดอร์เอง: โปรเจกต์ไม่มีรูปถ่ายห้องจริงเลยสักรูป ของเดิมเป็น SVG
placeholder สี่เหลี่ยมสีกรมท่าใส่ข้อความ ซึ่งขายของไม่ได้

ข้อดีที่ได้มาแทน และรูปถ่ายจริงทำไม่ได้:
  * hotspot คำนวณจากตำแหน่ง 3 มิติจริงของสินค้า ไม่ต้องนั่งจิ้มพิกัดเอง
    ย้ายโซฟาในฉาก จุดก็ขยับตาม ไม่มีทางหลุดตำแหน่ง
  * สินค้าในภาพคือสินค้าที่ขายจริง ราคาตรงกับ data.js เสมอ
  * เพิ่มฉากใหม่ใช้เวลาไม่กี่นาที ไม่ต้องจัดห้องถ่ายรูป

ข้อจำกัดที่ต้องยอมรับ: มันไม่ใช่ภาพถ่าย ไม่มีลายผ้า ไม่มีแสงธรรมชาติ
ถ้าวันหนึ่งมีงบถ่ายภาพจริง ควรเปลี่ยนไปใช้ภาพถ่าย แล้วเก็บ hotspot ชุดนี้ไว้เป็นจุดตั้งต้น

หน่วยเป็นเมตร แกน x กว้าง y สูง z ลึก จุดกำเนิดอยู่มุมห้องด้านซ้ายหลัง
"""

import json
import math
import os
import re
import subprocess

from PIL import Image, ImageDraw, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
# โค้ดเว็บอยู่ที่ web/ ส่วนสคริปต์อยู่ที่ tools/ ทั้งคู่อยู่ใต้รากเดียวกัน
ROOT = os.path.join(os.path.dirname(HERE), "web")
OUT_DIR = os.path.join(ROOT, "images")

W, H = 1200, 620

# ---------------------------------------------------------------- palette
WALL_BACK = (238, 232, 223)
WALL_SIDE = (228, 220, 209)
FLOOR = (206, 186, 162)
FLOOR_FAR = (222, 205, 184)
SKIRTING = (246, 242, 236)


def hex_rgb(s):
    s = s.lstrip("#")
    return tuple(int(s[i : i + 2], 16) for i in (0, 2, 4))


def tone_rgb(base_hex, tone):
    r, g, b = hex_rgb(base_hex)
    if tone == "dark":
        return tuple(int(c * 0.48 + 44 * 0.52) for c in (r, g, b))
    if tone == "light":
        return tuple(min(255, int(c * 0.72 + 255 * 0.28)) for c in (r, g, b))
    if tone == "glass":
        return (201, 213, 216)
    return (r, g, b)


def shade(rgb, k):
    return tuple(max(0, min(255, int(c * k))) for c in rgb)


# ---------------------------------------------------------------- camera
class Camera:
    """
    กล้องเพอร์สเปคทีฟ วางไว้ที่ขอบหน้าห้อง สูงระดับคนยืนมองลงเล็กน้อย

    ใช้เพอร์สเปคทีฟไม่ใช่ isometric เพราะ isometric ดูเป็นแบบแปลน
    ส่วนเพอร์สเปคทีฟให้ความรู้สึกเหมือนยืนอยู่ในห้องจริง ซึ่งเป็นสิ่งที่
    ส่วน "จัดห้องแบบนี้สิ" ต้องการ

    รอบแรกวางกล้องไว้นอกห้อง 2.6 เมตร ได้ภาพเหมือนมองผ่านอุโมงค์
    เฟอร์นิเจอร์เล็กจนดูลอย บทเรียนคือกล้องต้องอยู่ใกล้ของที่จะขาย
    """

    def __init__(self, room_w, room_l, room_h):
        # ยืนที่ขอบหน้าห้องพอดี ไม่ถอยออกไปไกล
        self.eye = (room_w / 2, 1.55, room_l - 0.15)
        # เล็งไปที่กลางห้องระดับเอว ไม่ใช่ระดับตา จะได้เห็นพื้นและของบนพื้น
        self.target = (room_w / 2, 0.62, room_l * 0.34)
        self.fov = math.radians(58)

    def project(self, p):
        ex, ey, ez = self.eye
        tx, ty, tz = self.target

        # forward
        fx, fy, fz = tx - ex, ty - ey, tz - ez
        fl = math.sqrt(fx * fx + fy * fy + fz * fz) or 1.0
        fx, fy, fz = fx / fl, fy / fl, fz / fl

        # right = normalize(cross(forward, worldUp)) โดย worldUp = (0,1,0)
        # cross((fx,fy,fz), (0,1,0)) = (-fz, 0, fx)
        # เขียนกลับเครื่องหมายรอบแรก ได้ภาพกลับหัวและกลับซ้ายขวา
        rx, ry, rz = -fz, 0.0, fx
        rl = math.sqrt(rx * rx + ry * ry + rz * rz) or 1.0
        rx, ry, rz = rx / rl, ry / rl, rz / rl

        # up = cross(right, forward)
        ux = ry * fz - rz * fy
        uy = rz * fx - rx * fz
        uz = rx * fy - ry * fx

        dx, dy, dz = p[0] - ex, p[1] - ey, p[2] - ez
        cx = dx * rx + dy * ry + dz * rz
        cy = dx * ux + dy * uy + dz * uz
        cz = dx * fx + dy * fy + dz * fz
        if cz <= 0.05:
            cz = 0.05
        focal = (H / 2) / math.tan(self.fov / 2)
        return (W / 2 + cx * focal / cz, H / 2 - cy * focal / cz, cz)


# ---------------------------------------------------------------- geometry
def box_faces(pos, size, rot_y=0.0):
    """คืน 6 หน้าของกล่อง พร้อมค่าความสว่างของแต่ละหน้า"""
    px, py, pz = pos
    sx, sy, sz = size
    hx, hy, hz = sx / 2, sy / 2, sz / 2
    c, s = math.cos(rot_y), math.sin(rot_y)
    pts = []
    for dx, dy, dz in [
        (-1, -1, -1), (1, -1, -1), (1, -1, 1), (-1, -1, 1),
        (-1, 1, -1), (1, 1, -1), (1, 1, 1), (-1, 1, 1),
    ]:
        lx, ly, lz = dx * hx, dy * hy, dz * hz
        pts.append((px + lx * c + lz * s, py + ly, pz - lx * s + lz * c))
    return [
        ([pts[4], pts[5], pts[6], pts[7]], 1.08),  # top
        ([pts[0], pts[1], pts[5], pts[4]], 0.74),  # back
        ([pts[2], pts[3], pts[7], pts[6]], 0.94),  # front
        ([pts[1], pts[2], pts[6], pts[5]], 0.84),  # right
        ([pts[3], pts[0], pts[4], pts[7]], 0.80),  # left
    ]


def cyl_faces(pos, radius, height, axis="y", seg=14):
    """ทรงกระบอกประมาณด้วยปริซึมหลายเหลี่ยม พอสำหรับขนาดที่เห็นในภาพ"""
    px, py, pz = pos
    faces = []
    ring_lo, ring_hi = [], []
    for i in range(seg):
        a = (i / seg) * math.tau
        ca, sa = math.cos(a) * radius, math.sin(a) * radius
        if axis == "z":
            ring_lo.append((px + ca, py + sa, pz - height / 2))
            ring_hi.append((px + ca, py + sa, pz + height / 2))
        else:
            ring_lo.append((px + ca, py - height / 2, pz + sa))
            ring_hi.append((px + ca, py + height / 2, pz + sa))
    for i in range(seg):
        j = (i + 1) % seg
        k = 0.72 + 0.34 * (0.5 + 0.5 * math.cos((i / seg) * math.tau - 0.6))
        faces.append(([ring_lo[i], ring_lo[j], ring_hi[j], ring_hi[i]], k))
    faces.append((ring_hi, 1.06))
    faces.append((ring_lo, 0.7))
    return faces


# ---------------------------------------------------------------- scene
def load_js_data():
    """อ่าน products และ dimensions ผ่าน node เพื่อไม่ต้องเขียน parser ซ้ำสองภาษา"""
    script = """
      global.window = {};
      const fs = require('fs');
      const p = process.argv[1];
      eval(fs.readFileSync(p + '/data.js', 'utf8').replace(/if \\(typeof module[^\\n]*\\n/, ''));
      require(p + '/product-dimensions.js');
      require(p + '/furniture-shapes.js');
      const D = window.Paopee.dimensions, S = window.Paopee.shapes;
      const out = {};
      window.PaopeeData.products.forEach(function (pr) {
        const d = D.dimsFor(pr.id);
        out[pr.id] = {
          name: pr.name, price: pr.basePrice, dims: d, parts: S.partsFor(d)
        };
      });
      process.stdout.write(JSON.stringify(out));
    """
    res = subprocess.run(
        ["node", "-e", script, ROOT], capture_output=True, text=True, check=True
    )
    return json.loads(res.stdout)


SCENES = [
    {
        "id": "rs1",
        "room": (4.4, 4.6, 2.7),
        "items": [
            ("p16", 2.2, 2.55, 0.0),        # พรม วางก่อนเพราะอยู่ล่างสุด
            ("p01", 2.2, 1.35, 0.0),        # โซฟา 3 ที่นั่ง
            ("p02", 2.2, 2.60, 0.0),        # โต๊ะกาแฟ
            ("p10", 3.70, 1.20, 0.0),       # โคมไฟตั้งพื้น
            ("p03", 0.60, 1.10, 0.0),       # ชั้นหนังสือ
        ],
    },
    {
        "id": "rs2",
        "room": (4.2, 4.8, 2.7),
        "items": [
            ("p07", 2.1, 1.85, 0.0),        # เตียง 6 ฟุต
            ("p09", 0.70, 1.10, 0.0),       # โต๊ะข้างเตียง
            ("p11", 0.70, 1.10, 0.0),       # โคมไฟตั้งโต๊ะ วางบนโต๊ะข้าง
            ("p17", 3.35, 1.00, 0.0),       # ตู้เสื้อผ้า
            ("p22", 2.1, 0.06, 0.0),        # กระจกกลม แขวนผนังหลัง
        ],
    },
    {
        "id": "rs3",
        "room": (4.0, 4.4, 2.7),
        "items": [
            ("p18", 2.0, 1.05, 0.0),        # โต๊ะทำงาน
            ("p19", 2.0, 1.95, math.pi),    # เก้าอี้ทำงาน หันเข้าโต๊ะ
            ("p20", 3.45, 0.85, 0.0),       # ชั้นวาง 3 ช่อง
            ("p27", 0.55, 1.30, 0.0),       # โคมไฟตั้งพื้นทองเหลือง
        ],
    },
    {
        "id": "rs4",
        "room": (4.6, 5.0, 2.8),
        "items": [
            ("p04", 2.3, 2.20, 0.0),        # โต๊ะทานข้าว
            ("p05", 1.40, 2.20, math.pi / 2),
            ("p05", 3.20, 2.20, -math.pi / 2),
            ("p29", 2.3, 1.35, 0.0),
            ("p29", 2.3, 3.05, math.pi),
            ("p12", 2.3, 2.20, 0.0),        # โคมไฟเพดาน
        ],
    },
]


def render_scene(scene, catalog):
    room_w, room_l, room_h = scene["room"]
    cam = Camera(room_w, room_l, room_h)
    img = Image.new("RGB", (W, H), WALL_BACK)
    d = ImageDraw.Draw(img, "RGBA")

    def poly(points3, colour):
        pts = [cam.project(p) for p in points3]
        if any(p[2] <= 0.06 for p in pts):
            return
        d.polygon([(p[0], p[1]) for p in pts], fill=colour)

    # ---- ห้อง ----
    poly([(0, 0, 0), (room_w, 0, 0), (room_w, 0, room_l), (0, 0, room_l)], FLOOR)
    poly([(0, 0, 0), (room_w, 0, 0), (room_w, 0, room_l * 0.45), (0, 0, room_l * 0.45)], FLOOR_FAR)
    poly([(0, 0, 0), (room_w, 0, 0), (room_w, room_h, 0), (0, room_h, 0)], WALL_BACK)
    poly([(0, 0, 0), (0, 0, room_l), (0, room_h, room_l), (0, room_h, 0)], WALL_SIDE)
    poly([(room_w, 0, 0), (room_w, 0, room_l), (room_w, room_h, room_l), (room_w, room_h, 0)], shade(WALL_SIDE, 0.97))
    # บัวเชิงผนัง ทำให้มุมห้องอ่านออก
    poly([(0, 0, 0), (room_w, 0, 0), (room_w, 0.09, 0), (0, 0.09, 0)], SKIRTING)
    # เส้นไม้ปูพื้น ทำให้สายตาอ่านความลึกของห้องออก
    plank = 0.22
    n = int(room_w / plank)
    for i in range(1, n):
        gx = i * plank
        a = cam.project((gx, 0.002, 0.0))
        b = cam.project((gx, 0.002, room_l))
        if a[2] > 0.06 and b[2] > 0.06:
            d.line([(a[0], a[1]), (b[0], b[1])], fill=(190, 170, 146), width=1)

    # ---- เงาสัมผัสพื้น ----
    # วาดแยกก่อนเฟอร์นิเจอร์ทั้งหมด ไม่เอาไปปนกับการเรียงลำดับ
    # เพราะเงาอยู่บนพื้นเสมอ ไม่มีทางบังของชิ้นไหน และการปนทำให้เรียงพลาด
    shadow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    sd = ImageDraw.Draw(shadow, "RGBA")
    for pid, x, z, rot in scene["items"]:
        e = catalog.get(pid)
        if not e or e["dims"]["place"] != "floor":
            continue
        fw = e["dims"]["footprint"]["w"] * 1.12
        fd = e["dims"]["footprint"]["d"] * 1.12
        c, s_ = math.cos(rot), math.sin(rot)
        quad = []
        for dx, dz in ((-1, -1), (1, -1), (1, 1), (-1, 1)):
            lx, lz = dx * fw / 2, dz * fd / 2
            quad.append((x + lx * c + lz * s_, 0.003, z - lx * s_ + lz * c))
        pts = [cam.project(q) for q in quad]
        if all(q[2] > 0.06 for q in pts):
            sd.polygon([(q[0], q[1]) for q in pts], fill=(60, 48, 38, 70))
    shadow = shadow.filter(ImageFilter.GaussianBlur(9))
    img.paste(Image.alpha_composite(img.convert("RGBA"), shadow).convert("RGB"), (0, 0))
    d = ImageDraw.Draw(img, "RGBA")

    # ---- เฟอร์นิเจอร์ ----
    faces = []
    hotspots = []
    for pid, x, z, rot in scene["items"]:
        entry = catalog.get(pid)
        if not entry:
            continue
        dims = entry["dims"]
        lift = 0.0
        if dims["place"] == "wall":
            lift = room_h * 0.52
        elif dims["place"] == "ceiling":
            lift = room_h - dims["size"]["h"]
        elif pid == "p11":
            lift = catalog["p09"]["dims"]["size"]["h"]  # โคมตั้งโต๊ะวางบนโต๊ะข้างเตียง

        c, s = math.cos(rot), math.sin(rot)
        for part in entry["parts"]:
            lx, ly, lz = part["pos"]
            wx = x + lx * c + lz * s
            wz = z - lx * s + lz * c
            wy = ly + lift
            if part["kind"] == "cyl":
                fs = cyl_faces((wx, wy, wz), part["radius"], part["height"], part.get("axis", "y"))
            else:
                fs = box_faces((wx, wy, wz), part["size"], rot + part.get("rotY", 0))
            colour = tone_rgb(dims["color"], part["tone"])
            # พรมสีใกล้เคียงพื้นไม้มาก ถ้าไม่ถ่วงให้เข้มขึ้นจะมองไม่เห็นเลย
            if dims["shape"] == "rug":
                colour = shade(colour, 0.86)
            for pts, k in fs:
                depth = sum(p[2] for p in pts) / len(pts)
                faces.append((depth, pts, shade(colour, k)))

        # จุด hotspot วางที่กลางความสูงของสินค้า ไม่ใช่ที่พื้น
        hx, hy, hz_ = cam.project((x, dims["size"]["h"] * 0.6 + lift, z))
        hotspots.append({
            "productId": pid,
            "x": round(max(4, min(96, hx / W * 100)), 1),
            "y": round(max(6, min(94, hy / H * 100)), 1),
            "depth": hz_,
        })

    # painter's algorithm: ไกลก่อน ใกล้ทีหลัง
    for _, pts, colour in sorted(faces, key=lambda t: -t[0]):
        poly(pts, colour)

    # ไล่เฉดมุมภาพเบา ๆ ให้ดูมีบรรยากาศ
    vig = Image.new("L", (W, H), 0)
    ImageDraw.Draw(vig).ellipse([-W * 0.2, -H * 0.35, W * 1.2, H * 1.35], fill=90)
    vig = vig.filter(ImageFilter.GaussianBlur(120))
    img = Image.composite(img, Image.new("RGB", (W, H), (28, 24, 20)), vig.point(lambda v: 255 - (90 - v)))

    # กัน hotspot ซ้อนกันจนคลิกไม่ได้
    hotspots.sort(key=lambda h: h["depth"])
    kept = []
    for h in hotspots:
        if all(abs(h["x"] - k["x"]) > 4.5 or abs(h["y"] - k["y"]) > 6 for k in kept):
            kept.append(h)
    for h in kept:
        h.pop("depth", None)

    return img, kept


def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    catalog = load_js_data()
    result = {}
    for scene in SCENES:
        img, spots = render_scene(scene, catalog)
        path = os.path.join(OUT_DIR, scene["id"] + ".jpg")
        img.save(path, quality=88, optimize=True)
        result[scene["id"]] = spots
        print(f"  {scene['id']}.jpg  {os.path.getsize(path)//1024} KB  · hotspot {len(spots)} จุด")

    out = os.path.join(os.path.dirname(HERE), "scene-hotspots.json")
    with open(out, "w", encoding="utf-8") as f:
        json.dump(result, f, ensure_ascii=False, indent=1)
    print(f"\n  พิกัด hotspot -> {out}")


if __name__ == "__main__":
    main()
