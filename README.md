# 💕 Our Story — เว็บแอปวันครบรอบรายเดือน (Full Option)

เว็บแอปบันทึกความทรงจำวันครบรอบที่อัปเดตเพิ่มได้เรื่อย ๆ ทุกเดือน พร้อมรหัสล็อก PIN (`6968`), เพลงบรรเลงหวาน ๆ + เครื่องเล่นแผ่นเสียง, ผนังรูปโพลารอยด์, โหลเหตุผลที่รัก, คูปองขูดลุ้น, วงล้อสุ่มเดท, ควิซทายใจ และ **ระบบหลังบ้าน Cloud (รองรับทั้ง Firebase และ Supabase)** + **Auto-Deploy ขึ้น GitHub Pages / Firebase Hosting ฟรี!**

---

## 1. วิธีตั้งค่าระบบหลังบ้านด้วย Firebase (ฟรี 100% ไม่ต้องผูกบัตร — ใช้เวลา 2 นาที)

1. เข้า [console.firebase.google.com](https://console.firebase.google.com) → กด **Add project** (ตั้งชื่อโปรเจกต์ได้เลย)
2. ในเมนูซ้ายเลือก **Build → Realtime Database** → กด **Create Database** (เลือกโซน Singapore `asia-southeast1`)
3. แท็บ **Rules** ให้วางกฎจากไฟล์ `firebase/database.rules.json` แล้วกด **Publish**:
   ```json
   {
     "rules": {
       "anniversary": {
         ".read": true,
         ".write": true
       }
     }
   }
   ```
4. คัดลอก **Database URL** ที่ด้านบนของหน้า Data (เช่น `https://your-app-default-rtdb.asia-southeast1.firebasedatabase.app`)
5. **วิธีเชื่อมต่อ:**
   - **ลองทันทีในเว็บ:** กดปุ่ม **"หลังบ้าน / เพิ่มเดือน"** → แท็บ **หลังบ้าน Cloud** → เลือก **🔥 Firebase** → วาง Database URL → กด **"เชื่อมต่อ & บันทึกขึ้น Cloud"**
   - **ฝังถาวรบน GitHub Pages:** นำ URL ไปใส่ใน GitHub Repository → **Settings → Secrets and variables → Actions → New repository secret**:
     - Name: `VITE_FIREBASE_DB_URL`
     - Secret: `https://your-app-default-rtdb.asia-southeast1.firebasedatabase.app`

*(หากอยากใช้ **Supabase** แทน ก็สลับเป็นแท็บ Supabase และรันไฟล์ `supabase/schema.sql` ได้เช่นกันครับ)*

---

## 2. วิธีอัปขึ้น GitHub และเปิดเว็บฟรีบน GitHub Pages

1. สร้าง Repository ใหม่บน [github.com/new](https://github.com/new) (เช่น `our-anniversary-story`)
2. อัปโหลดไฟล์ในโฟลเดอร์นี้ขึ้น branch `main` (ผ่าน **GitHub Desktop** หรือ `git`):
   ```powershell
   git init
   git add .
   git commit -m "Initial anniversary web app"
   git branch -M main
   git remote add origin https://github.com/<ชื่อผู้ใช้ของคุณ>/<ชื่อ-repo>.git
   git push -u origin main
   ```
3. ในหน้า GitHub Repository ไปที่ **Settings → Pages → Source** เลือก **`GitHub Actions`**
4. รอ ~1 นาที GitHub จะ deploy เว็บให้ที่ `https://<ชื่อผู้ใช้ของคุณ>.github.io/<ชื่อ-repo>/`

*(หรือถ้าอยากขึ้น **Firebase Hosting** โดยตรง มีไฟล์ `firebase.json` เตรียมไว้แล้ว แค่รัน `npm run build` แล้ว `firebase deploy` ได้เลยครับ)*

---

## 3. รันทดสอบบนเครื่องตัวเอง
```powershell
npm install
npm run dev
```
รหัสผ่านเริ่มต้น: **`6968`** (เปลี่ยนได้ในหน้า **หลังบ้าน / เพิ่มเดือน → คู่รัก & PIN**)
