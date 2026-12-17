(function(){
var Q=window.QUIZ,$=function(i){return document.getElementById(i)};
var R={a:"あ",i:"い",u:"う",e:"え",o:"お",ka:"か",ki:"き",ku:"く",ke:"け",ko:"こ",sa:"さ",shi:"し",si:"し",su:"す",se:"せ",so:"そ",ta:"た",chi:"ち",ti:"ち",tsu:"つ",tu:"つ",te:"て",to:"と",na:"な",ni:"に",nu:"ぬ",ne:"ね",no:"の",ha:"は",hi:"ひ",fu:"ふ",hu:"ふ",he:"へ",ho:"ほ",ma:"ま",mi:"み",mu:"む",me:"め",mo:"も",ya:"や",yu:"ゆ",yo:"よ",ra:"ら",ri:"り",ru:"る",re:"れ",ro:"ろ",wa:"わ",wo:"を",ga:"が",gi:"ぎ",gu:"ぐ",ge:"げ",go:"ご",za:"ざ",ji:"じ",zi:"じ",zu:"ず",ze:"ぜ",zo:"ぞ",da:"だ",di:"ぢ",du:"づ",de:"で",do:"ど",ba:"ば",bi:"び",bu:"ぶ",be:"べ",bo:"ぼ",pa:"ぱ",pi:"ぴ",pu:"ぷ",pe:"ぺ",po:"ぽ",
kya:"きゃ",kyu:"きゅ",kyo:"きょ",sha:"しゃ",shu:"しゅ",sho:"しょ",sya:"しゃ",syu:"しゅ",syo:"しょ",cha:"ちゃ",chu:"ちゅ",cho:"ちょ",tya:"ちゃ",tyu:"ちゅ",tyo:"ちょ",nya:"にゃ",nyu:"にゅ",nyo:"にょ",hya:"ひゃ",hyu:"ひゅ",hyo:"ひょ",mya:"みゃ",myu:"みゅ",myo:"みょ",rya:"りゃ",ryu:"りゅ",ryo:"りょ",gya:"ぎゃ",gyu:"ぎゅ",gyo:"ぎょ",ja:"じゃ",ju:"じゅ",jo:"じょ",jya:"じゃ",jyu:"じゅ",jyo:"じょ",zya:"じゃ",zyu:"じゅ",zyo:"じょ",bya:"びゃ",byu:"びゅ",byo:"びょ",pya:"ぴゃ",pyu:"ぴゅ",pyo:"ぴょ"};
function toHira(s){s=s.toLowerCase();var o="",i=0;
  while(i<s.length){var c=s.charAt(i),n=s.charAt(i+1),L,t,ok=false;
    if(c===n&&/[bcdfghjklmpqrstvwxz]/.test(c)){o+="っ";i++;continue}
    for(L=3;L>=1;L--){t=R[s.substr(i,L)];if(t){o+=t;i+=L;ok=true;break}}
    if(ok)continue;
    if(c==="n"){o+="ん";i+=(n==="'"?2:1);continue}
    o+=c;i++}
  return o}
function k2h(s){return s.replace(/[\u30a1-\u30f6]/g,function(c){return String.fromCharCode(c.charCodeAt(0)-96)})}
function nRead(s){s=s.trim();if(/[a-z]/i.test(s))s=toHira(s);return k2h(s).replace(/[\s・.\-。']/g,"")}
function nMean(s){return s.toLowerCase().replace(/\s+/g," ").trim()}
function meanSet(m){var set={};m.split(",").forEach(function(x){x=nMean(x);set[x]=1;set[x.replace(/\s*\(.*?\)/g,"").trim()]=1});set[nMean(m)]=1;return set}
function grade(q,v){return q.t==="r"?q.ok.indexOf(nRead(v))>=0:!!meanSet(q.it[2])[nMean(v)]&&nMean(v)!==""}
if(window.__T){window.__T.toHira=toHira;window.__T.grade=grade;window.__T.nRead=nRead;return}
var KEY="kanjiisi:les"+Q.bab;
function load(){try{var o=JSON.parse(localStorage.getItem(KEY));if(o&&o.last===undefined)o.last=o.best||0;return o}catch(e){return null}}
function ago(t){if(!t)return"";var d=Math.floor((Date.now()-t)/864e5);return d<=0?"hari ini":d===1?"kemarin":d+" hari lalu"}
function note(pv,p){return pv===null?"Nilai tersimpan.":"Nilai tersimpan, menggantikan hasil sebelumnya ("+pv+"%, "+(p<pv?"sekarang turun":p>pv?"sekarang naik":"sama")+")."}
function save(p){var pv=null;try{var o=load()||{runs:0};pv=o.last===undefined?null:o.last;o.prev=pv;o.last=p;o.t=Date.now();o.runs=(o.runs||0)+1;delete o.best;delete o.perfect;localStorage.setItem(KEY,JSON.stringify(o));if(window.kotobaSync)window.kotobaSync.push(Q.bab,"kanjiisi")}catch(e){}return pv}
function showBest(){var o=load();$("best").textContent=o?"Nilai terakhir: "+o.last+"%"+(o.t?" ("+ago(o.t)+")":"")+(o.prev!=null&&o.prev!==o.last?", sebelumnya "+o.prev+"%":"")+(o.last===100?" ✓ Sempurna":"")+". Sudah "+o.runs+"x dikerjakan.":"Belum pernah mengerjakan tes ini."}
function shuffle(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
var qs,inputs;
function show(id,on){$(id).classList.toggle("hidden",!on)}
function count(){var n=inputs.filter(function(x){return x.value.trim()!==""}).length;$("answered").textContent="Terisi "+n+" dari "+qs.length}
function start(){
  var l=[];Q.items.forEach(function(it){l.push({it:it,t:"r",ok:it[3].map(nRead)});l.push({it:it,t:"a"})});
  qs=shuffle(l);inputs=[];var box=$("qlist");box.innerHTML="";
  qs.forEach(function(q,i){var c=document.createElement("div");c.className="card qcard";
    var m=document.createElement("div");m.className="meta";m.textContent="Soal "+(i+1)+" dari "+qs.length;
    var p=document.createElement("div");p.className="q";p.textContent=q.it[0];
    var h=document.createElement("div");h.className="hint";h.textContent=q.t==="r"?"Ketik bacaannya (hiragana/katakana atau romaji). Salah satu bacaan saja sudah cukup.":"Ketik artinya dalam bahasa Indonesia. Salah satu arti saja sudah cukup.";
    var inp=document.createElement("input");inp.type="text";inp.className="ans";inp.autocomplete="off";inp.autocapitalize="off";inp.spellcheck=false;inp.oninput=count;inputs.push(inp);
    c.appendChild(m);c.appendChild(p);c.appendChild(h);c.appendChild(inp);box.appendChild(c)});
  show("start",false);show("end",false);show("quiz",true);count();window.scrollTo(0,0)}
function finish(){
  var un=inputs.filter(function(x){return x.value.trim()===""}).length;
  if(un&&!confirm("Masih ada "+un+" soal belum diisi. Tetap selesai?"))return;
  var score=0,wrong=[];qs.forEach(function(q,i){if(grade(q,inputs[i].value))score++;else wrong.push({q:q,v:inputs[i].value.trim()})});
  var pct=Math.round(score/qs.length*100);show("quiz",false);show("end",true);
  $("final").textContent=score+" / "+qs.length+" ("+pct+"%)";$("note").textContent=note(save(pct),pct);
  $("msg").textContent=pct===100?"Sempurna!":pct>=80?"Bagus sekali!":pct>=60?"Lumayan, ulangi sedikit lagi.":"Perlu belajar lagi, semangat!";
  var ul=$("review");ul.innerHTML="";
  function li(){var l=document.createElement("li");ul.appendChild(l);return l}
  if(!wrong.length){var z=li();z.style.border="0";z.textContent="Semua jawabanmu benar!"}
  else{var h=li();h.style.border="0";h.textContent="Yang masih salah:";
    wrong.forEach(function(w){var l=li(),s=document.createElement("strong");s.textContent=w.q.it[0]+(w.q.t==="r"?" (bacaan)":" (arti)");l.appendChild(s);
      l.appendChild(document.createElement("br"));l.appendChild(document.createTextNode("Jawabanmu: "));var b=document.createElement("b");b.textContent=w.v===""?"(kosong)":w.v;l.appendChild(b);
      l.appendChild(document.createElement("br"));l.appendChild(document.createTextNode("Jawaban benar: "));var r=document.createElement("span");r.className="right";r.textContent=w.q.t==="r"?w.q.it[1]:w.q.it[2];l.appendChild(r)})}
  window.scrollTo(0,0)}
$("go").onclick=start;$("fin1").onclick=finish;$("fin2").onclick=finish;
$("again").onclick=function(){show("end",false);show("start",true);showBest();window.scrollTo(0,0)};
addEventListener("kotoba-progress",showBest);showBest();
})();
