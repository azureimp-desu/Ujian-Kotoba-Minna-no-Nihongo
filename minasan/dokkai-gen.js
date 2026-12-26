(function(){
var R=Math.random;
function pick(a){return a[Math.floor(R()*a.length)]}
function ri(a,b){return a+Math.floor(R()*(b-a+1))}
function shuffle(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(R()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
function sample(a,n){return shuffle(a).slice(0,n)}
var DG=["","一","二","三","四","五","六","七","八","九"];
function kn(n){var s="",q;
  if(n>=10000){s+=kn(Math.floor(n/10000))+"万";n%=10000}
  if(n>=1000){q=Math.floor(n/1000);s+=(q>1?DG[q]:"")+"千";n%=1000}
  if(n>=100){q=Math.floor(n/100);s+=(q>1?DG[q]:"")+"百";n%=100}
  if(n>=10){q=Math.floor(n/10);s+=(q>1?DG[q]:"")+"十";n%=10}
  if(n>0)s+=DG[n];return s}
function mk(q,ans,pool){var d=sample(pool.filter(function(x){return x!==ans}),2),o=shuffle([ans].concat(d));return{q:q,o:o,a:o.indexOf(ans)}}
function numq(q,v,fmt,step,lo,hi){var c=[],d,x;hi=hi===undefined?1e9:hi;
  for(d=-3;d<=3;d++){x=v+d*step;if(d!==0&&x>=lo&&x<=hi)c.push(x)}
  var o=shuffle([v].concat(sample(c,2))).map(fmt);return{q:q,o:o,a:o.indexOf(fmt(v))}}
function T(h,half){return kn(h)+"時"+(half?"半":"")}
var N5=["山田","田中","川田","中川","木下","上田","小川","大山","白川","中田"];
var N4=N5.concat(["木村","森田","林","池田","小林","北川","村上"]);
var PL=["学校","店","駅","会社","山","川"];
function t5buy(){var nm=pick(N5),it=pick(["ノート","ペン","パン","ケーキ"]),p=pick([100,200,300,400,500]),k=ri(2,4),I=["ノート","ペン","パン","ケーキ"];
  return{t:nm+"さんは店で"+it+"を"+kn(k)+"つ買いました。"+it+"は一つ"+kn(p)+"円です。",qs:[
    mk(nm+"さんは何を買いましたか。",it,I),
    numq("ぜんぶでいくらですか。",p*k,function(x){return kn(x)+"円"},p,100),
    numq("いくつ買いましたか。",k,function(x){return kn(x)+"つ"},1,1)]}}
function t5time(){var nm=pick(N5),h=ri(6,8),a=ri(9,11),b=a+ri(1,2),half=R()<.4;
  return{t:nm+"さんは毎日"+T(h,half)+"に学校へ行きます。学校で"+T(a,half)+"から"+T(b,half)+"まで本を読みます。",qs:[
    numq("何時に学校へ行きますか。",h,function(x){return T(x,half)},1,1,12),
    numq("何時から本を読みますか。",a,function(x){return T(x,half)},1,1,12),
    numq("何時まで本を読みますか。",b,function(x){return T(x,half)},1,1,12)]}}
var MA=[["店","魚を","買います"],["店","花を","買います"],["学校","本を","読みます"],["会社","電話で","話します"],["山","花を","見ます"],["川","魚を","見ます"]];
function t5fam(){var nm=pick(N5),pf=pick(PL),a=pick(MA),A=MA.map(function(x){return x[1]+x[2]});
  return{t:nm+"さんの父は"+pf+"へ行きます。母は"+a[0]+"で"+a[1]+a[2]+"。",qs:[
    mk("父はどこへ行きますか。",pf,PL),mk("母は何をしますか。",a[1]+a[2],A),
    mk("母はどこで"+a[1]+a[2]+"か。".replace("ます","ます"),a[0],PL)]}}
function t5out(){var nm=pick(N5),who=pick(["友だち","父","母","先生"]),pl=pick(["山","川","店"]),th=pick({山:["花","木","牛","馬"],川:["魚","花","木"],店:["本","花","魚"]}[pl]);
  return{t:"今日、"+nm+"さんは"+who+"と"+pl+"へ行きました。"+pl+"で"+th+"を見ました。",qs:[
    mk(nm+"さんはだれと行きましたか。",who,["友だち","父","母","先生"]),mk(nm+"さんはどこへ行きましたか。",pl,PL),
    mk("何を見ましたか。",th,["花","魚","木","本","牛","馬"])]}}
var DR=["前","後","右","左","東","西","南","北"];
function t5pos(){var n=sample(PL,4),d=sample(DR,3),q=[];
  for(var i=1;i<4;i++){(function(i){var ans=n[i-1]+"の"+d[i-1],o=[ans,n[i-1]+"の"+pick(DR.filter(function(x){return x!==d[i-1]})),pick(PL.filter(function(x){return x!==n[i-1]&&x!==n[i]}))+"の"+d[i-1]];
    o=shuffle(o);q.push({q:n[i]+"はどこにありますか。",o:o,a:o.indexOf(ans)})})(i)}
  return{t:n[0]+"の"+d[0]+"に"+n[1]+"があります。"+n[1]+"の"+d[1]+"に"+n[2]+"があります。"+n[2]+"の"+d[2]+"に"+n[3]+"があります。",qs:q}}
function t5num(){var nm=pick(N5),w=ri(6,14),d=ri(2,6),m=w+d,n=w+m,t=ri(2,5),f=function(x){return kn(x)+"人"};
  return{t:nm+"さんの学校には学生が"+kn(n)+"人います。男の学生は"+kn(m)+"人です。先生は"+kn(t)+"人います。",qs:[
    numq("女の学生は何人ですか。",w,f,1,1),numq("学生と先生はぜんぶで何人ですか。",n+t,f,1,1),numq("男の学生は女の学生より何人多いですか。",d,f,1,1)]}}
function t5go(){var nm=pick(N5),md=pick(["電車","車","バス"]),pl=pick(["学校","会社"]),n=pick([10,15,20,25,30,40]),h=ri(6,9);
  return{t:nm+"さんは毎日"+md+"で"+pl+"へ行きます。うちから"+pl+"まで"+kn(n)+"分です。うちを"+kn(h)+"時に出ます。",qs:[
    mk("何で"+pl+"へ行きますか。",md,["電車","車","バス"]),numq("うちから"+pl+"まで何分ですか。",n,function(x){return kn(x)+"分"},5,5),
    numq("何時にうちを出ますか。",h,function(x){return kn(x)+"時"},1,1,12)]}}
function t5birth(){var nm=pick(N5),y=ri(1,10),m=ri(1,12),d=ri(1,28);
  return{t:nm+"さんは二千"+kn(y)+"年"+kn(m)+"月"+kn(d)+"日に生まれました。",qs:[
    numq("何年に生まれましたか。",y,function(x){return"二千"+kn(x)+"年"},1,1),numq("何月に生まれましたか。",m,function(x){return kn(x)+"月"},1,1,12),
    numq("何日に生まれましたか。",d,function(x){return kn(x)+"日"},1,1,28)]}}
var DAYS=["月","火","水","木","金","土","日"].map(function(x){return x+"曜日"});
var ACT=[["図書館","本を読む","本を読みます"],["映画館","映画を見る","映画を見ます"],["店","買い物をする","買い物をします"],["学校","勉強する","勉強します"],["駅","友だちに会う","友だちに会います"],["病院","医者に会う","医者に会います"]];
function t4week(){var nm=pick(N4),x=sample(ACT,2),d=sample(DAYS,2),P=ACT.map(function(a){return a[0]}),A=ACT.map(function(a){return a[2]});
  return{t:nm+"さんは"+d[0]+"に"+x[0][0]+"で"+x[0][2]+"。"+d[1]+"は"+x[1][0]+"で"+x[1][2]+"。",qs:[
    mk(d[0]+"はどこへ行きますか。",x[0][0],P),mk(x[1][1]+"のは何曜日ですか。",d[1],DAYS),mk(d[0]+"に何をしますか。",x[0][2],A)]}}
var BODY=["頭","足","首","手","目","耳","口"],ADV=["今日は家で休んでください","学校へ行ってもいいです","水をたくさん飲んでください","夜は早くねてください"];
function t4sick(){var nm=pick(N4),b=pick(BODY),a=pick(ADV),n=ri(2,4);
  return{t:nm+"さんは朝から"+b+"がいたいです。病院へ行って、医者に会いました。医者は「"+a+"」と言いました。薬は一日"+kn(n)+"回飲みます。",qs:[
    mk("どこがいたいですか。",b,BODY),numq("薬は一日何回飲みますか。",n,function(x){return kn(x)+"回"},1,1),mk("医者は何と言いましたか。",a,ADV)]}}
function t4trip(){var nm=pick(N4),pl=pick(["京都","東京","北海道","長野","山口"]),md=pick(["電車","車","バス"]),m=ri(1,12),d=ri(1,28),n=ri(2,6),ans=kn(m)+"月"+kn(d)+"日";
  var m2=pick([1,2,3,4,5,6,7,8,9,10,11,12].filter(function(x){return x!==m})),d2=pick([1,5,10,15,20,25,28].filter(function(x){return x!==d})),o=shuffle([ans,kn(m)+"月"+kn(d2)+"日",kn(m2)+"月"+kn(d)+"日"]);
  return{t:nm+"さんは"+ans+"に"+pl+"へ旅行に行きます。"+md+"で行きます。"+kn(n)+"時間かかります。",qs:[
    {q:"いつ旅行に行きますか。",o:o,a:o.indexOf(ans)},mk("どこへ旅行に行きますか。",pl,["京都","東京","北海道","長野","山口"]),mk("何で行きますか。",md,["電車","車","バス"])]}}
var SE=[["春","花がたくさん見られるから"],["夏","海へ行くから"],["秋","山の木が赤くなるから"],["冬","雪が見られるから"]];
function t4season(){var nm=pick(N4),x=sample(SE,2),S=SE.map(function(a){return a[0]}),Rr=SE.map(function(a){return a[1]});
  return{t:nm+"さんは"+x[0][0]+"が好きです。"+x[0][1]+"です。でも、"+x[1][0]+"はあまり好きではありません。",qs:[
    mk("何の季節が好きですか。",x[0][0],S),mk("なぜ"+x[0][0]+"が好きですか。",x[0][1],Rr),mk("あまり好きではない季節はどれですか。",x[1][0],S)]}}
var PW=["病院","銀行","学校","会社","工場"],JB=["医者","銀行員","先生","会社員"],PS=["大学","学校","図書館","会社"];
function t4family(){var nm=pick(N4),p=pick(PW),j=pick(JB),s=pick(PS);
  return{t:nm+"さんの父は"+p+"で働いています。母は"+j+"です。兄は"+s+"で勉強しています。",qs:[
    mk("父はどこで働いていますか。",p,PW),mk("母の仕事は何ですか。",j,JB),mk("兄はどこで勉強していますか。",s,PS)]}}
function t4day(){var nm=pick(N4),a=ri(5,7),b=a+ri(1,2),c=b+ri(1,2),f=function(x){return kn(x)+"時"};
  return{t:nm+"さんは朝"+f(a)+"に起きます。"+f(b)+"に朝ご飯を食べて、"+f(c)+"に家を出ます。",qs:[
    numq("何時に起きますか。",a,f,1,4,11),numq("何時に朝ご飯を食べますか。",b,f,1,4,11),numq("何時に家を出ますか。",c,f,1,4,11)]}}
function t4walk(){var nm=pick(N4),pl=pick(["駅","学校","会社","図書館","病院"]),n=pick([15,20,25,30,35,40]),m=ri(5,12),f=function(x){return kn(x)+"分"};
  return{t:nm+"さんの家から"+pl+"まで、歩いて"+kn(n)+"分です。バスで行くと"+kn(m)+"分です。",qs:[
    numq("歩くと何分かかりますか。",n,f,5,5),numq("バスで行くと何分かかりますか。",m,f,1,1),mk("どちらが早いですか。","バス",["バス","歩いて","同じです"])]}}
function t4buy(){var nm=pick(N4),it=pick(["時計","服","本","薬"]),p=pick([1200,1500,2000,3000]),k=ri(2,3),tot=p*k,f=function(x){return kn(x)+"円"};
  return{t:nm+"さんは店で"+it+"を"+kn(k)+"つ買いました。"+it+"は一つ"+kn(p)+"円です。一万円出しました。",qs:[
    mk("何を買いましたか。",it,["時計","服","本","薬"]),numq("ぜんぶでいくらですか。",tot,f,p,1000),numq("おつりはいくらですか。",10000-tot,f,p,0)]}}
var T5=[t5buy,t5time,t5fam,t5out,t5pos,t5num,t5go,t5birth],T4=[t4week,t4sick,t4trip,t4season,t4family,t4day,t4walk,t4buy];
window.makeDokkai=function(level){return sample(level===5?T5:T4,5).map(function(f){return f()})};
})();
