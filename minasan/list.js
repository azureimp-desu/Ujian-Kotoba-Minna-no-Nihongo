(function(){var gs=document.querySelectorAll(".grid[data-prefix]");if(!gs.length)return;
function add(a,t,c){var s=document.createElement("small");s.className="dyn "+c;s.textContent=t;a.appendChild(s)}
function render(){gs.forEach(function(g){var pre=g.dataset.prefix;g.querySelectorAll("a[data-b]").forEach(function(a){a.querySelectorAll(".dyn").forEach(function(x){x.remove()});a.style.borderColor="";var o=null;try{o=JSON.parse(localStorage.getItem(pre+a.dataset.b))}catch(e){}
if(o){add(a,"Terbaik "+o.best+"%","");if(o.perfect){add(a,"✓ Sempurna","ok");a.style.borderColor="var(--ok)"}}})})}
render();addEventListener("kotoba-progress",render)})();
