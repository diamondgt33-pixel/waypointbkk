import type { Category } from "@/lib/constants";

// Mirrors supabase/seed.sql's tour rows — used by the admin "Reset Tours to Latest
// Defaults" danger-zone action, which runs client-side (staff session) via delete +
// re-insert rather than a server migration.
export interface DefaultTour {
  slug: string; km: number; color: string; categories: Category[];
  rating: number; review_count: number; price_thb: number;
  duration_en: string; duration_th: string; name_en: string; name_th: string;
  tag_en: string; tag_th: string; desc_en: string; desc_th: string;
  max_adults: number; max_with_child: number;
  includes_toll: boolean; includes_staff_entrance: boolean; customize_fee: number;
  includes_en: string[]; includes_th: string[]; excludes_en: string[]; excludes_th: string[];
  stops: { time: string; name_en: string; name_th: string; desc_en: string }[];
}

const STD_INCLUDES_EN = ["Private Xpeng G6 Premium Electric SUV", "Local driver and unlimited travel photography", "Complimentary short vlog of your trip", "Bottled water and snacks", "Hotel pickup and drop-off", "Toll fees and parking"];
const STD_INCLUDES_TH = ["รถ SUV ไฟฟ้า Xpeng G6 ส่วนตัว", "คนขับท้องถิ่นและถ่ายภาพไม่จำกัด", "วิดีโอสรุปทริปสั้นๆ", "น้ำดื่มและขนมว่าง", "รับ-ส่งถึงโรงแรม", "รวมค่าทางด่วนและที่จอดรถ"];

export const DEFAULT_TOURS: DefaultTour[] = [
  {
    slug: "ayutthaya-heritage", km: 100, color: "linear-gradient(135deg,#7a6a3a,#241c14)", categories: ["culture"],
    rating: 4.9, review_count: 128, price_thb: 4990,
    duration_en: "1 Day Trip - 10 Hours", duration_th: "ทริปวันเดียว - 10 ชม.",
    name_en: "Ayutthaya Heritage", name_th: "ทัวร์มรดกอยุธยา", tag_en: "Historic", tag_th: "ประวัติศาสตร์",
    desc_en: "Ancient temples and royal ruins from the former capital of Thailand, a UNESCO World Heritage Site.",
    desc_th: "วัดเก่าแก่และซากปรักหักพังของอดีตราชธานี มรดกโลกโดยยูเนสโก",
    max_adults: 4, max_with_child: 5, includes_toll: true, includes_staff_entrance: false, customize_fee: 1000,
    includes_en: STD_INCLUDES_EN, includes_th: STD_INCLUDES_TH,
    excludes_en: ["Entrance fees to ancient sites for foreign visitors (e.g. Wat Mahathat, Wat Phra Si Sanphet, Wat Chaiwatthanaram)", "Meals and drinks"],
    excludes_th: ["ค่าเข้าโบราณสถาน (หากมีการเก็บสำหรับชาวต่างชาติ) เช่น วัดมหาธาตุ วัดพระศรีสรรเพชญ์ วัดไชยวัฒนาราม", "ค่าอาหารและเครื่องดื่ม"],
    stops: [
      { time: "09:20", name_en: "Wat Mahathat", name_th: "วัดมหาธาตุ", desc_en: "Famous for the stone Buddha head entwined in tree roots, one of the most photographed spots in Ayutthaya." },
      { time: "10:20", name_en: "Wat Phra Si Sanphet", name_th: "วัดพระศรีสรรเพชญ์", desc_en: "The grandest temple within the old royal palace grounds, marked by three iconic chedis." },
      { time: "11:10", name_en: "Viharn Phra Mongkhon Bophit", name_th: "วิหารพระมงคลบพิตร", desc_en: "A hall housing one of the largest bronze Buddha images in Thailand." },
      { time: "12:00", name_en: "Lunch: The Summer House or Busaba Cafe", name_th: "อาหารกลางวันที่ The Summer House หรือ Busaba Cafe", desc_en: "A relaxed riverside lunch stop." },
      { time: "13:40", name_en: "Wat Chaiwatthanaram", name_th: "วัดไชยวัฒนาราม", desc_en: "A riverside temple with a striking Khmer-style prang, especially beautiful in late afternoon light." },
      { time: "15:00", name_en: "Ayutthaya Cafe (Sala Ayutthaya)", name_th: "คาเฟ่อยุธยา (ศาลาอยุธยา)", desc_en: "Coffee with a view over the old city ruins." },
      { time: "16:00", name_en: "Souvenir Stop", name_th: "จุดแวะซื้อของฝาก", desc_en: "A short stop for local snacks and souvenirs before heading back." },
    ],
  },
  {
    slug: "floating-market-experience", km: 105, color: "linear-gradient(135deg,#a2603f,#241c14)", categories: ["culture", "food"],
    rating: 4.8, review_count: 96, price_thb: 4990,
    duration_en: "1 Day Trip - 10 Hours", duration_th: "ทริปวันเดียว - 10 ชม.",
    name_en: "Floating Market Experience", name_th: "ทัวร์ตลาดน้ำ", tag_en: "Floating Market", tag_th: "ตลาดน้ำ",
    desc_en: "A classic floating market with boat noodles, local sweets, and canal-side charm.",
    desc_th: "ตลาดน้ำคลาสสิก ก๋วยเตี๋ยวเรือ ขนมพื้นบ้าน และบรรยากาศริมคลอง",
    max_adults: 4, max_with_child: 5, includes_toll: true, includes_staff_entrance: false, customize_fee: 1000,
    includes_en: STD_INCLUDES_EN, includes_th: STD_INCLUDES_TH,
    excludes_en: ["Boat ride fee at the floating market", "Meals and drinks"],
    excludes_th: ["ค่าเรือที่ตลาดน้ำ", "ค่าอาหารและเครื่องดื่ม"],
    stops: [
      { time: "09:20", name_en: "Maeklong Railway Market", name_th: "ตลาดร่มหุบแม่กลอง", desc_en: "A market famous for stalls that fold away as the train passes right through." },
      { time: "10:30", name_en: "Damnoen Saduak Floating Market", name_th: "ตลาดน้ำดำเนินสะดวก", desc_en: "Boats piled high with tropical fruit and street food along the canal, with an optional boat ride." },
      { time: "12:30", name_en: "Seafood Lunch", name_th: "อาหารกลางวันซีฟู้ด", desc_en: "Fresh seafood at a local restaurant." },
      { time: "14:00", name_en: "Wat Bang Kung", name_th: "วัดบางกุ้ง", desc_en: "A temple shrine entirely engulfed by an ancient banyan tree." },
      { time: "15:00", name_en: "After The Rain Cafe", name_th: "After The Rain Cafe", desc_en: "A scenic riverside cafe stop before heading back." },
    ],
  },
  {
    slug: "chonburi-escape", km: 123, color: "linear-gradient(135deg,#2f6a5e,#12241f)", categories: ["nature", "family", "beach"],
    rating: 4.7, review_count: 75, price_thb: 5490,
    duration_en: "1 Day Trip - 10.5 Hours", duration_th: "ทริปวันเดียว - 10.5 ชม.",
    name_en: "Chonburi Escape", name_th: "ทัวร์หนีเที่ยวชลบุรี", tag_en: "Beach and Nature", tag_th: "ทะเลและธรรมชาติ",
    desc_en: "A zoo, fresh seafood, and a seaside glass skywalk on the eastern gulf coast.",
    desc_th: "สวนสัตว์ อาหารทะเลสดใหม่ และสกายวอล์กชายฝั่งตะวันออก",
    max_adults: 4, max_with_child: 5, includes_toll: true, includes_staff_entrance: false, customize_fee: 1000,
    includes_en: STD_INCLUDES_EN, includes_th: STD_INCLUDES_TH,
    excludes_en: ["Khao Kheow Open Zoo entrance fee", "Meals and drinks"],
    excludes_th: ["ค่าเข้าสวนสัตว์เปิดเขาเขียว", "ค่าอาหารและเครื่องดื่ม"],
    stops: [
      { time: "09:20", name_en: "Khao Kheow Open Zoo", name_th: "สวนสัตว์เปิดเขาเขียว", desc_en: "A large open-style zoo where many animals roam in spacious natural enclosures." },
      { time: "12:00", name_en: "Seafood Lunch: Sea Salt or View Dee", name_th: "อาหารกลางวันซีฟู้ดที่ Sea Salt หรือ View Dee", desc_en: "Fresh seafood with an ocean view." },
      { time: "13:40", name_en: "Bangsaen Beach", name_th: "หาดบางแสน", desc_en: "A popular local beach for a relaxed walk by the sea." },
      { time: "15:00", name_en: "Hidden Lab Cafe", name_th: "Hidden Lab Cafe", desc_en: "A quiet cafe stop for coffee and photos." },
      { time: "16:30", name_en: "Skywalk Ang Sila", name_th: "สกายวอล์กอ่างศิลา", desc_en: "A glass-floor skywalk extending out over the sea." },
    ],
  },
  {
    slug: "ratchaburi", km: 138, color: "linear-gradient(135deg,#3f5a48,#1c2a20)", categories: ["nature"],
    rating: 4.8, review_count: 52, price_thb: 5490,
    duration_en: "1 Day Trip - 11 Hours", duration_th: "ทริปวันเดียว - 11 ชม.",
    name_en: "Ratchaburi", name_th: "ทัวร์ราชบุรี", tag_en: "Nature", tag_th: "ธรรมชาติ",
    desc_en: "Limestone hills, rock-carved Buddha images, and countryside cafes west of Bangkok.",
    desc_th: "เขาหินปูน พระพุทธรูปแกะสลักบนหน้าผา และคาเฟ่ชนบทฝั่งตะวันตกของกรุงเทพฯ",
    max_adults: 4, max_with_child: 5, includes_toll: true, includes_staff_entrance: false, customize_fee: 1000,
    includes_en: STD_INCLUDES_EN, includes_th: STD_INCLUDES_TH,
    excludes_en: ["Entrance fees where applicable", "Meals and drinks"],
    excludes_th: ["ค่าเข้าสถานที่ (ถ้ามี)", "ค่าอาหารและเครื่องดื่ม"],
    stops: [
      { time: "10:00", name_en: "Khao Ngu Stone Park", name_th: "อุทยานหินเขางู", desc_en: "Limestone hills with ancient rock-carved Buddha images and grazing deer." },
      { time: "11:20", name_en: "Na Satta Park", name_th: "นาสัตตาพาร์ค", desc_en: "A scenic countryside park stop for photos." },
      { time: "13:00", name_en: "Lunch", name_th: "อาหารกลางวัน", desc_en: "A local lunch stop." },
      { time: "14:30", name_en: "The Scenery Vintage Farm", name_th: "The Scenery Vintage Farm", desc_en: "A countryside farm cafe with vintage-styled photo spots." },
      { time: "16:00", name_en: "Coro Field (or seasonal cafe)", name_th: "Coro Field (หรือคาเฟ่ตามฤดูกาล)", desc_en: "A flower field or seasonal cafe, depending on the time of year." },
    ],
  },
  {
    slug: "nakhon-nayok", km: 145, color: "linear-gradient(135deg,#4b6a72,#1c2a2c)", categories: ["nature"],
    rating: 4.8, review_count: 61, price_thb: 5990,
    duration_en: "1 Day Trip - 11.5 Hours", duration_th: "ทริปวันเดียว - 11.5 ชม.",
    name_en: "Nakhon Nayok", name_th: "ทัวร์นครนายก", tag_en: "Dam and Waterfall", tag_th: "เขื่อนและน้ำตก",
    desc_en: "A scenic dam with a boat ride, and a refreshing waterfall east of Bangkok.",
    desc_th: "เขื่อนวิวสวยพร้อมนั่งเรือ และน้ำตกสดชื่นฝั่งตะวันออกของกรุงเทพฯ",
    max_adults: 4, max_with_child: 5, includes_toll: true, includes_staff_entrance: false, customize_fee: 1000,
    includes_en: STD_INCLUDES_EN, includes_th: STD_INCLUDES_TH,
    excludes_en: ["Boat ride fee at Khun Dan Dam", "Park or waterfall entrance fees where applicable", "Meals and drinks"],
    excludes_th: ["ค่าเรือที่เขื่อนขุนด่าน", "ค่าเข้าอุทยาน/น้ำตก (ถ้ามี)", "ค่าอาหารและเครื่องดื่ม"],
    stops: [
      { time: "09:00", name_en: "Khun Dan Prakan Chon Dam", name_th: "เขื่อนขุนด่านปราการชล", desc_en: "One of the longest dams in Thailand, with a boat ride across the reservoir and views of Khao Chong Lom." },
      { time: "13:00", name_en: "Lunch", name_th: "อาหารกลางวัน", desc_en: "A local lunch stop." },
      { time: "14:30", name_en: "Montreux Cafe", name_th: "Montreux Cafe", desc_en: "A lakeside cafe stop." },
      { time: "16:00", name_en: "Nang Rong Waterfall", name_th: "น้ำตกนางรอง", desc_en: "A refreshing waterfall stop to end the day." },
    ],
  },
  {
    slug: "kanchanaburi", km: 178, color: "linear-gradient(135deg,#3a5a6e,#141f26)", categories: ["nature", "culture"],
    rating: 4.9, review_count: 112, price_thb: 6490,
    duration_en: "1 Day Trip - 13 Hours", duration_th: "ทริปวันเดียว - 13 ชม.",
    name_en: "Kanchanaburi", name_th: "ทัวร์กาญจนบุรี", tag_en: "Nature and History", tag_th: "ธรรมชาติและประวัติศาสตร์",
    desc_en: "A seven-tiered waterfall, the historic River Kwai Bridge, and a hilltop temple.",
    desc_th: "น้ำตกเจ็ดชั้น สะพานข้ามแม่น้ำแควประวัติศาสตร์ และวัดบนภูเขา",
    max_adults: 4, max_with_child: 5, includes_toll: true, includes_staff_entrance: false, customize_fee: 1000,
    includes_en: STD_INCLUDES_EN, includes_th: STD_INCLUDES_TH,
    excludes_en: ["Erawan National Park entrance fee", "Meals and drinks"],
    excludes_th: ["ค่าเข้าอุทยานแห่งชาติเอราวัณ", "ค่าอาหารและเครื่องดื่ม"],
    stops: [
      { time: "09:40", name_en: "Erawan Waterfall", name_th: "น้ำตกเอราวัณ", desc_en: "A seven-tiered emerald waterfall, one of the most photographed falls in Thailand." },
      { time: "13:00", name_en: "Lunch at Keeree Tara", name_th: "อาหารกลางวันที่ กีรีตารา", desc_en: "A riverside restaurant with a view of the River Kwai Bridge." },
      { time: "14:30", name_en: "River Kwai Bridge", name_th: "สะพานข้ามแม่น้ำแคว", desc_en: "The historic World War Two bridge made famous in film and history." },
      { time: "15:30", name_en: "Wat Tham Suea", name_th: "วัดถ้ำเสือ", desc_en: "Tiger Cave Temple, with a giant golden Buddha atop a hill." },
      { time: "16:30", name_en: "Meena Cafe", name_th: "Meena Cafe", desc_en: "A relaxed cafe stop before the drive back." },
    ],
  },
  {
    slug: "khao-yai-premium", km: 210, color: "linear-gradient(135deg,#6e8f6e,#232b22)", categories: ["nature"],
    rating: 4.9, review_count: 145, price_thb: 6990,
    duration_en: "1 Day Trip - 13 Hours", duration_th: "ทริปวันเดียว - 13 ชม.",
    name_en: "Khao Yai Premium", name_th: "ทัวร์เขาใหญ่พรีเมียม", tag_en: "National Park", tag_th: "อุทยานแห่งชาติ",
    desc_en: "Vineyards, a UNESCO-listed national park, and countryside cafes in the hills northeast of Bangkok.",
    desc_th: "ไร่องุ่น อุทยานแห่งชาติมรดกโลก และคาเฟ่ชนบทบนเขาทางตะวันออกเฉียงเหนือของกรุงเทพฯ",
    max_adults: 4, max_with_child: 5, includes_toll: true, includes_staff_entrance: false, customize_fee: 1000,
    includes_en: STD_INCLUDES_EN, includes_th: STD_INCLUDES_TH,
    excludes_en: ["Khao Yai National Park entrance fee", "Primo Piazza entrance fee if applicable", "Hokkaido Flower Park entrance fee (seasonal)", "Meals and drinks"],
    excludes_th: ["ค่าเข้าอุทยานแห่งชาติเขาใหญ่", "ค่าเข้า Primo Piazza (ถ้ามี)", "ค่าเข้า Hokkaido Flower Park (ตามช่วงเวลา)", "ค่าอาหารและเครื่องดื่ม"],
    stops: [
      { time: "10:00", name_en: "Pirom Cafe", name_th: "พิรมย์ คาเฟ่", desc_en: "A mountain-view cafe stop to start the day." },
      { time: "11:00", name_en: "Khao Yai National Park", name_th: "อุทยานแห่งชาติเขาใหญ่", desc_en: "A UNESCO World Heritage rainforest home to wild elephants and gibbons." },
      { time: "13:00", name_en: "Midwinter Green", name_th: "มิดวินเทอร์ กรีน", desc_en: "A green countryside stop for lunch and photos." },
      { time: "14:30", name_en: "Primo Piazza", name_th: "พรีโม่ พิอาซซ่า", desc_en: "An Italian-style vineyard and piazza with rolling hill views." },
      { time: "15:30", name_en: "Hokkaido Flower Park (seasonal)", name_th: "Hokkaido Flower Park (ตามฤดูกาล)", desc_en: "A seasonal flower field, open during cooler months." },
      { time: "16:30", name_en: "Within Khaoyai", name_th: "Within Khaoyai", desc_en: "A final scenic stop before the drive back to Bangkok." },
    ],
  },
];
