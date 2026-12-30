const API='/api';
const seed={
 projects:[
  {id:'PRJ-001',name:'Aurelia Residences',location:'DHA Phase 8, Lahore',type:'High-rise',units:56,sold:18,status:'Active'},
  {id:'PRJ-002',name:'Palm Vista Enclave',location:'Bahria Town, Lahore',type:'Housing society',units:240,sold:96,status:'Active'},
  {id:'PRJ-003',name:'The Meridian Offices',location:'Gulberg III, Lahore',type:'Commercial',units:42,sold:11,status:'Planning'}
 ],
 inventory:[
  {id:'AR-0801',project:'Aurelia Residences',type:'Apartment',block:'Tower A',floor:'08',size:'1,620 sq ft',price:28500000,status:'Available',customer:''},
  {id:'AR-0802',project:'Aurelia Residences',type:'Apartment',block:'Tower A',floor:'08',size:'1,420 sq ft',price:24900000,status:'Reserved',customer:'Hassan Ali'},
  {id:'AR-0901',project:'Aurelia Residences',type:'Apartment',block:'Tower A',floor:'09',size:'1,620 sq ft',price:29200000,status:'Sold',customer:'Sara Ahmed'},
  {id:'PV-A-014',project:'Palm Vista Enclave',type:'Plot',block:'Block A',floor:'—',size:'5 Marla',price:8500000,status:'Available',customer:''},
  {id:'PV-B-028',project:'Palm Vista Enclave',type:'Plot',block:'Block B',floor:'—',size:'10 Marla',price:14500000,status:'Available',customer:''},
  {id:'MO-1102',project:'The Meridian Offices',type:'Office',block:'Tower 1',floor:'11',size:'950 sq ft',price:19800000,status:'Reserved',customer:'Bilal Khan'}
 ],
 leads:[
  {id:'LD-1048',name:'Ayesha Malik',phone:'+92 300 1234567',source:'Website',interest:'Aurelia · 2 Bed',stage:'New',assigned:'Usman R.'},
  {id:'LD-1047',name:'Hassan Ali',phone:'+92 321 5550182',source:'Instagram',interest:'Aurelia · 3 Bed',stage:'Qualified',assigned:'Mariam S.'},
  {id:'LD-1046',name:'Bilal Khan',phone:'+92 333 9012234',source:'Referral',interest:'Meridian · Office',stage:'Visit booked',assigned:'Usman R.'},
  {id:'LD-1045',name:'Fatima Noor',phone:'+92 312 4498700',source:'Property portal',interest:'Palm Vista · 5 Marla',stage:'Negotiation',assigned:'Ali H.'},
  {id:'LD-1044',name:'Omar Farooq',phone:'+92 300 8123344',source:'Facebook',interest:'Aurelia · 2 Bed',stage:'New',assigned:'Mariam S.'},
  {id:'LD-1043',name:'Sara Ahmed',phone:'+92 321 4449021',source:'Walk-in',interest:'Aurelia · 2 Bed',stage:'Won',assigned:'Ali H.'}
 ],
 customers:[
  {id:'CUS-0021',name:'Hassan Ali',phone:'+92 321 5550182',email:'hassan@example.com',cnic:'35202-1234567-1',project:'Aurelia Residences',unit:'AR-0802',status:'Active'},
  {id:'CUS-0020',name:'Sara Ahmed',phone:'+92 321 4449021',email:'sara@example.com',cnic:'35202-7654321-8',project:'Aurelia Residences',unit:'AR-0901',status:'Active'},
  {id:'CUS-0019',name:'Bilal Khan',phone:'+92 333 9012234',email:'bilal@example.com',cnic:'35202-1122334-5',project:'The Meridian Offices',unit:'MO-1102',status:'Active'}
 ],
 bookings:[
  {id:'BK-2026-014',customer:'Hassan Ali',unit:'AR-0802',project:'Aurelia Residences',date:'2026-12-22',amount:2500000,status:'Reserved'},
  {id:'BK-2026-013',customer:'Sara Ahmed',unit:'AR-0901',project:'Aurelia Residences',date:'2026-12-18',amount:5000000,status:'Confirmed'},
  {id:'BK-2026-012',customer:'Bilal Khan',unit:'MO-1102',project:'The Meridian Offices',date:'2026-12-16',amount:1800000,status:'Pending'}
 ],
 installments:[
  {id:'INS-00281',customer:'Hassan Ali',unit:'AR-0802',due:'2027-01-05',amount:450000,paid:0,status:'Upcoming'},
  {id:'INS-00280',customer:'Sara Ahmed',unit:'AR-0901',due:'2026-12-25',amount:520000,paid:520000,status:'Paid'},
  {id:'INS-00279',customer:'Bilal Khan',unit:'MO-1102',due:'2026-12-20',amount:380000,paid:0,status:'Overdue'},
  {id:'INS-00278',customer:'Hassan Ali',unit:'AR-0802',due:'2026-12-10',amount:450000,paid:450000,status:'Paid'}
 ],
 payments:[
  {id:'RCT-00981',customer:'Sara Ahmed',date:'2026-12-28',method:'Bank transfer',reference:'TRX-88102',amount:520000,status:'Verified'},
  {id:'RCT-00980',customer:'Hassan Ali',date:'2026-12-27',method:'Cash',reference:'CASH-2241',amount:450000,status:'Verified'},
  {id:'RCT-00979',customer:'Bilal Khan',date:'2026-12-26',method:'Cheque',reference:'CHQ-1058',amount:380000,status:'Pending'}
 ],
 accounts:[
  {id:'EXP-0041',category:'Marketing',description:'Digital campaign · December',date:'2026-12-24',amount:185000,status:'Approved'},
  {id:'EXP-0040',category:'Utilities',description:'Office utilities',date:'2026-12-22',amount:42000,status:'Approved'},
  {id:'EXP-0039',category:'Operations',description:'Site office supplies',date:'2026-12-20',amount:68000,status:'Pending'}
 ],
 commissions:[
  {id:'COM-0108',dealer:'Usman Realty',booking:'BK-2026-013',basis:'2.0%',earned:570000,paid:285000,status:'Part paid'},
  {id:'COM-0107',dealer:'Prime Property Hub',booking:'BK-2026-012',basis:'1.5%',earned:297000,paid:0,status:'Pending'},
  {id:'COM-0106',dealer:'Mariam Associates',booking:'BK-2026-011',basis:'2.0%',earned:420000,paid:420000,status:'Paid'}
 ],
 marketing:[
  {id:'CMP-021',name:'Aurelia Year End Campaign',channel:'Meta Ads',budget:450000,leads:86,conversions:5,status:'Active'},
  {id:'CMP-020',name:'Palm Vista Launch',channel:'Google Ads',budget:300000,leads:54,conversions:4,status:'Active'},
  {id:'CMP-019',name:'Meridian Corporate Outreach',channel:'Email',budget:85000,leads:21,conversions:2,status:'Completed'}
 ],
 construction:[
  {id:'WO-081',project:'Aurelia Residences',work:'Facade & glazing',vendor:'Urban Build Co.',budget:12500000,progress:'72%',status:'In progress'},
  {id:'WO-080',project:'Palm Vista Enclave',work:'Roads & infrastructure',vendor:'Civic Works Ltd.',budget:8900000,progress:'48%',status:'In progress'}
 ],
 documents:[
  {id:'DOC-101',name:'Aurelia project brochure.pdf',category:'Marketing',related:'Aurelia Residences',date:'2026-12-20',status:'Approved'},
  {id:'DOC-100',name:'Booking agreement · AR-0802',category:'Agreement',related:'Hassan Ali',date:'2026-12-22',status:'Signed'},
  {id:'DOC-099',name:'Palm Vista site plan.pdf',category:'Planning',related:'Palm Vista Enclave',date:'2026-12-15',status:'Approved'}
 ],
 invoices:[
  {id:'INV-2026-081',customer:'Hassan Ali',type:'Booking invoice',date:'2026-12-22',due:'2026-12-29',amount:2500000,credit:0,status:'Issued'},
  {id:'INV-2026-080',customer:'Sara Ahmed',type:'Installment invoice',date:'2026-12-20',due:'2026-12-25',amount:520000,credit:0,status:'Paid'},
  {id:'CRN-2026-014',customer:'Bilal Khan',type:'Credit note',date:'2026-12-26',due:'—',amount:50000,credit:50000,status:'Approved'}
 ],
 enquiries:[],
 team:[
  {id:'USR-01',name:'Alex Morgan',email:'admin@vista.demo',role:'Administrator',access:'All modules',status:'Active'},
  {id:'USR-02',name:'Mariam Siddiqui',email:'mariam@vista.demo',role:'Sales Manager',access:'CRM, bookings, customers',status:'Active'},
  {id:'USR-03',name:'Usman Raza',email:'usman@vista.demo',role:'Sales Executive',access:'Assigned leads, inventory',status:'Active'},
  {id:'USR-04',name:'Ali Hassan',email:'ali@vista.demo',role:'Accounts Officer',access:'Payments, accounts, reports',status:'Active'}
 ]
};
let db={}, currentPage='overview', currentCollection='', editId=null, activeFilter='All';
const labels={overview:'Overview',projects:'Projects',inventory:'Inventory',leads:'Leads & CRM',customers:'Customers',bookings:'Bookings',installments:'Installments',payments:'Payments & Receipts',accounts:'Accounts & Expenses',invoices:'Invoices & Credits',commissions:'Dealer Commissions',marketing:'Marketing',construction:'Construction',documents:'Documents',reports:'Reports',team:'Team & Roles',settings:'Settings'};
const fmt=n=>'PKR '+Number(n||0).toLocaleString('en-PK');
const short=n=>{n=Number(n||0);return n>=1e7?(n/1e7).toFixed(2)+' Cr':n>=1e5?(n/1e5).toFixed(1)+' Lac':n.toLocaleString('en-PK')};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
async function api(path,opts={}){let r=await fetch(API+path,{headers:{'Content-Type':'application/json'},...opts});if(!r.ok)throw Error(await r.text());return r.json()}
async function load(){try{db=await api('/data')}catch(e){db=JSON.parse(localStorage.getItem('vista-demo-db')||'null')||seed;toast('Offline preview mode')}render()}
async function saveCollection(c,rows){db[c]=rows;localStorage.setItem('vista-demo-db',JSON.stringify(db));try{await api('/data/'+c,{method:'PUT',body:JSON.stringify(rows)})}catch(e){}}
function toast(s){let el=document.getElementById('toast');el.textContent=s;el.classList.add('show');clearTimeout(window.toastTimer);window.toastTimer=setTimeout(()=>el.classList.remove('show'),2600)}
function money(n){return fmt(n)}
function pageHead(title,desc,actions=''){return `<div class="page-heading"><div><div class="eyebrow">VISTA ESTATE WORKSPACE</div><h1>${title}</h1><p>${desc}</p></div><div class="heading-actions">${actions}</div></div>`}
function btn(label,act,kind='ghost',icon=''){return `<button class="btn ${kind}" onclick="${act}">${icon}${label}</button>`}
function status(s){let cls=String(s).toLowerCase().replaceAll(' ','-');return `<span class="status ${cls}">${esc(s)}</span>`}
function table(c,cols,rows){return `<div class="table-panel"><div class="table-toolbar"><h3>${labels[c]||c}</h3><div class="table-tools"><input placeholder="Search records..." oninput="filterTable(this)"><button class="btn small ghost" onclick="exportCSV('${c}')">↓ Export</button></div></div><div class="table-wrap"><table data-collection="${c}"><thead><tr>${cols.map(x=>`<th>${x[1]}</th>`).join('')}<th>Actions</th></tr></thead><tbody>${rows.map(r=>`<tr data-search="${esc(Object.values(r).join(' ').toLowerCase())}">${cols.map(([k])=>`<td>${cell(k,r[k],r)}</td>`).join('')}<td><button class="row-actions" onclick="editRecord('${c}','${r.id}')">Edit　·　</button><button class="row-actions" onclick="deleteRecord('${c}','${r.id}')">×</button></td></tr>`).join('')}</tbody></table>${rows.length?'':`<div class="empty">No records found.</div>`}</div></div>`}
function cell(k,v,r){if(k==='price'||k==='amount'||k==='earned'||k==='paid'||k==='budget')return `<span class="amount">${money(v)}</span>`;if(k==='status'||k==='stage')return status(v);if(k==='name'||k==='customer'||k==='dealer'||k==='project')return `<b>${esc(v)}</b>`;return esc(v??'—')}
function overview(){let units=db.inventory||[],leads=db.leads||[],book=db.bookings||[],pay=db.payments||[],due=db.installments||[];let total=units.reduce((a,x)=>a+x.price,0),received=pay.filter(x=>x.status==='Verified').reduce((a,x)=>a+x.amount,0),pending=due.filter(x=>x.status!=='Paid').reduce((a,x)=>a+x.amount-x.paid,0);
return pageHead('Good evening, Alex 👋','Here’s what’s happening across your property portfolio today.',btn('View 3D experience',"window.open('/experience/index.html','_blank')",'dark','◈')+btn('New booking',"openForm('bookings')",'primary','＋'))+
`<div class="hero-banner"><div><div class="eyebrow" style="color:#81d9c6">PORTFOLIO SNAPSHOT · 29 DECEMBER 2026</div><h2>One connected view of your real estate business.</h2><p>Track inventory, sales performance and collections across every active project.</p></div>${btn('Explore 3D property ↗',"window.open('/experience/index.html','_blank')",'ghost')}</div>
<div class="stats-grid">
${stat('Portfolio inventory value',short(total),'▦','green','Across '+units.length+' sample units','+8.4%')}
${stat('Verified collections',short(received),'↗','blue','Received payments · demo','+12.6%')}
${stat('Outstanding receivables',short(pending),'◷','gold','Pending installment balance','Needs follow-up')}
${stat('Active sales leads',leads.length,'◎','red','Across all lead channels','+18.2%')}
</div>
<div class="content-grid"><div class="panel"><div class="panel-head"><div><h3>Collections overview</h3><p>Illustrative monthly cash collection · PKR</p></div><div class="chart-legend"><span><i class="dot" style="background:#19a88a"></i>Collected</span><span><i class="dot" style="background:#dce9e7"></i>Target</span></div></div><div class="panel-body"><svg class="chart" viewBox="0 0 620 190" preserveAspectRatio="none"><defs><linearGradient id="fill" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#20b394" stop-opacity=".2"/><stop offset="1" stop-color="#20b394" stop-opacity="0"/></linearGradient></defs>${[35,80,125,170].map(y=>`<line x1="0" y1="${y}" x2="620" y2="${y}" stroke="#edf1f5" stroke-dasharray="3 5"/>`).join('')}<path d="M0 143 C35 130 50 132 82 112 S130 115 164 95 S210 105 246 79 S300 92 328 65 S385 75 410 53 S462 67 492 42 S550 55 620 20 L620 180 L0 180Z" fill="url(#fill)"/><path d="M0 143 C35 130 50 132 82 112 S130 115 164 95 S210 105 246 79 S300 92 328 65 S385 75 410 53 S462 67 492 42 S550 55 620 20" fill="none" stroke="#1ba98c" stroke-width="3" stroke-linecap="round"/></svg><div class="chart-labels"><span>Jul</span><span>Aug</span><span>Sep</span><span>Oct</span><span>Nov</span><span>Dec</span></div></div></div>
<div class="panel"><div class="panel-head"><div><h3>Recent activity</h3><p>Latest workspace updates</p></div><span class="pill">Live demo</span></div><div class="panel-body activity">${activity('↗','Payment verified','Sara Ahmed · RCT-00981','12 min ago')}${activity('▤','New booking created','Hassan Ali · AR-0802','48 min ago')}${activity('◎','New lead received','Ayesha Malik · Website','2 hours ago')}${activity('◷','Installment overdue','Bilal Khan · MO-1102','Yesterday')}</div></div></div>
<div class="content-grid"><div>${table('bookings',[['id','Booking ID'],['customer','Customer'],['unit','Unit'],['date','Booking date'],['amount','Booking amount'],['status','Status']],book.slice(0,4))}</div><div class="panel"><div class="panel-head"><div><h3>Inventory status</h3><p>Portfolio availability snapshot</p></div></div><div class="panel-body">${inventoryBar('Available',units.filter(x=>x.status==='Available').length,units.length,'#1aa68a')}${inventoryBar('Reserved',units.filter(x=>x.status==='Reserved').length,units.length,'#d5a34d')}${inventoryBar('Sold',units.filter(x=>x.status==='Sold').length,units.length,'#7186db')}<div style="margin-top:17px">${btn('Manage inventory',"navigate('inventory')",'ghost')}</div></div></div></div>`}
function stat(t,v,ic,color,foot,trend){return `<div class="stat-card"><div class="stat-top">${t}<span class="stat-icon ${color}">${ic}</span></div><div class="stat-value">${v}</div><div class="stat-foot"><span class="${trend==='Needs follow-up'?'down':'up'}">${trend}</span>　${foot}</div></div>`}
function activity(ic,t,d,time){return `<div class="activity-row"><div class="activity-icon">${ic}</div><div><b>${t}</b><p>${d}</p></div><time>${time}</time></div>`}
function inventoryBar(label,n,total,color){return `<div style="margin:13px 0"><div style="display:flex;justify-content:space-between;font-size:10px;margin-bottom:7px"><span>${label}</span><b>${n} <span class="muted">/ ${total}</span></b></div><div style="height:6px;background:#f0f2f6;border-radius:9px;overflow:hidden"><div style="width:${total?n/total*100:0}%;height:100%;background:${color};border-radius:9px"></div></div></div>`}
function genericPage(c,title,desc,cols,formFields){return pageHead(title,desc,btn('Export CSV',`exportCSV('${c}')`)+btn('Add new',`openForm('${c}')`,'primary','＋'))+`<div class="summary-strip"><div class="summary-box"><small>Total records</small><b>${(db[c]||[]).length}</b></div><div class="summary-box"><small>Workspace</small><b>Aurelia Estates</b></div><div class="summary-box"><small>Last updated</small><b>Today · 09:42 PM</b></div></div>`+table(c,cols,db[c]||[])}
function projects(){return pageHead('Project portfolio','Manage developments, phases, towers and project-level performance.',btn('Add project',"openForm('projects')",'primary','＋'))+`<div class="project-grid">${(db.projects||[]).map((p,i)=>`<article class="project-card"><div class="project-visual p${i+1}"><span class="project-tag">${p.type}</span></div><div class="project-info"><h3>${esc(p.name)}</h3><p>⌖ ${esc(p.location)}</p><div class="project-metrics"><div><b>${p.units}</b>Total units</div><div><b>${p.sold}</b>Sold</div><div><b>${Math.round(p.sold/p.units*100)}%</b>Absorption</div></div><div style="display:flex;gap:8px;margin-top:13px">${btn('Open project',"navigate('inventory')",'small')}${btn('Edit',"editRecord('projects','"+p.id+"')",'small')}</div></div></article>`).join('')}</div>`}
function leads(){let stages=['New','Qualified','Visit booked','Negotiation','Won'];return pageHead('Leads & CRM','Capture every enquiry, manage follow-ups and move opportunities forward.',btn('Add lead',"openForm('leads')",'primary','＋'))+`<div class="summary-strip"><div class="summary-box"><small>Open opportunities</small><b>${(db.leads||[]).filter(x=>x.stage!=='Won').length}</b></div><div class="summary-box"><small>Website & social leads</small><b>${(db.leads||[]).filter(x=>['Website','Instagram','Facebook'].includes(x.source)).length}</b></div><div class="summary-box"><small>Conversion target</small><b>12.5%</b></div></div><div class="lead-board">${stages.map(s=>`<div class="lead-column"><div class="lead-col-head">${s}<span>${(db.leads||[]).filter(x=>x.stage===s).length}</span></div>${(db.leads||[]).filter(x=>x.stage===s).map(l=>`<div class="lead-card"><b>${esc(l.name)}</b><p>${esc(l.interest)}</p><div class="lead-meta"><span>${esc(l.source)}</span><span>${esc(l.assigned)}</span></div><div style="margin-top:9px;display:flex;justify-content:space-between"><button class="row-actions" onclick="editRecord('leads','${l.id}')">Edit lead ↗</button><span class="pill">${l.id}</span></div></div>`).join('')}</div>`).join('')}</div>`}
function reports(){return pageHead('Reports & analytics','Decision-ready business reporting across projects, sales and finance.',btn('Download overview',"exportCSV('payments')",'primary','↓'))+`<div class="report-grid">${[['Sales performance','Bookings, cancellations, conversion and project-wise sales.','bookings'],['Collection & recovery','Installments due, overdue ageing and collection trends.','installments'],['Inventory position','Available, reserved and sold inventory by project.','inventory'],['Dealer commissions','Earned, payable and paid commissions by dealer.','commissions'],['Expense register','Operational spending and category-wise expenses.','accounts'],['Lead source analysis','Lead volume and conversion by marketing channel.','leads']].map(x=>`<div class="report-tile"><div class="eyebrow">ANALYTICS REPORT</div><h3>${x[0]}</h3><p>${x[1]}</p>${btn('View report',`navigate('${x[2]}')`,'small')}</div>`).join('')}</div>`}
function settings(){return pageHead('Workspace settings','Configure your company profile, workflows and connected services.')+`<div class="panel"><div class="panel-head"><h3>Company profile</h3></div><div class="panel-body"><div class="form-grid"><div class="field"><label>Company name</label><input value="Aurelia Estates"></div><div class="field"><label>Currency</label><select><option>PKR — Pakistani Rupee</option></select></div><div class="field"><label>Timezone</label><select><option>Asia/Karachi (UTC+05:00)</option></select></div><div class="field"><label>Financial year starts</label><select><option>July</option><option>January</option></select></div></div><button class="btn primary" onclick="toast('Demo settings saved')">Save settings</button></div></div><div class="panel" style="margin-top:15px"><div class="panel-head"><h3>Integrations & automation</h3></div><div class="panel-body">${[['WhatsApp Business','Payment reminders, lead replies and booking notifications.','Connect'],['Email provider','Transactional email and customer statements.','Configure'],['Payment gateway','Online payment collection with verified callbacks.','Configure'],['Property portals','Publish approved listings and sync enquiries.','Connect'],['Maps & geocoding','Project locations, plot maps and directions.','Configure']].map(x=>`<div class="activity-row"><div class="activity-icon">✧</div><div style="flex:1"><b>${x[0]}</b><p>${x[1]}</p></div>${btn(x[2],"toast('Integration placeholder — credentials and provider setup required')",'small')}</div>`).join('')}</div></div>`}
function render(){let c=document.getElementById('pageContent');document.getElementById('crumb').textContent=labels[currentPage]||'Overview';document.querySelectorAll('.nav-item').forEach(n=>n.classList.toggle('active',n.dataset.page===currentPage));let pages={
 overview,
 projects,
 inventory:()=>genericPage('inventory','Property inventory','Track plots, files, apartments, offices and shops with live status.',[['id','Unit ID'],['project','Project'],['type','Type'],['block','Block / Tower'],['floor','Floor'],['size','Area'],['price','Price'],['status','Status'],['customer','Customer']],[]),
 customers:()=>genericPage('customers','Customer directory','A single record for buyers, nominees and property owners.',[['id','Customer ID'],['name','Full name'],['phone','Phone'],['email','Email'],['cnic','CNIC'],['project','Project'],['unit','Unit'],['status','Status']]),
 bookings:()=>genericPage('bookings','Bookings & allotments','Manage reservations, booking applications and allotment status.',[['id','Booking ID'],['customer','Customer'],['project','Project'],['unit','Unit'],['date','Date'],['amount','Booking amount'],['status','Status']]),
 installments:()=>genericPage('installments','Installment recovery','Monitor upcoming, paid and overdue customer installments.',[['id','Schedule ID'],['customer','Customer'],['unit','Unit'],['due','Due date'],['amount','Installment'],['paid','Paid'],['status','Status']]),
 payments:()=>genericPage('payments','Payments & receipts','Record collections, verify payment methods and issue receipts.',[['id','Receipt ID'],['customer','Customer'],['date','Date'],['method','Method'],['reference','Reference'],['amount','Amount'],['status','Status']]),
 accounts:()=>genericPage('accounts','Accounts & expenses','Manage operating expenses, vouchers and financial records.',[['id','Voucher ID'],['category','Category'],['description','Description'],['date','Date'],['amount','Amount'],['status','Status']]),
 invoices:()=>genericPage('invoices','Invoices & credit notes','Issue booking and installment invoices, track balances and approve customer credits.',[['id','Document ID'],['customer','Customer'],['type','Document type'],['date','Issue date'],['due','Due date'],['amount','Gross amount'],['credit','Credit applied'],['status','Status']]),
 commissions:()=>genericPage('commissions','Dealer commissions','Track commission rules, earnings and dealer settlements.',[['id','Commission ID'],['dealer','Dealer'],['booking','Booking'],['basis','Rate'],['earned','Earned'],['paid','Paid'],['status','Status']]),
 marketing:()=>genericPage('marketing','Marketing campaigns','Manage campaign budgets, lead acquisition and conversion.',[['id','Campaign ID'],['name','Campaign'],['channel','Channel'],['budget','Budget'],['leads','Leads'],['conversions','Conversions'],['status','Status']]),
 construction:()=>genericPage('construction','Construction & projects','Track work orders, vendors, budgets and progress.',[['id','Work order'],['project','Project'],['work','Scope'],['vendor','Vendor'],['budget','Budget'],['progress','Progress'],['status','Status']]),
 documents:()=>genericPage('documents','Document centre','Organise agreements, project files and customer documentation.',[['id','Document ID'],['name','File name'],['category','Category'],['related','Linked record'],['date','Date'],['status','Status']]),
 team:()=>genericPage('team','Team & access control','Manage team members, roles and module access.',[['id','User ID'],['name','Name'],['email','Email'],['role','Role'],['access','Permissions'],['status','Status']]),
 reports,settings,leads
 };c.innerHTML=(pages[currentPage]||overview)()}
function navigate(p){currentPage=p;render();document.getElementById('sidebar').classList.remove('open')}
document.getElementById('navigation').addEventListener('click',e=>{let b=e.target.closest('[data-page]');if(b)navigate(b.dataset.page)});
document.getElementById('mobileMenu').onclick=()=>document.getElementById('sidebar').classList.toggle('open');
function filterTable(input){let q=input.value.toLowerCase();input.closest('.table-panel').querySelectorAll('tbody tr').forEach(r=>r.style.display=r.dataset.search.includes(q)?'':'none')}
function exportCSV(c){let rows=db[c]||[];if(!rows.length)return toast('No records to export');let keys=Object.keys(rows[0]);let csv=[keys.join(','),...rows.map(r=>keys.map(k=>'"'+String(r[k]??'').replaceAll('"','""')+'"').join(','))].join('\n');let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download='vista-'+c+'.csv';a.click();URL.revokeObjectURL(a.href);toast('CSV export prepared')}
function deleteRecord(c,id){if(!confirm('Delete this demo record?'))return;saveCollection(c,(db[c]||[]).filter(x=>x.id!==id)).then(render);toast('Record deleted')}
function editRecord(c,id){let r=(db[c]||[]).find(x=>x.id===id);if(!r)return;openForm(c,r)}
const fieldDefs={
 projects:[['name','Project name','text'],['location','Location','text'],['type','Project type','select','High-rise|Housing society|Commercial|Residential'],['units','Total units','number'],['sold','Sold units','number'],['status','Status','select','Active|Planning|Completed']],
 inventory:[['id','Unit / plot ID','text'],['project','Project','text'],['type','Property type','select','Plot|Apartment|Office|Shop|House'],['block','Block / tower','text'],['floor','Floor','text'],['size','Area / size','text'],['price','Price (PKR)','number'],['status','Availability','select','Available|Reserved|Sold'],['customer','Customer name','text']],
 leads:[['name','Lead name','text'],['phone','Phone','tel'],['source','Lead source','select','Website|Instagram|Facebook|Google Ads|Referral|Walk-in|Property portal'],['interest','Property interest','text'],['stage','Pipeline stage','select','New|Qualified|Visit booked|Negotiation|Won'],['assigned','Assigned agent','text']],
 customers:[['name','Customer name','text'],['phone','Phone','tel'],['email','Email','email'],['cnic','CNIC','text'],['project','Project','text'],['unit','Unit','text'],['status','Status','select','Active|Inactive']],
 bookings:[['customer','Customer','text'],['project','Project','text'],['unit','Unit ID','text'],['date','Booking date','date'],['amount','Booking amount (PKR)','number'],['status','Status','select','Pending|Reserved|Confirmed|Cancelled']],
 installments:[['customer','Customer','text'],['unit','Unit ID','text'],['due','Due date','date'],['amount','Installment amount (PKR)','number'],['paid','Paid amount (PKR)','number'],['status','Status','select','Upcoming|Paid|Overdue']],
 payments:[['customer','Customer','text'],['date','Payment date','date'],['method','Payment method','select','Cash|Bank transfer|Cheque|Online'],['reference','Transaction reference','text'],['amount','Amount (PKR)','number'],['status','Verification','select','Pending|Verified|Rejected']],
 invoices:[['customer','Customer name','text'],['type','Document type','select','Booking invoice|Installment invoice|Transfer fee invoice|Credit note|Debit note'],['date','Issue date','date'],['due','Due date','date'],['amount','Gross amount (PKR)','number'],['credit','Credit applied (PKR)','number'],['status','Status','select','Draft|Issued|Paid|Overdue|Approved|Cancelled']],
 accounts:[['category','Expense category','select','Marketing|Utilities|Operations|Payroll|Construction|Legal|Other'],['description','Description','text'],['date','Date','date'],['amount','Amount (PKR)','number'],['status','Approval','select','Pending|Approved|Rejected']],
 commissions:[['dealer','Dealer name','text'],['booking','Booking ID','text'],['basis','Commission rate','text'],['earned','Earned (PKR)','number'],['paid','Paid (PKR)','number'],['status','Status','select','Pending|Part paid|Paid']],
 marketing:[['name','Campaign name','text'],['channel','Channel','select','Meta Ads|Google Ads|Email|SMS|Outdoor|Other'],['budget','Budget (PKR)','number'],['leads','Leads','number'],['conversions','Conversions','number'],['status','Status','select','Active|Paused|Completed']],
 construction:[['project','Project','text'],['work','Work scope','text'],['vendor','Vendor','text'],['budget','Budget (PKR)','number'],['progress','Progress','text'],['status','Status','select','Not started|In progress|On hold|Completed']],
 documents:[['name','Document name','text'],['category','Category','text'],['related','Linked record','text'],['date','Date','date'],['status','Status','select','Draft|Approved|Signed|Archived']],
 team:[['name','Full name','text'],['email','Email','email'],['role','Role','select','Administrator|Sales Manager|Sales Executive|Accounts Officer|Project Manager|Viewer'],['access','Permissions','text'],['status','Status','select','Active|Inactive']]
};
function openForm(c,record=null){currentCollection=c;editId=record?.id||null;document.getElementById('modalTitle').textContent=(record?'Edit ':'Add ')+(labels[c]||c).replace(/s$/,'');document.getElementById('modalEyebrow').textContent=record?'UPDATE RECORD':'NEW RECORD';let defs=fieldDefs[c]||[];document.getElementById('modalFields').innerHTML=defs.map(([key,label,type,opts])=>`<div class="field"><label>${label}</label>${type==='select'?`<select name="${key}">${opts.split('|').map(v=>`<option ${record?.[key]===v?'selected':''}>${v}</option>`).join('')}</select>`:`<input name="${key}" type="${type}" ${type==='number'?'min="0"':''} value="${esc(record?.[key]??'')}" placeholder="Enter ${label.toLowerCase()}" required>`}</div>`).join('');document.getElementById('modalBackdrop').classList.add('show')}
function closeModal(){document.getElementById('modalBackdrop').classList.remove('show')}
document.getElementById('recordForm').addEventListener('submit',async e=>{e.preventDefault();let c=currentCollection,fd=new FormData(e.target),obj=Object.fromEntries(fd.entries());for(let k of Object.keys(obj)){let def=(fieldDefs[c]||[]).find(x=>x[0]===k);if(def?.[2]==='number')obj[k]=Number(obj[k])}let rows=db[c]||[];if(editId){obj.id=editId;rows=rows.map(x=>x.id===editId?{...x,...obj}:x)}else{obj.id=(c.slice(0,3).toUpperCase()+'-'+String(Date.now()).slice(-5));if(c==='inventory')obj.customer||='';rows=[obj,...rows]}await saveCollection(c,rows);closeModal();render();toast(editId?'Record updated':'New record added');editId=null});
document.getElementById('globalSearch').addEventListener('keydown',e=>{if(e.key==='Enter'){let q=e.target.value.toLowerCase();let hit=Object.entries(db).flatMap(([c,rs])=>rs.filter(r=>JSON.stringify(r).toLowerCase().includes(q)).map(r=>({c,r}))).slice(0,1)[0];if(hit){navigate(hit.c);toast('Showing matching '+hit.c+' record')}else toast('No matching records found')}});
load();
