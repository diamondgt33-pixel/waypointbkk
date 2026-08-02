-- WaypointBKK — default seed data (ported verbatim from the index.html prototype's
-- DEFAULT_GALLERY / DEFAULT_HERO_SLIDES / DEFAULT_PACKAGES / DEFAULT_REVIEWS /
-- DEFAULT_SETTINGS, with the dead `zh` fields dropped).
-- Run this once per project, AFTER schema.sql.
-- Idempotent: tours/vehicles/settings/section_visibility use "on conflict do nothing"
-- (they have a natural unique key); hero_slides/packages/reviews/tour_stops don't, so
-- each of those blocks is guarded to only insert if the table is still empty — safe to
-- re-run without creating duplicates either way.

-- ============================================================================
-- Tours
-- ============================================================================
insert into tours (slug, km, color, categories, rating, review_count, price_thb,
  duration_en, duration_th, name_en, name_th, tag_en, tag_th, desc_en, desc_th,
  max_adults, max_with_child, includes_toll, includes_staff_entrance, customize_fee,
  includes_en, includes_th, excludes_en, excludes_th) values
('ayutthaya-heritage', 100, 'linear-gradient(135deg,#7a6a3a,#241c14)', array['culture']::tour_category[],
  4.9, 128, 4990,
  '1 Day Trip - 10 Hours', 'ทริปวันเดียว - 10 ชม.',
  'Ayutthaya Heritage', 'ทัวร์มรดกอยุธยา',
  'Historic', 'ประวัติศาสตร์',
  'Ancient temples and royal ruins from the former capital of Thailand, a UNESCO World Heritage Site.',
  'วัดเก่าแก่และซากปรักหักพังของอดีตราชธานี มรดกโลกโดยยูเนสโก',
  4, 5, true, false, 1000,
  array['Private Xpeng G6 Premium Electric SUV','Local driver and unlimited travel photography','Complimentary short vlog of your trip','Bottled water and snacks','Hotel pickup and drop-off','Toll fees and parking'],
  array['รถ SUV ไฟฟ้า Xpeng G6 ส่วนตัว','คนขับท้องถิ่นและถ่ายภาพไม่จำกัด','วิดีโอสรุปทริปสั้นๆ','น้ำดื่มและขนมว่าง','รับ-ส่งถึงโรงแรม','รวมค่าทางด่วนและที่จอดรถ'],
  array['Entrance fees to ancient sites for foreign visitors (e.g. Wat Mahathat, Wat Phra Si Sanphet, Wat Chaiwatthanaram)','Meals and drinks'],
  array['ค่าเข้าโบราณสถาน (หากมีการเก็บสำหรับชาวต่างชาติ) เช่น วัดมหาธาตุ วัดพระศรีสรรเพชญ์ วัดไชยวัฒนาราม','ค่าอาหารและเครื่องดื่ม']
),
('floating-market-experience', 105, 'linear-gradient(135deg,#a2603f,#241c14)', array['culture','food']::tour_category[],
  4.8, 96, 4990,
  '1 Day Trip - 10 Hours', 'ทริปวันเดียว - 10 ชม.',
  'Floating Market Experience', 'ทัวร์ตลาดน้ำ',
  'Floating Market', 'ตลาดน้ำ',
  'A classic floating market with boat noodles, local sweets, and canal-side charm.',
  'ตลาดน้ำคลาสสิก ก๋วยเตี๋ยวเรือ ขนมพื้นบ้าน และบรรยากาศริมคลอง',
  4, 5, true, false, 1000,
  array['Private Xpeng G6 Premium Electric SUV','Local driver and unlimited travel photography','Complimentary short vlog of your trip','Bottled water and snacks','Hotel pickup and drop-off','Toll fees and parking'],
  array['รถ SUV ไฟฟ้า Xpeng G6 ส่วนตัว','คนขับท้องถิ่นและถ่ายภาพไม่จำกัด','วิดีโอสรุปทริปสั้นๆ','น้ำดื่มและขนมว่าง','รับ-ส่งถึงโรงแรม','รวมค่าทางด่วนและที่จอดรถ'],
  array['Boat ride fee at the floating market','Meals and drinks'],
  array['ค่าเรือที่ตลาดน้ำ','ค่าอาหารและเครื่องดื่ม']
),
('chonburi-escape', 123, 'linear-gradient(135deg,#2f6a5e,#12241f)', array['nature','family','beach']::tour_category[],
  4.7, 75, 5490,
  '1 Day Trip - 10.5 Hours', 'ทริปวันเดียว - 10.5 ชม.',
  'Chonburi Escape', 'ทัวร์หนีเที่ยวชลบุรี',
  'Beach and Nature', 'ทะเลและธรรมชาติ',
  'A zoo, fresh seafood, and a seaside glass skywalk on the eastern gulf coast.',
  'สวนสัตว์ อาหารทะเลสดใหม่ และสกายวอล์กชายฝั่งตะวันออก',
  4, 5, true, false, 1000,
  array['Private Xpeng G6 Premium Electric SUV','Local driver and unlimited travel photography','Complimentary short vlog of your trip','Bottled water and snacks','Hotel pickup and drop-off','Toll fees and parking'],
  array['รถ SUV ไฟฟ้า Xpeng G6 ส่วนตัว','คนขับท้องถิ่นและถ่ายภาพไม่จำกัด','วิดีโอสรุปทริปสั้นๆ','น้ำดื่มและขนมว่าง','รับ-ส่งถึงโรงแรม','รวมค่าทางด่วนและที่จอดรถ'],
  array['Khao Kheow Open Zoo entrance fee','Meals and drinks'],
  array['ค่าเข้าสวนสัตว์เปิดเขาเขียว','ค่าอาหารและเครื่องดื่ม']
),
('ratchaburi', 138, 'linear-gradient(135deg,#3f5a48,#1c2a20)', array['nature']::tour_category[],
  4.8, 52, 5490,
  '1 Day Trip - 11 Hours', 'ทริปวันเดียว - 11 ชม.',
  'Ratchaburi', 'ทัวร์ราชบุรี',
  'Nature', 'ธรรมชาติ',
  'Limestone hills, rock-carved Buddha images, and countryside cafes west of Bangkok.',
  'เขาหินปูน พระพุทธรูปแกะสลักบนหน้าผา และคาเฟ่ชนบทฝั่งตะวันตกของกรุงเทพฯ',
  4, 5, true, false, 1000,
  array['Private Xpeng G6 Premium Electric SUV','Local driver and unlimited travel photography','Complimentary short vlog of your trip','Bottled water and snacks','Hotel pickup and drop-off','Toll fees and parking'],
  array['รถ SUV ไฟฟ้า Xpeng G6 ส่วนตัว','คนขับท้องถิ่นและถ่ายภาพไม่จำกัด','วิดีโอสรุปทริปสั้นๆ','น้ำดื่มและขนมว่าง','รับ-ส่งถึงโรงแรม','รวมค่าทางด่วนและที่จอดรถ'],
  array['Entrance fees where applicable','Meals and drinks'],
  array['ค่าเข้าสถานที่ (ถ้ามี)','ค่าอาหารและเครื่องดื่ม']
),
('nakhon-nayok', 145, 'linear-gradient(135deg,#4b6a72,#1c2a2c)', array['nature']::tour_category[],
  4.8, 61, 5990,
  '1 Day Trip - 11.5 Hours', 'ทริปวันเดียว - 11.5 ชม.',
  'Nakhon Nayok', 'ทัวร์นครนายก',
  'Dam and Waterfall', 'เขื่อนและน้ำตก',
  'A scenic dam with a boat ride, and a refreshing waterfall east of Bangkok.',
  'เขื่อนวิวสวยพร้อมนั่งเรือ และน้ำตกสดชื่นฝั่งตะวันออกของกรุงเทพฯ',
  4, 5, true, false, 1000,
  array['Private Xpeng G6 Premium Electric SUV','Local driver and unlimited travel photography','Complimentary short vlog of your trip','Bottled water and snacks','Hotel pickup and drop-off','Toll fees and parking'],
  array['รถ SUV ไฟฟ้า Xpeng G6 ส่วนตัว','คนขับท้องถิ่นและถ่ายภาพไม่จำกัด','วิดีโอสรุปทริปสั้นๆ','น้ำดื่มและขนมว่าง','รับ-ส่งถึงโรงแรม','รวมค่าทางด่วนและที่จอดรถ'],
  array['Boat ride fee at Khun Dan Dam','Park or waterfall entrance fees where applicable','Meals and drinks'],
  array['ค่าเรือที่เขื่อนขุนด่าน','ค่าเข้าอุทยาน/น้ำตก (ถ้ามี)','ค่าอาหารและเครื่องดื่ม']
),
('kanchanaburi', 178, 'linear-gradient(135deg,#3a5a6e,#141f26)', array['nature','culture']::tour_category[],
  4.9, 112, 6490,
  '1 Day Trip - 13 Hours', 'ทริปวันเดียว - 13 ชม.',
  'Kanchanaburi', 'ทัวร์กาญจนบุรี',
  'Nature and History', 'ธรรมชาติและประวัติศาสตร์',
  'A seven-tiered waterfall, the historic River Kwai Bridge, and a hilltop temple.',
  'น้ำตกเจ็ดชั้น สะพานข้ามแม่น้ำแควประวัติศาสตร์ และวัดบนภูเขา',
  4, 5, true, false, 1000,
  array['Private Xpeng G6 Premium Electric SUV','Local driver and unlimited travel photography','Complimentary short vlog of your trip','Bottled water and snacks','Hotel pickup and drop-off','Toll fees and parking'],
  array['รถ SUV ไฟฟ้า Xpeng G6 ส่วนตัว','คนขับท้องถิ่นและถ่ายภาพไม่จำกัด','วิดีโอสรุปทริปสั้นๆ','น้ำดื่มและขนมว่าง','รับ-ส่งถึงโรงแรม','รวมค่าทางด่วนและที่จอดรถ'],
  array['Erawan National Park entrance fee','Meals and drinks'],
  array['ค่าเข้าอุทยานแห่งชาติเอราวัณ','ค่าอาหารและเครื่องดื่ม']
),
('khao-yai-premium', 210, 'linear-gradient(135deg,#6e8f6e,#232b22)', array['nature']::tour_category[],
  4.9, 145, 6990,
  '1 Day Trip - 13 Hours', 'ทริปวันเดียว - 13 ชม.',
  'Khao Yai Premium', 'ทัวร์เขาใหญ่พรีเมียม',
  'National Park', 'อุทยานแห่งชาติ',
  'Vineyards, a UNESCO-listed national park, and countryside cafes in the hills northeast of Bangkok.',
  'ไร่องุ่น อุทยานแห่งชาติมรดกโลก และคาเฟ่ชนบทบนเขาทางตะวันออกเฉียงเหนือของกรุงเทพฯ',
  4, 5, true, false, 1000,
  array['Private Xpeng G6 Premium Electric SUV','Local driver and unlimited travel photography','Complimentary short vlog of your trip','Bottled water and snacks','Hotel pickup and drop-off','Toll fees and parking'],
  array['รถ SUV ไฟฟ้า Xpeng G6 ส่วนตัว','คนขับท้องถิ่นและถ่ายภาพไม่จำกัด','วิดีโอสรุปทริปสั้นๆ','น้ำดื่มและขนมว่าง','รับ-ส่งถึงโรงแรม','รวมค่าทางด่วนและที่จอดรถ'],
  array['Khao Yai National Park entrance fee','Primo Piazza entrance fee if applicable','Hokkaido Flower Park entrance fee (seasonal)','Meals and drinks'],
  array['ค่าเข้าอุทยานแห่งชาติเขาใหญ่','ค่าเข้า Primo Piazza (ถ้ามี)','ค่าเข้า Hokkaido Flower Park (ตามช่วงเวลา)','ค่าอาหารและเครื่องดื่ม']
)
on conflict (slug) do nothing;

-- ============================================================================
-- Tour stops (itinerary) — referenced by tour slug. Guarded so re-running seed.sql
-- (e.g. after tours already existed via "on conflict do nothing" above) doesn't
-- duplicate every stop.
-- ============================================================================
do $$
begin
if not exists (select 1 from tour_stops) then
insert into tour_stops (tour_id, sort_order, time, name_en, name_th, desc_en) values
((select id from tours where slug='ayutthaya-heritage'), 0, '09:20', 'Wat Mahathat', 'วัดมหาธาตุ', 'Famous for the stone Buddha head entwined in tree roots, one of the most photographed spots in Ayutthaya.'),
((select id from tours where slug='ayutthaya-heritage'), 1, '10:20', 'Wat Phra Si Sanphet', 'วัดพระศรีสรรเพชญ์', 'The grandest temple within the old royal palace grounds, marked by three iconic chedis.'),
((select id from tours where slug='ayutthaya-heritage'), 2, '11:10', 'Viharn Phra Mongkhon Bophit', 'วิหารพระมงคลบพิตร', 'A hall housing one of the largest bronze Buddha images in Thailand.'),
((select id from tours where slug='ayutthaya-heritage'), 3, '12:00', 'Lunch: The Summer House or Busaba Cafe', 'อาหารกลางวันที่ The Summer House หรือ Busaba Cafe', 'A relaxed riverside lunch stop.'),
((select id from tours where slug='ayutthaya-heritage'), 4, '13:40', 'Wat Chaiwatthanaram', 'วัดไชยวัฒนาราม', 'A riverside temple with a striking Khmer-style prang, especially beautiful in late afternoon light.'),
((select id from tours where slug='ayutthaya-heritage'), 5, '15:00', 'Ayutthaya Cafe (Sala Ayutthaya)', 'คาเฟ่อยุธยา (ศาลาอยุธยา)', 'Coffee with a view over the old city ruins.'),
((select id from tours where slug='ayutthaya-heritage'), 6, '16:00', 'Souvenir Stop', 'จุดแวะซื้อของฝาก', 'A short stop for local snacks and souvenirs before heading back.'),

((select id from tours where slug='floating-market-experience'), 0, '09:20', 'Maeklong Railway Market', 'ตลาดร่มหุบแม่กลอง', 'A market famous for stalls that fold away as the train passes right through.'),
((select id from tours where slug='floating-market-experience'), 1, '10:30', 'Damnoen Saduak Floating Market', 'ตลาดน้ำดำเนินสะดวก', 'Boats piled high with tropical fruit and street food along the canal, with an optional boat ride.'),
((select id from tours where slug='floating-market-experience'), 2, '12:30', 'Seafood Lunch', 'อาหารกลางวันซีฟู้ด', 'Fresh seafood at a local restaurant.'),
((select id from tours where slug='floating-market-experience'), 3, '14:00', 'Wat Bang Kung', 'วัดบางกุ้ง', 'A temple shrine entirely engulfed by an ancient banyan tree.'),
((select id from tours where slug='floating-market-experience'), 4, '15:00', 'After The Rain Cafe', 'After The Rain Cafe', 'A scenic riverside cafe stop before heading back.'),

((select id from tours where slug='chonburi-escape'), 0, '09:20', 'Khao Kheow Open Zoo', 'สวนสัตว์เปิดเขาเขียว', 'A large open-style zoo where many animals roam in spacious natural enclosures.'),
((select id from tours where slug='chonburi-escape'), 1, '12:00', 'Seafood Lunch: Sea Salt or View Dee', 'อาหารกลางวันซีฟู้ดที่ Sea Salt หรือ View Dee', 'Fresh seafood with an ocean view.'),
((select id from tours where slug='chonburi-escape'), 2, '13:40', 'Bangsaen Beach', 'หาดบางแสน', 'A popular local beach for a relaxed walk by the sea.'),
((select id from tours where slug='chonburi-escape'), 3, '15:00', 'Hidden Lab Cafe', 'Hidden Lab Cafe', 'A quiet cafe stop for coffee and photos.'),
((select id from tours where slug='chonburi-escape'), 4, '16:30', 'Skywalk Ang Sila', 'สกายวอล์กอ่างศิลา', 'A glass-floor skywalk extending out over the sea.'),

((select id from tours where slug='ratchaburi'), 0, '10:00', 'Khao Ngu Stone Park', 'อุทยานหินเขางู', 'Limestone hills with ancient rock-carved Buddha images and grazing deer.'),
((select id from tours where slug='ratchaburi'), 1, '11:20', 'Na Satta Park', 'นาสัตตาพาร์ค', 'A scenic countryside park stop for photos.'),
((select id from tours where slug='ratchaburi'), 2, '13:00', 'Lunch', 'อาหารกลางวัน', 'A local lunch stop.'),
((select id from tours where slug='ratchaburi'), 3, '14:30', 'The Scenery Vintage Farm', 'The Scenery Vintage Farm', 'A countryside farm cafe with vintage-styled photo spots.'),
((select id from tours where slug='ratchaburi'), 4, '16:00', 'Coro Field (or seasonal cafe)', 'Coro Field (หรือคาเฟ่ตามฤดูกาล)', 'A flower field or seasonal cafe, depending on the time of year.'),

((select id from tours where slug='nakhon-nayok'), 0, '09:00', 'Khun Dan Prakan Chon Dam', 'เขื่อนขุนด่านปราการชล', 'One of the longest dams in Thailand, with a boat ride across the reservoir and views of Khao Chong Lom.'),
((select id from tours where slug='nakhon-nayok'), 1, '13:00', 'Lunch', 'อาหารกลางวัน', 'A local lunch stop.'),
((select id from tours where slug='nakhon-nayok'), 2, '14:30', 'Montreux Cafe', 'Montreux Cafe', 'A lakeside cafe stop.'),
((select id from tours where slug='nakhon-nayok'), 3, '16:00', 'Nang Rong Waterfall', 'น้ำตกนางรอง', 'A refreshing waterfall stop to end the day.'),

((select id from tours where slug='kanchanaburi'), 0, '09:40', 'Erawan Waterfall', 'น้ำตกเอราวัณ', 'A seven-tiered emerald waterfall, one of the most photographed falls in Thailand.'),
((select id from tours where slug='kanchanaburi'), 1, '13:00', 'Lunch at Keeree Tara', 'อาหารกลางวันที่ กีรีตารา', 'A riverside restaurant with a view of the River Kwai Bridge.'),
((select id from tours where slug='kanchanaburi'), 2, '14:30', 'River Kwai Bridge', 'สะพานข้ามแม่น้ำแคว', 'The historic World War Two bridge made famous in film and history.'),
((select id from tours where slug='kanchanaburi'), 3, '15:30', 'Wat Tham Suea', 'วัดถ้ำเสือ', 'Tiger Cave Temple, with a giant golden Buddha atop a hill.'),
((select id from tours where slug='kanchanaburi'), 4, '16:30', 'Meena Cafe', 'Meena Cafe', 'A relaxed cafe stop before the drive back.'),

((select id from tours where slug='khao-yai-premium'), 0, '10:00', 'Pirom Cafe', 'พิรมย์ คาเฟ่', 'A mountain-view cafe stop to start the day.'),
((select id from tours where slug='khao-yai-premium'), 1, '11:00', 'Khao Yai National Park', 'อุทยานแห่งชาติเขาใหญ่', 'A UNESCO World Heritage rainforest home to wild elephants and gibbons.'),
((select id from tours where slug='khao-yai-premium'), 2, '13:00', 'Midwinter Green', 'มิดวินเทอร์ กรีน', 'A green countryside stop for lunch and photos.'),
((select id from tours where slug='khao-yai-premium'), 3, '14:30', 'Primo Piazza', 'พรีโม่ พิอาซซ่า', 'An Italian-style vineyard and piazza with rolling hill views.'),
((select id from tours where slug='khao-yai-premium'), 4, '15:30', 'Hokkaido Flower Park (seasonal)', 'Hokkaido Flower Park (ตามฤดูกาล)', 'A seasonal flower field, open during cooler months.'),
((select id from tours where slug='khao-yai-premium'), 5, '16:30', 'Within Khaoyai', 'Within Khaoyai', 'A final scenic stop before the drive back to Bangkok.');
end if;
end $$;

-- ============================================================================
-- Hero slides (empty images/captions — admin uploads real banner photos). Guarded —
-- no natural unique key, so only seed if the table is still empty.
-- ============================================================================
do $$
begin
if not exists (select 1 from hero_slides) then
insert into hero_slides (image_url, color, caption_en, caption_th) values
('', 'linear-gradient(135deg,#7a6a3a,#241c14)', '', ''),
('', 'linear-gradient(135deg,#a2603f,#241c14)', '', ''),
('', 'linear-gradient(135deg,#2f6a5e,#12241f)', '', ''),
('', 'linear-gradient(135deg,#3a5a6e,#141f26)', '', '');
end if;
end $$;

-- ============================================================================
-- Packages. Guarded — no natural unique key, so only seed if the table is still empty.
-- ============================================================================
do $$
begin
if not exists (select 1 from packages) then
insert into packages (price_thb, unit_en, unit_th, featured, name_en, name_th, desc_en, desc_th, features_en, features_th) values
(2500, '/ day', '/ วัน', false,
  'Day Trip', 'ทริปวันเดียว',
  'Round-trip in a single day. Great for Ayutthaya, Kanchanaburi, or Amphawa.',
  'ไป-กลับภายในวันเดียว เหมาะกับอยุธยา กาญจนบุรี หรืออัมพวา',
  array['Sedan + driver (up to 3)','Up to 300 km/day','Custom stops along the way','Photographer not included'],
  array['รถเก๋ง + คนขับ (นั่งได้ 3 คน)','ระยะทางไม่เกิน 300 กม./วัน','วางแผนเส้นทางให้ตามจุดที่สนใจ','ไม่รวมช่างภาพ']
),
(7900, '/ trip', '/ ทริป', true,
  'Road Trip · 2D1N', 'โรดทริป 2 วัน 1 คืน',
  'Includes a photographer for the whole trip. Great for Hua Hin or Pattaya.',
  'รวมช่างภาพตลอดทริป เหมาะกับหัวหิน หรือพัทยา',
  array['SUV + driver (up to 5)','Full-day professional photographer','Raw photo files within 5 days','Itinerary adjustable mid-trip'],
  array['รถ SUV + คนขับ (นั่งได้ 5 คน)','ช่างภาพมืออาชีพเต็มวัน','ไฟล์ภาพดิบส่งภายใน 5 วัน','ปรับเส้นทางระหว่างทริปได้']
),
(13500, '/ trip', '/ ทริป', false,
  'Custom Long · 3D2N', 'ทริปตามใจ 3 วัน 2 คืน',
  'Design the whole route yourself, with a team supporting you throughout.',
  'ออกแบบเส้นทางเองทั้งหมด พร้อมทีมงานดูแลตลอดทริป',
  array['Van + driver (up to 8)','Photographer + trip recap video','Help planning lodging & meals','Unlimited plan changes before departure'],
  array['รถตู้ + คนขับ (นั่งได้ 8 คน)','ช่างภาพ + วิดีโอสรุปทริป','ผู้ช่วยวางแผนที่พักและร้านอาหาร','ปรับแผนได้ไม่จำกัดก่อนเดินทาง']
);
end if;
end $$;

-- ============================================================================
-- Reviews (admin-added seed reviews default approved). Guarded — no natural unique
-- key, so only seed if the table is still empty.
-- ============================================================================
do $$
begin
if not exists (select 1 from reviews) then
insert into reviews (name, country, rating, text_en, text_th, approved) values
('Emma Johnson', 'United Kingdom', 5, 'Amazing experience! WaypointBKK is a great guide and photographer. Highly recommended!', 'ประสบการณ์ยอดเยี่ยม ไกด์และช่างภาพเก่งมาก แนะนำเลยค่ะ', true),
('Michael Smith', 'Australia', 5, 'The SUV is very comfortable and the itinerary was perfect. We had a wonderful day!', 'รถ SUV สบายมาก แพลนทริปเป๊ะ วันนั้นสนุกมากครับ', true),
('Li Xiaoming', 'China', 5, 'A wonderful one-day trip, the driver was very professional and helped us take great photos!', 'ทริปวันเดียวที่ดีมาก คนขับมืออาชีพช่วยถ่ายรูปสวยๆให้เยอะเลย', true),
('Sophie Martin', 'France', 5, 'Perfect! Premium service, friendly guide, and gorgeous photos.', 'สมบูรณ์แบบ บริการดี ไกด์เป็นกันเอง รูปสวยมาก', true);
end if;
end $$;

-- ============================================================================
-- Settings + vehicle
-- ============================================================================
insert into settings (id, fuel_price_per_liter, extra_km_per_day, photographer_day_rate) values
(true, 34, 60, 2000)
on conflict (id) do nothing;

insert into vehicles (slug, label_en, label_th, day_rate, km_per_liter, max_adults, max_with_child, vehicle_photo_url, vehicle_color) values
('suv', 'Xpeng G6 SUV — up to 4 adults (5 with 1 child)', 'SUV Xpeng G6 — ผู้ใหญ่นั่งได้ 4 คน (5 คน หากมีเด็กเล็ก 1 คน)',
  3500, 10, 4, 5, '', 'linear-gradient(135deg,#3a5a6e,#141f26)')
on conflict (slug) do nothing;

-- ============================================================================
-- Section visibility (all visible by default)
-- ============================================================================
insert into section_visibility (section_id, visible) values
('hero', true), ('availability', true), ('tours', true), ('whyus', true),
('promo', true), ('reviews', true), ('trust', true), ('planner', true), ('newsletter', true)
on conflict (section_id) do nothing;
