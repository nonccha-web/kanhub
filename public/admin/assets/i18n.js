/* ============================================================
   KAN ERP — ภาษา ไทย / English ของหลังบ้าน (16 ธ.ค. 69)
   ใช้กับ: ปฏิทินการตลาด (cmo/campaign-calendar) · ตารางโพสต์ (tasks/#/posts + grid.js) · งานทั้งหมด (tasks/#/all #/me #/task #/new)
   หน้าบันทึกงาน (worklog.js) มีตารางคำแปลของตัวเอง แต่ใช้ค่าภาษาที่จำไว้ตัวเดียวกัน (localStorage kan-wl-lang)

   วิธีใช้: KAN_I18N.t('ข้อความไทย') — คีย์คือข้อความไทยเอง
     · โหมดไทย คืนข้อความเดิมเป๊ะ · โหมด EN หาไม่เจอ = ใช้ไทยไปก่อน (ไม่มีวันขึ้นช่องว่าง)
     · ใส่ชิ้น HTML ได้ ('<b>ชื่อ</b>') ตัวแปลจะแปลเฉพาะข้อความระหว่าง < > "
     · คำไทยคำเดียวแต่อังกฤษคนละคำ ใส่ท้าย ~xxx เช่น t('แก้~log') → โหมดไทยตัด ~log ทิ้งให้เอง
     · เว้นวรรคหน้า/หลังมีผล: หาแบบตรงตัวก่อน ไม่เจอค่อยตัดเว้นวรรคแล้วใส่คืน
   ห้ามแปล "ค่าที่เก็บลงฐานข้อมูล" (ชื่อสาขา ช่องทาง หมายเหตุอัตโนมัติ) — แปลได้เฉพาะตอนแสดงผล
   เพิ่มข้อความใหม่ในสองหน้านี้ = ห่อ T()/L() แล้วเติมคำแปลในไฟล์นี้ + bump ?v=
   ============================================================ */
(function (global) {
  'use strict';
  var KEY = 'kan-wl-lang';
  var TH = /[฀-๿]/;
  var has = Object.prototype.hasOwnProperty;

  /* ---------- คำที่ใช้ร่วมกันทั้งสองหน้า ---------- */
  var COMMON = {
    'มกราคม': 'January', 'กุมภาพันธ์': 'February', 'มีนาคม': 'March', 'เมษายน': 'April', 'พฤษภาคม': 'May', 'มิถุนายน': 'June',
    'กรกฎาคม': 'July', 'สิงหาคม': 'August', 'กันยายน': 'September', 'ตุลาคม': 'October', 'พฤศจิกายน': 'November', 'ธันวาคม': 'December',
    'ม.ค.': 'Jan', 'ก.พ.': 'Feb', 'มี.ค.': 'Mar', 'เม.ย.': 'Apr', 'พ.ค.': 'May', 'มิ.ย.': 'Jun',
    'ก.ค.': 'Jul', 'ส.ค.': 'Aug', 'ก.ย.': 'Sep', 'ต.ค.': 'Oct', 'พ.ย.': 'Nov', 'ธ.ค.': 'Dec',
    'อา': 'Sun', 'จ': 'Mon', 'อ': 'Tue', 'พ': 'Wed', 'พฤ': 'Thu', 'ศ': 'Fri', 'ส': 'Sat',
    'อาทิตย์': 'Sunday', 'จันทร์': 'Monday', 'อังคาร': 'Tuesday', 'พุธ': 'Wednesday', 'พฤหัสบดี': 'Thursday', 'พฤหัส': 'Thursday',
    'ศุกร์': 'Friday', 'เสาร์': 'Saturday',
    /* ชื่อสาขา/เพจ/ช่องทาง — แปลเฉพาะตอนแสดง ค่าในฐานข้อมูลยังเป็นไทย */
    'Kan Store สุราษฎร์': 'Kan Store Surat Thani', 'Kan Store ชุมพร': 'Kan Store Chumphon', 'Kan Store นคร': 'Kan Store Nakhon',
    'สุราษฎร์': 'Surat Thani', 'ชุมพร': 'Chumphon', 'นคร': 'Nakhon', 'สหไทย': 'Sahathai', 'อื่นๆ': 'Other',
    'KST#1 ชุมพร': 'KST#1 Chumphon', 'KST#2 นคร': 'KST#2 Nakhon', 'KST#3 สุราษฎร์': 'KST#3 Surat Thani',
    'หน้าร้าน': 'In store', 'ขายส่ง': 'Wholesale',
    'โปรโมชั่น': 'Promotion', 'โปรโมชัน': 'Promotion', 'คอนเทนต์': 'Content', 'Event / กิจกรรม': 'Event / activity',
    'วันนี้': 'Today', 'เมื่อวาน': 'Yesterday', 'พรุ่งนี้': 'Tomorrow', 'ตกลง': 'OK', 'บันทึกแล้ว': 'Saved', 'ปิด': 'Close',
    'กรุณาเข้าสู่ระบบ': 'Please log in', 'ยังไม่ได้ผูกฐานข้อมูล': 'The database is not connected',
    'บัญชีนี้รอหัวหน้าอนุมัติ': 'This account is waiting for approval',
    'สิทธิ์ของคุณในเมนูนี้เป็นแบบดูอย่างเดียว': 'You have view-only access to this menu'
  };

  /* ---------- ปฏิทินการตลาด ---------- */
  var CAL = {
    'ปฏิทินการตลาด — KAN ERP': 'Marketing calendar — KAN ERP',
    'ปฏิทินการตลาด': 'Marketing calendar',
    'โปรโมชั่น · Event / กิจกรรม · คอนเทนต์ ทั้งปี ราย สาขา × ช่องทาง — คลิกวันไหนก็ได้เพื่อเพิ่ม':
      'Promotions · events / activities · content for the whole year, by branch × channel — click any day to add an item',
    'ปีก่อนหน้า': 'Previous year', 'ปีถัดไป': 'Next year', 'มุมมอง': 'View', 'ปฏิทินรายเดือน': 'Monthly calendar',
    'ปฏิทิน': 'Calendar', 'ตาราง': 'Table', 'ตาราง — จัดกลุ่ม พิมพ์เพิ่มได้เลย': 'Table — group items and type to add',
    'เพิ่มรายการ': 'Add item', 'เมนูเพิ่มเติม': 'More', 'สำรองไฟล์ · นำเข้า · สไลด์': 'Back up · import · slides',
    'สไลด์ (พรีเซนต์)': 'Slides (present)', 'หน้าโปรโมชั่นที่ลูกค้าเห็น': 'Promotion page customers see',
    'สำรองไฟล์': 'Back up to file', 'นำเข้าไฟล์สำรอง': 'Import backup file',
    'กำลังเปิดจากไฟล์ในเครื่อง — ข้อมูลเก็บในเบราว์เซอร์นี้เท่านั้น และแนบรูปไม่ได้ · เปิดที่':
      'Opened from a local file — data is kept in this browser only and images can’t be attached · open',
    'เพื่อบันทึกขึ้นเซิร์ฟเวอร์': 'to save to the server',
    'KAN ERP · ปฏิทินการตลาด · ข้อมูลและรูปเก็บบนเซิร์ฟเวอร์ (Cloudflare D1) ทีมเห็นชุดเดียวกัน':
      'KAN ERP · Marketing calendar · data and images are stored on the server (Cloudflare D1), so the whole team sees the same thing',
    'เพิ่มรายการใหม่': 'Add new item', 'ประเภท': 'Type', 'สีของรายการขึ้นเองตามประเภท': 'The item’s color follows its type',
    'ชื่อ': 'Name', 'เช่น ลดกระหน่ำสิ้นเดือน': 'e.g. Month-end sale', 'ขอบเขต': 'Period', 'ระบุช่วงวัน': 'Date range',
    'ทั้งเดือน~html': 'Whole month', '+ เพิ่มช่วงวัน': '+ Add date range', 'เดือน': 'Month', 'เวลาเริ่ม': 'Start time', 'เวลาจบ': 'End time',
    'ทำซ้ำ': 'Repeat', 'ครั้งเดียว': 'Once', 'ทุกสัปดาห์': 'Weekly', 'ทุกเดือน': 'Monthly', 'เลือกเร็ว:': 'Quick pick:',
    'จ – พฤ': 'Mon – Thu', 'ศ – อา': 'Fri – Sun', 'จ – ศ': 'Mon – Fri', 'ทุกวัน': 'Every day',
    'ทำซ้ำไปจนถึงวันที่': 'Repeat until', 'ทำซ้ำไปจนถึงเดือน': 'Repeat until month', 'สถานะ': 'Status',
    'วางแผน': 'Planned', 'กำลังทำ': 'In progress', 'จบแล้ว': 'Finished', 'ช่องทาง': 'Channels', 'สาขา': 'Branch',
    'งานที่ไม่ได้อยู่ในสาขา เช่น on tour / ออกบูธ / ออนไลน์ล้วน ให้เลือก': 'For work outside the branches, such as on tour, booths or online only, choose',
    'ผู้รับผิดชอบ': 'Owner', 'พิมพ์ชื่อแล้วเลือก': 'Type a name and select',
    'พิมพ์แล้วเลือกจากคนที่มีบัญชีในระบบ (รวมฝ่ายบัญชี) · ใส่ได้หลายคน': 'Type, then pick from people with an account (including Accounting) · you can add several',
    'ต้องให้ฝ่ายบัญชีตั้งค่าในระบบ': 'Accounting needs to set this up in the system', 'คูปอง': 'Coupon',
    'ให้ฝ่ายบัญชีตั้งอะไร เช่น ลด 20% ทุกชิ้น · โค้ด KAN20 · ใช้ได้ทุกสาขา': 'What should Accounting set up? e.g. 20% off everything · code KAN20 · valid at all branches',
    'งบ (บาท)': 'Budget (THB)', 'ข้อความถึงลูกค้า': 'Message to customers',
    'เช่น ซื้อครบ 500 บาท ลด 50 บาท · เฉพาะหน้าร้าน · ของมีจำนวนจำกัด': 'e.g. Spend 500 THB, get 50 THB off · in store only · while stocks last',
    '⚠ กรอกช่องนี้แล้ว': '⚠ If you fill this in,', 'ลูกค้าจะเห็น': 'customers will see it',
    'ในหน้าโปรโมชั่นของ LINE (kan-hub.com/promo) — ลูกค้าเห็นล่วงหน้า 1 วันก่อนเริ่ม พร้อมรูปแรกที่แนบเป็นแบนเนอร์ · ว่างไว้ = ลูกค้าเห็นแค่รูป ชื่อ และวันที่':
      ' on the LINE promotion page (kan-hub.com/promo) — from 1 day before it starts, with the first attached image as the banner · leave blank = customers see only the image, name and dates',
    'รายละเอียด': 'Details', '(ภายในทีม ลูกค้าไม่เห็น)': '(team only, customers don’t see this)',
    'สิ่งที่ต้องทำ ของแถม เงื่อนไข ฯลฯ': 'What to do, free gifts, conditions, etc.',
    'ลบ': 'Delete', 'ทำสำเนา': 'Duplicate', 'ยกเลิก': 'Cancel', 'บันทึก': 'Save',
    'สร้างรายการใหม่โดยก๊อปทุกอย่างจากอันนี้ (รวมรูป) แล้วค่อยแก้วันที่': 'Create a new item copying everything from this one (images included), then change the dates',

    'ขายส่ง': 'Wholesale', 'สิทธิพิเศษ': 'Privilege', 'ล็อตใหม่': 'New lot', 'แคมเปญ / อีเว้นท์': 'Campaign / event', 'จองคิว': 'Queue booking',
    'ปิดร้าน': 'Store closed', 'คอนเทนต์ โพสต์/วิดีโอ': 'Content: post / video',
    'โพสต์': 'Posts', 'งาน': 'Tasks', ' ค้าง': ' open', 'ครบ': 'all done', 'ครบ ': 'All done: ',
    'วันที่': 'Date', 'สัปดาห์': 'Week', 'ทั้งหมด': 'All', 'ฉัน': 'Me', 'คนอื่น': 'Others', 'ไม่ระบุ (งานเก่า)': 'Not recorded (older items)',
    'ยังไม่ระบุสาขา': 'No branch set',
    'รอทำ': 'To do', 'รอตรวจ': 'Awaiting review', 'เสร็จแล้ว': 'Done', 'ติดปัญหา': 'Blocked', 'ช่องอื่น': 'Other channels',
    'ยังไม่มีโพสต์ งานป้าย หรืองานอื่นผูกกับโปรฯ นี้เลย — โปรฯ ทุกอันต้องมีอย่างน้อยโพสต์ LINE': 'No post, signage job or other task is linked to this item — every promotion needs at least a LINE post',
    'ยังไม่มีสื่อ': 'No media yet',
    'ยังไม่มีโพสต์ช่องทาง LINE สำหรับโปรฯ นี้ (มีเฉพาะช่องอื่น)': 'No LINE post for this item yet (other channels only)',
    'งานป้าย ': 'Signage jobs: ', ' งาน · ติดตั้งเสร็จ ': ' · installed ', ' · งานที่ช้าสุดอยู่ขั้น “': ' · slowest is at “', '” (ผ่านแล้ว ': '” (passed ',
    ' จาก ': ' of ', ' ขั้น)': ' stages)', ' · เลยกำหนด ': ' · overdue: ', ' งาน': ' jobs', 'ป้าย': 'Signage', 'ติดตั้งครบ': 'all installed',
    'โพสต์ที่ผูกกับโปรฯ นี้ ': 'Posts linked to this item: ', ' โพสต์ · ลงแล้ว ': ' · posted ', ' · ยังไม่ลง ': ' · not posted ', ' (เลยวันที่ต้องลง ': ' (past due: ',
    'งานอื่น (คลิป/คอนเทนต์/จัดร้าน) ': 'Other tasks (clips / content / store setup): ', ' งาน · เสร็จ ': ' · done ',
    'กำลังสร้าง…': 'Creating…', 'สร้างโพสต์ LINE ': 'Created ', ' แถว (': ' LINE post row(s) (', ' รอบ': ' occurrence(s)', ') ในตารางโพสต์แล้ว': ') in the post schedule',
    'สร้างงานป้าย ': 'Created ', ' งาน (': ' signage job(s) (', ') มอบพิซซ่าแล้ว': '), assigned to Pizza',
    'สร้างไม่สำเร็จ — ลองใหม่': 'Couldn’t create — try again', 'สร้างไม่สำเร็จ: ': 'Couldn’t create: ',
    'โพสต์ LINE': 'LINE posts', 'LINE ลงแล้ว ': 'LINE posted ', ' · เลยวัน ': ' · past due ',
    'สร้างแถวโพสต์ LINE ในตารางโพสต์ให้ทุกสาขาของโปรฯ นี้ทันที': 'Create LINE post rows in the post schedule now, for every branch of this item',
    'LINE ✗ — + สร้างโพสต์ LINE': 'LINE ✗ — + Create LINE post', ' ลงแล้ว ': ' posted ', 'ลงแล้ว ': 'Posted ',
    'สร้างงานป้าย 6 ขั้นให้ทุกสาขาของโปรฯ นี้ทันที (มอบพิซซ่า เปลี่ยนได้)': 'Create a 6-stage signage job now for every branch of this item (assigned to Pizza, can be changed)',
    'ป้าย ✗ — + สร้างงานป้าย': 'Signage ✗ — + Create signage job',
    'ยังไม่มีสื่อผูกกับโปรฯ นี้เลย — กดปุ่มด้านบนสร้างได้ทันที หรือ ': 'No media is linked to this item yet — use the buttons above to create it, or ', 'สั่งงานอื่น': 'assign another task',
    ' · เลยกำหนด': ' · overdue',
    'ออกแบบ': 'Design', 'แบบเสร็จ': 'Design ready', 'ส่งโรงพิมพ์': 'Sent to printer', 'ผลิต': 'In production', 'ของถึงสาขา': 'Arrived at branch', 'ติดตั้ง': 'Installed',
    'เสร็จ': 'Done', 'เสร็จทุกขั้น': 'All stages done', 'ยังไม่ตั้งขั้น': 'No stage set',

    ' · วัน': ' · ', ' น.': '', 'เริ่ม ': 'from ', 'ถึง ': 'until ', 'ถึง': 'to', 'ทุก ': 'Every ', 'ทั้งเดือน ทุกเดือน · ': 'Whole month, every month · ',
    'ทั้งเดือน': 'All of ', 'ทุกเดือน วันที่ ': 'Monthly on day ', ' · ถึง ': ' · until ',
    'จัดกลุ่มตาม': 'Group by', 'รายการทั้งปี': 'Items this year', 'รายการ': 'items', 'รายการ~cap': 'Items', 'กำลังทำอยู่วันนี้': 'Running today', 'ยังไม่เริ่ม': 'Not started',
    'งบรวมทั้งปี': 'Budget this year', ' รายการ': ' items', 'เดือนก่อน (': 'Previous month (', 'เดือนถัดไป (': 'Next month (',
    'เพิ่มรายการวันที่ ': 'Add an item on day ', ' เริ่มวันนี้': ' starts on this day', '+ อีก ': '+ ',
    'ทั้งปี ': 'Full year ', 'คลิกแถบในปฏิทินเพื่อเลือก แล้วแก้ทีเดียวจากแถบด้านล่าง': 'Click bars in the calendar to select them, then edit them together from the bar below',
    'เสร็จ (ปิดโหมดเลือก)': 'Done (stop selecting)', 'เลือกหลายรายการ': 'Select multiple', '+ แผนทั้งเดือนนี้': '+ Whole-month plan',
    'แผนทั้งเดือน': 'Whole-month plans', 'ไม่ผูกกับวันไหน': 'Not tied to a day', 'ไม่ผูกกับสัปดาห์ไหน': 'Not tied to a week', 'วันนี้ · ': 'Today · ',
    ' (ต่อถึง ': ' (continues to ', 'สัปดาห์ที่คาบเดือน นับรวมกับ W4 ของ': 'Week spans two months, counted as W4 of ',
    'เลือก ': 'Select ', 'กดเพื่อแก้ชื่อ': 'Click to edit the name', 'กดเพื่อเปลี่ยนประเภท': 'Click to change the type', 'กดเพื่อแก้ช่วงวัน': 'Click to edit the dates',
    'กดเพื่อเปลี่ยนสถานะ': 'Click to change the status', 'กดเพื่อแก้สาขา': 'Click to edit branches', 'กดเพื่อแก้ช่องทาง': 'Click to edit channels',
    'กดเพื่อแก้งบ': 'Click to edit the budget', 'กดเพื่อแก้ผู้รับผิดชอบ': 'Click to edit the owner',
    'ก๊อปอันนี้เป็นรายการใหม่ (รวมรูป) แล้วค่อยแก้วันที่': 'Copy this as a new item (images included), then change the dates',
    'เปิดรายละเอียด': 'Open details', 'เปิดรายละเอียดทั้งหมด': 'Open full details', 'เลือกทั้งกลุ่ม': 'Select the whole group',
    '+ เพิ่ม': '+ Add ', 'ใน': ' in ', 'เลือกเดือนเพื่อดูเฉพาะเดือนนั้น': 'Pick a month to see only that month', '+ เพิ่มรายการ': '+ Add item',
    'ช่วงวัน': 'Dates', 'งบ': 'Budget', 'สื่อที่ผูกไว้': 'Linked media',
    'ติ๊กช่องหน้าแถวเพื่อแก้หลายรายการทีเดียว (Shift = เลือกเป็นช่วง · สูงสุด ': 'Tick rows to edit several at once (Shift = select a range · up to ',
    ' รายการ) · กดที่ช่องเพื่อแก้ได้เลย · กดหัวกลุ่มเพื่อพับ · ปุ่ม + ท้ายกลุ่มจะเติม W/ประเภท/สาขาให้เอง · W1 = อาทิตย์แรก–9 · W2 = 10–16 · W3 = 17–23 · W4 = 24–สิ้นเดือน (สัปดาห์ที่คาบไปเดือนหน้านับเป็น W4 ของเดือนนี้ทั้งสัปดาห์)':
      ' items) · click a cell to edit it · click a group heading to collapse it · the + button under a group fills in its week, type or branch · W1 = first Sunday–9 · W2 = 10–16 · W3 = 17–23 · W4 = 24–end of month (a week that runs into next month counts as W4 of this month)',
    'ยังไม่มี': 'No ', 'ในช่วงนี้': ' in this period', 'เพิ่ม': 'Add ',
    'เลือกได้ครั้งละไม่เกิน ': 'You can select up to ', 'งานอื่น ': 'Other tasks: ', 'โพสต์ ': 'Posts ',
    'เลื่อนวัน': 'Shift dates', 'ตั้งวันใหม่': 'Set new dates', 'ตั้งเป็นของฉัน': 'Make mine',
    'เพิ่มเข้าไป': 'Add', 'แทนที่ทั้งหมด': 'Replace all', 'เอาออก': 'Remove', 'ใช้กับ ': 'Apply to ', 'เลื่อนทุกรายการ': 'Shift every item', 'วัน': 'days',
    'บวก = เลื่อนไปข้างหน้า · ลบ = ถอยหลัง · รายการที่มีหลายช่วง/ทำซ้ำ เลื่อนทั้งชุดเท่ากัน': 'Plus = later · minus = earlier · items with several ranges or repeats move together by the same amount',
    'ตั้งช่วงวันใหม่ให้ทุกรายการ': 'Set new dates for every item',
    'วันสิ้นสุดว่างไว้ = วันเดียว · รายการที่ตั้งหลายช่วง/ทำซ้ำไว้ จะเหลือช่วงนี้ช่วงเดียว': 'Leave the end date blank for a single day · items with several ranges or repeats will keep only this range',
    'ทุกรายการจะเหลือแค่คนที่เลือก (ว่างไว้ = ล้างผู้รับผิดชอบ)': 'Every item will keep only the people you pick (blank = clear the owner)',
    'เอาคนที่เลือกออกจากทุกรายการ': 'Remove the people you pick from every item', 'เพิ่มคนที่เลือกเข้าไป คนเดิมยังอยู่': 'Add the people you pick and keep the current ones',
    'เปลี่ยนสถานะเป็น': 'Change status to', 'เปลี่ยนประเภทเป็น': 'Change type to',
    'ตั้ง ': 'Mark these ', ' รายการนี้เป็นงานที่คุณสร้าง?': ' items as created by you?', 'ยืนยัน ตั้งเป็นของฉัน': 'Yes, make them mine',
    'ลบ ': 'Delete ', ' รายการนี้ออกจากปฏิทิน?': ' selected items from the calendar?', 'ยืนยันลบ ': 'Yes, delete ',
    'งาน/ป้าย/โพสต์ที่ผูกไว้ถูกลบตามด้วย (': 'Linked tasks, signage and posts are deleted too (', 'ไม่มีงานหรือโพสต์ผูกไว้': 'No linked tasks or posts',
    'เลือกอยู่ ': 'Selected ', 'ยกเลิกเลือก': 'Clear selection', ' · วันเดียว': ' · one day', 'ใส่จำนวนวันก่อน': 'Enter the number of days first',
    'เลื่อนไปข้างหน้า ': 'Moved later by ', 'ถอยหลัง ': 'Moved earlier by ', ' วัน': ' days', 'เลือกวันเริ่มก่อน': 'Pick a start date first',
    'ตั้งช่วงวันใหม่เป็น ': 'New dates: ', 'เลือกชื่อก่อน': 'Pick a name first', 'เลือกสาขาก่อน': 'Pick a branch first', '(ว่าง)': '(blank)',
    'เอา ': 'Remove ', ' ออกจาก': ' from ', ' ออก': '', 'สถานะ → ': 'Status → ', 'ประเภท → ': 'Type → ', 'ผู้สร้าง → คุณ': 'Creator → you', 'ลบออกจากปฏิทิน': 'Deleted from the calendar',
    'แก้ ': 'Updated ', ' รายการแล้ว': ' items', 'แก้ไม่สำเร็จ: ': 'Couldn’t update: ', 'บันทึกไม่สำเร็จ: ': 'Couldn’t save: ',
    'เพิ่ม “': 'Added “', '” แล้ว — กดที่ช่องเพื่อใส่รายละเอียดต่อ': '” — click a cell to fill in the details',
    'เพิ่มในเครื่องนี้ (ยังไม่ขึ้นเซิร์ฟเวอร์)': 'Added on this device (not on the server yet)', 'เพิ่มไม่สำเร็จ: ': 'Couldn’t add: ', 'ชื่อว่างไม่ได้': 'The name can’t be blank',
    'พิมพ์ชื่อแล้วกด Enter': 'Type a name and press Enter', 'รายละเอียดเพิ่ม…': 'More details…', 'ยังไม่มีแผน': 'Nothing planned',
    'เดือนนี้ แต่ละสาขาทำอะไร': 'What each branch is doing this month', 'เดือน~of': ' · ', 'ทั้งปี ~of': ' · full year ', 'แก้ไข': 'Edit',
    'ดูเฉพาะ': 'Show only', 'ทุกสาขา': 'All branches', 'สร้างโดย': 'Created by', 'สีแถบ': 'Bar color', 'ตามประเภท': 'By type', 'ตามผู้สร้าง': 'By creator',
    'ว่างไว้ = วันเดียว': 'Blank = one day', ' · รวม ': ' · total ', ' · ก่อนวันเริ่ม': ' · before the start date', 'วันเริ่ม': 'Start date', 'วันสิ้นสุด': 'End date', 'ลบช่วงนี้': 'Remove this range',
    'เริ่มตั้งแต่วันที่': 'Starting from', 'เดือนสุดท้ายต้องไม่มาก่อนเดือนเริ่ม': 'The last month can’t be before the first month',
    'ทำซ้ำ: ทั้งเดือน ทุกเดือน · ': 'Repeats: whole month, every month · ', ' เดือน': ' months',
    'ปฏิทินจะแสดงเฉพาะวันที่เลือก ': 'The calendar will show only the ', ' ช่วง ไม่ลากยาวทั้งเดือน': ' ranges you picked, not the whole month',
    'เลือกวันในสัปดาห์ก่อน': 'Pick the weekdays first', 'ทำซ้ำ: ': 'Repeats: ', 'เพิ่มอีกคน…': 'Add another…',
    'ไม่มี': 'No ', 'ที่วิ่งอยู่วันนี้': ' running today', 'สัปดาห์นี้ (': 'This week (', 'อื่นในสัปดาห์นี้': ' left this week',
    'กดดูรูปเต็ม': 'View full image', 'ผู้รับผิดชอบ: ': 'Owner: ', 'ฝ่ายบัญชี: ตั้งค่า': 'Accounting: set up ', 'ในระบบ': ' in the system', 'เปิดงาน': 'Open task',
    'ดูรายละเอียด': 'View details', 'แก้ไขรายละเอียด': 'Edit details', 'ก๊อปอันนี้เป็นรายการใหม่': 'Copy this as a new item',
    'ตั้งค่า': 'Set up ', 'ไม่ต้อง': 'Not needed', 'ข้อความถึงลูกค้า (โชว์ในหน้าโปรโมชั่น LINE)': 'Message to customers (shown on the LINE promotion page)',
    'ฝ่ายบัญชี': 'Accounting', 'สื่อและงานที่ผูกไว้': 'Linked media and tasks', '‹ ก่อนหน้า': '‹ Previous', 'ถัดไป ›': 'Next ›', 'เปิดในหน้างานทีม': 'Open in team tasks',
    'รายละเอียดรายการ': 'Item details', 'สร้างงานให้ฝ่ายบัญชีแล้ว — ': 'Task created for Accounting — ', ' · แก้รายละเอียดแล้วบันทึก งานจะอัปเดตตาม': ' · edit the details and save to update the task',
    'กดบันทึกแล้ว ระบบสร้างงานให้ฝ่ายบัญชีใน “งานทีม” ให้เอง (กำหนดส่งวันก่อนเริ่มรายการ)': 'When you save, a task for Accounting is created in team tasks (due the day before the item starts)',
    'ทำสำเนา~p': 'Duplicate ', 'แก้ไข~p': 'Edit ', 'ก๊อปมาจาก ': 'Copied from ',
    ' — แก้ชื่อกับวันให้เรียบร้อยแล้วกดบันทึก จะได้รายการใหม่ (ของเดิมไม่ถูกแตะ)': ' — update the name and dates, then save to create a new item (the original isn’t changed)',
    'โหลดรูปไม่ได้': 'Couldn’t load the image', 'อ่านรูปไม่ได้': 'Couldn’t read the image',
    'ก๊อปมาแล้ว รวมรูป ': 'Copied, including ', ' รูป — แก้วันแล้วกดบันทึก': ' image(s) — change the dates and save', 'ก๊อปมาแล้ว — แก้วันแล้วกดบันทึก': 'Copied — change the dates and save',
    'เชื่อมโยงกับรายการนี้': 'Linked to this item', '+ สั่งงานสำหรับรายการนี้': '+ Assign a task for this item', 'ลบรูป': 'Delete image', ' · ยังไม่บันทึก': ' · not saved yet',
    'เพิ่มรูป': 'Add image', 'เพิ่มรูปแรก': 'Add the first image', 'โหมดออฟไลน์: แนบรูปไม่ได้ ต้องเปิดผ่าน admin.kan-hub.com': 'Offline: images can’t be attached, open this at admin.kan-hub.com',
    'เลื่อนดูรูปได้ · สูงสุด 6 รูปต่อแคมเปญ (เก็บบนเซิร์ฟเวอร์ ทีมเห็นเหมือนกัน)': 'Scroll to see more · up to 6 images per item (stored on the server for the whole team)',
    'ใส่รูปไว้จะได้เห็นทันทีว่ารายการนี้คืออะไร': 'Add an image so people can see at a glance what this item is',
    'อ่านไฟล์ไม่ได้': 'Couldn’t read the file', 'ไฟล์นี้ไม่ใช่รูป': 'This file isn’t an image', 'ต้องเปิดผ่าน admin.kan-hub.com ถึงจะแนบรูปได้': 'Open this at admin.kan-hub.com to attach images',
    'เลือกได้เฉพาะไฟล์รูป': 'Only image files can be selected', 'แนบรูปแล้ว': 'Image attached', 'แนบรูปไม่สำเร็จ: ': 'Couldn’t attach the image: ', 'ลบรูปไม่สำเร็จ': 'Couldn’t delete the image',
    'เลือกเดือนก่อน': 'Pick a month first', 'เวลาจบต้องไม่มาก่อนเวลาเริ่ม': 'The end time can’t be before the start time', 'ทำซ้ำ: เลือกเดือนสุดท้าย': 'Repeat: pick the last month',
    'ทำซ้ำ: เดือนสุดท้ายต้องไม่มาก่อนเดือนเริ่ม': 'Repeat: the last month can’t be before the first month', 'เลือกวันเริ่ม': 'Pick a start date',
    'ช่วงที่ ': 'Range ', ': วันสิ้นสุดต้องไม่มาก่อนวันเริ่ม': ': the end date can’t be before the start date', 'ทำซ้ำ: เลือกวันที่ทำซ้ำไปจนถึง': 'Repeat: pick the date it repeats until',
    'ทำซ้ำ: วันสุดท้ายต้องไม่มาก่อนวันเริ่ม': 'Repeat: the last day can’t be before the start date', 'ทำซ้ำทุกสัปดาห์: เลือกวันก่อน (เช่น จ – พฤ)': 'Weekly repeat: pick the days first (e.g. Mon – Thu)',
    'ใส่ชื่อก่อน': 'Enter a name first', 'ฝ่ายบัญชี: ใส่รายละเอียดว่าต้องตั้งค่าอะไร': 'Accounting: describe what needs to be set up',
    'บันทึกในเครื่องนี้ (ยังไม่ขึ้นเซิร์ฟเวอร์)': 'Saved on this device (not on the server yet)', 'บันทึกแล้ว · สร้างงาน “ตั้งค่า': 'Saved · created the task “Set up ',
    'ในระบบ” ให้ฝ่ายบัญชีแล้ว': ' in the system” for Accounting', ' · ขึ้นตารางโพสต์ ': ' · added to the post schedule: ', ' แถว': ' row(s)',
    ' · แจ้งคุณอ้อมให้ทำโพสต์โปรฯ แล้ว': ' · Aom has been asked to make the promotion post', ' · โพสต์ LINE ขยับตาม (เพิ่ม ': ' · LINE posts adjusted (added ', ' ลบ ': ', deleted ',
    ' ออกจากปฏิทิน?': ' from the calendar?', 'ของที่ผูกไว้จะถูกลบตามด้วย: ': 'Linked items will be deleted too: ', '(ย้อนคืนได้จากหน้าประวัติการแก้ไข)': '(you can restore them from the edit history page)',
    'ลบแล้ว · งาน ': 'Deleted · tasks: ', ' · โพสต์ ': ' · posts: ', ' หายตามแล้ว': ' also removed', 'ลบแล้ว': 'Deleted', 'ลบไม่สำเร็จ: ': 'Couldn’t delete: ',
    'ดาวน์โหลดไฟล์สำรองแล้ว (ไม่รวมรูป)': 'Backup file downloaded (images not included)', 'ไฟล์นี้อ่านไม่ได้': 'This file can’t be read', 'ไฟล์นี้ไม่มีข้อมูลแคมเปญ': 'This file has no calendar data',
    'ไม่พบแคมเปญในไฟล์': 'No items found in the file', 'นำเข้า ': 'Import ', ' แคมเปญ เพิ่มเข้าไปในระบบ?': ' items into the system?', 'นำเข้า ~done': 'Imported ', ' แคมเปญแล้ว': ' items', 'นำเข้าไม่สำเร็จ: ': 'Import failed: ',
    /* ข้อความ error จากเซิร์ฟเวอร์ (worker.js) */
    'ข้อมูลเยอะเกินไปในครั้งเดียว': 'Too much data at once', 'ต้องมีชื่อแคมเปญ': 'A name is required', 'ต้องมีอย่างน้อย {n} ช่วงวัน': 'At least {n} date range is required',
    'ทำซ้ำต้องมีวันสิ้นสุด (ถึงวันที่) ที่ไม่มาก่อนวันเริ่ม': 'A repeat needs an end date that isn’t before the start date', 'ทำซ้ำทุกสัปดาห์ ต้องเลือกวันอย่างน้อย {n} วัน': 'Weekly repeat: pick at least {n} day',
    'ทำซ้ำได้ไม่เกิน {n} ปี': 'Repeats can run for up to {n} years', 'ยังไม่ได้เลือกรายการ': 'No items selected', 'รับเฉพาะไฟล์รูป': 'Only image files are accepted', 'รูปใหญ่เกินไป': 'The image is too large',
    'วันสิ้นสุดมาก่อนวันเริ่ม': 'The end date is before the start date', 'วันเริ่มไม่ถูกต้อง': 'The start date isn’t valid', 'ไฟล์ไม่ถูกต้อง': 'The file isn’t valid',
    'ไม่พบรายการที่เลือก': 'The selected items weren’t found', 'ไม่พบแคมเปญนี้': 'This item wasn’t found', 'ไม่มีข้อมูลให้บันทึก': 'Nothing to save',
    'แนบได้สูงสุด {n} รูปต่อแคมเปญ': 'Up to {n} images per item', 'แก้ได้ครั้งละไม่เกิน {n} รายการ': 'You can edit up to {n} items at a time'
  };

  /* ---------- ตารางโพสต์ (รวมตารางแบบ Excel ใน grid.js) ---------- */
  var POSTS = {
    'ตารางโพสต์': 'Post schedule', 'คอนเทนต์ ': 'Content: ', 'วิดีโอ': 'Video', 'ไลฟ์': 'Live', 'สัปดาห์นี้': 'This week', 'เดือนนี้': 'This month', 'ทั้งหมด': 'All', 'ทุกวัน': 'Every day',
    'เขียวคือโพสต์แล้ว แดงคือเลยวันแล้วยังไม่โพสต์ เหลืองคือโพสต์แล้วแต่ยังไม่มีลิงก์ — กดวันในปฏิทินเพื่อดูและอัปเดตโพสต์ของวันนั้น':
      'Green = posted, red = past its date and not posted, yellow = posted but no link yet — click a day to see and update its posts',
    'ดูอย่างเดียว': 'View only', '+ เพิ่มโพสต์': '+ Add posts', 'โพสต์ในช่วงนี้': 'Posts in this period', 'ยังไม่ได้โพสต์': 'Not posted yet', 'กดเพื่อดูเฉพาะที่ค้าง': 'Click to see only these',
    'โพสต์แล้วแต่ไม่มีลิงก์': 'Posted without a link', 'ตรวจไม่ได้ว่าขึ้นจริง': 'Can’t confirm it went live', 'โพสต์แล้ว': 'Posted', ' รายการไม่ได้ตั้งโพสต์': ' skipped', 'ครบตามแผน': 'All on plan',
    'ปฏิทิน': 'Calendar', 'รายการ': 'List', 'เดือนก่อน': 'Previous month', 'เดือนถัดไป': 'Next month', 'ไม่มีลิงก์': 'No link', 'ปฏิทิน: ': 'Calendar: ', ' โพสต์': ' posts', 'ทุกเพจ': 'All pages',
    'เลือกทั้งวัน': 'Select the whole day', 'ดูทั้งเดือน': 'See the whole month', 'วันนี้ไม่มีโพสต์ในแผน': 'No posts planned for this day',
    'แยกตามเพจ': 'By page', 'กดชื่อเพจเพื่อดูเฉพาะเพจนั้น': 'Click a page to see only that page', 'เพจ': 'Page', 'รวม': 'Total', 'ไม่มีโพสต์ในช่วงนี้': 'No posts in this period',
    'วันนี้ยังไม่มีแผนโพสต์ หรือพิซซ่ายังไม่ได้กรอก': 'Nothing is planned for today, or Pizza hasn’t filled it in yet', 'ลองเปลี่ยนช่วงเวลาหรือเพจ': 'Try another period or page',
    'นำเข้าตารางโพสต์เดิม 469 แถว': 'Import the original post schedule (469 rows)',
    'จากไฟล์ ตารางโพสต์.xlsx ของพิซซ่า (ก.ค.–ก.ย. 69) · กดซ้ำได้ ข้อมูลไม่ซ้ำเพราะใช้รหัสแถวเดิม': 'From Pizza’s ตารางโพสต์.xlsx (Jul–Sep 2026) · safe to run again, rows keep their IDs so nothing is duplicated',
    'วันนี้ · ': 'Today · ', 'กำลังอ่านประวัติ…': 'Loading history…', 'แก้โพสต์': 'Edit post',
    'ยังไม่โพสต์': 'Not posted yet', 'ไม่โพสต์': 'Skipped', 'ไม่ตั้งโพสต์': 'Skipped', 'โพสต์แล้ว ไม่มีลิงก์': 'Posted, no link', 'เลยวันแล้วยังไม่โพสต์': 'Past its date, not posted', 'รอถึงวัน': 'Upcoming',
    'วันที่': 'Date', 'เวลา': 'Time', 'ชนิด': 'Type', 'ช่องทาง': 'Channels', '(ว่าง)': '(blank)', 'หัวข้อ / เนื้อหา': 'Topic / content', 'ปฏิทินการตลาด': 'Marketing calendar',
    '— ไม่ผูก —': '— Not linked —', '(ไม่ผูก)': '(not linked)', 'สถานะ': 'Status', 'ลิงก์โพสต์': 'Post link', ' — Cmd/Ctrl+คลิกเพื่อเปิด': ' — Cmd/Ctrl+click to open', 'หมายเหตุ': 'Note',
    'กำลังบันทึก…': 'Saving…', 'ต้องมีวันที่': 'A date is required', 'ใส่วันที่ก่อนถึงจะบันทึก': 'Enter a date to save this row', 'ต้องมีหัวข้อ': 'A topic is required', 'ใส่หัวข้อก่อนถึงจะบันทึก': 'Enter a topic to save this row',
    'บันทึกไม่สำเร็จ': 'Couldn’t save', 'ยังไม่มีเน็ต — จะบันทึกให้เองเมื่อกลับมา': 'No internet — this will save when you’re back online', 'ลบไม่สำเร็จ: ': 'Couldn’t delete: ',
    'กำลังบันทึก ': 'Saving ', ' แถว': ' rows', 'บันทึกไม่สำเร็จ ': 'Couldn’t save ', 'บันทึกแล้ว ': 'Saved ', 'พิมพ์ได้เลย ระบบบันทึกให้เอง': 'Just type — it saves automatically',
    'ลบ ': 'Delete ', ' แถวออกจากตารางโพสต์? ย้อนกลับไม่ได้': ' row(s) from the post schedule? This can’t be undone',
    'แผนขาด ': 'Plan is short by ', 'โพสต์ขาด ': 'Posts short by ', 'ค้าง ': 'Behind: ', ' โพสต์ที่ถึงวันแล้ว': ' posts already due', 'ครบ': 'Complete', 'ตามแผน': 'On plan',
    'สัปดาห์ที่แล้ว': 'Last week', 'สัปดาห์หน้า': 'Next week', 'เป้าโพสต์ต่อสัปดาห์': 'Weekly post targets', 'สัปดาห์ก่อน': 'Previous week', 'สัปดาห์ถัดไป': 'Next week',
    'บันทึกเป้า': 'Save targets', 'แก้เป้า': 'Edit targets', 'เป้า': 'Target', 'วางแผน': 'Planned', 'วิดีโอ โพสต์/แผน': 'Video posted/planned',
    'สัปดาห์ยังไม่จบ "ค้าง" นับเฉพาะโพสต์ที่ถึงวันแล้ว · ': 'This week isn’t over yet, so “Behind” counts only posts already due · ',
    'วิดีโอนับจากช่อง TikTok หรือคำว่า คลิป / vdo / live ในหัวข้อ · IG ของ Kan Fashion (เป้า 12/สัปดาห์) ยังไม่อยู่ในตารางนี้':
      'Video = posts on TikTok, or with คลิป / vdo / live in the topic · Kan Fashion’s Instagram (target 12/week) isn’t in this table yet',
    'บันทึกเป้าโพสต์แล้ว': 'Post targets saved', ' โพสต์/สัปดาห์': ' posts/week',
    'โพสต์แล้ว ': 'Posted ', 'ไม่มีลิงก์ ': 'No link ', 'ยังไม่โพสต์ ': 'Not posted ', 'รอถึงวัน ': 'Upcoming ',
    'เลือกโพสต์นี้ (Shift = เลือกเป็นช่วง)': 'Select this post (Shift = select a range)', 'ติ๊กว่าโพสต์แล้ว': 'Mark as posted', 'กดเพื่อแก้เวลา': 'Click to edit the time', 'ใส่เวลา': 'Add time',
    '(ยังไม่ใส่หัวข้อ)': '(no topic yet)', '(ยังไม่มีหัวข้อ)': '(no topic yet)', 'เปิดโพสต์ ↗': 'Open post ↗', 'วางลิงก์โพสต์': 'Paste the post link', 'แก้': 'Edit',
    ' โพสต์ที่เลือก': ' posts selected', 'ย้ายวัน': 'Move date', 'ลบ': 'Delete', 'ไม่โพสต์~do': 'Skip', 'ยกเลิกการเลือก': 'Clear selection', ' · ไม่สำเร็จ ': ' · failed: ',
    ' โพสต์ที่เลือกออกจากตาราง? ย้อนได้ที่หน้าประวัติการแก้ไข': ' selected posts from the schedule? You can restore them from the edit history page', 'ลบแล้ว': 'Deleted',
    'ย้ายโพสต์ที่เลือกไปวันไหน (รูปแบบ ปปปป-ดด-วว)': 'Move the selected posts to which date? (YYYY-MM-DD)', 'รูปแบบวันไม่ถูกต้อง': 'The date format isn’t valid', 'ย้ายไป ': 'Moved to ', ' แล้ว': ':',
    'ทำเป็นโพสต์แล้ว': 'Marked as posted:', 'ทำเป็นยังไม่โพสต์': 'Marked as not posted:', 'ทำเป็นไม่โพสต์': 'Marked as skipped:',
    'เพิ่ม~log': 'Added', 'แก้~log': 'Edited', 'ลบ~log': 'Deleted', 'หัวข้อ': 'Topic', 'ลิงก์': 'Link', 'แก้ในตาราง': 'Edit in table', 'ลบโพสต์': 'Delete post', 'ของคนอื่น': 'Someone else’s', 'ลบไปแล้ว': 'Already deleted',
    'ลบโพสต์นี้ออกจากตารางโพสต์?': 'Delete this post from the post schedule?', 'ลบโพสต์แล้ว': 'Post deleted', 'ประวัติการแก้ล่าสุด': 'Recent edits',
    'กดดูได้ว่าใครแก้อะไรตอนไหน · ของที่ตัวเองเพิ่มไว้ลบเองได้': 'See who changed what and when · you can delete posts you added yourself', 'ลบโพสต์ที่ไม่มีหัวข้อ (': 'Delete posts without a topic (',
    'ยังไม่มีการแก้ในตารางนี้': 'No edits in this schedule yet', 'ลบโพสต์ที่ยังไม่มีหัวข้อทั้งหมด ': 'Delete all posts without a topic? Total: ', ' รายการ?': '', 'ลบโพสต์เปล่า ': 'Deleted ', ' รายการแล้ว': ' empty posts', 'อ่านประวัติไม่ได้: ': 'Couldn’t load the history: ',
    'เพิ่มโพสต์': 'Add posts', 'พิมพ์ในตารางได้เลยเหมือน Excel · ก็อปจาก Excel มาวางก็ได้ · ระบบบันทึกให้เองทีละแถว': 'Type in the table like Excel · or paste from Excel · each row saves automatically',
    'ตารางนี้อัปเดตของเพจ': 'Updating posts for page', 'ทุกแถวจะลงเพจนี้ · ถ้าแถวไหนต่างเพจ แก้ในคอลัมน์ “เพจ” ได้': 'Every row goes to this page · to use another page for a row, change its “Page” column',
    'คลุมทั้งแถวแล้วกด Delete = ลบแถว · Enter ลงแถวถัดไป · Tab ช่องถัดไป · Cmd/Ctrl+Z ย้อนกลับ': 'Select a whole row and press Delete to remove it · Enter = next row · Tab = next cell · Cmd/Ctrl+Z = undo', 'เสร็จแล้ว': 'Done',
    'ไม่พบโพสต์นี้แล้ว': 'This post no longer exists', 'ย้าย ': 'Moved ', ' แถวไปเพจ ': ' row(s) to page ', ' แล้ว~end': '', 'ดึงโพสต์ขึ้นมาแก้ในตารางแล้ว (แถวบนสุด)': 'The post is now in the table, ready to edit (top row)',
    'กำลังนำเข้า…': 'Importing…', 'อ่านไฟล์ตั้งต้นไม่ได้': 'Couldn’t read the starter file', 'กำลังนำเข้า ': 'Importing ', 'นำเข้าตารางโพสต์แล้ว': 'Post schedule imported', ' โพสต์ · ': ' posts · ', ' เพจ': ' pages',
    'ช่วง ก.ค. – ก.ย. 2569 จากไฟล์ของพิซซ่า': 'Jul – Sep 2026, from Pizza’s file', 'จากนี้พิซซ่ากรอกต่อในระบบได้เลย ไม่ต้องกลับไปแก้ในไฟล์': 'Pizza can continue in the system from here, no need to go back to the file',
    'บันทึกลิงก์แล้ว': 'Link saved', 'อ่านวันที่ไม่ได้': 'Couldn’t read the date', 'แถวว่าง': 'Empty row', 'เลิกทำ': 'Undo', ' · เปิดในปฏิทินการตลาด': ' · open in the marketing calendar', 'ผิดพลาด ': 'Error ',
    /* ตารางแบบ Excel (grid.js) */
    'กรอง': 'Filter', '+ แถว': '+ Row', ' · เลือก ': ' · selected ', ' ช่อง': ' cells', 'ล้างตัวกรอง (': 'Clear filters (', 'เลิกเรียง': 'Clear sort', 'ก็อป ': 'Copied ', ' แถวแล้ว': ' row(s)', 'วาง ': 'Pasted ',
    'ลบ ~done': 'Deleted ', 'ล้างแถวว่างแล้ว': 'Empty rows cleared', 'ลบทั้งแถวได้เฉพาะหัวหน้าทีม — ล้างเฉพาะข้อความให้แทน': 'Only the team lead can delete rows — the text was cleared instead',
    'ไม่มีอะไรให้ย้อน': 'Nothing to undo', 'ย้อนกลับแล้ว': 'Undone', 'ทำซ้ำแล้ว': 'Redone', 'ก็อป': 'Copy', 'ล้างช่องที่เลือก': 'Clear selected cells', 'แทรกแถวด้านบน': 'Insert row above', 'แทรกแถวด้านล่าง': 'Insert row below',
    'ทำซ้ำแถวนี้': 'Duplicate this row', 'ก็อปแล้ว': 'Copied', 'เรียง ก → ฮ': 'Sort A → Z', 'เรียง ฮ → ก': 'Sort Z → A', 'กรองคอลัมน์นี้…': 'Filter this column…', 'ความกว้างเดิม': 'Reset width', 'ค้นหา…': 'Search…', 'ไม่เลือกเลย': 'Select none', 'ใช้': 'Apply',
    /* ข้อความ error จากเซิร์ฟเวอร์ (worker-tasks.js) */
    'ครั้งละไม่เกิน {n} แถว': 'Up to {n} rows at a time', 'ลบได้เฉพาะโพสต์ที่ตัวเองเพิ่มไว้': 'You can only delete posts you added', 'ลิงก์ต้องขึ้นต้นด้วย http:// หรือ https://': 'The link must start with http:// or https://',
    'วันที่ไม่ถูกต้อง': 'The date isn’t valid', 'สถานะไม่ถูกต้อง': 'The status isn’t valid', 'เฉพาะหัวหน้า': 'Team lead only', 'เฉพาะหัวหน้าทีม': 'Team lead only', 'ไม่พบเพจนี้': 'This page wasn’t found', 'ไม่พบโพสต์นี้': 'This post wasn’t found',
    'ไม่มีอะไรให้แก้': 'Nothing to change', 'ไม่มีเพจให้เพิ่ม': 'No pages to add', 'ไม่มีโพสต์ให้บันทึก': 'No posts to save'
  };
  /* ---------- งานทั้งหมด (#/all · #/me · #/task · #/new) — แปลตอนขึ้นจอ ดู trNode ใน tasks.js ---------- */
  var TASKS = {
    "+ สั่งงาน": "+ Assign work",
    "+ เพิ่มงานย่อย": "+ Add a subtask",
    "+ แถว": "+ Row",
    "KPI 2570 (เป้า + งานที่ผูก)": "KPI 2027 (targets + linked tasks)",
    "KPI 2570": "KPI 2027",
    "Kan Store ชุมพร": "Kan Store Chumphon",
    "Kan Store สุราษฎร์": "Kan Store Surat Thani",
    "กดที่ชื่อเพื่อดูระบบในมุมของคนอื่น (อ่านอย่างเดียว)": "Click a name to see the system as that person (read only)",
    "กดเพื่อดูเฉพาะที่เลยกำหนด": "Click to see only late tasks",
    "กรอกงานลงตาราง แถวละหนึ่งงาน": "Fill in the table, one task per row",
    "กรอกผล KPI รายเดือน": "Enter monthly KPI",
    "กรอง": "Filter",
    "กว้าง (ม.)": "Width (m)",
    "กำลังทำ": "In progress",
    "กำหนดส่ง": "Due",
    "กำหนดส่ง *": "Due *",
    "ขนาดจริง": "Actual size",
    "ขนาดจริง (กด 1)": "Actual size (press 1)",
    "ขยาย": "Zoom in",
    "ขยาย (+)": "Zoom in (+)",
    "ขายออนไลน์": "Online sales",
    "คน": "Person",
    "คนที่ผูกสาขาไว้จะเห็นเฉพาะงานของสาขาตัวเอง": "People tied to a branch see only that branch's tasks",
    "คนแท็กถึงคุณ": "Someone tagged you",
    "ครบกำหนดวันนี้": "Due today",
    "ครั้งเดียว": "Once",
    "ความคืบหน้า": "Progress",
    "ความคืบหน้า/ความเห็น": "Progress / comments",
    "ความถี่": "How often",
    "คอนเทนต์": "Content",
    "คอนเทนต์ / แคมเปญ / โปรโมชั่นที่งานนี้ทำให้": "The content, campaign or promotion this task is for",
    "ค้างอยู่": "Open",
    "งาน": "Tasks",
    "งาน support — ไม่เข้า KPI": "Support task, not counted in KPI",
    "งานของฉัน": "My tasks",
    "งานของวันนี้": "Today's tasks",
    "งานค้างของฉัน": "My open tasks",
    "งานค้างทั้งทีม": "Open for the whole team",
    "งานด่วน (★)": "Urgent (★)",
    "งานทั้งหมด": "All tasks",
    "งานทั้งหมดของทีม": "All team tasks",
    "งานทีม": "Team work",
    "งานทีม · ระบบหลังบ้าน / Internal operations": "Team work · Internal operations",
    "งานนี้ส่งมาให้คุณตรวจ": "This task was sent to you for review",
    "งานประจำ": "Routine tasks",
    "งานประจำของทีม": "Team routines",
    "งานประจำวัน · ยังไม่อัปเดตวันนี้": "Daily task · not updated today",
    "งานป้าย": "Signage work",
    "งานย่อย": "Subtasks",
    "งานย่อยมอบหมายคนและกำหนดวันแยกได้ กดที่ชื่อเพื่อเปิดรายละเอียด": "Each subtask can have its own person and date. Click a name to open it",
    "งานอยู่นอกช่วงนี้": "Tasks outside this period",
    "จัดกลุ่ม": "Group by",
    "จำนวนใบ": "Quantity",
    "ชนิด / ใช้เวลา": "Kind / time",
    "ชนิดงาน": "Kind of task",
    "ชม.": "h",
    "ชื่องาน": "Task name",
    "ชื่องาน *": "Task name *",
    "ซอยงานใหญ่เป็นขั้น ๆ ให้ทีมเก็บทีละอัน": "Break a big task into steps the team can finish one by one",
    "ดูตาราง": "See the schedule",
    "ดูทั้งหมด": "See all",
    "ดูทีละคน/เทียบ 4 คน · หาช่องที่ยังว่าง": "One person or 4 side by side · find free slots",
    "ดูระบบในมุมของ": "See the system as",
    "ด่วน": "Urgent",
    "ตรวจผ่าน": "Approve",
    "ตัวกรอง": "Filters",
    "ตัวเลข": "Numbers",
    "ตั้งค่า LINE": "LINE settings",
    "ตั้งค่า SMS": "SMS settings",
    "ตั้งค่าขั้นงาน": "Set up stages",
    "ตามสั่ง": "One-off",
    "ตารางโพสต์": "Post schedule",
    "ติดปัญหา": "Blocked",
    "ต้องกรอกให้ครบก่อนถึงจะบันทึกได้": "must be filled in before you can save",
    "ถัดไป": "Next",
    "ถัดไป ›": "Next ›",
    "ทั้งทีม": "Whole team",
    "ทั้งหมด": "All",
    "ทำงาน": "Work",
    "ทำอะไรไปแล้ว ติดอะไร ส่งอะไรให้ใคร": "What was done, what's blocking, what was sent to whom",
    "ทีม + สิทธิ์": "Team + rights",
    "ทุก KPI": "Every KPI",
    "ทุกคน": "Everyone",
    "ทุกงาน · ตามสถานะ": "All tasks · by status",
    "ทุกงานต้องมีคำตอบ": "Every task needs an answer",
    "ทุกงานที่สั่งไว้ แยกดูตามคน ตาม KPI หรือตามกำหนดส่ง — กดที่งานเพื่อดูรายละเอียดและรูปที่ทีมอัปเดต": "Every task that was assigned, by person, KPI or due date. Click a task to see its details and the team's photos",
    "ทุกประเภท": "Every type",
    "ทุกวัน": "Daily",
    "ทุกสัปดาห์": "Weekly",
    "ทุกเดือน": "Monthly",
    "ธีมของระบบ": "Theme",
    "บอร์ด": "Board",
    "บันทึก / รายงานผล": "Save / report back",
    "บันทึกการแก้ไข": "Save changes",
    "บันทึกงานรายวัน": "Daily work log",
    "บันทึกอัปเดต": "Save update",
    "ปฏิทินการตลาด": "Marketing calendar",
    "ประจำวัน": "Daily",
    "ประจำสัปดาห์": "Weekly",
    "ประวัติการแก้ไข": "Edit history",
    "ประเภทงาน": "Type",
    "ประเภทงาน *": "Type *",
    "ปัดตรวจงาน": "Review work",
    "ปัดตรวจทีเดียว": "Review all at once",
    "ปิด": "Close",
    "ปิด (Esc)": "Close (Esc)",
    "ปิดงานสัปดาห์นี้": "Closed this week",
    "ป้าย": "Sign",
    "ผู้รับผิดชอบ": "Person",
    "ผู้ให้บริการ · ชื่อผู้ส่ง · ค่าส่ง": "Provider · sender name · cost",
    "ผ่านเลยก็ไม่ต้องพิมพ์ · ถ้าส่งกลับแก้ ต้องบอกว่าให้แก้อะไร": "No need to write anything to approve · to send it back, say what to fix",
    "ฝ่ายบัญชี": "Accounting",
    "พนักงาน": "Staff",
    "พอดีจอ": "Fit",
    "พอดีจอ (กด 0)": "Fit (press 0)",
    "พาทัวร์": "Tour",
    "พาทัวร์ระบบ": "System tour",
    "พิมพ์ @ชื่อ เพื่อแท็กให้เขาเห็นในกระดิ่ง": "Type @name to tag someone so they see it in their bell",
    "พิมพ์ในตารางได้เลยเหมือน Excel · ก็อปจาก Excel มาวางทั้งก้อนก็ได้ · ช่องที่มี": "Type in the table like Excel · or paste a block copied from Excel · fields marked",
    "ภาพรวมงาน": "Task overview",
    "ภายใน 7 วัน": "Within 7 days",
    "มอบหมายให้": "Assign to",
    "ยกเลิก": "Cancel",
    "ยอดขาย · การตลาด · งานทีม": "Sales · Marketing · Team work",
    "ยังไม่ตั้งขั้นงาน — ใช้สถานะ": "No stages set, using status",
    "ยังไม่ผูก KPI": "No KPI",
    "ยังไม่มอบหมาย": "Not assigned",
    "ยังไม่มีความคืบหน้า": "No progress yet",
    "ยังไม่เลือก": "Not chosen",
    "ยังไม่ใส่ชั่วโมง": "No hours yet",
    "ย่อ": "Zoom out",
    "ย่อ (−)": "Zoom out (−)",
    "ย่อ/ขยายเมนู": "Collapse or expand the menu",
    "รวมงานประจำ": "Routines included",
    "รอคุณตรวจ": "Waiting for your review",
    "รอตรวจ": "Waiting for review",
    "รอทำ": "To do",
    "ระบบจะอ่าน @ชื่อ เป็นคนรับงาน · วัน+เวลา เป็นกำหนดส่ง · เดาประเภทงานกับ KPI ให้ แล้วเทลงตารางให้ตรวจแก้": "It reads @name as the person, day + time as the due date, guesses the type and KPI, then puts it in the table for you to check",
    "รายละเอียด": "Details",
    "รูทีน": "Routine",
    "รูปก่อนหน้า": "Previous photo",
    "รูปก่อนหน้า (←)": "Previous photo (←)",
    "รูปถัดไป": "Next photo",
    "รูปถัดไป (→)": "Next photo (→)",
    "รูปย่อให้อัตโนมัติ · ไฟล์อื่นไม่เกิน 1.3 MB ต่อไฟล์ · ไฟล์ใหญ่/วิดีโอยาว ให้วางลิงก์แทน": "Photos are shrunk automatically · other files up to 1.3 MB each · for big files or long videos, paste a link",
    "ลบงานนี้": "Delete this task",
    "ลากการ์ดข้ามคอลัมน์เพื่อเปลี่ยนสถานะ · กดที่การ์ดเพื่อเปิดงาน · วงกลม = เลือกหลายงาน · บน iPad/มือถือ": "Drag a card to another column to change its status · click a card to open it · circle = select several · on iPad or phone",
    "ลากเพื่อเลื่อน · สกรอลล์หรือบีบนิ้วเพื่อย่อ–ขยาย · ดับเบิลคลิกสลับขนาด": "Drag to move · scroll or pinch to zoom · double-click to switch size",
    "ลากไฟล์มาวางตรงนี้": "Drop files here",
    "ลีด (CRM)": "Leads (CRM)",
    "ลีดจากแอด/เพจ/แชท · ไล่ปิดการขาย": "Leads from ads, pages and chat · follow up to close",
    "ล็อตใหม่": "New lot",
    "วันนี้": "Today",
    "วันนี้ยังไม่มีแผนโพสต์ในตาราง และไม่มีงานรอคุณตรวจ": "No posts planned for today in the schedule, and nothing waiting for your review",
    "วางข้อความสั่งงานจากแชต": "Paste a task message from chat",
    "วางจากแชต": "Paste from chat",
    "สถานะ": "Status",
    "สมาชิกระบบ": "System members",
    "สรุปผลงานรายเดือน": "Monthly results",
    "สวัสดี พนักงาน": "Hello, Staff",
    "สัปดาห์นี้": "This week",
    "สั่งงาน": "Assign work",
    "สั่งโดย": "Assigned by",
    "สั่งใคร *": "Assign to *",
    "สาขา": "Branch",
    "สาขาของงาน": "Branch of the task",
    "สุราษฎร์ธานี / ชุมพร / ภูเก็ต / KAN Fashion": "Surat Thani / Chumphon / Phuket / KAN Fashion",
    "สูง (ม.)": "Height (m)",
    "ส่งกลับแก้": "Send back",
    "หรือกดเพื่อเลือก — รูป วิดีโอ PDF ไฟล์อะไรก็ได้": "or click to choose: photos, videos, PDFs, any file",
    "หรือวางลิงก์ Drive / YouTube / Figma แล้วกด Enter": "or paste a Drive, YouTube or Figma link and press Enter",
    "ออก": "Log out",
    "ออกจากระบบ": "Log out",
    "อัปเดตงาน": "Update the task",
    "อื่น ๆ": "Other",
    "อื่นๆ": "Other",
    "เชื่อมกับปฏิทินการตลาด": "Link to the marketing calendar",
    "เดือนนี้": "This month",
    "เปลี่ยนคนรับ": "Change person",
    "เปลี่ยนคนรับผิดชอบ…": "Change the person…",
    "เปิดงานเต็ม": "Open the full task",
    "เปิดรูปในแท็บใหม่": "Open photo in a new tab",
    "เปิดเมนู": "Open menu",
    "เปิดแท็บใหม่": "New tab",
    "เพิ่ม": "Add",
    "เพิ่มคน · ชื่อผู้ใช้/รหัส · สิทธิ์": "Add people · usernames · rights",
    "เพิ่มงานย่อย แล้วกด Enter": "Add a subtask, then press Enter",
    "เมนูงานนี้": "Task menu",
    "เริ่มพิมพ์ในแถวแรกได้เลย — Tab ไปช่องถัดไป · Enter ลงแถวใหม่ · คลุมทั้งแถวแล้วกด Delete = ลบแถว · Cmd/Ctrl+Z ย้อนกลับ": "Start typing in the first row: Tab for the next field · Enter for a new row · select a row and press Delete to remove it · Cmd/Ctrl+Z to undo",
    "เรื่องจากลูกค้า/ทีม · ปิดทีละใบ": "Customer or team issues · close one by one",
    "เลยกำหนด": "Late",
    "เลยกำหนด — งานเก่าที่ยังไม่เสร็จ": "Late: old tasks still not done",
    "เลือกงานนี้": "Select this task",
    "เลือกงานนี้ (Shift = เลือกเป็นช่วง)": "Select this task (Shift = select a range)",
    "เลือกทั้งกลุ่ม": "Select the whole group",
    "เวลา": "Time",
    "เสร็จแล้ว": "Done",
    "เสร็จใน 7 วัน": "Done in the last 7 days",
    "แก้กำหนดส่ง": "Change due date",
    "แก้กำหนดส่ง…": "Change due date…",
    "แก้ชื่องาน": "Rename",
    "แก้ไขงาน": "Edit task",
    "แก้ไขรายละเอียด…": "Edit details…",
    "แคมเปญ": "Campaign",
    "แจ้งปัญหา": "Report a problem",
    "แตะการ์ดค้างแป๊บนึงแล้วลาก": "press and hold a card, then drag",
    "แนบลิงก์": "Attach a link",
    "แยกเป็นงานลงตาราง": "Split into tasks",
    "โปรโมชั่น · เปิดในปฏิทินการตลาด": "Promotion · open in the marketing calendar",
    "โหมดมืด": "Dark mode",
    "โหมดสว่าง": "Light mode",
    "ใครแก้อะไร · ย้อนเวอร์ชันได้": "Who changed what · restore older versions",
    "ใช้เวลา (ชม.)": "Hours",
    "ไม่มีงาน": "No tasks",
    "ไม่ระบุ": "Not set",
    "— ไม่ผูกกับปฏิทิน —": "— Not linked to the calendar —",
    "— ไม่ระบุ —": "— Not set —",
    "‹ ก่อนหน้า": "‹ Previous",
    "← กลับไปงานทั้งหมด": "← Back to all tasks",
    "✓ อัปเดตครบวันนี้": "✓ All updated today",
    "✓ เสร็จแล้ว": "✓ Done",
    "เลย {n} วัน": "{n} days late",
    "เลยกำหนด {n}": "Late {n}",
    "{n} งาน": "{n} tasks",
    "{n} ชม.": "{n} h",
    "รูทีน · {n} ชม.": "Routine · {n} h",
    "มีงานค้าง {n} รายการ": "{n} open tasks",
    "{n} นาทีที่แล้ว": "{n} min ago",
    "{n} ชม.ที่แล้ว": "{n} h ago",
    "{n} รายการ · {n} รูป": "{n} items · {n} photos",
    "+ {n} แถว": "+ {n} rows",
    "{n} แถว": "{n} rows",
    "ไม่กำหนด": "No due date",
    "พรุ่งนี้": "Tomorrow",
    "เมื่อวาน": "Yesterday",
    "เมื่อกี้": "Just now",
    "ส่งเมื่อ": "submitted",
    "อัปเดต": "Updated",
    "ไปงานของฉัน": "Go to my tasks",
    "ดูงานทั้งหมด": "See all tasks",
    "ไปหน้ารายการ": "Go to the list",
    "ส่งเมื่อ": "submitted",
    "ปิดเมื่อ": "closed",
    "โดย": "by",
    "สวัสดี": "Hello,",
    "{n} รูป": "{n} photos",
    "Language / ภาษา": "Language",
    "ระบบจอ signmate > kan บขส + fashion : Deadline - พุธ 17.00 น. @Julalak": "Signmate screens > Kan bus terminal + Fashion: deadline Wed 17.00 @Julalak",
    "ออกแบบ บูธขายเสื้อหนาว ที่ Central - อังคาร 16.00 @Title": "Design a winter-wear booth at Central, Tue 16.00 @Title",
    "ขนาดพื้นที่ 8*7 เมตร เลือกได้ 7 / 14 วัน": "Space 8×7 m, 7 or 14 days",
    "update ontour จังหวัดอื่น @Nont @Title @Julalak ทุกวัน 17.30": "Update on-tour in other provinces @Nont @Title @Julalak daily 17.30",
    "ระบบจอ signmate": "Signmate screens",
    "kan บขส + fashion : Deadline - พุธ {n}.{n} น. @Julalak": "Kan bus terminal + Fashion: deadline Wed {n}.{n} @Julalak"
  };
  var DICT = { cal: CAL, posts: POSTS, tasks: TASKS };

  function readLang() { try { return localStorage.getItem(KEY) === 'en' ? 'en' : 'th'; } catch (e) { return 'th'; } }
  var lang = readLang();
  var I = global.KAN_I18N = {
    page: '',              /* 'cal' | 'posts' — เลือกตารางคำแปลของหน้า */
    scope: null,           /* ฟังก์ชันบอกว่าตอนนี้ควรแปลไหม — SPA งานทีมใช้จำกัดไว้เฉพาะหน้าตารางโพสต์ */
    miss: {},              /* ข้อความที่ยังไม่มีคำแปล (ไว้ตรวจตอนพัฒนา: ดู KAN_I18N.miss ใน console) */
    sync: function () { lang = readLang(); },
    lang: function () { return lang; },
    on: function () { return lang === 'en' && (!I.scope || !!I.scope()); },
    set: function (l) { lang = l === 'en' ? 'en' : 'th'; try { localStorage.setItem(KEY, lang); } catch (e) {} }
  };
  function find(k) {
    var d = DICT[I.page];
    if (d && has.call(d, k)) return d[k];
    if (I.page === 'tasks' && has.call(POSTS, k)) return POSTS[k];   /* งานทั้งหมดใช้คำของตารางโพสต์ร่วมได้ (ชื่อประเภทในปฏิทิน ฯลฯ) */
    return has.call(COMMON, k) ? COMMON[k] : null;
  }
  function token(s) {
    if (!TH.test(s)) return s;
    var v = find(s);
    if (v !== null) return v;
    var m = s.match(/^(\s*)([\s\S]*?)(\s*)$/);
    v = find(m[2]);
    if (v !== null) return m[1] + v + m[3];
    /* ข้อความที่มีตัวเลขอยู่ในประโยค (ส่วนใหญ่เป็น error จากเซิร์ฟเวอร์) */
    var nums = [];
    v = find(m[2].replace(/\d+/g, function (x) { nums.push(x); return '{n}'; }));
    if (v !== null && nums.length) return m[1] + v.replace(/\{n\}/g, function () { return nums.shift(); }) + m[3];
    I.miss[m[2]] = 1;
    return s;
  }
  /* แปลเป็นอังกฤษเสมอ ไม่สนโหมด (ใช้ตอนรับค่าที่วางกลับมาจากตารางภาษาอังกฤษ) */
  I.en = function (s) {
    s = String(s == null ? '' : s);
    var v = find(s);
    if (v !== null) return v;
    return s.replace(/~\w+$/, '').split(/([<>"\n])/).map(token).join('');
  };
  I.t = function (s) {
    if (typeof s !== 'string' || !TH.test(s)) return s;
    return I.on() ? I.en(s) : s.replace(/~\w+$/, '');
  };
  /* ปีที่แสดง: ไทย = พ.ศ. · อังกฤษ = ค.ศ. */
  I.year = function (y) { return I.on() ? y : y + 543; };
  /* แปลข้อความที่เขียนไว้ใน HTML ตรงๆ */
  I.dom = function (root) {
    if (!root || !I.on()) return;
    var one = function (s) {
      var v = find(s.trim() + '~html');
      return v !== null ? v : token(s.replace(/\s*\n\s*/g, ' '));
    };
    var w = document.createTreeWalker(root, 4), n;
    while ((n = w.nextNode())) if (TH.test(n.nodeValue)) n.nodeValue = n.nodeValue.split('"').map(one).join('"');
    Array.prototype.forEach.call(root.querySelectorAll('[title],[placeholder],[aria-label]'), function (el) {
      ['title', 'placeholder', 'aria-label'].forEach(function (a) {
        var x = el.getAttribute(a);
        if (x && TH.test(x)) el.setAttribute(a, one(x));
      });
    });
  };
  /* สวิตช์ ไทย | EN — หน้าไหนเรียกก็วางในแถบปุ่มบนของหน้านั้น */
  I.seg = function (cls) {
    return '<div class="' + cls + '" role="group" aria-label="Language / ภาษา">' +
      [['th', 'ไทย'], ['en', 'EN']].map(function (o) {
        return '<button type="button" data-ui-lang="' + o[0] + '"' + (lang === o[0] ? ' class="on" aria-pressed="true"' : ' aria-pressed="false"') + '>' + o[1] + '</button>';
      }).join('') + '</div>';
  };
  /* สลับแล้วโหลดหน้าใหม่ — ทุกส่วนของหน้า (รวมบันทึกงาน) จะได้เห็นภาษาเดียวกัน */
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('[data-ui-lang]');
    if (!b) return;
    var l = b.getAttribute('data-ui-lang');
    if (l === lang) return;
    I.set(l);
    location.reload();
  });
})(window);
