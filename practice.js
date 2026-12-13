(()=>{
'use strict';
const modal=document.createElement('dialog'),editor=document.createElement('dialog');
modal.id='workbook';editor.id='entryBox';
document.body.append(modal,editor);
modal.setAttribute('aria-label','Rozwiązywanie arkusza praktycznego');
editor.innerHTML='<form method="dialog"><label>Twoja odpowiedź<textarea rows="6" placeholder="Wpisz tekst do zaznaczonego miejsca"></textarea></label><button type="button" class="wbPeek">Przytrzymaj wzór</button><div class="wbExample" hidden></div><div class="wbBar"><button value="save" class="primary">Zapisz</button><button value="remove">Usuń wpis</button><button value="cancel">Anuluj</button></div></form>';
const field=editor.querySelector('textarea'),$=s=>modal.querySelector(s);
const image=async p=>{const img=new Image();img.src=p.src;await img.decode();return img};
const fresh=()=>({page:1,items:[],marks:{},notes:{}});
let code,data,state,tool,zoom,isKey,ki,record,editItem,src,revision=0,loader;
const key=()=> 'FRK04-practice-v2-'+code;
const sheet=()=>data.pages[state.page];
function save(){
 try{localStorage.setItem(key(),JSON.stringify(state));$('.wbStatus').textContent='Zapisano'}
 catch{$('.wbStatus').textContent='Brak zapisu · pobierz PDF'}
}
let preview=false,locked=false;
let comparing=false;
function comparison(on){
 comparing=on;
 const pane=$('.wbCompare');
 pane.hidden=!on;
 const button=$('[data-do=compare]');
 button.textContent=on?'Moje':'Porównaj';
 button.setAttribute('aria-pressed',String(on));
 $('.wbTools').hidden=isKey||on;
 modal.classList.toggle('comparing',on);
 if(!on){pane.replaceChildren();return}
 const items=state.items.filter(it=>it.page===state.page);
 const model=sampleItems();
 const create=(parent,tag,text)=>{
  const el=document.createElement(tag);el.textContent=text;parent.append(el);return el;
 };
 const mine=create(pane,'section',''),answer=create(pane,'section','');
 create(mine,'b','Moja odpowiedź · strona '+(state.page+1));
 function pageCopy(parent,content){
  const copy=create(parent,'canvas','');
  copy.style.width=zoom+'%';
  render(copy,src,sheet(),state.page,false,content);
 }
 pageCopy(mine,null);
 const texts=items.filter(it=>it.text).sort((a,b)=>a.rect[1]-b.rect[1]||a.rect[0]-b.rect[0]);
 const marks=items.filter(it=>!it.text&&!it.path);
 if(!items.length&&!state.notes[state.page])create(mine,'p','Nie ma jeszcze odpowiedzi na tej stronie.');
 if(marks.length)create(mine,'p','Moje zaznaczenia X · '+marks.length);
 for(const t of texts)create(mine,'p',t.text);
 if(state.notes[state.page])create(mine,'p',state.notes[state.page]);
 if(model){
  create(answer,'b','Wzór · strona '+(state.page+1));
  pageCopy(answer,model);
  const refMarks=model.filter(it=>!it.text);
  const match=(a,b)=>contains(a.rect,b.rect[0]+b.rect[2]/2,b.rect[1]+b.rect[3]/2);
  if(marks.length||refMarks.length){
   const same=refMarks.filter(a=>marks.some(b=>match(a,b))).length;
   const extra=marks.filter(b=>!refMarks.some(a=>match(a,b))).length;
   create(answer,'p','Zgodne X: '+same+' · Pominięte ze wzoru: '+(refMarks.length-same)+' · Inne: '+extra+'. To porównanie z jednym wariantem, bez oceny punktowej.');
  }
  for(const a of model.filter(it=>it.text)){
   const box=create(answer,'div','');box.className='wbPair';
   create(box,'b','Moje');
   create(box,'p',texts.filter(t=>match(a,t)).map(t=>t.text).join('\n')||'Brak wpisu w tym polu');
   create(box,'b','Wzór');
   create(box,'p',a.text);
  }
  create(answer,'small','Przykład opracowany do nauki. Inne odpowiedzi też mogą być prawidłowe.');
 }else fillExample(answer);
}

function onHold(button,change){
 let down=false;
 const end=()=>{if(down){down=false;change(false)}};
 const start=e=>{e.preventDefault();if(!down){down=true;change(true)}};
 button.addEventListener('pointerdown',e=>{
  if(e.button!==0||!e.isPrimary)return;
  try{button.setPointerCapture(e.pointerId)}catch{}
  start(e);
 });
 for(const type of ['pointerup','pointercancel','lostpointercapture','blur'])button.addEventListener(type,end);
 button.addEventListener('contextmenu',e=>e.preventDefault());
 button.addEventListener('keydown',e=>{if([' ','Enter'].includes(e.key))start(e)});
 button.addEventListener('keyup',e=>{if([' ','Enter'].includes(e.key))end()});
 return end;
}
function sampleItems(){
 return data.example.overlay?.[state.page+1]?.map(([rect,value])=>({rect,text:value==='X'?'':value,page:state.page}));
}
function fillExample(host,item,index=data.example.map[state.page-2]??0){
 const [title,lines]=data.example.sections[index];
 const heading=document.createElement('b');
 heading.textContent=title+' · przykładowe rozwiązanie';
 host.replaceChildren(heading);
 if(!item&&data.example.sections.length>1){
  const sections=document.createElement('select');
  sections.setAttribute('aria-label','Część rozwiązania');
  data.example.sections.forEach(([label],i)=>sections.add(new Option(label,i,false,i===index)));
  sections.onchange=()=>{fillExample(host,null,+sections.value);host.querySelector('select').focus()};
  host.append(sections);
 }
 const list=document.createElement('ol');
 const options=sampleItems()?.filter(x=>x.text);
 const hit=item&&options?.find(x=>contains(x.rect,item.rect[0]+item.rect[2]/2,item.rect[1]+item.rect[3]/2));
 const values=hit?[hit.text]:lines;
 for(const value of values){
  const li=document.createElement('li');li.textContent=value;list.append(li);
 }
 host.append(list);
 const small=document.createElement('small');
 small.textContent='Opracowanie do nauki na podstawie zasad oceniania. Możliwe są inne poprawne sformułowania.';
 host.append(small);
 host.scrollTop=0;
}
function displayExample(on){
 preview=on;
 const panel=$('.wbExample');if(!panel||!src||isKey)return;
 const drawing=on&&!comparing&&sampleItems();
 panel.hidden=!on||!!drawing;$('.wbCompare').hidden=!comparing||on;
 if(on&&!drawing)fillExample(panel);
 if(drawing)render($('.wbPaper'),src,sheet(),state.page,false,drawing);
 else paint();
 $('.wbPaper').style.pointerEvents=on?'none':'';
 $('.wbPeek').setAttribute('aria-pressed',String(on));
 $('.wbLock').textContent=locked?'Moje':'Pokaż wzór';
}
let release=()=>{};
function stopPeek(){
 locked=false;release();if(preview)displayExample(false);
}
const eButton=editor.querySelector('.wbPeek'),ePanel=editor.querySelector('.wbExample');
const releaseEdit=onHold(eButton,on=>{
 if(on)fillExample(ePanel,editItem);
 ePanel.hidden=!on;
});
editor.addEventListener('close',releaseEdit);
modal.addEventListener('close',stopPeek);
for(const ev of ['blur','pagehide'])window.addEventListener(ev,()=>{release();releaseEdit()});
document.addEventListener('visibilitychange',()=>{if(document.hidden){release();releaseEdit()}});

function edit(item){
 editItem=item;field.value=item.text||'';ePanel.hidden=true;editor.returnValue='cancel';editor.showModal();field.focus();
}
editor.onclose=()=>{
 if(!['save','remove'].includes(editor.returnValue))return;
 const value=field.value.trim();
 state.items=state.items.filter(x=>x!==editItem);
 if(editor.returnValue==='save'&&value)state.items.push({...editItem,text:value});
 save();paint();
};
function paintText(ctx,t,w,h){
 let size=Math.max(9,Math.min(24,h*.78)),lines;
 do{
  ctx.font='500 '+size+'px Arial';lines=[];
  for(const block of t.split('\n')){
   let line='';
   for(const word of block.split(/\s+/)){
    if(line&&ctx.measureText(line+' '+word).width>w){lines.push(line);line=''}
    if(line)line+=' ';
    for(const ch of word){
     if(line&&ctx.measureText(line+ch).width>w){lines.push(line);line=''}
     line+=ch;
    }
   }
   lines.push(line);
  }
  if(lines.length*size*1.14<=h||size<=10)break;
  size-=1;
 }while(true);
 ctx.textBaseline='top';
 lines.forEach((s,i)=>ctx.fillText(s,1,i*size*1.14+1,w));
 return lines.length*size*1.14>h+3;
}
function render(canvas,img,p,index,guide,example=null){
 canvas.width=p.w;canvas.height=p.h;
 const ctx=canvas.getContext('2d');ctx.drawImage(img,0,0);
 const sx=p.w/100,sy=p.h/100;
 if(guide){
  ctx.fillStyle='rgba(99,67,190,.09)';ctx.strokeStyle='#9577ca';ctx.lineWidth=1;
  for(const [x,y,w,h] of p.boxes){ctx.fillRect(x*sx,y*sy,w*sx,h*sy);ctx.strokeRect(x*sx,y*sy,w*sx,h*sy)}
 }
 let overflow=false;
 for(const item of (example||state.items).filter(i=>i.page===index)){
  const [x,y,w,h]=item.rect;
  ctx.save();ctx.translate(x*sx,y*sy);ctx.strokeStyle=ctx.fillStyle=example?'#006a48':'#153d92';ctx.lineWidth=3;
  if(item.path){
   ctx.beginPath();for(const [a,b] of item.path)ctx.lineTo((a-x)*sx,(b-y)*sy);ctx.stroke();
  }else if(item.text){
   ctx.fillStyle='rgba(255,255,255,.92)';ctx.fillRect(0,0,w*sx,h*sy);ctx.fillStyle=example?'#006a48':'#153d92';
   if(paintText(ctx,item.text,w*sx-2,h*sy)){
    overflow=true;if(guide){ctx.strokeStyle='#c13b19';ctx.strokeRect(0,0,w*sx,h*sy)}
   }
  }else{
   const a=w*sx/2,b=h*sy/2,r=Math.min(a*.84,b*.84,14);
   ctx.beginPath();ctx.moveTo(a-r,b-r);ctx.lineTo(a+r,b+r);ctx.moveTo(a+r,b-r);ctx.lineTo(a-r,b+r);ctx.stroke();
  }
  ctx.restore();
 }
 return overflow;
}
function paint(){
 if(!src||isKey)return;
 const over=render($('.wbPaper'),src,sheet(),state.page,true);
 $('.wbWarning').hidden=!over;
}
function coords(e){
 const r=$('.wbPaper').getBoundingClientRect();return [100*(e.clientX-r.left)/r.width,100*(e.clientY-r.top)/r.height];
}
const contains=([x,y,w,h],a,b)=>a>=x&&a<=x+w&&b>=y&&b<=y+h;
function place(e){
 if(!src||isKey||tool==='pen')return;
 const [x,y]=coords(e),page=state.page;
 const old=state.items.findLast(i=>i.page===page&&!i.path&&contains(i.rect,x,y));
 if(old&&tool!=='free'){
  if(old.text&&tool!=='erase')return edit(old);
  state.items.splice(state.items.indexOf(old),1);save();paint();return;
 }
 if(tool==='erase'){
  const pos=state.items.findLastIndex(i=>i.page===page&&i.path?.some(([a,b])=>Math.hypot(a-x,b-y)<2));
  if(pos>=0){state.items.splice(pos,1);save();paint()}return;
 }
 const box=sheet().boxes.find(r=>contains(r,x,y));
 const mark=tool==='x'||tool==='auto'&&box&&box[2]<30&&box[3]<5;
 const rect=mark?box&&box[2]<30&&box[3]<5?box:[x-1.6,y-1.1,3.2,2.2]:
  (box&&tool!=='free'?box:[Math.min(x,84),Math.min(y,92),Math.min(63,98-Math.min(x,84)),7]);
 if(!mark)return edit({page,rect});
 state.items.push({page,rect});save();paint();
}
function choose(next){
 tool=next;
 modal.querySelectorAll('[data-tool]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tool===tool));
 $('.wbPaper').style.touchAction=tool==='pen'?'none':'pan-x pan-y pinch-zoom';
 $('.wbHelp').textContent={
 auto:'Dotknij fioletowego pola. W małej kratce pojawi się X, w dużej wpiszesz tekst. Aby zmienić wpis, dotknij go ponownie.',
 x:'Dotknij miejsca na X. Ponowne dotknięcie usuwa znak.',
 text:'Dotknij pola lub dowolnego miejsca na stronie, aby wpisać odpowiedź.',
 free:'Dotknij miejsca rozpoczęcia tekstu. Ten tryb pomija wykryte pola.',
 pen:'Rysuj palcem lub myszą. Do przewijania zmień narzędzie.',
 erase:'Dotknij wpisu albo linii, którą chcesz usunąć.'
 }[tool];
}
function review(){
 const wrap=$('.wbKey'),list=data.keys[ki].criteria;
 wrap.hidden=!isKey;
 if(!isKey)return;
 const labels=list.length?list.map(c=>c[0]):['Strona '+(ki+1)];
 const all=Object.values(state.marks);
 wrap.innerHTML='<b>Porównaj z zasadami oceniania CKE</b><p>Oceń samodzielnie każde kryterium. Dotknij raz, jeśli spełnione, drugi raz, jeśli wymaga poprawy, trzeci, aby wyczyścić. To pomoc w nauce, bez przeliczania na wynik egzaminu.</p><div></div><p>Spełnione: '+all.filter(x=>x===1).length+' · Do poprawy: '+all.filter(x=>x===2).length+'</p>';
 labels.forEach((label,i)=>{
  const k=ki+'-'+i,b=document.createElement('button'),v=state.marks[k]||0;
  b.textContent=label+['',' · tak',' · popraw'][v];b.className=['','yes','no'][v];
  b.onclick=()=>{state.marks[k]=(v+1)%3;save();review()};wrap.querySelector('div').append(b);
 });
}
async function showPage(keepComparison=false){
 stopPeek();
 comparison(false);
 $('.wbPaper').style.pointerEvents='';
 $('[data-do=compare]').hidden=isKey;
 $('[data-do=compare]').disabled=true;
 $('.wbPeek').disabled=$('.wbLock').disabled=true;
 $('.wbPeek').hidden=$('.wbLock').hidden=isKey;
 const rev=++revision;src=null;record=null;
 const pages=isKey?data.keys:data.pages,number=isKey?ki:state.page,p=pages[number];
 const sel=$('.wbUnder select'),canvas=$('.wbPaper');
 sel.replaceChildren(...pages.map((_,i)=>new Option((isKey?'Klucz ':'Strona ')+(i+1)+' / '+pages.length,i)));sel.value=number;
 $('[data-do=prev]').disabled=!number;$('[data-do=next]').disabled=number===pages.length-1;
 $('.wbTools').hidden=isKey;$('.wbHelp').hidden=isKey;$('.wbWarning').hidden=true;
 $('[data-do=key]').textContent=isKey?'Wróć do odpowiedzi':'Klucz CKE';
 canvas.style.cursor=isKey?'default':'crosshair';canvas.style.width=zoom+'%';
 canvas.style.touchAction=!isKey&&tool==='pen'?'none':'pan-x pan-y pinch-zoom';
 canvas.width=p.w;canvas.height=p.h;
 $('.wbContent').scrollTo(0,0);review();
 $('.wbNotes').hidden=isKey;$('.wbNotes textarea').value=state.notes[state.page]||'';
 const img=await image(p);if(rev!==revision)return;
 src=img;$('[data-do=compare]').disabled=false;$('.wbPeek').disabled=$('.wbLock').disabled=isKey;if(isKey)canvas.getContext('2d').drawImage(img,0,0);else {paint();if(keepComparison)comparison(true)}
}
function move(n){
 if(isKey)ki=n;else state.page=n;
 save();showPage(comparing);
}
async function pdf(btn){
 const frames=[],c=document.createElement('canvas'),start=code,d=data;
 btn.disabled=true;
 try{
  for(const [i,p] of d.pages.entries()){
   const img=await image(p);
   if(start!==code)return;
   render(c,img,p,i,false);
   const add=async()=>{
    const blob=await new Promise(r=>c.toBlob(r,'image/jpeg',.91));
    frames.push({w:c.width,h:c.height,pw:c.width/2,ph:c.height/2,bytes:new Uint8Array(await blob.arrayBuffer())});
   };
   await add();
   if(state.notes[i]){
    c.width=1190;c.height=1684;
    const ctx=c.getContext('2d');
    ctx.fillStyle='white';ctx.fillRect(0,0,c.width,c.height);ctx.fillStyle='#153d92';ctx.translate(50,50);
    paintText(ctx,code+' · Dodatkowa odpowiedź do strony '+(i+1)+'\n\n'+state.notes[i],1090,1584);
    await add();
   }
  }
  const link=document.createElement('a');link.href=URL.createObjectURL(window.practicePDF(frames));link.download=start+'-odpowiedzi.pdf';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),60000);
 }catch{alert('Nie udało się utworzyć PDF. Odpowiedzi pozostają w arkuszu.')}finally{btn.disabled=false}
}
function start(){
 comparing=false;modal.classList.remove('comparing');
 modal.innerHTML='<div class="wbBar wbTop"><b>'+code+'</b><small class="wbStatus">Zapis lokalny</small><button data-do="close">Zamknij</button></div>'+
 '<div class="wbBar wbTools">'+Object.entries({auto:'Auto',x:'X',text:'Tekst',free:'Wstaw',pen:'Rysuj',erase:'Gumka'}).map(([v,t])=>'<button data-tool="'+v+'">'+t+'</button>').join('')+'<button data-do="undo">Cofnij wpis</button></div>'+
 '<div class="wbContent"><p class="wbHelp"></p><p class="wbWarning" hidden>Tekst wychodzi poza pole. Skróć go lub użyj dodatkowej odpowiedzi pod stroną.</p>'+
 '<canvas class="wbPaper" aria-label="Strona arkusza"></canvas><div class="wbKey"></div>'+
 '<details class="wbMore wbNotes"><summary>Dodatkowa odpowiedź do strony</summary><p>Możesz tu rozpisać etapy zabiegu, jeśli zadanie wymaga pracy na stanowisku. Sam zabieg przećwicz osobno.</p><textarea maxlength="3500" rows="8" style="width:100%;font-size:16px" aria-label="Odpowiedź opisowa"></textarea></details>'+
 '<div class="wbMore"><a href="'+window.practiceIndex.find(a=>a[3]===code)[2]+'" target="_blank" rel="noopener">Oryginalny arkusz i klucz</a> · <button data-do="reset">Wyczyść próbę</button></div></div>'+
 '<div class="wbCompare" hidden></div><div class="wbExample" hidden></div><div class="wbBar wbUnder"><button data-do="compare">Porównaj</button><button class="wbPeek">Przytrzymaj wzór</button><button class="wbLock" data-do="lock">Pokaż wzór</button><div class="wbBreak"></div><button data-do="prev" aria-label="Poprzednia strona">Wstecz</button><select aria-label="Wybierz stronę"></select><button data-do="next" aria-label="Następna strona">Dalej</button><button data-do="zoom">100%</button><button class="primary" data-do="key">Klucz CKE</button><button data-do="pdf">Pobierz PDF</button></div>';
 release=onHold($('.wbPeek'),on=>displayExample(on||locked));
 const c=$('canvas');c.onclick=place;
 c.onpointerdown=e=>{
  if(isKey||tool!=='pen'||!src||!e.isPrimary)return;
  c.setPointerCapture(e.pointerId);
  record={rect:[0,0,100,100],page:state.page,path:[coords(e)]};state.items.push(record);
 };
 c.onpointermove=e=>{
  if(!record||!e.isPrimary)return;
  const [x,y]=coords(e),[a,b]=record.path.at(-1);
  if(Math.hypot(a-x,b-y)<.15)return;
  record.path.push([+x.toFixed(2),+y.toFixed(2)]);
  const ctx=c.getContext('2d');ctx.strokeStyle='#153d92';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(a*c.width/100,b*c.height/100);ctx.lineTo(x*c.width/100,y*c.height/100);ctx.stroke();
 };
 c.onlostpointercapture=()=>{record=null;save()};
 $('.wbUnder select').onchange=e=>move(+e.target.value);
 $('.wbNotes textarea').oninput=e=>{state.notes[state.page]=e.target.value;save()};
 choose('auto');showPage();
}
modal.onclick=e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.classList.contains('wbPeek'))return;
 if(b.dataset.do==='lock'){if(comparing)comparison(false);locked=!locked;displayExample(locked);return}
 if(b.dataset.do!=='zoom')stopPeek();
 if(b.dataset.tool)return choose(b.dataset.tool);
 switch(b.dataset.do){
 case 'compare':comparison(!comparing);break;
 case 'close':modal.close();break;
 case 'prev':move((isKey?ki:state.page)-1);break;
 case 'next':move((isKey?ki:state.page)+1);break;
 case 'zoom':zoom=zoom>=250?100:zoom+50;b.textContent=zoom+'%';$('.wbPaper').style.width=zoom+'%';for(const c of modal.querySelectorAll('.wbCompare canvas'))c.style.width=zoom+'%';break;
 case 'key':isKey=!isKey;showPage();break;
 case 'pdf':pdf(b);break;
 case 'reset':if(confirm('Usunąć odpowiedzi i samoocenę tylko z '+code+'?')){state=fresh();isKey=false;save();showPage()}break;
 case 'undo':{const i=state.items.findLastIndex(v=>v.page===state.page);if(i>=0){state.items.splice(i,1);save();paint()}}break;
 }
};
window.sheetReady=(id,payload)=>{
 if(id!==code||!modal.open)return;
 data=payload;state=fresh();
 try{Object.assign(state,JSON.parse(localStorage.getItem(key())))}catch{}
 state.page=Math.min(state.page,data.pages.length-1);
 zoom=100;isKey=false;ki=0;start();
};
window.openPractice=id=>{
 if(!window.practiceIndex.some(row=>row[3]===id))return;
 preview=locked=false;release=()=>{};code=id;data=null;
 modal.innerHTML='<div class="wbBar"><b>'+id+'</b><button data-do="close">Zamknij</button></div><p class="wbHelp">Wczytuję arkusz…</p>';
 if(!modal.open)modal.showModal();
 loader?.remove();loader=document.createElement('script');
 loader.src='sheets/'+code+'.js?v=examples1';
 loader.onerror=()=>{if(!data)$('.wbHelp').textContent='Nie udało się pobrać arkusza. Sprawdź połączenie i otwórz go ponownie.'};
 document.head.append(loader);
};
document.addEventListener('click',e=>{
 const a=e.target.closest('[data-solve]');if(!a)return;
 e.preventDefault();e.stopPropagation();window.openPractice(a.dataset.solve);
},true);
})();
