#!/usr/bin/env python3
"""
แปลงรูปสินค้าจริงเป็นโมเดล 3 มิติ (.glb) ด้วย Meshy AI (image-to-3d API)
    python tools/make-ar-models.py

รันครั้งเดียวแบบ batch บนเครื่อง dev เท่านั้น ผลลัพธ์ (.glb) เก็บไว้ใน web/models/ แล้ว commit เข้า repo
หน้าเว็บ (roomsim-ar.html) โหลดไฟล์ .glb นี้ตรง ๆ ไม่มีการเรียก Meshy API ตอนรันจริงเลย
เว็บนี้เป็น static site ล้วน ไม่มี backend จึงต้องแปลงล่วงหน้าแบบนี้ ไม่ใช่เรียก API สดตอนผู้ใช้เปิด AR
(ทั้งเรื่องความเร็ว ค่าใช้จ่ายต่อการเปิดหน้า และการต้องเก็บ API key ไว้ในเว็บสาธารณะ)

ตั้ง env var ก่อนรัน (ห้าม hardcode key ในไฟล์นี้หรือ commit ลง git):
    bash/zsh:   export MESHY_API_KEY=msy_xxxxx
    PowerShell: $env:MESHY_API_KEY = "msy_xxxxx"

การใช้งาน:
    python tools/make-ar-models.py                    ทำทุกสินค้าที่ยังไม่มีไฟล์ .glb
    python tools/make-ar-models.py --only p01,p02      ทำเฉพาะบางตัว (ทดสอบก่อนเปลืองเครดิตทั้งชุด)
    python tools/make-ar-models.py --force             ทำใหม่ทับไฟล์เดิมด้วย
    python tools/make-ar-models.py --dry-run           แสดงว่าจะยิงสินค้าตัวไหนบ้าง ไม่เรียก API จริง (ไม่เสียเครดิต)

1 ครั้ง = 30 เครดิต/ชิ้น (เช็คราคา/เครดิตคงเหลือที่ meshy.ai ก่อนรันทั้งชุด ตัวเลขอาจเปลี่ยนได้)
สินค้าที่ไม่มีรูปถ่ายจริงใน productPhotos (app.js) จะถูกข้ามอัตโนมัติ — หน้าเว็บมีค่าเริ่มต้น
(ป้ายภาพ / กล่องประมาณขนาด) รองรับกรณีที่ยังไม่มีไฟล์ .glb อยู่แล้ว ไม่ต้องรันให้ครบทุกตัวก็ใช้งานได้
"""
import argparse
import json
import os
import re
import subprocess
import sys
import time

import requests

# บังคับ stdout เป็น UTF-8 เสมอ — ไม่งั้นชื่อสินค้าภาษาไทยจะออกมาเป็นตัวอักษรมั่ว
# ถ้า Windows console ใช้ codepage อื่นที่ไม่ใช่ UTF-8 อยู่ (เจอจริงตอนทดสอบสคริปต์นี้)
if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(os.path.dirname(HERE), "web")
OUT = os.path.join(ROOT, "models")
API_BASE = "https://api.meshy.ai/openapi/v1/image-to-3d"
POLL_INTERVAL = 6    # วินาที
POLL_TIMEOUT = 600   # วินาทีต่อชิ้น (ปกติเสร็จใน 1-5 นาที)
CREDITS_PER_ITEM = 30


def load_product_ids():
    """รายชื่อสินค้า ดึงจาก data.js ผ่าน node เหมือน tools/make-product-thumbs.py
    (data.js eval ได้ตรง ๆ เพราะไม่แตะ DOM ต่างจาก app.js)"""
    js = """
      global.window = {};
      const fs = require('fs'); const p = process.argv[1];
      eval(fs.readFileSync(p + '/data.js', 'utf8').replace(/if \\(typeof module[^\\n]*\\n/, ''));
      const out = window.PaopeeData.products.map(function (pr) { return { id: pr.id, name: pr.name }; });
      process.stdout.write(JSON.stringify(out));
    """
    # encoding บังคับ utf-8 เพราะชื่อสินค้าเป็นภาษาไทย — บน Windows ค่า default ของ subprocess
    # มักเป็น codepage ท้องถิ่น (เช่น cp874) ซึ่งถอด UTF-8 ที่ node พ่นออกมาไม่ได้ แล้วพังเงียบ ๆ
    r = subprocess.run(["node", "-e", js, ROOT], capture_output=True, text=True, encoding="utf-8", check=True)
    return json.loads(r.stdout)


def load_photo_map():
    """token รูป Unsplash ต่อสินค้า ดึงด้วย regex จาก app.js โดยตรง (ไม่ eval)
    เพราะ app.js รัน document.readyState ตั้งแต่บรรทัดแรกที่ execute พังทันทีถ้าไม่มี DOM จริง"""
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


def create_task(api_key, image_url):
    r = requests.post(
        API_BASE,
        headers={"Authorization": f"Bearer {api_key}", "Content-Type": "application/json"},
        json={"image_url": image_url, "should_texture": True, "target_formats": ["glb"]},
        timeout=30,
    )
    r.raise_for_status()
    return r.json()["result"]


def poll_task(api_key, task_id):
    deadline = time.time() + POLL_TIMEOUT
    while time.time() < deadline:
        r = requests.get(f"{API_BASE}/{task_id}", headers={"Authorization": f"Bearer {api_key}"}, timeout=30)
        r.raise_for_status()
        data = r.json()
        status = data.get("status")
        if status == "SUCCEEDED":
            return data
        if status in ("FAILED", "CANCELED"):
            raise RuntimeError(f"Meshy task {status.lower()}: {data.get('task_error') or data}")
        print(f"    … {status} {data.get('progress', 0)}%", end="\r")
        time.sleep(POLL_INTERVAL)
    raise TimeoutError(f"รอเกิน {POLL_TIMEOUT}s ยังไม่เสร็จ (task {task_id})")


def download(url, dest):
    r = requests.get(url, timeout=120)
    r.raise_for_status()
    os.makedirs(os.path.dirname(dest), exist_ok=True)
    with open(dest, "wb") as f:
        f.write(r.content)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--only", help="comma-separated product ids เช่น p01,p02")
    ap.add_argument("--force", action="store_true", help="ทำใหม่ทับไฟล์ .glb เดิมด้วย")
    ap.add_argument("--dry-run", action="store_true", help="แสดงแผนงานอย่างเดียว ไม่เรียก API จริง")
    args = ap.parse_args()

    api_key = os.environ.get("MESHY_API_KEY")
    if not api_key and not args.dry_run:
        sys.exit("ยังไม่ได้ตั้ง env var MESHY_API_KEY — ดูวิธีตั้งค่าที่ comment ด้านบนไฟล์นี้")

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

    print(f"\nจะแปลง {len(todo)} ชิ้น (~{len(todo) * CREDITS_PER_ITEM} เครดิต):")
    for pid, name, _url in todo:
        print(f"  {pid}  {name}")

    if args.dry_run:
        print("\n(dry-run — ไม่เรียก API จริง ไม่เสียเครดิต)")
        return
    if not todo:
        print("\nไม่มีอะไรต้องทำ")
        return

    ok, fail = 0, 0
    for pid, name, url in todo:
        print(f"\n[{pid}] {name}")
        try:
            task_id = create_task(api_key, url)
            result = poll_task(api_key, task_id)
            glb = (result.get("model_urls") or {}).get("glb")
            if not glb:
                raise RuntimeError("ผลลัพธ์ไม่มีลิงก์ไฟล์ glb")
            download(glb, glb_path(pid))
            print(f"    ✓ บันทึก web/models/{pid}.glb แล้ว (ใช้ {result.get('consumed_credits', '?')} เครดิต)")
            ok += 1
        except Exception as e:  # noqa: BLE001 — สคริปต์ batch ต้องรันชิ้นถัดไปต่อแม้ชิ้นนี้พัง
            print(f"    ✗ ล้มเหลว: {e}")
            fail += 1

    print(f"\nเสร็จ: สำเร็จ {ok} ชิ้น ล้มเหลว {fail} ชิ้น")
    if ok:
        print("อย่าลืม: docker compose up -d --build เพื่อให้เว็บที่รันอยู่เห็นไฟล์โมเดลใหม่")


if __name__ == "__main__":
    main()
