# Pokédex Web App (PokéAPI Live)

เว็บ Pokédex ภาษาไทย–อังกฤษ แบบ Zero-Build (HTML + Vanilla CSS + Vanilla JavaScript) ที่ดึงข้อมูลสดจาก [PokéAPI](https://pokeapi.co/) ครบทั้ง **1,025 โปเกมอน (Gen 1–9)**

## ฟีเจอร์
- **ค้นหา & กรองข้อมูลครบทั้ง 1,025 ตัว**: ค้นหาตามชื่อภาษาอังกฤษหรือหมายเลข (`#025`, `charizard`), กรองตามธาตุ (ดึงสดจาก `/api/v2/type/{name}`), กรองตาม Generation (Gen 1–9), และเรียงลำดับ (`#`, ชื่อ A–Z / Z–A)
- **Official Artwork + โหมด Shiny (✨)** พร้อม Fallback Sprite อัตโนมัติ
- **หน้ารายละเอียดแบบแท็บ** (`←` / `→` เพื่อเลื่อนตัวก่อนหน้า/ถัดไป, `Esc` เพื่อปิด):
  - **ข้อมูลทั่วไป**: คำอธิบาย, หมวดหมู่, ส่วนสูง, น้ำหนัก, Abilities, ท่าตัวอย่าง, และปุ่ม **🔊 ฟังเสียงร้อง (Cry)**
  - **ค่าพลัง (Stats)**: แท่ง Base Stat Bars + แผนภูมิเรดาร์ `<canvas>`
  - **วิวัฒนาการ**: แสดงทั้งสายตรงและสายแตกแขนง (เช่น Eevee) พร้อมเงื่อนไขและกดข้ามได้
  - **แพ้ทาง / ชนะทาง**: คำนวณอัตราความเสียหาย `4×`, `2×`, `0.5×`, `0.25×`, `0×` จากตารางธาตุ 18 ธาตุ
- **ตัวโปรด (Favorites)** และ **ธีม Light / Dark** บันทึกไว้ใน `localStorage`
- **เปรียบเทียบค่าพลัง (⚖️)** เลือกโปเกมอน 2 ตัวจากทั้ง 1,025 ตัวมาเทียบกันได้ทันที
- **Smart Caching**: แคชรายการหลักใน `localStorage` และแคชรายละเอียดใน Memory เพื่อลดการยิง API ซ้ำ

## วิธีเปิดใช้งาน

### 1. รันบนเครื่องของคุณ
เปิดโฟลเดอร์ `pokedex` แล้วรันเซิร์ฟเวอร์แบบใดก็ได้ เช่น:
```bash
# Python 3
python3 -m http.server 8080

# หรือ Node.js
npx serve .
```
จากนั้นเปิดเบราว์เซอร์ไปที่ `http://localhost:8080`

### 2. อัปขึ้น GitHub Pages (ฟรี)
1. Push โฟลเดอร์ `pokedex` (`index.html`, `styles.css`, `app.js`) ขึ้น GitHub Repository
2. ไปที่ **Settings → Pages → Build and deployment**
3. เลือก Branch `main` และโฟลเดอร์ `/ (root)` แล้วกด Save

## โครงสร้างไฟล์
- `index.html` — โครงสร้างหน้าเว็บและ Modal
- `styles.css` — Design System (Light/Dark theme, Skeleton loader, Responsive layout)
- `app.js` — ตัวจัดการ PokéAPI, Cache, Filter, Evolution Tree, Radar Chart และ Compare Tool
