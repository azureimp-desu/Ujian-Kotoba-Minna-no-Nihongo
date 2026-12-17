(function(){
var Q=window.QUIZ,$=function(i){return document.getElementById(i)};
var PART=["は","が","を","に","で","へ","も","の","と","から","まで","や"];
function shuffle(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
var KEY=({bunpou:"bunpou:bab",kanji:"kanji:les"}[Q.kind]||"kotoba:bab")+Q.bab;
function load(){try{var o=JSON.parse(localStorage.getItem(KEY));if(o&&o.last===undefined)o.last=o.best||0;return o}catch(e){return null}}
function ago(t){if(!t)return"";var d=Math.floor((Date.now()-t)/864e5);return d<=0?"hari ini":d===1?"kemarin":d+" hari lalu"}
function note(pv,p){return pv===null?"Nilai tersimpan.":"Nilai tersimpan, menggantikan hasil sebelumnya ("+pv+"%, "+(p<pv?"sekarang turun":p>pv?"sekarang naik":"sama")+")."}
function save(p){var pv=null;try{var o=load()||{runs:0};pv=o.last===undefined?null:o.last;o.prev=pv;o.last=p;o.t=Date.now();o.runs=(o.runs||0)+1;delete o.best;delete o.perfect;localStorage.setItem(KEY,JSON.stringify(o));if(window.kotobaSync)window.kotobaSync.push(Q.bab,Q.kind)}catch(e){}return pv}
function showBest(){var o=load();$("best").textContent=o?"Nilai terakhir: "+o.last+"%"+(o.t?" ("+ago(o.t)+")":"")+(o.prev!=null&&o.prev!==o.last?", sebelumnya "+o.prev+"%":"")+(o.last===100?" ✓ Sempurna":"")+". Sudah "+o.runs+"x dikerjakan.":"Belum pernah mengerjakan tes ini."}
function makeQ(it){
  if(Q.kind==="kanji"){var o=it.it,pool=[],a,s;
    if(it.t==="a"){a=o[2];s="Apa arti kanji ini?";Q.items.forEach(function(x){if(x[2]!==a&&pool.indexOf(x[2])<0)pool.push(x[2])})}
    else{a=o[3][Math.floor(Math.random()*o[3].length)];s="Pilih salah satu bacaan yang benar.";Q.items.forEach(function(x){x[3].forEach(function(r){if(o[3].indexOf(r)<0&&pool.indexOf(r)<0)pool.push(r)})})}
    return{p:o[0],s:s,a:a,o:shuffle([a].concat(shuffle(pool).slice(0,3))),it:it};}
  if(Q.kind==="kotoba"){
    var pool=[];Q.items.forEach(function(x){if(x[2]!==it[2]&&pool.indexOf(x[2])<0)pool.push(x[2])});
    return{p:it[0],s:it[1]?"Kanji: "+it[1]:"",a:it[2],o:shuffle([it[2]].concat(shuffle(pool).slice(0,3))),it:it};
  }
  var a=it[1],d=it[3]||(PART.indexOf(a)>=0?PART.filter(function(x){return x!==a}):[]);
  return{p:it[0].replace("{}","（　＿＿　）"),s:it[2],a:a,o:shuffle([a].concat(shuffle(d).slice(0,3))),it:it};
}
var qs,ans,retry;
function show(id,on){var e=$(id);if(e)e.classList.toggle("hidden",!on)}
function count(){var n=ans.filter(function(x){return x!==null}).length;$("answered").textContent="Terjawab "+n+" dari "+qs.length}
function start(n,list){
  retry=!!list;var src=list?shuffle(list):Q.kind==="kanji"?shuffle([].concat.apply([],Q.items.map(function(x){return[{it:x,t:"a"},{it:x,t:"r"}]}))):shuffle(Q.items).slice(0,n);qs=src.map(makeQ);ans=qs.map(function(){return null});
  var box=$("qlist");box.innerHTML="";
  qs.forEach(function(q,i){
    var c=document.createElement("div");c.className="card qcard";
    var m=document.createElement("div");m.className="meta";m.textContent="Soal "+(i+1)+" dari "+qs.length;
    var p=document.createElement("div");p.className="q";p.textContent=q.p;
    var h=document.createElement("div");h.className="hint";h.textContent=q.s;
    var o=document.createElement("div");o.className="opts";
    q.o.forEach(function(t){var b=document.createElement("button");b.className="opt";b.textContent=t;
      b.onclick=function(){ans[i]=t;o.querySelectorAll(".opt").forEach(function(x){x.classList.toggle("sel",x===b)});count()};o.appendChild(b)});
    c.appendChild(m);c.appendChild(p);c.appendChild(h);c.appendChild(o);box.appendChild(c);
  });
  show("start",false);show("tabcard",false);show("more",false);show("end",false);show("quiz",true);count();window.scrollTo(0,0);
}
function finish(){
  var un=ans.filter(function(x){return x===null}).length;
  if(un&&!confirm("Masih ada "+un+" soal belum dijawab. Tetap selesai?"))return;
  var score=0,wrong=[];
  qs.forEach(function(q,i){if(ans[i]===q.a)score++;else wrong.push({q:q,t:ans[i]})});
  var pct=Math.round(score/qs.length*100);
  show("quiz",false);show("end",true);
  $("final").textContent=score+" / "+qs.length+" ("+pct+"%)";
  if(!retry){$("note").textContent=note(save(pct),pct)}
  else $("note").textContent="Ini latihan ulang, nilainya tidak disimpan.";
  $("msg").textContent=pct===100?"Sempurna!":pct>=80?"Bagus sekali!":pct>=60?"Lumayan, ulangi sedikit lagi.":"Perlu belajar lagi, semangat!";
  show("retry",wrong.length>0);
  var ul=$("review");ul.innerHTML="";
  function li(){var l=document.createElement("li");ul.appendChild(l);return l}
  if(!wrong.length){var z=li();z.style.border="0";z.textContent="Semua jawabanmu benar!"}
  else{var h=li();h.style.border="0";h.textContent="Yang masih salah:";
    wrong.forEach(function(w){var l=li(),s=document.createElement("strong");s.textContent=w.q.p;l.appendChild(s);
      if(w.q.s){l.appendChild(document.createElement("br"));l.appendChild(document.createTextNode(w.q.s))}
      l.appendChild(document.createElement("br"));l.appendChild(document.createTextNode("Jawabanmu: "));
      var b=document.createElement("b");b.textContent=w.t===null?"(belum dijawab)":w.t;l.appendChild(b);
      l.appendChild(document.createElement("br"));l.appendChild(document.createTextNode("Jawaban benar: "));
      var r=document.createElement("span");r.className="right";r.textContent=w.q.a;l.appendChild(r)})}
  window.scrollTo(0,0);
}
document.querySelectorAll("[data-n]").forEach(function(b){b.onclick=function(){start(b.dataset.n==="all"?Q.items.length:+b.dataset.n)}});
$("fin1").onclick=finish;$("fin2").onclick=finish;
$("retry").onclick=function(){start(0,qs.filter(function(q,i){return ans[i]!==q.a}).map(function(q){return q.it}))};
$("again").onclick=function(){show("end",false);show("start",true);show("tabcard",true);show("more",true);showBest();window.scrollTo(0,0)};
addEventListener("kotoba-progress",showBest);showBest();
var tb=$("tbody");
if(tb){
  Q.items.forEach(function(it,i){var tr=document.createElement("tr");
    [i+1,it[0],it[1],it[2]].forEach(function(v,j){var td=document.createElement("td");td.textContent=v;td.className=["n","j","k","m"][j];
      if(j===3)td.onclick=function(){td.classList.toggle("show")};tr.appendChild(td)});tb.appendChild(tr)});
  $("tabbtn").onclick=function(){var h=$("tabbody").classList.toggle("hidden");this.textContent=h?"Buka tabel":"Tutup tabel"};
  $("hidem").onchange=function(){$("tbl").classList.toggle("hidem",this.checked);document.querySelectorAll("td.m.show").forEach(function(x){x.classList.remove("show")})};
}
})();
