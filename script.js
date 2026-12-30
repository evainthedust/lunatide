// 月城图鉴。每个地点共用一份地图、画廊和灯箱数据。
const scenes = [
  ['归月长桥','水面刚刚退到拱顶以下。沿着百合花开的方向走，能在第三次钟响前抵达城门。','拱桥的重复节奏一直延伸到画面深处。桥脚没入倒影，留下两条几乎相同的路。','长桥 · 月港 · 初潮',23,45],
  ['静默档案馆','每一页都记着一段从海里打捞的往事。没有人翻动它们的时候，纸页也会自己飞向月光。','楼梯、星盘与玫瑰花窗共享一组圆弧。视线沿着书架上升，终点是空中的一轮月亮。','高塔 · 手稿 · 月相',58,27],
  ['镜水礼堂','旧礼堂的座椅早已沉入水下。骑士每天在这里练习微笑，直到倒影比她先笑起来。','把拱窗的竖线接进水面，用漂浮的花瓣划开上下两座礼堂。','镜面 · 白百合 · 倒影',68,60],
  ['遗忘浅滩','天亮以前，最后一阵浪会把月晶推上岸。漂流者在一块碎片里看见了从未去过的家。','这里的月光渐渐转为带粉的灰色。远处倾斜的钟塔和近处的残船一起指向即将亮起的天际。','沉船 · 月晶 · 黎明',30,79]
];
const people = [
  {name:'漂流者',en:'THE DRIFTER',quote:'我可以从今天开始，重新取一个名字吗？',bio:'她在浅滩醒来，手里攥着一片写有自己名字的月晶。骑士许诺替她找回过去，她却把那片月晶悄悄放回了海中。',gift:'听潮。她能从浪花的间隙听见记忆的主人，帮他们找到回岸的路。腰间的玻璃坠里装着第一次退潮时的海水。',look:'潮百合别在耳畔。珍珠链压住轻薄的纱，裙摆上破碎的闪光取自浅滩的月晶。',colors:['#E9E5EF','#C2BAD5','#938DA6','#565971']},
  {name:'骑士',en:'THE KNIGHT',quote:'如果你忘了回来的路，我会在桥上等你。',bio:'守桥的骑士善于模仿人的神情，却很难说出自己的感受。她把每个落潮时醒来的人送回岸边，唯独没想过，若有一天无人需要她，她会去哪里。',gift:'镜誓。她能用长剑映出对方最熟悉的一盏灯，为迷失者引路。每次施展，都要替灯的主人保管一段记忆。',look:'黑纱、乌银甲片和星形剑格形成三层轮廓。面甲被取下了，便于她看清别人脸上极细微的变化。',colors:['#D8D1E1','#918BA1','#4B465D','#201F2C']},
  {name:'记录者',en:'THE RECORDER',quote:'空白的那一页，也该好好保存。',bio:'她曾相信一切往事都值得留存。直到漂流者请求她销毁一份档案，她第一次把笔悬在纸上，等一个故事的主人亲自作答。',gift:'月相索引。只要知道一件事发生时的月相，她就能沿着星盘找到相应的书页。她随身带着一本只收录空白页的薄册。',look:'衣领沿用档案馆的尖拱，袖口以银线绣出星盘。烟灰色织物吸去多余的反光，让视线落在镜片和书页上。',colors:['#E1DCE8','#B3A8BB','#706D80','#302F40']}
];
const $ = id => document.getElementById(id);
const header = document.querySelector('.site-header');
const links = [...$('nav').querySelectorAll('a')];
const panel = $('reader');
const page = $('page');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
function closeMenu() {
  header.classList.remove('open');
  $('menu').setAttribute('aria-expanded','false');
}
$('menu').onclick = () => $('menu').setAttribute('aria-expanded',header.classList.toggle('open'));
document.addEventListener('click',event=>{ if(!event.target.closest('#menu')) closeMenu(); });
document.addEventListener('keydown',e=>{ if(e.key==='Escape') closeMenu(); });
function navigation() {
  header.classList.toggle('scrolled',scrollY>44);
  const current=links.filter(link=>document.querySelector(link.hash).getBoundingClientRect().top<=innerHeight*.36).pop() || links[0];
  for (const link of links) {
    if(link===current) link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  }
}
addEventListener('scroll',navigation,{passive:true});
navigation();
if (!document.fullscreenEnabled) $('fullscreen').hidden = true;
$('fullscreen').onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch { $('fullscreen').hidden=true; }
};
document.addEventListener('fullscreenchange',()=>{
  const title=document.fullscreenElement?'退出全屏':'全屏浏览';
  $('fullscreen').title=title;
  $('fullscreen').setAttribute('aria-label',title);
});
document.querySelector('.phases').innerHTML='<i></i>'.repeat(7);
for(let i=0;i<40;i++){
  const star=document.createElement('i');
  star.style.cssText='left:'+Math.random()*100+'%;top:'+Math.random()*98+'%;--r:'+(1+Math.random()*2)+'px;--d:-'+Math.random()*12+'s;--t:'+(7+Math.random()*9)+'s';
  $('stardust').append(star);
}
function showPage(title,markup) {
  panel.setAttribute('aria-label',title);
  page.innerHTML=markup;
  if(!panel.open) panel.showModal();
  panel.scrollTop=0;
  panel.querySelector('.close').focus({preventScroll:true});
}
document.querySelectorAll('#reader,#uiPanel').forEach(box=>{
  box.querySelector('.close').onclick=()=>box.close();
  box.addEventListener('click',e=>{
    if(e.target!==box) return;
    const b=box.getBoundingClientRect();
    if(e.clientX<b.left || e.clientX>b.right || e.clientY<b.top || e.clientY>b.bottom) box.close();
  });
});
panel.onclose=()=>page.replaceChildren();
function button(parent,html,action,className=''){
  const el=document.createElement('button');
  el.innerHTML=html;
  el.className=className;
  el.onclick=action;
  $(parent).append(el);
  return el;
}
function select(parent,index){
  [...$(parent).children].forEach((b,i)=>b.setAttribute('aria-pressed',i===index));
}
let scene=0;
function setScene(i){
  scene=i;
  $('sceneImg').src='assets/scene-'+(i+1)+'.webp';
  $('sceneName').textContent=$('sceneImg').alt=scenes[i][0];
  $('sceneStory').textContent=scenes[i][1];
  select('sceneList',i);
  select('pins',i);
}
scenes.forEach(([title,story,note,tags,x,y],i)=>{
  const pin=button('pins','<i></i><span>'+title+'</span>',()=>{
    setScene(i);
    location.hash='scenes';
    $('scenes').scrollIntoView();
  },'pin');
  pin.style.cssText='--x:'+x+'%;--y:'+y+'%';
  button('sceneList','<img loading="lazy" src="assets/scene-'+(i+1)+'.webp" alt="">'+title,()=>setScene(i),'thumb');
});
setScene(0);
function enlargeScene(){
  const [title,story,note,tags]=scenes[scene];
  showPage(title,'<img src="'+$('sceneImg').src+'" alt="'+title+'"><div class="copy"><h3>'+title+'</h3><small>'+tags+'</small><p>'+story+'</p><details><summary>创作手记</summary><p>'+note+'</p></details></div>');
}
$('sceneMore').onclick=document.querySelector('.main-scene').onclick=enlargeScene;
people.forEach((c,i)=>button('cast','<span class="portrait"><img loading="lazy" src="assets/role-'+(i+1)+'.webp" alt=""></span><strong>'+c.name+'</strong><small>'+c.en+'</small>',()=>profile(i),'role'));
$('relations').onclick=()=>showPage('人物关系','<img src="assets/collection/plate6.webp" alt="漂流者、骑士与记录者"><div class="copy"><h3>三人的约定</h3><p>骑士想替漂流者找回记忆。漂流者却请记录者把她的旧档案封存，直到自己愿意读它的那天。</p><p>记录者答应了，也开始教骑士辨认自己的情绪。那一晚，她在观察笔记的末页写下了一个陌生的主语——我。</p></div>');
document.querySelectorAll('[data-film]').forEach(btn=>btn.onclick=()=>{
  showPage('潮汐月城 · 宣传片',$('filmPlayer').innerHTML);
  const video=page.querySelector('video');
  const fail=()=>{if(page.contains(video))$('filmHelp').hidden=false};
  video.addEventListener('error',fail);
  video.querySelector('source').addEventListener('error',fail);
  if(video.error || video.networkState===3)fail();
});
// 保留原框架的本地外观设置，图片与颜色均只在本机生效。
const STORAGE_KEY='lunatide-magic-world-v1';
let settings={images:{},colors:{}};
const targets={logo:'站点徽记',hero:'首屏背景',bannerWorld:'世界观头图',bannerScenes:'场景头图',bannerCharacters:'角色头图',bannerVideo:'影像馆头图'};
function applyTarget(id,src){
  if(id==='logo') $('siteLogo').src=src;
  else if(id==='hero') $('heroBg').style.backgroundImage='url("'+src+'")';
  else if(Object.hasOwn(targets,id)){
    const img=$(id).querySelector('img') || document.createElement('img');
    img.src=src;
    img.alt='';
    $(id).prepend(img);
  }
}
function saveSettings(){
  try{localStorage.setItem(STORAGE_KEY,JSON.stringify(settings));}
  catch{alert('本地存储空间不足，刷新后可能无法保留新设置。');}
}
function motion(still){
  document.body.classList.toggle('still',still);
  document.documentElement.style.scrollBehavior=still?'auto':'';
  $('still').checked=still;
}
Object.entries(targets).forEach(([key,title])=>{
  const row=document.createElement('label');
  row.className='pref';
  row.innerHTML=title+'<input type="file" accept="image/*" data-target="'+key+'">';
  row.querySelector('input').onchange=async event=>{
    const file=event.target.files[0];
    if(!file) return;
    try{
      const img=await createImageBitmap(file);
      const ratio=Math.min(1,(key==='logo'?180:1920)/Math.max(img.width,img.height));
      const canvas=document.createElement('canvas');
      canvas.width=Math.max(1,Math.round(img.width*ratio));
      canvas.height=Math.max(1,Math.round(img.height*ratio));
      canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);
      img.close();
      settings.images[key]=canvas.toDataURL('image/webp',.86);
      applyTarget(key,settings.images[key]);
      saveSettings();
    }catch{alert('图片无法读取，请选择 PNG、JPG 或 WebP 文件。');}
  };
  $('preferences').append(row);
});
const color=document.querySelector('[data-color]');
color.oninput=()=>{document.documentElement.style.setProperty('--gold',color.value);settings.colors.gold=color.value;saveSettings();};
$('still').onchange=()=>{settings.still=$('still').checked;motion(settings.still);saveSettings();};
$('uiToggle').onclick=()=>$('uiPanel').showModal();
$('uiReset').onclick=()=>{
  if(confirm('清除当前浏览器保存的外观设置？')){
    localStorage.removeItem(STORAGE_KEY);
    location.reload();
  }
};
try{
  const saved=JSON.parse(localStorage.getItem(STORAGE_KEY));
  if(saved?.images && saved.colors){
    settings=saved;
    Object.entries(settings.images).forEach(([k,v])=>{if(typeof v==='string' && v.startsWith('data:image/')) applyTarget(k,v);});
    if(settings.colors.gold){
      color.value=settings.colors.gold;
      document.documentElement.style.setProperty('--gold',color.value);
    }
  }
}catch{}
motion(settings.still??reduced.matches);

