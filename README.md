# iftikhar-medical-store
node_modules/
.env
.env.*
.supabase/
# IFTIKHAR MEDICAL STORE — سیٹ اپ گائیڈ

یہ ZIP ایک **Admin-only medicine inventory starter website** ہے۔ اس میں PKR قیمتیں، medicine/batch records، الگ low-stock threshold، 60 دن کی expiry warning، CSV export اور محفوظ admin login شامل ہیں۔

## اہم بات
یہ تیار شدہ source-code ہے، مگر آپ کے Supabase project اور email provider سے connect کیے بغیر live نہیں ہوگا۔ آپ نے ابھی Gmail، اسٹور کا فون نمبر اور Supabase project details نہیں دیے، اس لیے انہیں placeholders رکھا گیا ہے۔ **اپنا password، Supabase service-role key یا Resend secret کسی کو نہ بھیجیں۔**

## 1) Supabase project
1. https://supabase.com پر project بنائیں یا اپنا موجودہ project کھولیں۔
2. Project Settings → API سے Project URL اور publishable/anon key لیں۔
3. Supabase Authentication → Providers میں Email فعال رکھیں اور email confirmation لازمی کریں۔
4. Authentication → Users میں اپنا admin account invite/create کریں۔ صرف اپنا کنٹرول شدہ email استعمال کریں۔
5. SQL Editor میں `supabase/schema.sql` کا پورا SQL چلائیں۔
6. Authentication → Users میں اپنے verified admin user کی UUID copy کریں۔
7. `schema.sql` کے آخر میں موجود INSERT line سے comment ہٹائیں، UUID لگائیں اور SQL Editor میں صرف وہ INSERT چلائیں:
   `insert into public.admins(user_id) values ('YOUR-ADMIN-UUID');`

**اہم سکیورٹی:** کسی دوسرے user کی UUID کو admins table میں شامل نہ کریں۔ اس سے اسے مکمل admin اختیار مل جائے گا۔ Public sign-up بند رکھیں۔

## 2) Website کو Supabase سے connect کریں
1. `app.js` کھولیں۔
2. شروع میں یہ دو values درج کریں:
   - `SUPABASE_URL` = آپ کا Project URL
   - `SUPABASE_ANON_KEY` = publishable/anon key
3. یہ صرف public browser key ہے۔ `service_role` key یہاں کبھی نہ لگائیں۔
4. `index.html`, `styles.css`, `app.js` اور `supabase` folder کو اپنی hosting پر upload کریں۔ GitHub Pages یا Netlify static hosting استعمال کی جا سکتی ہے۔
5. اپنی website کھول کر verified admin email اور password سے login کریں۔

## 3) Medicine records
- ہر batch کو الگ record کے طور پر درج کریں تاکہ مختلف expiry dates الگ رہیں۔
- Quantity، purchase/sale price، batch number، supplier اور expiry date درج کریں۔
- Low-stock threshold ہر batch/record کے لیے الگ رکھا گیا ہے۔ مثال کے طور پر 5 یا 20۔
- Expiry alert کی مدت 60 دن ہے۔
- CSV Export سے inventory spreadsheet میں محفوظ کر سکتے ہیں۔

## 4) Gmail پر خودکار Alerts
Email alert بھیجنے کے لیے Resend email service استعمال کی گئی ہے؛ alert آپ کے Gmail inbox میں موصول ہوگا۔ یہ براہِ راست Gmail password استعمال نہیں کرتی۔

1. https://resend.com پر account بنائیں اور sending domain verify کریں۔ Resend کی موجودہ ہدایات کے مطابق sender address configure کریں۔
2. Supabase CLI سے function deploy کریں:
   `supabase functions deploy send-alerts`
3. Supabase Edge Functions → Secrets میں یہ secrets محفوظ کریں:
   - `SUPABASE_URL`
   - `SUPABASE_SERVICE_ROLE_KEY` (صرف Edge Function secret؛ browser میں ہرگز نہیں)
   - `RESEND_API_KEY`
   - `ALERT_TO_EMAIL` (وہ Gmail جہاں alerts چاہییں)
   - `ALERT_FROM_EMAIL` (verified sender address)
   - `CRON_SECRET` (ایک لمبا random secret)
4. Function کو scheduler سے روزانہ چلائیں۔ Supabase Cron/pg_cron + pg_net کے ذریعے روزانہ مثلاً صبح 8 بجے Edge Function URL پر POST کریں اور Authorization header میں `Bearer YOUR_CRON_SECRET` بھیجیں۔ Cron setup آپ کے Supabase plan/extensions کے مطابق ہو سکتا ہے۔
5. پہلے function کو دستی طور پر test کریں؛ پھر test medicine کے ساتھ low stock اور expiry alert verify کریں۔

Function low stock اور آئندہ 60 دن میں expiry ہونے والے batches کی اطلاع دیتا ہے۔ موجودہ version ہر scheduled run میں matching alerts بھیجتا ہے؛ alert history/deduplication ابھی شامل نہیں، اس لیے اگر ہر روز یہی batch alert criteria میں رہے تو روزانہ email آ سکتی ہے۔

## 5) احتیاط اور اگلے مرحلے
- Expired stock کو فروخت یا dispense نہ کریں۔ Dashboard alert صرف record-keeping ہے؛ physical package، batch اور expiry لازماً verify کریں۔
- یہ inventory tool ہے، prescription validation یا clinical decision system نہیں۔
- باقاعدہ database backups فعال کریں اور کسی دوسرے admin کو صرف ضرورت کے مطابق access دیں۔
- اگلے مرحلے میں sales/POS، purchase invoices، barcode scanning، supplier ledger، returns، stock adjustment audit log، alert history اور role-based staff access شامل کیے جا سکتے ہیں۔

## فائلیں
- `index.html` — ویب صفحہ
- `styles.css` — Blue/White design
- `app.js` — login اور inventory UI
- `supabase/schema.sql` — database اور Row Level Security
- `supabase/functions/send-alerts/index.ts` — scheduled email alerts
// 1) Paste your Supabase Project URL and publishable (or anon) key below.
// Never put a service_role key or email-provider secret in this browser file.
const SUPABASE_URL = "PASTE_YOUR_SUPABASE_PROJECT_URL";
const SUPABASE_ANON_KEY = "PASTE_YOUR_SUPABASE_PUBLISHABLE_OR_ANON_KEY";
const EXPIRY_WARNING_DAYS = 60;
const money = n => new Intl.NumberFormat("en-PK",{style:"currency",currency:"PKR",maximumFractionDigits:2}).format(Number(n||0));
const $ = id => document.getElementById(id);
let client = null, records = [];

function showMessage(id, message, good=false){ const el=$(id); el.textContent=message; el.style.color=good?"#13845b":"#bd3030"; }
function configured(){return SUPABASE_URL.startsWith("https://") && !SUPABASE_URL.includes("PASTE_") && SUPABASE_ANON_KEY && !SUPABASE_ANON_KEY.includes("PASTE_");}
function dateDiff(date){const today=new Date();today.setHours(0,0,0,0);return Math.ceil((new Date(date+"T00:00:00")-today)/86400000);}
function statusOf(r){const d=dateDiff(r.expiry_date);if(d<0)return ["Expired","expired"];if(d<=EXPIRY_WARNING_DAYS)return ["Expiring soon","low"];if(Number(r.quantity)<=Number(r.low_stock_threshold))return ["Low stock","low"];return ["In stock","ok"];}

async function init(){
  if(!configured()){$("configNotice").classList.remove("hidden");$("loginPanel").classList.remove("hidden");$("loginMessage").textContent="Add Supabase settings in app.js to connect this website.";return;}
  client=window.supabase.createClient(SUPABASE_URL,SUPABASE_ANON_KEY);
  const {data:{session}}=await client.auth.getSession();
  if(session) await enterApp(session.user); else $("loginPanel").classList.remove("hidden");
  client.auth.onAuthStateChange(async (_event,session)=>{if(session) await enterApp(session.user);else leaveApp();});
}
async function enterApp(user){
  // Database RLS is the actual security boundary; this UI check is only presentation.
  const {data,error}=await client.from("admins").select("user_id").eq("user_id",user.id).maybeSingle();
  if(error||!data){await client.auth.signOut();showMessage("loginMessage","This account is not authorized as an admin.");return;}
  $("loginPanel").classList.add("hidden");$("dashboard").classList.remove("hidden");$("userArea").classList.remove("hidden");$("userEmail").textContent=user.email||"Admin";
  await loadRecords();
}
function leaveApp(){$("dashboard").classList.add("hidden");$("userArea").classList.add("hidden");$("loginPanel").classList.remove("hidden");}
async function loadRecords(){
  const {data,error}=await client.from("medicine_batches").select("*").order("medicine_name").order("expiry_date");
  if(error){$("medicineRows").innerHTML=`<tr><td colspan="8" class="empty">${escapeHtml(error.message)}</td></tr>`;return;}
  records=data||[];render();
}
function escapeHtml(v){return String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function render(){
  const q=$("searchInput").value.toLowerCase().trim();
  const shown=records.filter(r=>[r.medicine_name,r.company,r.batch_number,r.category].join(" ").toLowerCase().includes(q));
  $("statMedicines").textContent=new Set(records.map(r=>r.medicine_name.toLowerCase())).size;
  $("statUnits").textContent=records.reduce((s,r)=>s+Number(r.quantity),0);
  $("statLow").textContent=records.filter(r=>Number(r.quantity)<=Number(r.low_stock_threshold)&&dateDiff(r.expiry_date)>=0).length;
  $("statExpiry").textContent=records.filter(r=>dateDiff(r.expiry_date)>=0&&dateDiff(r.expiry_date)<=EXPIRY_WARNING_DAYS).length;
  if(!shown.length){$("medicineRows").innerHTML='<tr><td colspan="8" class="empty">No medicine records found. Use “Add medicine” to begin.</td></tr>';return;}
  $("medicineRows").innerHTML=shown.map(r=>{const [status,cls]=statusOf(r);return `<tr>
    <td><strong>${escapeHtml(r.medicine_name)}</strong><small>${escapeHtml(r.company||"")}${r.category?" • "+escapeHtml(r.category):""}</small></td>
    <td>${escapeHtml(r.batch_number)}</td><td>${Number(r.quantity)}</td><td>${money(r.purchase_price)}</td><td>${money(r.sale_price)}</td>
    <td>${escapeHtml(r.expiry_date)}</td><td><span class="pill ${cls}">${status}</span></td>
    <td><div class="row-actions"><button class="mini" data-edit="${r.id}">Edit</button><button class="mini delete" data-delete="${r.id}">Delete</button></div></td></tr>`;}).join("");
}
function openForm(r=null){
  $("medicineForm").reset();$("recordId").value=r?.id||"";$("dialogTitle").textContent=r?"Edit medicine batch":"Add medicine";
  $("lowThreshold").value=r?.low_stock_threshold??10;
  if(r){for(const [key,id] of Object.entries({medicine_name:"medicineName",company:"company",category:"category",batch_number:"batchNumber",supplier:"supplier",quantity:"quantity",purchase_price:"purchasePrice",sale_price:"salePrice",expiry_date:"expiryDate",notes:"notes"}))$(id).value=r[key]??"";}
  showMessage("formMessage","");$("medicineDialog").showModal();
}
async function saveRecord(e){
  e.preventDefault();const id=$("recordId").value;
  const payload={medicine_name:$("medicineName").value.trim(),company:$("company").value.trim(),category:$("category").value.trim(),batch_number:$("batchNumber").value.trim(),supplier:$("supplier").value.trim(),quantity:Number($("quantity").value),low_stock_threshold:Number($("lowThreshold").value),purchase_price:Number($("purchasePrice").value||0),sale_price:Number($("salePrice").value||0),expiry_date:$("expiryDate").value,notes:$("notes").value.trim()};
  if(payload.sale_price<payload.purchase_price){showMessage("formMessage","Warning: sale price is below purchase price. Please verify before saving.");return;}
  const result=id?await client.from("medicine_batches").update(payload).eq("id",id):await client.from("medicine_batches").insert(payload);
  if(result.error){showMessage("formMessage",result.error.message);return;}
  $("medicineDialog").close();await loadRecords();
}
async function deleteRecord(id){
  const r=records.find(x=>x.id===id);if(!r||!confirm(`Delete ${r.medicine_name} / batch ${r.batch_number}? This cannot be undone.`))return;
  const {error}=await client.from("medicine_batches").delete().eq("id",id);
  if(error)alert(error.message);else await loadRecords();
}
function exportCsv(){
  const header=["Medicine","Company","Category","Batch","Quantity","Low threshold","Purchase PKR","Sale PKR","Expiry","Supplier","Notes"];
  const rows=records.map(r=>[r.medicine_name,r.company,r.category,r.batch_number,r.quantity,r.low_stock_threshold,r.purchase_price,r.sale_price,r.expiry_date,r.supplier,r.notes]);
  const csv=[header,...rows].map(row=>row.map(v=>`"${String(v??"").replace(/"/g,'""')}"`).join(",")).join("\r\n");
  const url=URL.createObjectURL(new Blob(["\ufeff"+csv],{type:"text/csv;charset=utf-8"}));const a=document.createElement("a");a.href=url;a.download="iftikhar-medical-store-stock.csv";a.click();URL.revokeObjectURL(url);
}
$("loginForm").addEventListener("submit",async e=>{e.preventDefault();if(!client)return;showMessage("loginMessage","Signing in…",true);const {error}=await client.auth.signInWithPassword({email:$("email").value.trim(),password:$("password").value});if(error)showMessage("loginMessage",error.message);});
$("logoutBtn").addEventListener("click",()=>client?.auth.signOut());
$("addMedicineBtn").addEventListener("click",()=>openForm());$("closeDialog").addEventListener("click",()=>$("medicineDialog").close());$("cancelDialog").addEventListener("click",()=>$("medicineDialog").close());
$("medicineForm").addEventListener("submit",saveRecord);$("refreshBtn").addEventListener("click",loadRecords);$("searchInput").addEventListener("input",render);$("csvBtn").addEventListener("click",exportCsv);
$("medicineRows").addEventListener("click",e=>{const edit=e.target.dataset.edit,del=e.target.dataset.delete;if(edit)openForm(records.find(r=>r.id===edit));if(del)deleteRecord(del);});
init();
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="theme-color" content="#155eef">
  <title>Iftikhar Medical Store | Inventory</title>
  <link rel="stylesheet" href="styles.css">
  <script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
</head>
<body>
  <div class="app-shell">
    <header class="topbar">
      <div class="brand"><div class="brand-mark">+</div><div><strong>IFTIKHAR MEDICAL STORE</strong><small>Inventory & expiry management</small></div></div>
      <div id="userArea" class="user-area hidden"><span id="userEmail"></span><button id="logoutBtn" class="btn btn-outline">Log out</button></div>
    </header>

    <main>
      <section id="configNotice" class="notice hidden">
        <strong>Setup required:</strong> Open <code>app.js</code> and add your Supabase Project URL and publishable/anon key. Follow README-URDU.md.
      </section>

      <section id="loginPanel" class="login-wrap">
        <div class="login-card">
          <div class="login-icon">+</div>
          <h1>Admin sign in</h1>
          <p class="muted">صرف تصدیق شدہ Admin ای میل سے لاگ اِن کریں۔</p>
          <form id="loginForm">
            <label>Email address<input id="email" type="email" required autocomplete="username" placeholder="admin@example.com"></label>
            <label>Password<input id="password" type="password" required autocomplete="current-password" placeholder="Your password"></label>
            <button class="btn btn-primary full" type="submit">Secure login</button>
          </form>
          <p id="loginMessage" class="message" aria-live="polite"></p>
          <p class="tiny muted">Public registration is disabled. Admin account must be created and verified in Supabase.</p>
        </div>
      </section>

      <section id="dashboard" class="hidden">
        <div class="welcome-row"><div><p class="eyebrow">ADMIN DASHBOARD</p><h1>Medicine inventory</h1><p class="muted">Track stock, batches and expiry dates.</p></div><button id="refreshBtn" class="btn btn-outline">↻ Refresh</button></div>
        <div class="stats-grid">
          <article class="stat"><span>Total medicines</span><strong id="statMedicines">0</strong></article>
          <article class="stat"><span>Total units in stock</span><strong id="statUnits">0</strong></article>
          <article class="stat warning"><span>Low stock</span><strong id="statLow">0</strong></article>
          <article class="stat danger"><span>Expiring within 60 days</span><strong id="statExpiry">0</strong></article>
        </div>

        <div class="toolbar">
          <div class="searchbox"><span>⌕</span><input id="searchInput" type="search" placeholder="Search medicine, company or batch..."></div>
          <button id="addMedicineBtn" class="btn btn-primary">＋ Add medicine</button>
        </div>

        <div class="panel">
          <div class="panel-head"><div><h2>Stock register</h2><p class="muted">Prices are shown in Pakistani Rupees (PKR).</p></div><button id="csvBtn" class="btn btn-outline">Export CSV</button></div>
          <div class="table-wrap">
            <table><thead><tr><th>Medicine / Company</th><th>Batch</th><th>Quantity</th><th>Purchase</th><th>Sale</th><th>Expiry</th><th>Status</th><th>Actions</th></tr></thead><tbody id="medicineRows"><tr><td colspan="8" class="empty">Loading inventory…</td></tr></tbody></table>
          </div>
        </div>
        <div class="footnote">Expiry warnings are based on batch dates. Do not dispense expired medicines; verify all stock and dates against the physical packaging.</div>
      </section>
    </main>
    <footer>IFTIKHAR MEDICAL STORE <span>•</span> Private admin inventory system</footer>
  </div>

  <dialog id="medicineDialog">
    <form id="medicineForm" method="dialog">
      <div class="dialog-head"><div><p class="eyebrow">INVENTORY RECORD</p><h2 id="dialogTitle">Add medicine</h2></div><button type="button" id="closeDialog" class="icon-btn" aria-label="Close">×</button></div>
      <input id="recordId" type="hidden">
      <div class="form-grid">
        <label class="span2">Medicine name *<input id="medicineName" required maxlength="140" placeholder="e.g. Paracetamol"></label>
        <label>Company<input id="company" maxlength="120" placeholder="Manufacturer"></label>
        <label>Category<input id="category" maxlength="80" placeholder="Tablet / Syrup / etc."></label>
        <label>Batch number *<input id="batchNumber" required maxlength="80"></label>
        <label>Supplier<input id="supplier" maxlength="120"></label>
        <label>Quantity *<input id="quantity" required type="number" min="0" step="1"></label>
        <label>Low-stock threshold *<input id="lowThreshold" required type="number" min="0" step="1" value="10"></label>
        <label>Purchase price (PKR)<input id="purchasePrice" type="number" min="0" step="0.01" value="0"></label>
        <label>Sale price (PKR)<input id="salePrice" type="number" min="0" step="0.01" value="0"></label>
        <label>Expiry date *<input id="expiryDate" type="date" required></label>
        <label class="span2">Notes<textarea id="notes" rows="2" maxlength="500" placeholder="Optional notes"></textarea></label>
      </div>
      <p class="tiny muted">Each batch is a separate record so different expiry dates remain traceable.</p>
      <div class="dialog-actions"><button type="button" id="cancelDialog" class="btn btn-outline">Cancel</button><button type="submit" class="btn btn-primary">Save record</button></div>
      <p id="formMessage" class="message" aria-live="polite"></p>
    </form>
  </dialog>
  <script src="app.js"></script>
</body>
</html>
:root{--blue:#155eef;--blue2:#0b4acb;--ink:#152238;--muted:#6c7a90;--line:#e4eaf2;--bg:#f4f7fb;--white:#fff;--green:#13845b;--amber:#a15c00;--red:#bd3030}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:15px/1.5 Inter,ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif}.app-shell{min-height:100vh;display:flex;flex-direction:column}.topbar{height:76px;background:#fff;border-bottom:1px solid var(--line);display:flex;align-items:center;justify-content:space-between;padding:0 max(24px,calc((100% - 1240px)/2));gap:16px}.brand{display:flex;align-items:center;gap:12px}.brand-mark,.login-icon{width:42px;height:42px;border-radius:13px;background:var(--blue);color:white;display:grid;place-items:center;font-size:30px;font-weight:500}.brand strong{display:block;letter-spacing:.06em;font-size:14px}.brand small{color:var(--muted);font-size:12px}.user-area{display:flex;align-items:center;gap:12px;color:var(--muted);font-size:13px}main{width:min(1240px,calc(100% - 40px));margin:34px auto;flex:1}.hidden{display:none!important}.login-wrap{min-height:65vh;display:grid;place-items:center}.login-card{width:min(430px,100%);background:white;border:1px solid var(--line);border-radius:20px;padding:34px;box-shadow:0 14px 40px #19345a0b}.login-icon{margin:auto;width:52px;height:52px;font-size:36px;border-radius:16px}.login-card h1{text-align:center;margin:18px 0 4px}.login-card>p{text-align:center}.muted{color:var(--muted)}.tiny{font-size:12px}.login-card form{display:grid;gap:16px;margin-top:24px}label{display:grid;gap:7px;font-size:13px;font-weight:650;color:#33435b}input,textarea{width:100%;border:1px solid #d6deea;border-radius:9px;padding:11px 12px;font:inherit;color:var(--ink);background:#fff;outline:none}input:focus,textarea:focus{border-color:var(--blue);box-shadow:0 0 0 3px #155eef18}.btn{border:0;border-radius:9px;padding:10px 15px;font-weight:700;cursor:pointer;font:inherit;font-size:13px}.btn-primary{background:var(--blue);color:white}.btn-primary:hover{background:var(--blue2)}.btn-outline{background:#fff;border:1px solid #d6deea;color:#34445c}.full{width:100%;padding:12px}.message{min-height:20px;font-size:13px;color:var(--red)}.welcome-row,.panel-head,.toolbar{display:flex;align-items:center;justify-content:space-between;gap:16px}.welcome-row h1{margin:2px 0;font-size:30px}.eyebrow{font-size:10px;letter-spacing:.16em;font-weight:800;color:var(--blue);margin:0}.stats-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:14px;margin:25px 0}.stat{background:white;border:1px solid var(--line);border-radius:14px;padding:18px 20px}.stat span{display:block;color:var(--muted);font-size:12px}.stat strong{display:block;font-size:29px;margin-top:5px}.stat.warning strong{color:var(--amber)}.stat.danger strong{color:var(--red)}.toolbar{margin:24px 0 14px}.searchbox{display:flex;align-items:center;gap:9px;background:#fff;border:1px solid var(--line);border-radius:10px;padding-left:12px;width:min(470px,100%);color:var(--muted)}.searchbox input{border:0;box-shadow:none}.panel{background:white;border:1px solid var(--line);border-radius:15px;overflow:hidden}.panel-head{padding:18px 20px;border-bottom:1px solid var(--line)}.panel-head h2{font-size:17px;margin:0}.panel-head p{font-size:12px;margin:3px 0 0}.table-wrap{overflow:auto}table{border-collapse:collapse;width:100%;min-width:980px;text-align:left}th,td{padding:13px 14px;border-bottom:1px solid #edf1f6;font-size:12px;white-space:nowrap}th{font-size:10px;text-transform:uppercase;letter-spacing:.07em;color:#718097;background:#fbfcfe}td strong{display:block;font-size:13px}td small{color:var(--muted)}.pill{display:inline-block;border-radius:30px;padding:4px 8px;font-size:10px;font-weight:750}.pill.ok{background:#e5f6ef;color:var(--green)}.pill.low{background:#fff2dc;color:var(--amber)}.pill.expired{background:#fde9e9;color:var(--red)}.row-actions{display:flex;gap:6px}.mini{border:1px solid var(--line);background:#fff;border-radius:7px;padding:5px 8px;cursor:pointer;font-size:11px}.mini.delete{color:var(--red)}.empty{text-align:center;color:var(--muted);padding:35px}.footnote{font-size:12px;color:var(--muted);margin:14px 2px}.notice{padding:13px 16px;background:#fff5d9;border:1px solid #f2d68b;border-radius:10px;margin-bottom:20px;font-size:13px}dialog{border:0;border-radius:17px;padding:0;width:min(700px,calc(100% - 24px));box-shadow:0 25px 80px #0c1c3380}dialog::backdrop{background:#10213a80}.dialog-head{display:flex;justify-content:space-between;align-items:center;margin-bottom:20px}.dialog-head h2{margin:3px 0}.icon-btn{border:0;background:#f1f4f8;border-radius:50%;width:34px;height:34px;font-size:23px;cursor:pointer}.dialog-head,.medicine-form-inner{padding:24px 24px 0}.dialog-head{padding-bottom:0}.form-grid{display:grid;grid-template-columns:1fr 1fr;gap:14px;padding:0 24px}.span2{grid-column:span 2}.tiny.muted{padding:0 24px}.dialog-actions{display:flex;justify-content:flex-end;gap:9px;padding:8px 24px 0}.dialog form>.message{padding:0 24px}.dialog-actions button{min-width:100px}footer{text-align:center;color:#8390a3;font-size:11px;padding:20px;border-top:1px solid var(--line)}footer span{padding:0 7px;color:var(--blue)}
@media(max-width:760px){.topbar{padding:0 16px}.brand strong{font-size:11px}.user-area{font-size:0}.user-area .btn{font-size:12px}main{width:calc(100% - 24px);margin:22px auto}.stats-grid{grid-template-columns:repeat(2,1fr)}.welcome-row h1{font-size:24px}.panel-head{align-items:flex-start}.toolbar{align-items:stretch;flex-direction:column}.searchbox{width:100%}.form-grid{grid-template-columns:1fr}.span2{grid-column:span 1}.login-card{padding:26px 20px}}
