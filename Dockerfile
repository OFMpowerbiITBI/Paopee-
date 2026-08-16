# syntax=docker/dockerfile:1.7
#
# Paopee — เว็บ static ทั้งหมด ไม่มี build step
# ==========================================================================
#
#   docker compose up -d --build
#   เปิด http://localhost:8080
#
# รันจากรากโปรเจกต์ (โฟลเดอร์ที่มีไฟล์นี้) เท่านั้น
# ตรวจว่าอยู่ถูกที่: ต้องเห็นโฟลเดอร์ web/ อยู่ข้าง ๆ

FROM nginx:1.27-alpine

RUN rm -f /etc/nginx/conf.d/default.conf

# config ฝังในไฟล์นี้เลย ไม่อ้างไฟล์ภายนอก จะได้ไม่มีทาง COPY พลาด path
COPY <<'CONF' /etc/nginx/conf.d/paopee.conf
server {
    listen       80;
    server_name  _;
    root         /usr/share/nginx/html;
    index        index.html;

    # ชื่อสินค้าเป็นภาษาไทย ถ้าไม่ประกาศ charset เบราว์เซอร์บางตัวจะเดาผิดแล้วขึ้นเป็นขยะ
    charset utf-8;
    charset_types text/css application/javascript application/json image/svg+xml;

    server_tokens off;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-Frame-Options        "SAMEORIGIN" always;
    add_header Referrer-Policy        "strict-origin-when-cross-origin" always;

    gzip            on;
    gzip_vary       on;
    gzip_min_length 1024;
    gzip_comp_level 6;
    gzip_types      text/plain text/css application/javascript application/json
                    image/svg+xml application/xml;

    # ไลบรารีตรึงเวอร์ชันแล้ว cache ยาวได้
    location /vendor/ { expires 1y; add_header Cache-Control "public, immutable"; }
    location /images/ { expires 30d; add_header Cache-Control "public"; }
    location /models/ { expires 30d; add_header Cache-Control "public"; }

    # ไฟล์ข้อมูลสินค้าเปลี่ยนทุกครั้งที่แก้ราคาหรือขนาด
    # ถ้า cache ไว้นาน แก้แล้วลูกค้าจะไม่เห็น
    location ~ ^/(data|product-dimensions|furniture-shapes|scenes)\.js$ {
        expires -1;
        add_header Cache-Control "no-cache, must-revalidate";
    }

    location ~* \.(css|js)$ { expires 1h; add_header Cache-Control "public"; }

    # เว็บนี้เป็นไฟล์ .html จริงทุกหน้า ไม่ใช่ SPA
    # หน้าที่ขาดควรได้ 404 จริง จะได้รู้ว่าลิงก์เสีย
    location / { try_files $uri $uri/ =404; }

    location ~ /\.(?!well-known) { deny all; }
    location ~* \.(md|sql|csv|zip|log|conf|yml|yaml|py)$ { deny all; }

    error_page 404 /index.html;
}
CONF

# ขึ้นเฉพาะโฟลเดอร์ web/ — db/ มีข้อมูลผู้ใช้และคำสั่งซื้อ ห้ามเสิร์ฟออกเน็ต
COPY web/ /usr/share/nginx/html/

RUN chown -R nginx:nginx /usr/share/nginx/html && \
    find /usr/share/nginx/html -type f -exec chmod 444 {} \; && \
    find /usr/share/nginx/html -type d -exec chmod 555 {} \;

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -q --spider http://localhost/index.html || exit 1

CMD ["nginx", "-g", "daemon off;"]
