const INITIAL_CLAIMS = [
{claimNo:"WC-1001",serial:"MB12-240518-0042",model:"MB-12V-100Ah",city:"Mysuru",date:"2026-11-28",status:"New"},
{claimNo:"WC-1002",serial:"MB24-240602-0018",model:"MB-24V-150Ah",city:"Bengaluru",date:"2026-11-27",status:"Inspection"},
{claimNo:"WC-1003",serial:"MB12-240711-0091",model:"MB-12V-100Ah",city:"Hubballi",date:"2026-11-26",status:"Approved"},
{claimNo:"WC-1004",serial:"MB48-240819-0033",model:"MB-48V-200Ah",city:"Mangaluru",date:"2026-11-25",status:"Rejected"},
{claimNo:"WC-1005",serial:"MB24-240903-0067",model:"MB-24V-150Ah",city:"Belagavi",date:"2026-11-24",status:"New"},
{claimNo:"WC-1006",serial:"MB12-241015-0024",model:"MB-12V-100Ah",city:"Kalaburagi",date:"2026-11-23",status:"Inspection"},
{claimNo:"WC-1007",serial:"MB48-241108-0085",model:"MB-48V-200Ah",city:"Shivamogga",date:"2026-11-22",status:"Approved"},
{claimNo:"WC-1008",serial:"MB24-241202-0049",model:"MB-24V-150Ah",city:"Tumakuru",date:"2026-11-21",status:"New"},
{claimNo:"WC-1009",serial:"MB12-250106-0012",model:"MB-12V-100Ah",city:"Vijayapura",date:"2026-11-20",status:"Inspection"},
{claimNo:"WC-1010",serial:"MB48-250214-0071",model:"MB-48V-200Ah",city:"Davangere",date:"2026-11-19",status:"Rejected"},
{claimNo:"WC-1011",serial:"MB24-250309-0056",model:"MB-24V-150Ah",city:"Udupi",date:"2026-11-18",status:"New"},
{claimNo:"WC-1012",serial:"MB12-250417-0038",model:"MB-12V-100Ah",city:"Hassan",date:"2026-11-17",status:"Approved"},
{claimNo:"WC-1013",serial:"MB48-250526-0094",model:"MB-48V-200Ah",city:"Ballari",date:"2026-11-16",status:"Inspection"},
{claimNo:"WC-1014",serial:"MB24-250611-0029",model:"MB-24V-150Ah",city:"Mandya",date:"2026-11-15",status:"New"},
{claimNo:"WC-1015",serial:"MB12-250720-0063",model:"MB-12V-100Ah",city:"Chitradurga",date:"2026-11-14",status:"Rejected"}
];
let claims=INITIAL_CLAIMS.map(claim=>({...claim}));let toastTimer;
const el={body:document.getElementById("claimsBody"),search:document.getElementById("searchInput"),filter:document.getElementById("statusFilter"),empty:document.getElementById("emptyState"),recordCount:document.getElementById("recordCount"),showing:document.getElementById("showingText"),toast:document.getElementById("toast")};
function formatDate(value){return new Intl.DateTimeFormat("en-IN",{day:"2-digit",month:"short",year:"numeric"}).format(new Date(value+"T00:00:00"));}
function visibleClaims(){const q=el.search.value.trim().toLowerCase(),s=el.filter.value;return claims.filter(c=>(!q||c.claimNo.toLowerCase().includes(q)||c.serial.toLowerCase().includes(q))&&(s==="All"||c.status===s));}
function renderSummary(){const count=s=>claims.filter(c=>c.status===s).length;document.getElementById("totalCount").textContent=claims.length;document.getElementById("newCount").textContent=count("New");document.getElementById("inspectionCount").textContent=count("Inspection");document.getElementById("approvedCount").textContent=count("Approved");document.getElementById("rejectedCount").textContent=count("Rejected");}
function renderTable(){const rows=visibleClaims();el.body.replaceChildren();rows.forEach(claim=>{const tr=document.createElement("tr");[["claim-number",claim.claimNo],["serial",claim.serial],["model",claim.model],["",claim.city],["date-cell",formatDate(claim.date)]].forEach(([cls,value])=>{const td=document.createElement("td");if(cls)td.className=cls;td.textContent=value;tr.appendChild(td);});const statusTd=document.createElement("td"),pill=document.createElement("span");pill.className="status-pill status-"+claim.status;pill.textContent=claim.status;statusTd.appendChild(pill);tr.appendChild(statusTd);const actionTd=document.createElement("td");actionTd.className="action-cell";const button=document.createElement("button");button.type="button";button.className="row-action";button.textContent=claim.status==="New"?"Start review →":claim.status==="Inspection"?"Record decision →":"Completed";button.disabled=claim.status==="Approved"||claim.status==="Rejected";button.setAttribute("aria-label",button.disabled?"Claim "+claim.claimNo+" completed":button.textContent.replace(" →","")+" for "+claim.claimNo);if(!button.disabled)button.addEventListener("click",()=>advanceClaim(claim.claimNo));actionTd.appendChild(button);tr.appendChild(actionTd);el.body.appendChild(tr);});el.recordCount.textContent=rows.length+(rows.length===1?" record":" records");el.showing.textContent=rows.length?"Showing "+rows.length+" of "+claims.length+" claims":"No matching claims";el.empty.hidden=rows.length!==0;}
function render(){renderSummary();renderTable();}
function showToast(message){el.toast.textContent=message;el.toast.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.toast.classList.remove("show"),2600);}
function advanceClaim(id){const claim=claims.find(c=>c.claimNo===id);if(!claim)return;if(claim.status==="New"){claim.status="Inspection";showToast(id+" moved to Inspection.");}else if(claim.status==="Inspection"){const approve=window.confirm("Approve this warranty claim?\n\nChoose Cancel to reject the claim.");claim.status=approve?"Approved":"Rejected";showToast(id+" marked "+claim.status.toLowerCase()+".");}render();}
el.search.addEventListener("input",renderTable);el.filter.addEventListener("change",renderTable);
document.getElementById("clearFilters").addEventListener("click",()=>{el.search.value="";el.filter.value="All";renderTable();});
document.getElementById("resetButton").addEventListener("click",()=>{claims=INITIAL_CLAIMS.map(c=>({...c}));el.search.value="";el.filter.value="All";render();showToast("Sample claims have been reset.");});
document.addEventListener("keydown",event=>{if((event.metaKey||event.ctrlKey)&&event.key.toLowerCase()==="k"){event.preventDefault();el.search.focus();}});
document.getElementById("todayLabel").textContent=new Intl.DateTimeFormat("en-IN",{weekday:"short",day:"numeric",month:"short",year:"numeric"}).format(new Date());render();