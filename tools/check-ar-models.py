#!/usr/bin/env python3
"""
ตรวจไฟล์โมเดล 3 มิติใน web/models/ ว่าใช้ได้จริงไหม ก่อนเอาไปใช้ใน AR
    python tools/check-ar-models.py

ใช้ตอนไหน: หลังไป gen โมเดลใหม่จาก AI (เช่น Hunyuan3D-2 บน Hugging Face) มาวางทับ
เพื่อกันเอา "ของเสีย" มาใช้ — เช่น ไฟล์ที่ไม่มี texture (จะได้ก้อนสีเทา) หรือไฟล์เปล่า

สคริปต์นี้ไม่ต้องพึ่ง library ภายนอกเลย อ่าน glTF-binary (.glb) ด้วย struct + json ล้วน
    - ไม่เรียก network / ไม่ต้องมี API key / ไม่เสียเงิน

เกณฑ์ตัดสินต่อไฟล์:
    ✓ ดี      = โหลดได้ + มี material + มี texture (image) → เห็นเป็นสินค้าจริง
    ~ พอใช้   = โหลดได้ แต่ไม่มี texture มีแค่ vertex color (COLOR_0) → ก้อนสี ดูออกว่าทรงอะไร
    ✗ ต้องแก้ = ไฟล์เปล่า / พัง / ไม่มีทั้ง texture และ vertex color → ควร gen ใหม่

รหัสสินค้า p01..p32 ดูคู่กับชื่อได้ที่ docs/ar-models-checklist.md
"""
import glob
import json
import os
import struct
import sys

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")

HERE = os.path.dirname(os.path.abspath(__file__))
MODELS = os.path.join(os.path.dirname(HERE), "web", "models")


def read_glb_json(path):
    """คืน dict ของ JSON chunk แรกใน .glb — เป็น None ถ้าไฟล์ไม่ใช่ glb ที่ถูกต้อง"""
    with open(path, "rb") as fh:
        header = fh.read(12)
        if len(header) < 12:
            return None
        magic, version, total = struct.unpack("<4sII", header)
        if magic != b"glTF":
            return None
        chunk_header = fh.read(8)
        if len(chunk_header) < 8:
            return None
        clen, ctype = struct.unpack("<I4s", chunk_header)
        if ctype != b"JSON":
            return None
        return json.loads(fh.read(clen))


def analyze(path):
    """คืน (mark, detail) — mark เป็นหนึ่งใน 'good' / 'ok' / 'bad'"""
    size = os.path.getsize(path)
    if size < 200:
        return "bad", f"ไฟล์เล็กผิดปกติ ({size} B) น่าจะเปล่า/พัง"

    try:
        js = read_glb_json(path)
    except Exception as e:  # noqa: BLE001
        return "bad", f"อ่าน JSON ไม่ได้: {e}"
    if js is None:
        return "bad", "ไม่ใช่ไฟล์ .glb ที่ถูกต้อง (header เพี้ยน)"

    meshes = js.get("meshes", [])
    if not meshes:
        return "bad", "ไม่มี mesh เลย"

    attrs = set()
    for m in meshes:
        for prim in m.get("primitives", []):
            attrs |= set(prim.get("attributes", {}).keys())

    n_mat = len(js.get("materials", []))
    n_img = len(js.get("images", []))
    has_tex = n_img > 0 and "TEXCOORD_0" in attrs
    has_vcolor = "COLOR_0" in attrs
    has_normal = "NORMAL" in attrs
    req = js.get("extensionsRequired", [])

    # ต้องมี decoder แยกไหม (draco/meshopt/ktx2) — GLTFLoader ในเว็บนี้ไม่ได้ตั้ง decoder ไว้
    # ถ้า required มีพวกนี้ โมเดลจะโหลด "ไม่ขึ้น" ในเว็บ ถือว่าใช้ไม่ได้
    blocking = [x for x in req if x in (
        "KHR_draco_mesh_compression", "EXT_meshopt_compression", "KHR_texture_basisu")]
    if blocking:
        return "bad", f"ต้องใช้ decoder ที่เว็บไม่มี: {', '.join(blocking)} → เว็บโหลดไม่ขึ้น"

    bits = []
    bits.append(f"{size // 1024} KB")
    bits.append(f"mesh×{len(meshes)}")
    bits.append("texture ✓" if has_tex else ("material ✓" if n_mat else "material ✗"))
    bits.append("vcolor ✓" if has_vcolor else "vcolor ✗")
    bits.append("normal ✓" if has_normal else "normal ✗")
    detail = " · ".join(bits)

    if has_tex:
        return "good", detail
    if has_vcolor or n_mat:
        return "ok", detail + "  (ไม่มี texture — เป็นก้อนสี ควร gen ใหม่ให้มีผิว)"
    return "bad", detail + "  (ไม่มีทั้ง texture และ vertex color → มองไม่ออกว่าคืออะไร)"


def main():
    if not os.path.isdir(MODELS):
        sys.exit(f"ไม่พบโฟลเดอร์ {MODELS}")

    files = sorted(glob.glob(os.path.join(MODELS, "*.glb")))
    if not files:
        sys.exit(f"ไม่มีไฟล์ .glb ใน {MODELS}")

    icon = {"good": "✓", "ok": "~", "bad": "✗"}
    counts = {"good": 0, "ok": 0, "bad": 0}

    print(f"ตรวจ {len(files)} ไฟล์ใน web/models/\n")
    for path in files:
        mark, detail = analyze(path)
        counts[mark] += 1
        name = os.path.basename(path)
        print(f"  {icon[mark]} {name:10s} {detail}")

    print(f"\nสรุป:  ✓ ดี {counts['good']}   ~ พอใช้ {counts['ok']}   ✗ ต้องแก้ {counts['bad']}")
    if counts["ok"] or counts["bad"]:
        print("ตัวที่เป็น ~ หรือ ✗ ควร gen ใหม่ให้มี texture — ดูวิธีที่ docs/ar-models-checklist.md")


if __name__ == "__main__":
    main()
