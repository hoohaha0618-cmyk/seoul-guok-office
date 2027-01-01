var TVS=(function(){var KEY='seoul_guok_v1';function pad(n){return('0'+n).slice(-2);}
function dstr(d){return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());}
function today(){var n=new Date();return new Date(n.getFullYear(),n.getMonth(),n.getDate());}
function cycleDate(now){var n=now||new Date();var d=new Date(n.getFullYear(),n.getMonth(),n.getDate(),9,15,0);if(n<d)d.setDate(d.getDate()-1);return d;}
function cycleKey(){return dstr(cycleDate());}
function _wd(d){return['일','월','화','수','목','금','토'][d.getDay()];}
function cycleLabel(){var d=cycleDate();return(d.getMonth()+1)+'월 '+d.getDate()+'일('+_wd(d)+') 09:15 업데이트';}
function nextCycleLabel(){var d=cycleDate();d.setDate(d.getDate()+1);return(d.getMonth()+1)+'월 '+d.getDate()+'일('+_wd(d)+') 09:15';}
function seed(){return{v:1,approvals:{menu:{date:null,status:'pending',memo:'',plan:null}},plans:{menu:null},history:[],ceoMemo:[],startedAt:dstr(today())};}
var S;var RESET=false;try{RESET=(typeof location!=='undefined'&&/[?&]reset=1/.test(location.search));}catch(e){}
try{var raw=RESET?null:localStorage.getItem(KEY);S=raw?JSON.parse(raw):seed();}catch(e){S=seed();}
if(!S||!S.approvals)S=seed();if(!S.approvals.menu)S.approvals.menu={date:null,status:'pending',memo:'',plan:null};if(!S.plans)S.plans={menu:null};if(!S.history)S.history=[];if(!S.ceoMemo)S.ceoMemo=[];if(S.approvals.menu&&S.approvals.menu.date&&S.approvals.menu.cycle!==cycleKey()){S.approvals.menu={date:null,status:'pending',memo:'',plan:null,cycle:cycleKey()};S.plans={menu:null};}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S));}catch(e){}}
save();function dateLabel(d){var dd=d||today();var w=['일','월','화','수','목','금','토'][dd.getDay()];return(dd.getMonth()+1)+'월 '+dd.getDate()+'일 ('+w+')';}
var DESK_META={menu:{name:'오늘의 투자 제안 결재',emoji:'🗂️',short:'오늘의 A·B·C 투자안'}};function approvalOf(id){var a=S.approvals[id];var ck=cycleKey();if(!a||a.cycle!==ck){return{id:id,status:'pending',memo:'',plan:planOf(id),date:dstr(cycleDate()),cycle:ck,meta:DESK_META[id]};}
return{id:id,status:a.status,memo:a.memo||'',plan:a.plan||planOf(id),date:a.date,cycle:a.cycle,meta:DESK_META[id]};}
function setApproval(id,status,memo,plan){var usePlan=(plan!==undefined&&plan!==null)?plan:planOf(id);if(!usePlan)usePlan=planOf(id);S.approvals[id]={date:dstr(today()),cycle:cycleKey(),status:status,memo:memo||'',plan:usePlan||null};S.history.push({date:dstr(today()),cycle:cycleKey(),desk:id,status:status,memo:memo||'',plan:usePlan||null});S.history=S.history.slice(-60);save();return approvalOf(id);}
function planList(desk){if(desk==='menu')return MENU_PLANS;return[];}
function planOf(desk){if(S.plans&&S.plans[desk])return S.plans[desk];var a=S.approvals&&S.approvals[desk];if(a&&a.cycle===cycleKey()&&a.plan)return a.plan;return null;}
function planInfo(desk,id){var l=planList(desk);for(var i=0;i<l.length;i++)if(l[i].id===id)return l[i];return null;}
function setDeskPlan(desk,id){if(!S.plans)S.plans={menu:null};S.plans[desk]=id;if(!S.approvals[desk]||S.approvals[desk].cycle!==cycleKey()){S.approvals[desk]={date:dstr(cycleDate()),cycle:cycleKey(),status:'pending',memo:'',plan:id};}else{S.approvals[desk].plan=id;}
save();return id;}
function pendingCount(){return approvalOf('menu').status==='pending'?1:0;}
function approvedCount(){return approvalOf('menu').status==='approved'?1:0;}
function statusKo(st){return st==='approved'?'승인':st==='hold'?'보류':st==='revise'?'수정 요청':'결재 대기';}
function recipeById(id){if(typeof RECIPES==='undefined')return null;for(var i=0;i<RECIPES.length;i++)if(RECIPES[i].id===id)return RECIPES[i];return null;}
function recipesByTeam(team){return RECIPES.filter(function(r){return r.team===team;});}
function categories(){var out=[];RECIPES.forEach(function(r){if(out.indexOf(r.category)<0)out.push(r.category);});return out;}
function briefing(){var ap=approvalOf('menu');return TEAM_REPORTS.map(function(t){return{id:t.id,emoji:t.emoji,name:t.name,headline:t.headline,sub:t.sub,note:t.note,up:t.up,approval:ap};});}
function menuSummary(){return MENU_PLANS.map(function(p){return{id:p.id,emoji:p.emoji,name:p.name,time:p.time,badge:p.badge,rec:p.rec};});}
function money(n){return String(n).replace(/\B(?=(\d{3})+(?!\d))/g,',');}
function ceoMemoAdd(text){var t=(text||'').trim();if(!t)return null;var e={date:dstr(today()),text:t};S.ceoMemo.push(e);S.ceoMemo=S.ceoMemo.slice(-30);save();return e;}
var FG_BANDS=[{max:25,ko:'관망',en:'Wait & See',color:'#FF5F5F',glow:'rgba(255,95,95,.55)'},{max:45,ko:'신중 매수',en:'Cautious',color:'#FFA33C',glow:'rgba(255,163,60,.55)'},{max:55,ko:'중립',en:'Neutral',color:'#F2C877',glow:'rgba(242,200,119,.5)'},{max:75,ko:'선별 매수',en:'Selective Buy',color:'#5BD98C',glow:'rgba(91,217,140,.5)'},{max:101,ko:'적극 매수',en:'Aggressive Buy',color:'#2FCF8B',glow:'rgba(47,207,139,.6)'}];function fgTone(score,fg){var s=Number(score);if(!isFinite(s))s=50;s=Math.max(0,Math.min(100,s));var b=FG_BANDS[FG_BANDS.length-1];for(var i=0;i<FG_BANDS.length;i++)if(s<FG_BANDS[i].max){b=FG_BANDS[i];break;}
var same=fg&&fg.score!=null&&Math.abs(Math.round(Number(fg.score))-Math.round(s))<0.5;return{ko:same&&fg.ratingKo?fg.ratingKo:b.ko,en:same&&fg.label?fg.label:b.en,color:b.color,glow:b.glow};}
function fgData(){var fg=(typeof fearGreed!=='undefined'&&fearGreed&&typeof fearGreed==='object')?fearGreed:null;var score=fg&&fg.score!=null?Number(fg.score):50;if(!isFinite(score))score=50;score=Math.max(0,Math.min(100,score));return{score:score,shown:Math.round(score),tone:fgTone(score,fg),label:fg&&fg.label?fg.label:'Neutral',ratingKo:fg&&fg.ratingKo?fg.ratingKo:'평범',previousClose:fg&&fg.previousClose!=null?Number(fg.previousClose):null,weekAgo:null,monthAgo:null,yearAgo:null,updatedAt:fg&&fg.updatedAt?fg.updatedAt:'',asOf:'',source:'서울 구옥·급매 오피스 · 서울 구옥 시장 온도 (참고)'};}
var TRACK_KEY='seoul_guok_track_v1';var TRACK_STATUSES=['관심','문의','방문','패스'];var TR=(function(){try{var raw=localStorage.getItem(TRACK_KEY);if(raw){var o=JSON.parse(raw);if(o&&typeof o==='object')return o;}}catch(e){}
return{};})();function trackSave(){try{localStorage.setItem(TRACK_KEY,JSON.stringify(TR));}catch(e){}}
function trackOf(id){var t=(TR&&TR[id])||{};return{status:TRACK_STATUSES.indexOf(t.status)>=0?t.status:'',memo:typeof t.memo==='string'?t.memo:''};}
function trackSet(id,status){var cur=trackOf(id);if(TRACK_STATUSES.indexOf(status)<0)status='';if(!TR[id])TR[id]={memo:''};TR[id].status=status;TR[id].memo=cur.memo;TR[id].at=dstr(today());trackSave();return trackOf(id);}
function trackMemo(id,memo){var m=String(memo==null?'':memo).slice(0,80);if(!TR[id])TR[id]={status:'',memo:''};TR[id].memo=m;TR[id].at=dstr(today());trackSave();return trackOf(id);}
function trackCount(ids){var c={'관심':0,'문의':0,'방문':0,'패스':0,none:0};(ids||[]).forEach(function(id){var s=trackOf(id).status;if(s)c[s]++;else c.none++;});return c;}
var CAP_KEY='seoul_guok_price_cap_v1';var CAP_DEFAULT=1500000000;function capSanitize(v){var n=Math.round(Number(v));if(!isFinite(n)||n<0)return null;if(n>9999999999999)n=9999999999999;return n;}
function priceCapGet(){try{var raw=localStorage.getItem(CAP_KEY);if(raw){var o=JSON.parse(raw);if(o&&typeof o==='object'){if(o.mode==='all')return 0;var v=capSanitize(o.max);if(v!==null)return v;}}}catch(e){}
return CAP_DEFAULT;}
function priceCapSet(v){var n=capSanitize(v);if(n===null)n=CAP_DEFAULT;try{localStorage.setItem(CAP_KEY,JSON.stringify({max:n,mode:n===0?'all':'limit',at:dstr(today())}));}catch(e){}
return n;}
function eokText(n){n=Math.max(0,Math.round(Number(n)||0));if(n>=100000000){var eok=n/100000000;var r2=Math.round(eok*100)/100;var approx=Math.abs(r2*100000000-n)>500000;var s=String(r2);return(approx?'약 ':'')+s+'억';}
if(n>=10000)return money(Math.round(n/10000))+'만원';return money(n)+'원';}
function priceCapText(v){var n=(v===undefined)?priceCapGet():Number(v);if(!n||n<=0)return'전체';return eokText(n)+' 미만';}
function parseKrw(text){var s=String(text==null?'':text);var m=/([0-9][0-9,]*(?:\.[0-9]+)?)\s*억(?:\s*([0-9][0-9,]*)\s*(?:만)?)?/.exec(s);if(!m)return null;var eok=parseFloat(m[1].replace(/,/g,''));if(!isFinite(eok))return null;var won=Math.round(eok*100000000);if(m[2])won+=Math.round(parseInt(m[2].replace(/,/g,''),10)*10000);return won;}
function recipePrice(r){if(!r)return null;var m=/매매\s*([^·\n]+)/.exec(String(r.metric||''));return m?parseKrw(m[1]):null;}
function aptPrice(d){if(!d)return null;var m=/급매가\s*([^·\n]+)/.exec(String(d.metric||''));return m?parseKrw(m[1]):null;}
function planPrice(p){if(!p||!p.priceRows||!p.priceRows.length)return null;for(var i=0;i<p.priceRows.length;i++){if(/매매가/.test(String(p.priceRows[i][0])))return parseKrw(p.priceRows[i][1]);}
return null;}
return{S:S,save:save,dstr:dstr,today:today,dateLabel:dateLabel,cycleDate:cycleDate,cycleKey:cycleKey,cycleLabel:cycleLabel,nextCycleLabel:nextCycleLabel,approvalOf:approvalOf,setApproval:setApproval,pendingCount:pendingCount,approvedCount:approvedCount,statusKo:statusKo,DESK_META:DESK_META,planList:planList,planOf:planOf,planInfo:planInfo,setDeskPlan:setDeskPlan,recipeById:recipeById,recipesByTeam:recipesByTeam,categories:categories,briefing:briefing,menuSummary:menuSummary,money:money,ceoMemoAdd:ceoMemoAdd,fgTone:fgTone,fearGreed:fgData,TRACK_STATUSES:TRACK_STATUSES,trackOf:trackOf,trackSet:trackSet,trackMemo:trackMemo,trackCount:trackCount,PRICE_CAP_KEY:CAP_KEY,PRICE_CAP_DEFAULT:CAP_DEFAULT,priceCapGet:priceCapGet,priceCapSet:priceCapSet,priceCapText:priceCapText,eokText:eokText,parseKrw:parseKrw,recipePrice:recipePrice,aptPrice:aptPrice,planPrice:planPrice};})();