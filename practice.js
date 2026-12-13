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
  if(!model.length){
   const part=plans.get(state.page);
   create(answer,'b',planLocation(part));
   create(answer,'p','To miejsce na dalszy ciąg. Otwórz „Regułki i cały plan”, aby sprawdzić swój wpis z całym wzorem.');
   return;
  }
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
let plans=new Map();
const initialLink=new URLSearchParams(location.search);
const planTime=t=>typeof t==='number'?t+' min':t;
function paginatePlan(){
 plans=new Map();
 const rows=data.example.plan;
 if(!rows)return;
 const ctx=document.createElement('canvas').getContext('2d');
 const pages=[];
 data.pages.forEach((p,i)=>{
  const boxes=p.boxes.filter(b=>b[3]>45).sort((a,b)=>a[0]-b[0]);
  if(boxes.length>=2&&data.example.sections[data.example.map[i-2]]?.[0]==='Plan zabiegu')pages.push({i,p,boxes});
 });
 let start=0;
 for(const {i,p,boxes} of pages){
  const cellH=Math.min(...boxes.map(b=>b[3]))*p.h/100;
  const items=boxes.map(rect=>({page:i,rect,text:'',parts:[]}));
  const from=start;
  let y=0;
  while(start<rows.length){
   const [label,body,time]=rows[start],duration=planTime(time);
   const values=[(start+1)+'. '+label,body];
   if(boxes.length===3)values.push(duration||'');
   else if(duration)values[1]+=' ('+duration+')';
   const cells=values.map((text,j)=>wrapText(ctx,text,boxes[j][2]*p.w/100-12,22));
   const h=Math.max(...cells.map(lines=>lines.length))*26+16;
   if(y+h>cellH)break;
   items.forEach((item,j)=>{
    item.text+=(item.text?'\n\n':'')+values[j];
    item.parts.push({y,lines:cells[j],h});
   });
   y+=h;start++;
  }
  plans.set(i,{items:y?items:[],first:pages[0].i,from,to:start,last:i});
 }
 const last=[...plans.keys()].filter(i=>plans.get(i).items.length).pop();
 for(const part of plans.values())part.last=last;
}
function drawPlanColumn(ctx,item,width){
 ctx.font='500 22px Arial';ctx.textBaseline='top';
 for(const {lines,y,h} of item.parts){
  lines.forEach((line,j)=>ctx.fillText(line,6,y+7+26*j,width-12));
  ctx.fillStyle='#b4d7c9';ctx.fillRect(0,y+h-1,width,1);ctx.fillStyle='#006a48';
 }
}
function planLocation(part){
 return part.first===part.last?'Cały wzór na str. '+(part.first+1):'Wzór na str. '+(part.first+1)+'–'+(part.last+1);
}
function showPlan(){
 const el=document.createElement('dialog');
 el.id='planReader';
 el.innerHTML='<header><b>Regułki i cały plan</b><button type="button">Zamknij</button></header><div></div>';
 const body=el.querySelector('div');
 const add=(tag,text)=>{const n=document.createElement(tag);n.textContent=text;body.append(n)};
 add('small',code+' · '+planLocation(plans.get(state.page)));
 add('h3','Jak opisać czynność?');
 add('p','Co robię? Czym i gdzie? Jakim ruchem? Jak długo? Jak kończę etap? Przy masce podaj osobno czas pozostawienia na skórze i sposób usunięcia.');
 const records=data.example.plan;
 add('h3','Co zwykle się powtarza?');
 add('p','Przed zabiegiem sprawdzam w wywiadzie alergie i przeciwwskazania. Przygotowuję stanowisko, dbam o higienę rąk, zabezpieczam włosy i odzież. Jeśli jest osobna karta przygotowania, zapisuję to tam.');
 if(records.some(([label])=>/demakijaż/i.test(label))){
  add('h3','Demakijaż krok po kroku');
  add('p','Oczy. Osobny płatek na każde oko. Przykładam płatek z odpowiednim preparatem do zamkniętej powieki. Czekam, aż tusz się rozpuści. Zmywam go z góry na dół, bez tarcia. Zmieniam zabrudzone płatki.');
  add('p','Usta z pomadką. Używam świeżego płatka i płynu do ust. Prowadzę płatek od kącików do środka.');
  add('p','Twarz. Delikatnymi ruchami kolistymi rozprowadzam preparat z karty pobrania. Jeśli wymaga zmycia, usuwam go płatkami zwilżonymi wodą i osuszam skórę. Tonik służy do tonizacji po oczyszczeniu.');
 }else if(records[0][0].includes('dekoltu')){
  add('p','W tym zadaniu pracuję na dekolcie. Opisuję oczyszczenie dekoltu, bez dopisywania demakijażu oczu i ust.');
 }else if(records[0][0]==='Tonizacja'){
  add('p','To zadanie dotyczy makijażu. Zaczynam od tonizacji i przygotowania skóry pod makijaż.');
 }else add('p','Gdy opis nie wskazuje na makijaż, dobieram mycie do stanu skóry. Nie dopisuję automatycznie usuwania tuszu ani pomadki.');
 const has=pattern=>records.some(([label])=>pattern.test(label));
 if(has(/diagnoza/i)){
  add('h3','Diagnoza i dobór zabiegu');
  add('p','Podaj sprzęt, obserwowane cechy i wniosek. Przykład zapisu do uzupełnienia „Oglądam skórę pod lampą lupą. Widzę … . Na tej podstawie rozpoznaję … . Sprawdzam, czy mogę wykonać … ”.');
 }
 if(has(/peeling|maska|maski/i)){
  add('h3','Peeling i maska');
  add('p','Peeling. Nazwij rodzaj i sposób aplikacji. Przy enzymatycznym podaj, ile czasu pozostaje na skórze. Przy ziarnistym opisz ruchy i czas masowania. Zapisz sposób usunięcia preparatu.');
  if(has(/maska|maski/i))add('p','Maska. Wpisz, z czym i czym ją rozrabiasz, gdzie ją nakładasz i na ile minut. Wskaż sposób zdjęcia. Alginat po związaniu zdejmuję w całości, a glinkę zmywam. Uwzględniam instrukcję wybranej maski.');
 }
 if(has(/masaż/i))add('p','Masaż. Podaj okolicę, preparat poślizgowy, kolejność technik, czas pracy i sposób usunięcia nadmiaru preparatu. Dobierz techniki do okolicy wskazanej w zadaniu.');
 if(has(/sonoforeza|darsonwalizacja|jonoforeza|kawitacyjny|sollux/i))add('p','Aparatura. Wymień aparat i końcówkę, przygotowanie skóry, sposób pracy i czas. Opisz, jak sprawdzasz odczucia klientki lub klienta. Parametry z jednego arkusza nie są uniwersalne.');
 add('h3','Zakończenie');
 add('p','Na końcu sprawdzam zgodność z kartą pobrania. Serum, maskę i kremy uwzględniam zgodnie z poleceniem. Zalecenia domowe wpisuję do przeznaczonej na nie rubryki.');
 add('h3','Przykładowa odpowiedź do tabeli');
 add('small','Opracowanie do nauki na podstawie klucza CKE. Podane czasy to przykłady dla tego zadania. Nie każdy czas jest punktowany.');
 let page;
 records.forEach(([label,text,time],i)=>{
  const n=[...plans].find(([,part])=>part.from<=i&&i<part.to)?.[0];
  if(n!==undefined&&n!==page){page=n;add('h4','Strona '+(n+1))}
  add('b',(i+1)+'. '+label+(time?' · '+planTime(time):''));
  add('p',text);
 });
 el.querySelector('button').onclick=()=>el.close();
 el.onclose=()=>el.remove();
 document.body.append(el);el.showModal();
}

function sampleItems(){
 if(plans.has(state.page))return plans.get(state.page).items;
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
 const part=plans.get(state.page);
 const values=hit?[hit.text]:part?data.example.plan.map(([l,t,d])=>l+(d?' · '+planTime(d):'')+'\n'+t):lines;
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
 if(on&&drawing&&!drawing.length){
  panel.hidden=false;$('.wbCompare').hidden=true;
  const part=plans.get(state.page);
  panel.textContent=planLocation(part)+'. Tu jest miejsce na dalszy ciąg. Wszystkie etapy wzoru zmieściły się wcześniej.';
  if(locked){
   const jump=document.createElement('button');jump.textContent='Pokaż od początku';
   jump.onclick=e=>{e.stopPropagation();move(part.first,true)};
   panel.append(document.createElement('br'),jump);
  }
  $('.wbPeek').setAttribute('aria-pressed','true');$('.wbLock').textContent=locked?'Moje':'Pokaż wzór';return;
 }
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
function wrapText(ctx,t,w,size){
 ctx.font='500 '+size+'px Arial';
 const lines=[];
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
 return lines;
}
function paintText(ctx,t,w,h){
 let size=Math.max(9,Math.min(24,h*.78)),lines;
 do{
  lines=wrapText(ctx,t,w,size);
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
  if(item.parts)drawPlanColumn(ctx,item,w*sx);
  else if(item.path){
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
async function showPage(keepComparison=false,keepExample=false){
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
 $('.wbGloss').hidden=isKey;$('.wbTools').hidden=isKey;$('.wbHelp').hidden=isKey;$('.wbWarning').hidden=true;
 $('[data-do=key]').textContent=isKey?'Wróć do odpowiedzi':'Klucz CKE';
 canvas.style.cursor=isKey?'default':'crosshair';canvas.style.width=zoom+'%';
 canvas.style.touchAction=!isKey&&tool==='pen'?'none':'pan-x pan-y pinch-zoom';
 canvas.width=p.w;canvas.height=p.h;
 const part=plans.get(state.page),bar=$('.wbPlan');
 bar.hidden=isKey||!part;
 if(part)bar.querySelector('small').textContent=planLocation(part);
 $('.wbContent').scrollTo(0,0);review();
 $('.wbNotes').hidden=isKey;$('.wbNotes textarea').value=state.notes[state.page]||'';
 const img=await image(p);if(rev!==revision)return;
 src=img;$('[data-do=compare]').disabled=false;$('.wbPeek').disabled=$('.wbLock').disabled=isKey;if(isKey)canvas.getContext('2d').drawImage(img,0,0);else {paint();if(keepComparison)comparison(true);else if(keepExample){locked=true;displayExample(true)}}
}
function move(n,keepExample=false){
 if(isKey)ki=n;else state.page=n;
 save();showPage(comparing,keepExample);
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
 modal.innerHTML='<div class="wbBar wbTop"><b>'+code+'</b><small class="wbStatus">Zapis lokalny</small><button class="wbGloss" data-do="terms">Co to znaczy?</button><button data-do="close">Zamknij</button></div>'+
 '<div class="wbBar wbTools">'+Object.entries({auto:'Auto',x:'X',text:'Tekst',free:'Wstaw',pen:'Rysuj',erase:'Gumka'}).map(([v,t])=>'<button data-tool="'+v+'">'+t+'</button>').join('')+'<button data-do="undo">Cofnij wpis</button></div>'+
 '<div class="wbPlan" hidden><button data-do="plan">Regułki i cały plan</button><small></small></div><div class="wbContent"><p class="wbHelp"></p><p class="wbWarning" hidden>Tekst wychodzi poza pole. Skróć go lub użyj dodatkowej odpowiedzi pod stroną.</p>'+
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
 if(b.dataset.do==='terms')return window.paperTerms(code,state.page+1);
 if(b.dataset.do==='plan')return showPlan();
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
 data=payload;paginatePlan();state=fresh();
 try{Object.assign(state,JSON.parse(localStorage.getItem(key())))}catch{}
 const linkedPage=Number(initialLink.get('strona'));
 if(initialLink.get('arkusz')?.toUpperCase()===id&&Number.isInteger(linkedPage)&&linkedPage>=1&&linkedPage<=data.pages.length){
  state.page=linkedPage-1;
  initialLink.delete('strona');
 }
 state.page=Math.min(state.page,data.pages.length-1);
 zoom=100;isKey=false;ki=0;start();
};
window.openPractice=id=>{
 if(!window.practiceIndex.some(row=>row[3]===id))return;
 preview=locked=false;release=()=>{};code=id;data=null;
 modal.innerHTML='<div class="wbBar"><b>'+id+'</b><button data-do="close">Zamknij</button></div><p class="wbHelp">Wczytuję arkusz…</p>';
 if(!modal.open)modal.showModal();
 loader?.remove();loader=document.createElement('script');
 loader.src='sheets/'+code+'.js?v=plans2';
 loader.onerror=()=>{if(!data)$('.wbHelp').textContent='Nie udało się pobrać arkusza. Sprawdź połączenie i otwórz go ponownie.'};
 document.head.append(loader);
};
document.addEventListener('click',e=>{
 const a=e.target.closest('[data-solve]');if(!a)return;
 e.preventDefault();e.stopPropagation();window.openPractice(a.dataset.solve);
},true);
})();
