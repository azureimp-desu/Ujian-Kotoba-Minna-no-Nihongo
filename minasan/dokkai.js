(function(){
var D=window.DOKKAI,$=function(i){return document.getElementById(i)},KEY="dokkai:lv"+D.level,L="ABC";
function load(){try{var o=JSON.parse(localStorage.getItem(KEY));if(o&&o.last===undefined)o.last=o.best||0;return o}catch(e){return null}}
function ago(t){if(!t)return"";var d=Math.floor((Date.now()-t)/864e5);return d<=0?"hari ini":d===1?"kemarin":d+" hari lalu"}
function note(pv,p){return pv===null?"Nilai tersimpan.":"Nilai tersimpan, menggantikan hasil sebelumnya ("+pv+"%, "+(p<pv?"sekarang turun":p>pv?"sekarang naik":"sama")+")."}
function save(p){var pv=null;try{var o=load()||{runs:0};pv=o.last===undefined?null:o.last;o.prev=pv;o.last=p;o.t=Date.now();o.runs=(o.runs||0)+1;delete o.best;delete o.perfect;localStorage.setItem(KEY,JSON.stringify(o));if(window.kotobaSync)window.kotobaSync.push(D.level,"dokkai")}catch(e){}return pv}
function showBest(){var o=load();$("best").textContent=o?"Nilai terakhir: "+o.last+"%"+(o.t?" ("+ago(o.t)+")":"")+(o.prev!=null&&o.prev!==o.last?", sebelumnya "+o.prev+"%":"")+(o.last===100?" ✓ Sempurna":"")+". Sudah "+o.runs+"x dikerjakan.":"Belum pernah mengerjakan tes ini."}
var qs,ans;
function show(id,on){$(id).classList.toggle("hidden",!on)}
function count(){var n=ans.filter(function(x){return x!==null}).length;$("answered").textContent="Terjawab "+n+" dari "+qs.length}
function start(){
  var ps=window.makeDokkai(D.level);qs=[];ans=[];var box=$("qlist");box.innerHTML="";
  ps.forEach(function(p,pi){
    var c=document.createElement("div");c.className="card qcard";
    var m=document.createElement("div");m.className="meta";m.textContent="Bacaan "+(pi+1)+" dari "+ps.length;
    var t=document.createElement("div");t.className="pass";t.textContent=p.t;c.appendChild(m);c.appendChild(t);
    p.qs.forEach(function(q){
      var i=qs.length;qs.push({q:q,pi:pi});ans.push(null);
      var h=document.createElement("div");h.className="q2";h.textContent=(i+1)+". "+q.q;c.appendChild(h);
      var o=document.createElement("div");o.className="opts";
      q.o.forEach(function(x,oi){var b=document.createElement("button");b.className="opt";b.textContent=L.charAt(oi)+"　"+x;
        b.onclick=function(){ans[i]=oi;o.querySelectorAll(".opt").forEach(function(y){y.classList.toggle("sel",y===b)});count()};o.appendChild(b)});
      c.appendChild(o)});
    box.appendChild(c)});
  show("start",false);show("end",false);show("quiz",true);count();window.scrollTo(0,0)}
function finish(){
  var un=ans.filter(function(x){return x===null}).length;
  if(un&&!confirm("Masih ada "+un+" soal belum dijawab. Tetap selesai?"))return;
  var score=0,wrong=[];qs.forEach(function(x,i){if(ans[i]===x.q.a)score++;else wrong.push({x:x,i:i,t:ans[i]})});
  var pct=Math.round(score/qs.length*100);show("quiz",false);show("end",true);
  $("final").textContent=score+" / "+qs.length+" ("+pct+"%)";$("note").textContent=note(save(pct),pct);
  $("msg").textContent=pct===100?"Sempurna!":pct>=80?"Bagus sekali!":pct>=60?"Lumayan, ulangi sedikit lagi.":"Perlu belajar lagi, semangat!";
  var ul=$("review");ul.innerHTML="";
  function li(){var l=document.createElement("li");ul.appendChild(l);return l}
  function br(l){l.appendChild(document.createElement("br"))}
  if(!wrong.length){var z=li();z.style.border="0";z.textContent="Semua jawabanmu benar!"}
  else{var h=li();h.style.border="0";h.textContent="Yang masih salah:";
    wrong.forEach(function(w){var l=li(),s=document.createElement("strong");s.textContent="Soal "+(w.i+1)+": "+w.x.q.q;l.appendChild(s);
      br(l);l.appendChild(document.createTextNode("Jawabanmu: "));var b=document.createElement("b");b.textContent=w.t===null?"(belum dijawab)":L.charAt(w.t)+"　"+w.x.q.o[w.t];l.appendChild(b);
      br(l);l.appendChild(document.createTextNode("Jawaban benar: "));var r=document.createElement("span");r.className="right";r.textContent=L.charAt(w.x.q.a)+"　"+w.x.q.o[w.x.q.a];l.appendChild(r)})}
  window.scrollTo(0,0)}
$("go").onclick=start;$("fin1").onclick=finish;$("fin2").onclick=finish;
$("again").onclick=function(){show("end",false);show("start",true);showBest();window.scrollTo(0,0)};
addEventListener("kotoba-progress",showBest);showBest();
})();
