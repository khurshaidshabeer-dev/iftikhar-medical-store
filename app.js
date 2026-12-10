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
