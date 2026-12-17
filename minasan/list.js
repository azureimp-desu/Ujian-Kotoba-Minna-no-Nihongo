(function(){var gs=document.querySelectorAll(".grid[data-prefix]");if(!gs.length)return;
function ago(t){if(!t)return"";var d=Math.floor((Date.now()-t)/864e5);return d<=0?"hari ini":d===1?"kemarin":d+" hari lalu"}
function add(a,t,c){var s=document.createElement("small");s.className="dyn "+c;s.textContent=t;a.appendChild(s)}
function render(){gs.forEach(function(g){var pre=g.dataset.prefix;g.querySelectorAll("a[data-b]").forEach(function(a){a.querySelectorAll(".dyn").forEach(function(x){x.remove()});a.style.borderColor="";var o=null;try{o=JSON.parse(localStorage.getItem(pre+a.dataset.b))}catch(e){}
if(o){var l=o.last===undefined?(o.best||0):o.last;add(a,"Terakhir "+l+"%"+(o.t?" ("+ago(o.t)+")":""),"");
if(l===100){add(a,"✓ Sempurna","ok");a.style.borderColor="var(--ok)"}else if(l<80){add(a,"Perlu diulang","bad");a.style.borderColor="var(--bad)"}}})})}
render();addEventListener("kotoba-progress",render)})();
