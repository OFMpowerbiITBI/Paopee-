#!/usr/bin/env python3
"""
แปลงรูปสินค้าจริงเป็นโมเดล 3 มิติ (.glb) ด้วย TripoSR — ฟรี ไม่ต้องมี API key
    python tools/make-ar-models-free.py

ใช้ Hugging Face Space สาธารณะของ Stability AI (stabilityai/TripoSR) ผ่าน gradio_client
เป็นคอมพิวเตอร์ที่ Stability AI แชร์ให้ใช้ฟรี ไม่ต้องสมัคร ไม่ต้องมี API key ไม่มีเครดิตให้เสีย
แลกกับ: ช้ากว่า/คิวรอนานกว่าบริการเสียเงินอย่าง Meshy (tools/make-ar-models.py) เพราะเป็นทรัพยากรฟรีที่ใช้ร่วมกัน
และคุณภาพโมเดลขึ้นกับรูปต้นฉบับมาก — รูปสินค้าพื้นหลังรก/มีของอื่นติดมาด้วยจะได้โมเดลเพี้ยน

ก่อนรันครั้งแรกต้องติดตั้ง gradio_client ก่อน (ครั้งเดียว):
    python -m pip install gradio_client

รันครั้งเดียวแบบ batch บนเครื่อง dev เท่านั้น ผลลัพธ์ (.glb) เก็บไว้ใน web/models/ แล้ว commit เข้า repo
หน้าเว็บ (roomsim-ar.html) โหลดไฟล์ .glb นี้ตรง ๆ ไม่มีการเรียก TripoSR ตอนผู้ใช้เปิด AR เลย

การใช้งาน:
    python tools/make-ar-models-free.py                    ทำทุกสินค้าที่ยังไม่มีไฟล์ .glb
    python tools/make-ar-models-free.py --only p01,p02      ทำเฉพาะบางตัว (ลองดูคุณภาพก่อนทำทั้งชุด)
    python tools/make-ar-models-free.py --force             ทำใหม่ทับไฟล์เดิมด้วย
    python tools/make-ar-models-free.py --dry-run           แสดงว่าจะทำสินค้าตัวไหนบ้าง ไม่เรียก Space จริง
    python tools/make-ar-models-free.py --resolution 320    ความละเอียดโมเดล (32-320 ยิ่งสูงยิ่งละเอียดแต่ยิ่งช้า)

ทำทีละชิ้นตามลำดับ (ไม่ขนาน) เพราะเป็นคิวคอมพิวเตอร์ฟรีที่ใช้ร่วมกับคนอื่นทั้งโลก
ยิงพร้อมกันหลายชิ้นถือว่าเอาเปรียบคนอื่นและมักโดนเซิร์ฟเวอร์ปฏิเสธเอง
"""
import argparse
import json
import os
import re
import subprocess
import sys
import time

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(os.path.dirname(HERE), "web")
OUT = os.path.join(ROOT, "models")
SPACE = "stabilityai/TripoSR"


def load_product_ids():
    """รายชื่อสินค้า ดึงจาก data.js ผ่าน node เหมือน tools/make-product-thumbs.py"""
    js = """
      global.window = {};
      const fs = require('fs'); const p = process.argv[1];
      eval(fs.readFileSync(p + '/data.js', 'utf8').replace(/if \\(typeof module[^\\n]*\\n/, ''));
      const out = window.PaopeeData.products.map(function (pr) { return { id: pr.id, name: pr.name }; });
      process.stdout.write(JSON.stringify(out));
    """
    r = subprocess.run(["node", "-e", js, ROOT], capture_output=True, text=True, encoding="utf-8", check=True)
    return json.loads(r.stdout)


def load_photo_map():
    """token รูป Unsplash ต่อสินค้า ดึงด้วย regex จาก app.js โดยตรง (ไม่ eval เพราะ app.js แตะ DOM)"""
    src = open(os.path.join(ROOT, "app.js"), encoding="utf-8").read()
    uns = re.search(r"var UNS = '([^']+)'", src)
    if not uns:
        sys.exit("หา UNS ใน app.js ไม่เจอ — โครงสร้างไฟล์เปลี่ยนไปหรือเปล่า ต้องแก้สคริปต์นี้ตาม")
    block = re.search(r"var productPhotos = \{(.*?)\};", src, re.S)
    if not block:
        sys.exit("หา productPhotos ใน app.js ไม่เจอ")
    pairs = re.findall(r"(p\d+)\s*:\s*'([^']+)'", block.group(1))
    return uns.group(1), dict(pairs)


def photo_url(uns, token, size=1024, q=90):
    return f"{uns}{token}?w={size}&h={size}&fit=crop&q={q}"


def glb_path(pid):
    return os.path.join(OUT, pid + ".glb")


def convert_one(client, handle_file, image_url, dest, resolution, fg_ratio):
    import shutil
    import tempfile

    import requests

    tmp = tempfile.NamedTemporaryFile(suffix=".jpg", delete=False)
    try:
        r = requests.get(image_url, timeout=30)
        r.raise_for_status()
        tmp.write(r.content)
        tmp.close()

        client.predict(handle_file(tmp.name), api_name="/check_input_image")
        processed = client.predict(handle_file(tmp.name), True, fg_ratio, api_name="/preprocess")
        _obj_path, glb = client.predict(handle_file(processed), resolution, api_name="/generate")

        os.makedirs(os.path.dirname(dest), exist_ok=True)
        shutil.copy(glb, dest)
    finally:
        os.unlink(tmp.name)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--only", help="comma-separated product ids เช่น p01,p02")
    ap.add_argument("--force", action="store_true", help="ทำใหม่ทับไฟล์ .glb เดิมด้วย")
    ap.add_argument("--dry-run", action="store_true", help="แสดงแผนงานอย่างเดียว ไม่เรียก Space จริง")
    ap.add_argument("--resolution", type=int, default=256, help="marching cubes resolution 32-320 (ค่าเริ่มต้น 256)")
    ap.add_argument("--foreground-ratio", type=float, default=0.85, help="สัดส่วนวัตถุในเฟรมหลังตัดพื้นหลัง 0.5-1.0")
    ap.add_argument("--pause", type=float, default=3.0, help="วินาทีที่พักระหว่างชิ้น ไม่ให้ยิงคิวฟรีถี่เกินไป")
    args = ap.parse_args()

    products = load_product_ids()
    uns, photos = load_photo_map()
    only = set(x.strip() for x in args.only.split(",")) if args.only else None

    todo = []
    for p in products:
        if only and p["id"] not in only:
            continue
        token = photos.get(p["id"])
        if not token:
            print(f"ข้าม {p['id']} ({p['name']}) — ไม่มีรูปถ่ายจริงใน app.js")
            continue
        if not args.force and os.path.exists(glb_path(p["id"])):
            print(f"ข้าม {p['id']} — มีไฟล์ web/models/{p['id']}.glb อยู่แล้ว (ใช้ --force ถ้าจะทำใหม่)")
            continue
        todo.append((p["id"], p["name"], photo_url(uns, token)))

    print(f"\nจะแปลง {len(todo)} ชิ้น ด้วย {SPACE} (ฟรี ไม่มีเครดิต แต่คิวอาจใช้เวลานาน):")
    for pid, name, _url in todo:
        print(f"  {pid}  {name}")

    if args.dry_run:
        print("\n(dry-run — ไม่เรียก Space จริง)")
        return
    if not todo:
        print("\nไม่มีอะไรต้องทำ")
        return

    try:
        from gradio_client import Client, handle_file
    except ImportError:
        sys.exit("ยังไม่ได้ติดตั้ง gradio_client — รัน: python -m pip install gradio_client")

    print(f"\nเชื่อมต่อ {SPACE} …")
    client = Client(SPACE)

    ok, fail = 0, 0
    for i, (pid, name, url) in enumerate(todo):
        print(f"\n[{pid}] {name}")
        try:
            convert_one(client, handle_file, url, glb_path(pid), args.resolution, args.foreground_ratio)
            size_kb = os.path.getsize(glb_path(pid)) / 1024
            print(f"     บันทึก web/models/{pid}.glb แล้ว ({size_kb:.0f} KB)")
            ok += 1
        except Exception as e:  # noqa: BLE001 — batch ต้องรันชิ้นถัดไปต่อแม้ชิ้นนี้พัง
            print(f"     ล้มเหลว: {e}")
            fail += 1
        if i < len(todo) - 1:
            time.sleep(args.pause)

    print(f"\nเสร็จ: สำเร็จ {ok} ชิ้น ล้มเหลว {fail} ชิ้น")
    if ok:
        print("อย่าลืม: docker compose up -d --build เพื่อให้เว็บที่รันอยู่เห็นไฟล์โมเดลใหม่")


if __name__ == "__main__":
    main()
