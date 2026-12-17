(function(){
var Q=window.QUIZ,NS="http://www.w3.org/2000/svg",$=function(i){return document.getElementById(i)};
function dist(a,b){var x=a[0]-b[0],y=a[1]-b[1];return Math.sqrt(x*x+y*y)}
function plen(p){var s=0;for(var i=1;i<p.length;i++)s+=dist(p[i-1],p[i]);return s}
function resample(p,n){var L=plen(p),o=[],k;
  if(p.length<2||L===0){for(k=0;k<n;k++)o.push(p[0]);return o}
  var c=[0],i,j=1;for(i=1;i<p.length;i++)c.push(c[i-1]+dist(p[i-1],p[i]));
  for(k=0;k<n;k++){var t=L*k/(n-1);while(j<p.length-1&&c[j]<t)j++;var seg=c[j]-c[j-1]||1,f=Math.max(0,Math.min(1,(t-c[j-1])/seg));
    o.push([p[j-1][0]+(p[j][0]-p[j-1][0])*f,p[j-1][1]+(p[j][1]-p[j-1][1])*f])}
  return o}
function match(u,ex,elen){
  var ulen=plen(u),i;
  if(elen<9){var cx=0,cy=0;u.forEach(function(q){cx+=q[0];cy+=q[1]});cx/=u.length;cy/=u.length;return ulen<16&&dist([cx,cy],ex[12])<16}
  if(ulen<elen*0.45||ulen>elen*2.2)return false;
  var r=resample(u,24),s=0;for(i=0;i<24;i++)s+=dist(r[i],ex[i]);s/=24;
  return s<14&&dist(r[0],ex[0])<22&&dist(r[23],ex[23])<26}
if(window.__T){window.__T.resample=resample;window.__T.match=match;return}
var KEY="kanjitulis:les"+Q.bab;
function load(){try{var o=JSON.parse(localStorage.getItem(KEY));if(o&&o.last===undefined)o.last=o.best||0;return o}catch(e){return null}}
function ago(t){if(!t)return"";var d=Math.floor((Date.now()-t)/864e5);return d<=0?"hari ini":d===1?"kemarin":d+" hari lalu"}
function note(pv,p){return pv===null?"Nilai tersimpan.":"Nilai tersimpan, menggantikan hasil sebelumnya ("+pv+"%, "+(p<pv?"sekarang turun":p>pv?"sekarang naik":"sama")+")."}
function save(p){var pv=null;try{var o=load()||{runs:0};pv=o.last===undefined?null:o.last;o.prev=pv;o.last=p;o.t=Date.now();o.runs=(o.runs||0)+1;delete o.best;delete o.perfect;localStorage.setItem(KEY,JSON.stringify(o));if(window.kotobaSync)window.kotobaSync.push(Q.bab,"kanjitulis")}catch(e){}return pv}
function showBest(){var o=load();$("best").textContent=o?"Nilai terakhir: "+o.last+"%"+(o.t?" ("+ago(o.t)+")":"")+(o.prev!=null&&o.prev!==o.last?", sebelumnya "+o.prev+"%":"")+(o.last===100?" ✓ Sempurna":"")+". Sudah "+o.runs+"x dikerjakan.":"Belum pernah mengerjakan tes ini."}
var URLS=function(h){return["https://cdn.jsdelivr.net/gh/KanjiVG/kanjivg@master/kanji/"+h+".svg","https://raw.githubusercontent.com/KanjiVG/kanjivg/master/kanji/"+h+".svg","https://cdn.jsdelivr.net/gh/KanjiVG/kanjivg@r20160426/kanji/"+h+".svg"]};
var cache={};
function getStrokes(ch){
  if(cache[ch])return Promise.resolve(cache[ch]);
  var us=URLS(ch.codePointAt(0).toString(16).padStart(5,"0")),i=0;
  function next(){
    if(i>=us.length)return Promise.reject(new Error("load"));
    return fetch(us[i++]).then(function(r){if(!r.ok)throw 0;return r.text()}).then(function(t){
      var d=new DOMParser().parseFromString(t,"image/svg+xml"),n=function(p){return +p.getAttribute("id").match(/-s(\d+)$/)[1]};
      var ps=[].slice.call(d.querySelectorAll("path")).filter(function(p){return /-s\d+$/.test(p.getAttribute("id")||"")});
      ps.sort(function(a,b){return n(a)-n(b)});if(!ps.length)throw 0;
      return cache[ch]=ps.map(function(p){return p.getAttribute("d")})}).catch(next)}
  return next()}
function el(n,a){var e=document.createElementNS(NS,n);for(var k in a)e.setAttribute(k,a[k]);return e}
var idx,res,svg,gRef,gDone,gUser,gAnim,strokes,ex,lens,cur,mis,hint,hintOn,fails,busy=false,drawing=false,pts;
function showHint(flash){gRef.style.opacity=1;[].forEach.call(gRef.children,function(c,i){c.style.opacity=i===cur?1:0.12;c.setAttribute("class",i===cur?"rp hl":"rp")});
  if(flash&&!hintOn)setTimeout(function(){if(!hintOn)gRef.style.opacity=0},1600)}
function loadKanji(){
  var it=Q.items[idx],my=idx;
  $("wnum").textContent="Kanji "+(idx+1)+" dari "+Q.items.length;$("wprompt").textContent=it[2];$("wsub").textContent="Bacaan: "+it[1];
  $("wstat").textContent="Memuat data goresan...";$("next").disabled=true;$("next").textContent=idx===Q.items.length-1?"Selesai":"Lanjut";$("skip").classList.add("hidden");
  var pad=$("pad");pad.innerHTML="";
  svg=el("svg",{viewBox:"0 0 109 109","class":"pad"});
  [[54.5,0,54.5,109],[0,54.5,109,54.5]].forEach(function(l){svg.appendChild(el("line",{x1:l[0],y1:l[1],x2:l[2],y2:l[3],"class":"gl"}))});
  gRef=el("g",{});gDone=el("g",{});gAnim=el("g",{});gUser=el("g",{});
  [gRef,gDone,gAnim,gUser].forEach(function(g){svg.appendChild(g)});pad.appendChild(svg);
  strokes=null;cur=0;mis=0;hint=false;hintOn=false;fails=0;
  getStrokes(it[0]).then(function(ds){
    if(my!==idx)return;strokes=ds;ex=[];lens=[];
    ds.forEach(function(d){var p=el("path",{d:d,"class":"rp"});gRef.appendChild(p);var L=p.getTotalLength(),a=[];
      for(var i=0;i<24;i++){var q=p.getPointAtLength(L*i/23);a.push([q.x,q.y])}ex.push(a);lens.push(L)});
    gRef.style.opacity=0;$("wstat").textContent="Tulis goresan ke-1 dari "+ds.length+".";bind();
  }).catch(function(){if(my!==idx)return;$("wstat").textContent="Data goresan tidak bisa dimuat (butuh internet). Muat ulang halaman, atau lewati kanji ini.";$("skip").classList.remove("hidden")});
}
function bind(){
  var line=null,pt=function(e){var r=svg.getBoundingClientRect();return[(e.clientX-r.left)/r.width*109,(e.clientY-r.top)/r.height*109]};
  function upd(){line.setAttribute("points",pts.map(function(p){return p[0].toFixed(1)+","+p[1].toFixed(1)}).join(" "))}
  svg.onpointerdown=function(e){if(!strokes||cur>=strokes.length||busy)return;e.preventDefault();drawing=true;pts=[pt(e)];line=el("polyline",{"class":"ul"});gUser.appendChild(line);try{svg.setPointerCapture(e.pointerId)}catch(x){}upd()};
  svg.onpointermove=function(e){if(!drawing)return;pts.push(pt(e));upd()};
  svg.onpointerup=svg.onpointercancel=function(){if(!drawing)return;drawing=false;gUser.innerHTML="";judge(pts)};
}
function judge(p){
  if(match(p,ex[cur],lens[cur])){
    gDone.appendChild(el("path",{d:strokes[cur],"class":"dp"}));cur++;fails=0;
    if(cur>=strokes.length){$("wstat").textContent="Kanji selesai! "+(mis||hint?"":"Tanpa salah, bagus sekali.");$("next").disabled=false;gRef.style.opacity=0}
    else{$("wstat").textContent="Benar. Lanjut ke goresan ke-"+(cur+1)+" dari "+strokes.length+".";if(hintOn)showHint()}
  }else{
    mis++;fails++;var o=-1,j;for(j=cur+1;j<strokes.length;j++)if(match(p,ex[j],lens[j])){o=j;break}
    $("wstat").textContent=o>=0?"Urutan belum tepat: itu goresan ke-"+(o+1)+", sekarang goresan ke-"+(cur+1)+".":"Goresan kurang tepat. Coba lagi, goresan ke-"+(cur+1)+".";
    if(fails>=3){hint=true;showHint(true)}}
}
function finish(){
  $("work").classList.add("hidden");$("end").classList.remove("hidden");
  var perfect=res.filter(function(r){return r.m===0&&!r.h}).length,pct=Math.round(perfect/res.length*100);
  $("final").textContent=perfect+" / "+res.length+" ("+pct+"%)";$("note").textContent=note(save(pct),pct)+" Nilai dihitung dari kanji yang ditulis tanpa salah dan tanpa petunjuk.";
  $("msg").textContent=pct===100?"Sempurna!":pct>=70?"Bagus!":"Terus berlatih, semangat!";
  var ul=$("review");ul.innerHTML="";
  res.forEach(function(r){var li=document.createElement("li"),s=document.createElement("strong");s.textContent=r.k;li.appendChild(s);
    li.appendChild(document.createTextNode(r.skip?" dilewati":r.m===0&&!r.h?" lancar":" "+r.m+" kali salah"+(r.h?", memakai petunjuk":"")));ul.appendChild(li)});
  window.scrollTo(0,0);
}
function done(r){res.push(r);idx++;if(idx<Q.items.length)loadKanji();else finish()}
$("go").onclick=function(){idx=0;res=[];$("start").classList.add("hidden");$("end").classList.add("hidden");$("work").classList.remove("hidden");loadKanji();window.scrollTo(0,0)};
$("next").onclick=function(){done({k:Q.items[idx][0],m:mis,h:hint})};
$("skip").onclick=function(){done({k:Q.items[idx][0],m:99,h:true,skip:true})};
$("hintbtn").onclick=function(){if(!strokes||cur>=strokes.length)return;hint=true;hintOn=true;showHint()};
$("clearbtn").onclick=function(){if(!strokes)return;gDone.innerHTML="";cur=0;fails=0;$("next").disabled=true;$("wstat").textContent="Mulai lagi dari goresan ke-1.";if(hintOn)showHint();else gRef.style.opacity=0};
$("animbtn").onclick=function(){if(!strokes||busy)return;hint=true;busy=true;gAnim.innerHTML="";var t=0;
  strokes.forEach(function(d,i){var p=el("path",{d:d,"class":"ap"}),L=lens[i];gAnim.appendChild(p);p.style.strokeDasharray=L;
    p.animate([{strokeDashoffset:L},{strokeDashoffset:0}],{duration:500+L*6,delay:t,fill:"both"});t+=500+L*6+150});
  setTimeout(function(){gAnim.innerHTML="";busy=false},t+1200)};
$("again").onclick=function(){$("end").classList.add("hidden");$("start").classList.remove("hidden");showBest();window.scrollTo(0,0)};
addEventListener("kotoba-progress",showBest);showBest();
})();
