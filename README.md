# iftikhar-medical-store
<!doctype html>
<html lang="ur">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Iftikhar Medical Store</title>
<style>
:root{--b:#155eef;--ink:#17243a;--muted:#68778d;--line:#e3eaf3;--bg:#f4f7fb}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:15px system-ui,Arial,sans-serif}
header{background:#fff;border-bottom:1px solid var(--line);padding:16px max(18px,calc((100% - 1150px)/2));display:flex;justify-content:space-between;align-items:center;gap:12px}
.brand{display:flex;align-items:center;gap:12px}.mark{background:var(--b);color:#fff;border-radius:12px;width:42px;height:42px;display:grid;place-items:center;font-size:28px}
.brand small{display:block;color:var(--muted)}main{max-width:1150px;margin:28px auto;padding:0 16px}.card{background:#fff;border:1px solid var(--line);border-radius:14px;padding:20px;margin-bottom:16px}
h1,h2,p{margin-top:0}h1{font-size:27px;margin-bottom:4px}h2{font-size:18px}.muted{color:var(--muted)}label{display:block;font-size:13px;font-weight:650;margin:10px 0}
input,textarea{display:block;width:100%;padding:11px;border:1px solid #d5deea;border-radius:8px;margin-top:5px;font:inherit}
button{border:0;border-radius:8px;padding:10px 14px;cursor:pointer;font-weight:650}.primary{background:var(--b);color:white}.secondary{background:white;border:1px solid #ccd6e4;color:var(--ink)}.danger{color:#b42318;background:#fff0ef}
.grid{display:grid;grid-template-columns:repeat(4,1fr);gap:12px}.stat{background:#fff;border:1px solid var(--line);border-radius:12px;padding:16px}.stat strong{display:block;font-size:26px;margin-top:5px}
.row{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap}.toolbar{display:flex;gap:10px;flex-wrap:wrap;margin:15px 0}.toolbar input{max-width:400px;margin:0}
table{width:100%;border-collapse:collapse;min-width:850px}th,td{text-align:left;border-bottom:1px solid #edf1f6;padding:12px;font-size:13px}th{color:var(--muted);font-size:11px;text-transform:uppercase}.tablewrap{overflow:auto}
.hidden{display:none!important}.notice{background:#fff5d9;border:1px solid #f1d48a;padding:12px;border-radius:9px;margin-bottom:14px;font-size:13px}
form .formgrid{display:grid;grid-template-columns:1fr 1fr;gap:8px}.wide{grid-column:span 2}.actions{display:flex;gap:7px}.pill{font-size:11px;border-radius:20px;padding:4px 8px;background:#e7f7ef;color:#087443}.warn{background:#fff3dc;color:#9a5700}.expired{background:#fde8e7;color:#b42318}
#login{max-width:430px;margin:7vh auto}footer{text-align:center;color:var(--muted);font-size:12px;padding:20px}
@media(max-width:700px){.grid{grid-template-columns:1fr 1fr}.formgrid{grid-template-columns:1fr!important}.wide{grid-column:span 1}header{padding:12px}.brand strong{font-size:13px}}
</style>
</head>
<body>
<header><div class="brand"><div class="mark">+</div><div><strong>IFTIKHAR MEDICAL STORE</strong><small>Inventory Management</small></div></div><button id="logout" class="secondary hidden">Log out</button></header>
<main>
<div id="setup" class="notice">پہلے اس فائل کے آخر میں JavaScript حصے میں SUPABASE_URL اور SUPABASE_ANON_KEY درج کریں۔ Service Role Key یہاں ہرگز نہ ڈالیں۔</div>
<section id="login" class="card">
<h1>Admin Login</h1><p class="muted">صرف مجاز Admin اکاؤنٹ استعمال کریں۔</p>
<form id="loginForm"><label>Email<input id="email" type="email" required></label><label>Password<input id="password" type="password" required></label><button class="primary" type="submit">Login</button></form><p id="loginMsg" class="muted" aria-live="polite"></p>
</section>
<section id="app" class="hidden">
<div class="row"><div><h1>Medicine Inventory</h1><p class="muted">PKR • Batch-wise stock and expiry tracking</p></div><button id="refresh" class="secondary">Refresh</button></div>
<div class="grid">
<div class="stat">Medicines<strong id="sM">0</strong></div><div class="stat">Total units<strong id="sQ">0</strong></div><div class="stat">Low stock<strong id="sL">0</strong></div><div class="stat">Expiry ≤ 60 days<strong id="sE">0</strong></div>
</div>
<div class="card">
<div class="row"><h2>Stock Register</h2><button id="add" class="primary">＋ Add medicine</button></div>
<div class="toolbar"><input id="search" placeholder="Search medicine, company or batch..."><button id="csv" class="secondary">Export CSV</button></div>
<div class="tablewrap"><table><thead><tr><th>Medicine</th><th>Batch</th><th>Quantity</th><th>Purchase PKR</th><th>Sale PKR</th><th>Expiry</th><th>Status</th><th>Actions</th></tr></thead><tbody id="rows"><tr><td colspan="8">No records loaded.</td></tr></tbody></table></div>
</div>
<p class="muted" style="font-size:12px">Expired stock must not be dispensed. Always verify batch and expiry against the physical package.</p>
</section>
<dialog id="dlg" style="border:0;border-radius:14px;width:min(680px,95%);padding:22px">
<form id="medForm"><div class="row"><h2 id="dlgTitle">Add medicine</h2><button type="button" id="close" class="secondary">×</button></div>
<input id="rid" type="hidden"><div class="formgrid">
<label>Medicine name *<input id="name" required maxlength="140"></label><label>Company<input id="company"></label>
<label>Category<input id="category"></label><label>Batch number *<input id="batch" required></label>
<label>Quantity *<input id="qty" type="number" min="0" step="1" required></label><label>Low stock threshold *<input id="threshold" type="number" min="0" value="10" required></label>
<label>Purchase price (PKR)<input id="purchase" type="number" min="0" step=".01" value="0"></label><label>Sale price (PKR)<input id="sale" type="number" min="0" step=".01" value="0"></label>
<label>Expiry date *<input id="expiry" type="date" required></label><label>Supplier<input id="supplier"></label>
<label class="wide">Notes<textarea id="notes" rows="2"></textarea></label></div>
<p id="formMsg" class="muted"></p><div class="row" style="justify-content:flex-end"><button type="button" id="cancel" class="secondary">Cancel</button><button class="primary" type="submit">Save</button></div>
</form></dialog>
</main><footer>IFTIKHAR MEDICAL STORE • Private Admin Inventory</footer>
<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
<script>
// SETUP: use Supabase Project URL and publishable/anon key only.
// Never paste a service_role key or any private email/API secret into this file.
const SUPABASE_URL = "PASTE_SUPABASE_PROJECT_URL";
const SUPABASE_ANON_KEY = "PASTE_SUPABASE_PUBLISHABLE_OR_ANON_KEY";
const EXPIRY_WARNING_DAYS = 60;
const $=id=>document.getElementById(id);let db=null,items=[];
const money=n=>"Rs. "+Number(n||0).toLocaleString("en-PK",{maximumFractionDigits:2});
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const days=d=>Math.ceil((new Date(d+"T00:00:00")-new Date(new Date().toDateString()))/86400000);
function status(r){let d=days(r.expiry_date);if(d<0)return["Expired","expired"];if(d<=60)return["Expiring soon","warn"];if(+r.quantity<=+r.low_stock_threshold)return["Low stock","warn"];return["In stock","pill"]}
function msg(id,s){$(id).textContent=s}
async function boot(){if(!SUPABASE_URL.startsWith("https://")||SUPABASE_URL.includes("PASTE_")){msg("loginMsg","Supabase URL اور key شامل کریں، پھر صفحہ reload کریں۔");return}
db=window.supabase.createClient(SUPABASE_URL,SUPABASE_ANON_KEY);let {data:{session}}=await db.auth.getSession();if(session)await enter(session.user);db.auth.onAuthStateChange(async(_,s)=>{if(s)await enter(s.user);else showLogin()})}
async function enter(user){let {data,error}=await db.from("admins").select("user_id").eq("user_id",user.id).maybeSingle();if(error||!data){await db.auth.signOut();msg("loginMsg","یہ اکاؤنٹ Admin کے طور پر منظور نہیں ہے۔");return}
$("login").classList.add("hidden");$("app").classList.remove("hidden");$("logout").classList.remove("hidden");await load()}
function showLogin(){$("app").classList.add("hidden");$("logout").classList.add("hidden");$("login").classList.remove("hidden")}
async function load(){let {data,error}=await db.from("medicine_batches").select("*").order("medicine_name").order("expiry_date");if(error){$("rows").innerHTML=`<tr><td colspan="8">${esc(error.message)}</td></tr>`;return}items=data||[];render()}
function render(){let q=$("search").value.toLowerCase();let list=items.filter(r=>[r.medicine_name,r.company,r.batch_number].join(" ").toLowerCase().includes(q));$("sM").textContent=new Set(items.map(r=>r.medicine_name.toLowerCase())).size;$("sQ").textContent=items.reduce((a,r)=>a+ +r.quantity,0);$("sL").textContent=items.filter(r=>+r.quantity<=+r.low_stock_threshold&&days(r.expiry_date)>=0).length;$("sE").textContent=items.filter(r=>days(r.expiry_date)>=0&&days(r.expiry_date)<=60).length;
$("rows").innerHTML=list.length?list.map(r=>{let [st,cl]=status(r);return `<tr><td><b>${esc(r.medicine_name)}</b><br><small>${esc(r.company||"")}</small></td><td>${esc(r.batch_number)}</td><td>${r.quantity}</td><td>${money(r.purchase_price)}</td><td>${money(r.sale_price)}</td><td>${esc(r.expiry_date)}</td><td><span class="pill ${cl}">${st}</span></td><td><div class="actions"><button class="secondary" data-edit="${r.id}">Edit</button><button class="danger" data-del="${r.id}">Delete</button></div></td></tr>`}).join(""):'<tr><td colspan="8">No matching records.</td></tr>'}
function openForm(r){$("medForm").reset();$("rid").value=r?.id||"";$("dlgTitle").textContent=r?"Edit batch":"Add medicine";$("threshold").value=r?.low_stock_threshold??10;if(r){for(let [k,id] of Object.entries({medicine_name:"name",company:"company",category:"category",batch_number:"batch",quantity:"qty",purchase_price:"purchase",sale_price:"sale",expiry_date:"expiry",supplier:"supplier",notes:"notes"}))$(id).value=r[k]??""}$("dlg").showModal()}
$("loginForm").onsubmit=async e=>{e.preventDefault();if(!db){msg("loginMsg","پہلے Supabase configuration مکمل کریں۔");return}msg("loginMsg","Signing in...");let {error}=await db.auth.signInWithPassword({email:$("email").value,password:$("password").value});if(error)msg("loginMsg",error.message)};
$("logout").onclick=()=>db.auth.signOut();$("refresh").onclick=load;$("search").oninput=render;$("add").onclick=()=>openForm(null);$("close").onclick=$("cancel").onclick=()=>$("dlg").close();
$("medForm").onsubmit=async e=>{e.preventDefault();let id=$("rid").value,p={medicine_name:$("name").value.trim(),company:$("company").value.trim(),category:$("category").value.trim(),batch_number:$("batch").value.trim(),quantity:+$("qty").value,low_stock_threshold:+$("threshold").value,purchase_price:+$("purchase").value,sale_price:+$("sale").value,expiry_date:$("expiry").value,supplier:$("supplier").value.trim(),notes:$("notes").value.trim()};let res=id?await db.from("medicine_batches").update(p).eq("id",id):await db.from("medicine_batches").insert(p);if(res.error){msg("formMsg",res.error.message);return}$("dlg").close();await load()};
$("rows").onclick=async e=>{let id=e.target.dataset.edit,del=e.target.dataset.del;if(id)openForm(items.find(x=>x.id===id));if(del){let r=items.find(x=>x.id===del);if(confirm("Delete "+r.medicine_name+" batch "+r.batch_number+"?")){let {error}=await db.from("medicine_batches").delete().eq("id",del);if(error)alert(error.message);else load()}}};
$("csv").onclick=()=>{let cols=["medicine_name","company","category","batch_number","quantity","low_stock_threshold","purchase_price","sale_price","expiry_date","supplier","notes"];let csv=[cols,...items.map(r=>cols.map(c=>r[c]??""))].map(a=>a.map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(",")).join("\r\n");let a=document.createElement("a"),u=URL.createObjectURL(new Blob(["\ufeff"+csv],{type:"text/csv"}));a.href=u;a.download="iftikhar-stock.csv";a.click();URL.revokeObjectURL(u)};
boot();
</script></body></html>
