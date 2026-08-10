#!/usr/bin/env python3
"""
สร้างรูปย่อสินค้าจากรูปทรง 3 มิติ สำหรับการ์ดราคาในส่วน "จัดห้องแบบนี้สิ"
    python tools/make-product-thumbs.py

data.js ไม่มีรูปถ่ายสินค้าจริง มีแต่ SVG placeholder ที่เขียนชื่อสินค้าบนสี่เหลี่ยม
ซึ่งใช้เป็นภาพในการ์ดราคาไม่ได้ จึงเรนเดอร์จากรูปทรงเดียวกับที่ใช้ในหน้าจัดห้อง
ข้อดีคือรูปกับผังห้องเป็นสินค้าตัวเดียวกันแน่นอน ไม่มีทางหลุดกัน
"""
import json, math, os, subprocess
from PIL import Image, ImageDraw, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(os.path.dirname(HERE), "web")
OUT = os.path.join(ROOT, "images"); S = 360

def hex_rgb(s):
    s = s.lstrip("#"); return tuple(int(s[i:i+2],16) for i in (0,2,4))
def tone_rgb(base, tone):
    r,g,b = hex_rgb(base)
    if tone=="dark":  return tuple(int(c*0.48+44*0.52) for c in (r,g,b))
    if tone=="light": return tuple(min(255,int(c*0.72+255*0.28)) for c in (r,g,b))
    if tone=="glass": return (201,213,216)
    return (r,g,b)
def shade(c,k): return tuple(max(0,min(255,int(v*k))) for v in c)

def load():
    js = """
      global.window={}; const fs=require('fs'); const p=process.argv[1];
      eval(fs.readFileSync(p+'/data.js','utf8').replace(/if \\(typeof module[^\\n]*\\n/,''));
      require(p+'/product-dimensions.js'); require(p+'/furniture-shapes.js');
      const D=window.Paopee.dimensions,S=window.Paopee.shapes,o={};
      window.PaopeeData.products.forEach(function(pr){
        const d=D.dimsFor(pr.id); o[pr.id]={dims:d,parts:S.partsFor(d)}; });
      process.stdout.write(JSON.stringify(o));
    """
    return json.loads(subprocess.run(["node","-e",js,ROOT],capture_output=True,text=True,check=True).stdout)

def faces(part):
    if part["kind"]=="cyl":
        r,h = part["radius"],part["height"]
        sx,sy,sz = (r*2,r*2,h) if part.get("axis")=="z" else (r*2,h,r*2)
    else: sx,sy,sz = part["size"]
    px,py,pz = part["pos"]; hx,hy,hz = sx/2,sy/2,sz/2
    rot = part.get("rotY",0); c,s = math.cos(rot),math.sin(rot)
    pts=[]
    for dx,dy,dz in [(-1,-1,-1),(1,-1,-1),(1,-1,1),(-1,-1,1),(-1,1,-1),(1,1,-1),(1,1,1),(-1,1,1)]:
        lx,ly,lz = dx*hx,dy*hy,dz*hz
        pts.append((px+lx*c+lz*s, py+ly, pz-lx*s+lz*c))
    return [([pts[4],pts[5],pts[6],pts[7]],1.08),
            ([pts[2],pts[3],pts[7],pts[6]],0.95),
            ([pts[1],pts[2],pts[6],pts[5]],0.82),
            ([pts[3],pts[0],pts[4],pts[7]],0.78)]

def main():
    os.makedirs(OUT, exist_ok=True)
    cat = load(); made = 0
    for pid, e in cat.items():
        d = e["dims"]; big = max(d["size"]["w"], d["size"]["d"], d["size"]["h"]) or 0.5
        sc = (S*0.62)/big
        img = Image.new("RGB",(S,S),(255,255,255)); dr = ImageDraw.Draw(img,"RGBA")
        # ไอโซเมตริก 30 องศา — สูตรเดียวกับที่ใช้ตรวจรูปทรงตอนพัฒนา
        # เขียนสูตรเองรอบแรกแล้วได้ภาพแบนบิด บทเรียนคืออย่าเดาสูตรฉายภาพ
        A = math.radians(30)
        def proj(p):
            x, y, z = p
            sx = (x - z) * math.cos(A) * sc
            sy = (-y + (x + z) * math.sin(A) * 0.5) * sc
            return (S / 2 + sx, S * 0.74 + sy)

        polys = []
        for part in e["parts"]:
            col = tone_rgb(d["color"], part["tone"])
            for pts, k in faces(part):
                depth = sum(v[0] + v[1] * 0.4 + v[2] for v in pts) / 4
                polys.append((depth, [proj(v) for v in pts], shade(col, k)))

        # เงาใต้สินค้า
        sh = Image.new("RGBA",(S,S),(0,0,0,0))
        fw,fd = d["footprint"]["w"]*sc, d["footprint"]["d"]*sc
        ImageDraw.Draw(sh).ellipse([S/2-fw*0.7, S*0.735-fd*0.26, S/2+fw*0.7, S*0.735+fd*0.26],
                                   fill=(70,58,48,55))
        img.paste(Image.alpha_composite(img.convert("RGBA"),
                  sh.filter(ImageFilter.GaussianBlur(7))).convert("RGB"),(0,0))
        dr = ImageDraw.Draw(img,"RGBA")
        for _,pts,col in sorted(polys,key=lambda t:t[0]):
            dr.polygon(pts, fill=col, outline=shade(col,0.72))
        img.save(os.path.join(OUT,pid+".jpg"), quality=86, optimize=True); made+=1
    print(f"  รูปย่อสินค้า {made} รูป -> {OUT}")

if __name__ == "__main__":
    main()
