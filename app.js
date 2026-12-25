const defaults=[
 ["标题党/震惊体",["震惊","惊呆","不敢相信","彻底炸了","全网沸腾","速看","真相来了"]],
 ["广告/引流/卖课",["加微信","私信领取","进群","免费领取","课程","带货","推广合作","联系方式"]],
 ["娱乐八卦炒作",["塌房","爆料","网传","实锤","恋情曝光","内幕"]],
 ["搬运/重复内容",["搬运","转载","素材来源","二次剪辑","合集搬运"]],
 ["模板化/疑似AI低质",["AI生成","一键生成","批量发布","同款模板"]]
];
const $=id=>document.getElementById(id);
let rules=JSON.parse(localStorage.getItem("bc_rules")||"null")||defaults.map(x=>({name:x[0],words:x[1],enabled:true}));
let records=JSON.parse(localStorage.getItem("bc_records")||"[]");
function save(){localStorage.setItem("bc_rules",JSON.stringify(rules));localStorage.setItem("bc_records",JSON.stringify(records));}
function renderRules(){$("rules").innerHTML=rules.map((r,i)=>`<label class="rule"><span>${r.name}</span><input type="checkbox" data-rule="${i}" ${r.enabled?"checked":""}></label>`).join("");document.querySelectorAll("[data-rule]").forEach(el=>el.onchange=()=>{rules[+el.dataset.rule].enabled=el.checked;save();});}
function render(){ $("count").textContent=records.length; if(!records.length){$("records").className="empty";$("records").textContent="还没有记录。添加内容后会显示在这里。";return;} $("records").className="";$("records").innerHTML=records.map((r,i)=>`<article class="item"><strong>${esc(r.name||"未命名账号")}</strong><div class="meta">${esc(r.url||"未提供链接")} · ${r.status}</div><div class="meta">风险提示：${r.level}（命中 ${r.hits.length} 项）</div><div class="chips">${r.hits.map(h=>`<span class="chip">${esc(h)}</span>`).join("")||"未命中当前规则"}</div><div class="actions"><button data-done="${i}">标记已处理</button><button data-white="${i}">加入白名单</button><button class="danger" data-del="${i}">删除</button></div></article>`).join("");document.querySelectorAll("[data-done]").forEach(b=>b.onclick=()=>{records[+b.dataset.done].status="已处理（需在B站手动拉黑/屏蔽）";save();render();});document.querySelectorAll("[data-white]").forEach(b=>b.onclick=()=>{records[+b.dataset.white].status="白名单";records[+b.dataset.white].hits=[];save();render();});document.querySelectorAll("[data-del]").forEach(b=>b.onclick=()=>{records.splice(+b.dataset.del,1);save();render();});}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
$("analyze").onclick=()=>{let name=$("account").value.trim(),url=$("url").value.trim(),text=$("evidence").value.trim();if(!text&&!url&&!name){alert("请至少填写一项内容");return;}let hits=[];for(const r of rules.filter(x=>x.enabled))for(const w of r.words)if(text.toLowerCase().includes(w.toLowerCase()))hits.push(r.name+"："+w);let level=hits.length>=4?"较高提示":hits.length>=1?"需要复核":"暂未发现明显特征";records.unshift({name,url,hits:[...new Set(hits)],level,status:"待审核"});save();render();$("account").value=$("url").value=$("evidence").value="";};
$("resetRules").onclick=()=>{rules=defaults.map(x=>({name:x[0],words:x[1],enabled:true}));save();renderRules();};
renderRules();render();
if("serviceWorker" in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));