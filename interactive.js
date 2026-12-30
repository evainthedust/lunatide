// 原设定稿的编号与裁片对应，人物、藏品和绘卷共用一个查看器。
const art = file => 'assets/collection/'+file+'.webp';
const crop = (i,j) => art('r'+i+'-'+j);
const rolePlate = [5,3,4];
const plates = ['银雾之城','银辉废都','镜中人','星象学者','废墟莲影','月下庭院'].map((name,i)=>[name,art('plate'+(i+1))]);
const inventory=[
  [['提灯','银链环绕灯罩，薄纱系在提环一侧。'],['珠贝','扇形贝壳里藏着一颗圆珠。'],['玻璃瓶','切面瓶塞映着浅滩的颜色。'],['悬星仪','交错的细环下垂着星形坠饰。'],['纱结','长短不一的尾带和裙摆呼应。'],['双层链','两道弧线沿着衣摆垂落。'],['珠贝发饰','贝壳与水滴形珍珠悬在耳畔。']],
  [['长剑','修长的剑身配十字剑格，剑鞘沿用甲片的尖拱纹。'],['匕首','短刃与镂花鞘成对悬挂，柄端和长剑刻着相同的纹样。'],['手枪','银色卷纹从枪身延伸至弧形握柄。'],['手甲','左侧是层叠的手背甲片，右侧能看见掌心与指节。'],['领结','缎带中央缀着垂落的十字链。'],['镜坠','椭圆银框包住一小片随身镜。'],['香水瓶','方形玻璃瓶里盛着浅紫色的香露。'],['束带','双层皮带用一条细链相连。']],
  [['怀表','翻开表盖是刻度，合上则是一幅星图。'],['星仪','银环绕着倾斜的天轴交叠。'],['星图册','书脊系着细绳，封面印着月相。'],['链镜','圆框细链垂在翻阅过的纸页上。'],['钥匙','星芒形的匙柄呼应档案馆的玫瑰窗。'],['封信','银色火漆压住未寄出的信。'],['胸结','星盘胸针固定着深色缎带。']]
];
const collection = i=>inventory[i].map(([name,description],j)=>[name,crop(i,j+2),description]);
const book = $('game'), stage=$('stage'), viewer=$('viewer'), large=$('large'), canvasBox=$('canvas');
let role=1, screen=0, field=0;
let chosen=[0,0,0];
try{
 const saved=JSON.parse(localStorage.getItem('lunatide-picked'));
 if(Array.isArray(saved)) chosen=chosen.map((v,i)=>Number.isInteger(saved[i])&&inventory[i][saved[i]]?saved[i]:v);
}catch{}
const two = n=>String(n).padStart(2,'0');
const ring = (n,len)=>(n+len)%len;
const icon = '<img class="insignia" alt="" src="assets/seal.svg">';
let pages=[], idx=0, magnification=1, drag=null;
function zoomTo(n){
 const x=(canvasBox.scrollLeft+canvasBox.clientWidth/2)/canvasBox.scrollWidth;
 const y=(canvasBox.scrollTop+canvasBox.clientHeight/2)/canvasBox.scrollHeight;
 magnification=Math.max(1,Math.min(5,n));
 large.style.width=large.style.height=magnification*100+'%';
 canvasBox.scrollLeft=canvasBox.scrollWidth*x-canvasBox.clientWidth/2;
 canvasBox.scrollTop=canvasBox.scrollHeight*y-canvasBox.clientHeight/2;
 canvasBox.classList.toggle('zoomed',magnification>1);
 $('zoomValue').textContent=Math.round(100*magnification)+'%';
 $('minus').disabled=magnification===1;
 $('plus').disabled=magnification===5;
}
function flip(step){
 idx=ring(idx+step,pages.length);
 const [caption,src]=pages[idx];
 large.alt=caption;
 large.src=src;
 $('caption').textContent=caption+'　'+two(idx+1)+' / '+two(pages.length);
 zoomTo(1);
}
function inspect(list,start=0){
 pages=list;idx=start;
 $('viewTools').innerHTML='<button id="earlier" aria-label="上一张">‹</button><span id="caption" aria-live="polite"></span><button id="later" aria-label="下一张">›</button><button id="minus" aria-label="缩小">−</button><button id="zoomValue" title="还原大小"></button><button id="plus" aria-label="放大">＋</button><button id="stopView" aria-label="关闭原画">×</button>';
 $('earlier').onclick=()=>flip(-1);
 $('later').onclick=()=>flip(1);
 $('plus').onclick=()=>zoomTo(magnification+.5);
 $('minus').onclick=()=>zoomTo(magnification-.5);
 $('zoomValue').onclick=()=>zoomTo(1);
 $('stopView').onclick=()=>viewer.close();
 viewer.showModal();flip(0);
}
large.ondblclick=()=>zoomTo(magnification>1?1:2);
canvasBox.onpointerdown=e=>{
 if(magnification===1||e.pointerType!=='mouse')return;
 canvasBox.setPointerCapture(e.pointerId);
 drag=[e.clientX+canvasBox.scrollLeft,e.clientY+canvasBox.scrollTop];
};
canvasBox.onpointermove=e=>{if(drag)canvasBox.scrollTo(drag[0]-e.clientX,drag[1]-e.clientY)};
canvasBox.onlostpointercapture=()=>drag=null;
viewer.onkeydown=e=>{
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();flip(e.key==='ArrowRight'?1:-1)}
};
plates.forEach(([name,src],i)=>button('plates','<img loading="lazy" alt="" src="'+src+'"><span>'+two(i+1)+'　'+name+'</span>',()=>inspect(plates,i)));
const sections=['启动界面','角色选择','角色档案','世界地图'];
sections.forEach((label,i)=>{
 button('screens','<img src="assets/ui-'+(i+1)+'.webp" loading="lazy" alt="">'+(i===2?'骑士档案':label)+'　›',()=>openBook(i,i===2?1:role));
 button('bar',label,()=>navigate(i));
});
button('bar','×',()=>book.close(),'leave').setAttribute('aria-label','退出交互界面');
$('enter').onclick=()=>openBook(0);
$('toMap').onclick=()=>openBook(3);
function profile(i){openBook(2,i)}
function openBook(n,i=role){
 role=i;field=0;
 if(!book.open)book.showModal();
 navigate(n);
}
function navigate(n){
 screen=n;select('bar',n);document.querySelector('#bar .leave').removeAttribute('aria-pressed');
 stage.className='chapter'+n;
 stage.replaceChildren();
 [titleScene,chooseRole,dossier,worldMap][n]();
 book.scrollTop=0;
 if(!book.contains(document.activeElement)||document.activeElement===book||document.activeElement.parentNode===bar) $('bar').children[n].focus({preventScroll:true});
}
function titleScene(){
 stage.innerHTML='<div class="entry"><img src="assets/seal.svg" alt=""><div>LUNATIDE</div><small>AFTER THE TIDE</small><div class="phases">'+'<i></i>'.repeat(7)+'</div><div id="startMenu"></div></div>';
 [['开始旅程',()=>navigate(1)],['角色档案',()=>navigate(2)],['世界地图',()=>navigate(3)],['外观设置',()=>$('uiPanel').showModal()],['退出',()=>book.close()]].forEach(([label,fn],i)=>button('startMenu','<span>'+label+'</span>',fn,i===0?'btn':''));
}
function chooseRole(){
 stage.innerHTML='<div class="chooseHead"><small class="eyebrow">CHARACTER</small><h3>选择同行者</h3></div><div id="choices"></div><div id="cycle"></div>';
 people.forEach((c,i)=>{
  const b=button('choices','<span class="portrait"><img alt="" src="assets/role-'+(i+1)+'.webp"></span><strong>'+c.name+'</strong><small>'+c.en+'</small>',()=>{role=i;field=0;navigate(2)},'role');
  b.onfocus=()=>{role=i;select('choices',i)};
 });
 select('choices',role);
 button('cycle','‹',()=>cycle(-1)).setAttribute('aria-label','上一位角色');
 button('cycle','查看档案　✧',()=>{field=0;navigate(2)},'link');
 button('cycle','›',()=>cycle(1)).setAttribute('aria-label','下一位角色');
}
function cycle(d){
 role=ring(role+d,3);
 select('choices',role);
}
book.onkeydown=e=>{
 if(screen===1&&['ArrowLeft','ArrowRight'].includes(e.key)){
  e.preventDefault();cycle(e.key==='ArrowLeft'?-1:1);$('choices').children[role].focus();
 }
};
function dossier(){
 const c=people[role];
 stage.innerHTML='<div class="identity"><div id="faces"></div><div><small class="eyebrow">'+c.en+'</small><h3>'+c.name+'</h3></div><button id="fullSheet" class="link">完整设定稿 ↗</button></div><div id="fields"></div><div id="folio"></div>';
 people.forEach((p,i)=>button('faces','<img src="assets/role-'+(i+1)+'.webp" alt="'+p.name+'">',()=>{role=i;navigate(2);$('faces').children[i].focus({preventScroll:true})}));
 select('faces',role);
 const sheets=people.map((c,i)=>[c.name+' · 设定稿',art('sheet'+i)]);
 sheets.push(['骑士 · 初稿',art('draft')]);
 $('fullSheet').onclick=()=>inspect(sheets,role);
 ['武器与随身物','三视图','服装设计','人物志'].forEach((label,i)=>button('fields',label,()=>{field=i;renderField()}));
 renderField();
}
function renderField(){
 const c=people[role],src=art('plate'+rolePlate[role]);
 const folio=$('folio');
 select('fields',field);
 folio.className='leaf'+field;
 if(field===0){buildRack('folio',role);return}
 if(field===3){
  folio.innerHTML='<button class="vignette" aria-label="放大人物插画"><img src="'+src+'" alt="'+c.name+'"></button><div class="story"><h3>「'+c.quote+'」</h3><p>'+c.bio+'</p><p>'+c.gift+'</p><div class="swatches">'+c.colors.map(k=>'<span><i style="--c:'+k+'"></i>'+k+'</span>').join('')+'</div></div>';
  folio.firstElementChild.onclick=()=>inspect(plates,rolePlate[role]-1);return;
 }
 const options=field===1?[['正面 · 侧面 · 背面',crop(role,0)],['完整设定稿',art('sheet'+role)]]:[['服装细节',crop(role,1)],[role===2?'服装结构':'材质纹理',crop(role,[9,10,9][role])],['穿着效果',src]];
 if(role===1&&field===1)options.push(['骑士初稿',art('draft')]);
 folio.innerHTML='<button class="drawing" id="study"><img alt=""><span>＋ 放大</span></button><div class="commentary">'+icon+'<h3>'+(field===1?'角色三视图':'服装与材质')+'</h3><p>'+c.look+'</p><div id="patterns"></div></div>';
 options.forEach(([label,file],i)=>button('patterns',label,()=>{
  select('patterns',i);$('study').firstElementChild.src=file;$('study').firstElementChild.alt=c.name+label;
  $('study').onclick=()=>inspect(options,i);
 }));
 $('patterns').firstChild.click();
}
function buildRack(target,i){
 const root=$(target), list=collection(i), inline=target==='armory';
 const id=inline?'rack':'kit';
 root.innerHTML='<div class="display"><button class="sample" aria-label="放大当前藏品"><img alt=""><span>＋ 放大</span></button><div class="legend"><small class="eyebrow"></small><h3></h3><p></p></div></div><div class="cabinet"><small class="eyebrow">'+(inline?'THE KNIGHT　/　ARMOURY':'COLLECTION　/　'+two(list.length))+'</small><h3>'+(inline?'骑士的武器与配饰':people[i].name+'的随身物')+'</h3><div id="'+id+'" class="slots"></div><div class="rackFoot"><span class="picked" aria-live="polite"></span><button class="link"></button></div></div>';
 let current=chosen[i];
 const preview=root.querySelector('.display'),sample=preview.querySelector('button');
 function paint(j){
  current=j;
  const [name,file,info]=list[j];
  sample.firstChild.src=file;sample.firstChild.alt=name;
  preview.querySelector('small').textContent='Nº　'+two(j+1);
  preview.querySelector('h3').textContent=name;
  preview.querySelector('p').textContent=info;
 }
 const sync=()=>{
  select(id,chosen[i]);paint(chosen[i]);
  root.querySelector('.picked').textContent='已选　✧　'+list[chosen[i]][0];
 };
 root.syncRack=sync;
 list.forEach(([name,file],j)=>{
  const b=button(id,'<span><img src="'+file+'" alt=""></span>'+name,()=>{
   chosen[i]=j;
   try{localStorage.setItem('lunatide-picked',JSON.stringify(chosen))}catch{}
   sync();if(i===1&&!inline)$('armory').syncRack();
  });
  b.onpointerenter=e=>{if(e.pointerType==='mouse')paint(j)};
  b.onpointerleave=e=>{if(e.pointerType==='mouse')paint(chosen[i])};
  b.onfocus=()=>{if(b.matches(':focus-visible'))paint(j)};
  b.onblur=()=>paint(chosen[i]);
 });
 sample.onclick=()=>inspect(list,current);
 const more=root.querySelector('.rackFoot button');
 more.textContent=inline?'骑士档案　›':'查看选中物　↗';
 more.onclick=inline?()=>profile(1):()=>inspect(list,chosen[i]);
 sync();
}
buildRack('armory',1);
function worldMap(){
 stage.innerHTML='<div class="chart"><img src="assets/collection/world_clean.webp" alt="月城地图"><div id="mapDots"></div></div><div class="mapAside"><small class="eyebrow">WORLD　/　月城</small><h3></h3><button id="placeArt" aria-label="放大地点原画"><img alt=""></button><p></p><div id="locations"></div></div>';
 const aside=stage.querySelector('.mapAside');
 const photos=scenes.map(([name],i)=>[name,'assets/scene-'+(i+1)+'.webp']);
 function visit(i){
  setScene(i);
  select('locations',i);select('mapDots',i);
  aside.querySelector('h3').textContent=scenes[i][0];
  aside.querySelector('p').textContent=scenes[i][1];
  $('placeArt').firstChild.src=photos[i][1];
  $('placeArt').firstChild.alt=photos[i][0];
  $('placeArt').onclick=()=>inspect(photos,i);
 }
 scenes.forEach(([title,story,note,tags,x,y],i)=>{
  const dot=button('mapDots','<i></i><span>'+title+'</span>',()=>visit(i),'pin');
  dot.style.cssText='--x:'+(11+x*.7)+'%;--y:'+(1+y*.94)+'%';
  button('locations',title,()=>visit(i));
 });
 visit(scene);
}

