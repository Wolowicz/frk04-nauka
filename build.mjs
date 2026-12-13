// Build the standalone page, keeping the large original and progress keys intact.
import { readFileSync, mkdirSync, writeFileSync, readdirSync } from 'node:fs';
let html = readFileSync('index.html','utf8');
function replaceOnce(anchor, value) {
  if (html.indexOf(anchor)<0 || html.indexOf(anchor)!==html.lastIndexOf(anchor))
    throw Error('Unexpected page structure: '+anchor);
  html=html.replace(anchor,()=>value);
}
const archive=JSON.parse(readFileSync('archive.json','utf8'));
archive.topics={
  "e262SG": "Cellulit",
  "e241SG": "Cellulit",
  "AU.62-01-20.01-SG": "Cellulit",
  "A.62-01-20.01-SG": "Cellulit",
  "e262SD": "Depilacja woskiem",
  "e232SG": "Depilacja woskiem",
  "A.62-01-13.05": "Depilacja woskiem",
  "e261SG": "Cera tłusta i trądzikowa",
  "e221SG": "Cera tłusta i trądzikowa",
  "AU.61-01-25.01-SG": "Cera tłusta i trądzikowa",
  "A.61-01-25.01-SG": "Cera tłusta i trądzikowa",
  "AU.61-01-24.01-SG": "Cera tłusta i trądzikowa",
  "A.61-01-24.01-SG": "Cera tłusta i trądzikowa",
  "AU.61-01-21.06-SG": "Cera tłusta i trądzikowa",
  "A.61-01-21.06-SG": "Cera tłusta i trądzikowa",
  "AU.61-01-19.01": "Cera tłusta i trądzikowa",
  "A.61-01-19.01": "Cera tłusta i trądzikowa",
  "A.61-01-17.06": "Cera tłusta i trądzikowa",
  "A.61-01-15.01": "Cera tłusta i trądzikowa",
  "e261SD": "Manicure i stylizacja paznokci",
  "e252SD": "Manicure i stylizacja paznokci",
  "e242SG": "Manicure i stylizacja paznokci",
  "A.62-01-16.08": "Manicure i stylizacja paznokci",
  "A.62-01-16.05": "Manicure i stylizacja paznokci",
  "A.62-01-16.01": "Manicure i stylizacja paznokci",
  "A.62-01-15.08": "Manicure i stylizacja paznokci",
  "A.62-01-15.01": "Manicure i stylizacja paznokci",
  "A.62-01-14.08": "Manicure i stylizacja paznokci",
  "A.62-01-14.05": "Manicure i stylizacja paznokci",
  "A.62-01-14.01": "Manicure i stylizacja paznokci",
  "e252SG": "Przebarwienia",
  "e252AG": "Przebarwienia",
  "e251SG": "Pedicure i pielęgnacja stóp",
  "e222SG": "Pedicure i pielęgnacja stóp",
  "sample": "Pedicure i pielęgnacja stóp",
  "AU.62-01-24.01-SG": "Pedicure i pielęgnacja stóp",
  "A.62-01-24.01-SG": "Pedicure i pielęgnacja stóp",
  "AU.62-01-23.06-SG": "Pedicure i pielęgnacja stóp",
  "A.62-01-23.06-SG": "Pedicure i pielęgnacja stóp",
  "AU.62-01-22.06-SG": "Pedicure i pielęgnacja stóp",
  "A.62-01-22.06-SG": "Pedicure i pielęgnacja stóp",
  "AU.62-01-21.06-SG": "Pedicure i pielęgnacja stóp",
  "A.62-01-21.06-SG": "Pedicure i pielęgnacja stóp",
  "AU.62-01-20.06-SG": "Pedicure i pielęgnacja stóp",
  "A.62-01-20.06-SG": "Pedicure i pielęgnacja stóp",
  "AU.62-01-19.01": "Pedicure i pielęgnacja stóp",
  "A.62-01-19.01": "Pedicure i pielęgnacja stóp",
  "AU.62-01-18.06": "Pedicure i pielęgnacja stóp",
  "A.62-01-18.06": "Pedicure i pielęgnacja stóp",
  "A.62-01-17.06": "Pedicure i pielęgnacja stóp",
  "A.62-01-17.01": "Pedicure i pielęgnacja stóp",
  "A.62-01-13.10": "Pedicure i pielęgnacja stóp",
  "e251SD": "Brwi i rzęsy",
  "e242SD": "Brwi i rzęsy",
  "AU.61-01-26.06-SG": "Brwi i rzęsy",
  "AU.61-01-25.06-SG": "Brwi i rzęsy",
  "A.61-01-25.06-SG": "Brwi i rzęsy",
  "AU.61-01-23.01-SG": "Brwi i rzęsy",
  "A.61-01-15.08": "Brwi i rzęsy",
  "e241SD": "Pielęgnacja dłoni",
  "A.62-01-18.01": "Pielęgnacja dłoni",
  "A.62-01-15.05": "Pielęgnacja dłoni",
  "e232SD": "Pielęgnacja biustu",
  "AU.62-01-26.06-SG": "Pielęgnacja biustu",
  "AU.62-01-25.06-SG": "Pielęgnacja biustu",
  "AU.62-01-22.01-SG": "Pielęgnacja biustu",
  "A.62-01-22.01-SG": "Pielęgnacja biustu",
  "AU.62-01-19.06": "Pielęgnacja biustu",
  "A.62-01-19.06": "Pielęgnacja biustu",
  "A.62-01-24.06-SG": "Pielęgnacja biustu",
  "e231SG": "Cera sucha i odwodniona",
  "e212SG": "Cera sucha i odwodniona",
  "e212AG": "Cera sucha i odwodniona",
  "AU.61-01-20.06-SG": "Cera sucha i odwodniona",
  "A.61-01-20.06-SG": "Cera sucha i odwodniona",
  "A.61-01-18.01": "Cera sucha i odwodniona",
  "e231SD": "Mikrodermabrazja",
  "e222SD": "Cera naczyniowa i rumień",
  "AU.61-01-19.06": "Cera naczyniowa i rumień",
  "A.61-01-19.06": "Cera naczyniowa i rumień",
  "A.61-01-23.06-SG": "Cera naczyniowa i rumień",
  "A.61-01-16.08": "Cera naczyniowa i rumień",
  "A.61-01-14.08": "Cera naczyniowa i rumień",
  "A.61-01-13.10": "Cera naczyniowa i rumień",
  "e212SD": "Pielęgnacja pleców",
  "inf": "Pielęgnacja pleców",
  "au61": "Skóra palacza",
  "AU.61-01-24.06-SG": "Skóra palacza",
  "A.61-01-24.06-SG": "Skóra palacza",
  "AU.61-01-22.01-SG": "Skóra palacza",
  "A.61-01-22.01-SG": "Skóra palacza",
  "AU.61-01-22.06-SG": "Pielęgnacja okolic oczu",
  "A.61-01-22.06-SG": "Pielęgnacja okolic oczu",
  "A.61-01-17.01": "Pielęgnacja okolic oczu",
  "AU.61-01-21.01-SG": "Cera dojrzała i utrata jędrności",
  "A.61-01-21.01-SG": "Cera dojrzała i utrata jędrności",
  "A.61-01-16.01": "Cera dojrzała i utrata jędrności",
  "A.61-01-15.05": "Cera dojrzała i utrata jędrności",
  "A.61-01-13.05": "Cera dojrzała i utrata jędrności",
  "AU.61-01-20.01-SG": "Pielęgnacja dekoltu",
  "A.61-01-20.01-SG": "Pielęgnacja dekoltu",
  "AU.61-01-18.06": "Makijaż",
  "A.61-01-18.06": "Makijaż",
  "A.61-01-14.01": "Makijaż",
  "AU.62-01-21.01-SG": "Ujędrnianie skóry ud",
  "A.62-01-21.01-SG": "Ujędrnianie skóry ud",
  "A.61-01-16.05": "Zabiegi na twarz z ultradźwiękami",
  "A.61-01-14.05": "Zabiegi na twarz z ultradźwiękami"
};
if(archive.practical.some(r=>!archive.topics[r[3]]))throw Error('Missing topic');
const oldFilter=html.match(/const q=el\('examfilter'\);function filter\(\).*;filter\(\);/);
replaceOnce(oldFilter[0],'');
import { gunzipSync } from 'node:zlib';
const work=readFileSync('practice.js','utf8');
const answers=JSON.parse(readFileSync('answers.json','utf8'));
const packs=readdirSync('.').filter(f=>/^cards-\d+\.gz$/.test(f));
mkdirSync('dist/sheets',{recursive:true});
const ids=new Set();
for(const pack of packs){
  for(const [code,data] of Object.entries(JSON.parse(gunzipSync(readFileSync(pack))))){
    if(ids.has(code)||!archive.practical.some(row=>row[3]===code)||!data.pages.length||!data.keys.length)throw Error(code);
    ids.add(code);
    data.example=answers[code];
    if(!data.example?.sections?.length||data.example.sections.some(s=>!s[1].length))throw Error('Missing example '+code);
    writeFileSync('dist/sheets/'+code+'.js','window.sheetReady('+JSON.stringify(code)+','+JSON.stringify(data)+');');
  }
}
if(ids.size!==archive.practical.length)throw Error('Missing sheets: '+ids.size);
replaceOnce('function jpegPDF(frames){','window.practicePDF=jpegPDF;function jpegPDF(frames){');
replaceOnce(' IX=A}',` for(const r of window.examCatalog.values()){
   if(!r.id.startsWith('ark-'))add(r.type,r.id,r.code,r.label+' '+r.title,r.action);
 }
 IX=A}`);
replaceOnce("let px=txt(s,n=>n.matches('article[id],figure.xphoto'));",
 "let px=id==='pr-cke'||id==='praktyczny'?'':txt(s,n=>n.matches('article[id],figure.xphoto'));");
replaceOnce('build();const{p,l,part}=find(q);words=p;',`const exact=window.exactExam(q);
 if(exact){
   words=null;TB.hidden=true;N.textContent='';
   R.innerHTML='<a class="gs-r" href="#'+exact.id+'"><b>'+esc(exact.code)+'</b><small>'+esc(exact.action)+'</small><span>'+esc(exact.topic)+'</span></a>';
   return;
 }
 build();
 const found=find(q),p=found.p;
 const direct=window.matchExams(q);
 const matched=IX.filter(r=>direct.has(r.id)).map(r=>{
   const info=window.examCatalog.get(r.id);
   return {...r,t:info.code,x:info.label+' · '+info.title,sub:info.action};
 });
 const l=matched.concat(found.l.filter(r=>!direct.has(r.id)&&(!matched.length||!['pr-cke','praktyczny'].includes(r.id))));
 const part=!matched.length&&found.part;words=p;`);
replaceOnce(" if(/^uqc", ` if(id.startsWith('solve-')){window.openPractice(id.slice(6));return}
 if(id.startsWith('written-')){window.openWritten(id.slice(8));return}
 if(/^uqc`);
replaceOnce("const sug=l.length>400?", "const sug=matched.length||l.length>400?");
replaceOnce("T=setTimeout(draw,120)", "if(window.exactExam(Q.value))draw();else T=setTimeout(draw,120)");
replaceOnce('jump();setTimeout(()=>light(id,ws),260)',"jump();if(!id.startsWith('ark-'))setTimeout(()=>light(id,ws),260)");
replaceOnce('</body>', '<script>'+work+'</script></body>');
const anchor='function inScope(id){';
replaceOnce(anchor,'('+install.toString()+')('+JSON.stringify(archive)+');\n'+anchor);
replaceOnce("if(!stand)s.push('<a href=\"#ark-","if(!stand&&by('ark-'+id))s.push('<a href=\"#ark-");
replaceOnce('</head>', '<style>'+readFileSync('exams.css','utf8')+readFileSync('practice.css','utf8')+'</style></head>');
mkdirSync('dist',{recursive:true});
writeFileSync('dist/index.html',html);

function install({practical:archive,written,topics}){
  const searchText=v=>v.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();
  const read=id=>JSON.parse(by(id).textContent);
  const meta=read('uqmeta');
  for(const [id,code] of Object.entries(written)){
    meta[id].t=code+' · '+meta[id].t.split(' ').slice(1).reverse().join(' ');
  }
  by('uqmeta').textContent=JSON.stringify(meta);
  const group=id=>id.includes('-')?meta[id].t.split('-')[0]:'FRK.04';
  const options=ids=>ids.map(id=>'<option value="'+esc(id)+'">'+esc(meta[id].t)+'</option>').join('');
  const groups=['FRK.04','AU.61','AU.62','A.61','A.62'];
  const ids=Object.keys(meta);
  root.querySelector('.uqhead').insertAdjacentHTML('afterend',
    '<div class="exBox"><label>Znajdź arkusz<input id="exSearch" type="search" placeholder="Kod lub sesja"></label><label>Cały arkusz pisemny<select id="exPick">'+
    groups.map(g=>'<optgroup label="'+g+'">'+options(ids.filter(id=>group(id)===g))+'</optgroup>').join('')+
    '</select></label><button id="exOpen">Rozwiąż arkusz</button><small id="exNote"></small></div>');
  const picker=by('exPick');
  const note=id=>({
    pis40:'Przykład CKE. Klucz opracowany do nauki.',
    pis26:'Informator CKE. Zestaw 26 zadań z odpowiedziami.',
    frkproba:'Autorski egzamin próbny. Klucz autorski.'
  })[id]||'Starsza kwalifikacja. Odpowiedzi według klucza danej sesji.';
  const refresh=()=>{
    by('exNote').textContent=note(picker.value)+' Do wyboru '+ids.length+' zestawy, w tym '+ids.filter(id=>id.includes('-')).length+' starszych arkuszy.';
  };
  picker.onchange=refresh;
  refresh();
  by('exSearch').oninput=e=>{
    const hit=window.exactExam(e.target.value);
    by('exOpen').textContent=hit?.type==='p'?'Wypełnij arkusz praktyczny':'Rozwiąż arkusz';
    picker.parentElement.hidden=hit?.type==='p';
    if(hit?.type==='p'){
      by('exNote').textContent=hit.code+' · '+hit.topic;
      by('exOpen').disabled=false;
      return;
    }
    const found=window.matchExams(e.target.value);
    const list=ids.filter(id=>found.has('written-'+id));
    picker.innerHTML=groups.map(g=>{const part=list.filter(id=>group(id)===g);return part.length?'<optgroup label="'+g+'">'+options(part)+'</optgroup>':''}).join('');
    by('exOpen').disabled=!list.length;
    if(list.length)refresh();
    else by('exNote').textContent='Brak arkusza pisemnego. Sprawdź kod lub wybierz zakładkę Arkusze dla części praktycznej.';
  };
  const list=by('sheetlist'),field=by('examfilter'),buckets=new Map();
  const addSheet=(topic,item)=>{
    if(!topic)throw Error('Missing topic for '+item.code);
    if(!buckets.has(topic))buckets.set(topic,[]);
    buckets.get(topic).push(item);
  };
  const shared='AU.61-01-24.06-SG';
  for(const row of list.querySelectorAll('.pc-row')){
    const id=row.querySelector('button').dataset.pcPdf;
    const label=row.querySelector('span').textContent;
    const code=label.match(/(?:FRK\.04|AU\.61)-[\d.]+-[\d.]+-[A-Z]+/)?.[0]||label.split(' · ')[0];
    addSheet(topics[id],{code,label,title:row.querySelector('strong').textContent,row});
  }
  window.practiceIndex=archive;
  for(const entry of archive){
    const [,date,,code]=entry,topic=topics[code];
    entry[4]=topic;
    if(code===shared)continue;
    const row=document.createElement('div');
    row.className='pc-row';
    row.innerHTML='<a href="#solve-'+esc(code)+'" data-solve="'+esc(code)+'"><span>'+esc(date)+'</span><strong>Wypełnij arkusz</strong></a>';
    addSheet(topic,{code,label:date,title:topic,row});
  }
  by('praktyczny').querySelector('.pc-head p').textContent='Każdy temat występuje raz. Wybierz kod z listy pod tematem, a następnie otwórz arkusz. Możesz też wyszukać go po kodzie lub sesji.';
  const normalize=v=>searchText(v).replace(/ł/g,'l').replace(/cel+ulit/g,'cellulit');
  const compact=v=>normalize(v).replace(/[^a-z0-9]/g,'');
  const catalog=window.examCatalog=new Map();
  for(const [topic,items] of buckets){
    for(const item of items){
      item.id=item.row.querySelector('a').hash.slice(1);
      catalog.set(item.id,{...item,topic,type:'p',action:'Wypełnij arkusz praktyczny'});
    }
  }
  for(const id of ids){
    const ref='written-'+id;
    catalog.set(ref,{id:ref,code:written[id]||meta[id].t,label:meta[id].t,title:'Egzamin pisemny',topic:group(id),type:'q',action:'Rozwiąż arkusz pisemny'});
  }
  function matchesExam(q,{code,title,topic,label,type}){
    const query=normalize(q).replace(/[–—−]/g,'-').trim();
    const clean=compact(query),key=compact(code);
    if(!query)return true;
    if(/^(?:au?6[12]|frk04)(?:01|x)\d*(?:sg|sd|ag)?$/.test(clean))return key.startsWith(clean);
    const text=normalize([code,title,topic,label,key,type==='p'?'praktyczny':'pisemny'].join(' '));
    return query.split(/\s+/).every(w=>text.includes(w)||w==='arkusz'||(compact(w).length>=3&&key.includes(compact(w))));
  }
  const exactCodes=new Map([...catalog.values()].filter(r=>/^(A|AU|FRK)\.\d+-/.test(r.code)).map(r=>[compact(r.code),r]));
  window.exactExam=q=>exactCodes.get(compact(q));
  window.matchExams=q=>{
    const exact=window.exactExam(q);
    return exact?new Set([exact.id]):new Set([...catalog.values()].filter(r=>matchesExam(q,r)).map(r=>r.id));
  };
  const launch=r=>{
    if(r.type==='q')return window.openWritten(r.id.slice(8));
    if(r.id.startsWith('solve-'))return window.openPractice(r.code);
    const link=document.createElement('a');
    link.href='#'+r.id;list.append(link);link.click();link.remove();
  };
  for(const input of [field,by('exSearch')]){
    input.addEventListener('keydown',e=>{
      const hit=window.exactExam(input.value);
      if(e.key==='Enter'&&hit){e.preventDefault();launch(hit)}
    });
  }
  const total=[...buckets.values()].flat().length;
  list.replaceChildren();
  function filterTopics(){
    const found=window.matchExams(field.value);
    let count=0;
    for(const [topic,items] of buckets){
      const matches=items.filter(item=>found.has(item.id));
      const block=items.block;
      block.hidden=!matches.length;
      if(!matches.length)continue;
      count+=matches.length;
      const select=block.querySelector('select'),prior=select.value;
      select.replaceChildren(...matches.map(({code})=>new Option(code,code,false,code===prior)));
      select.disabled=matches.length===1;
      block.querySelector('small').textContent=matches.length===1?'1 arkusz':'Arkusze: '+matches.length;
      select.onchange=()=>{
        const item=matches.find(m=>m.code===select.value);
        const row=item.row;
        if(!row.dataset.ready){
          const span=row.querySelector('span');
          span.textContent=item.label.split(' · ').filter(v=>v!==item.code).join(' · ');
          if(item.title!==topic){
            span.textContent+=' · '+item.title;
            row.querySelector('strong').textContent='Wypełnij arkusz';
          }
          if(item.code===shared){
            const alt=document.createElement('a');
            alt.href='#solve-'+shared;alt.dataset.solve=shared;alt.textContent='Wersja archiwalna';
            row.append(alt);
          }
          row.dataset.ready='1';
        }
        block.lastElementChild.replaceChildren(row);
      };
      select.onchange();
    }
    by('sheetscount').textContent=count+' z '+total+' arkuszy';
    by('pc-empty').hidden=!!count;
  }
  for(const [topic,items] of buckets){
    const block=items.block=document.createElement('div');
    block.className='examTopic';
    block.innerHTML='<label><strong>'+esc(topic)+'</strong><small></small><select aria-label="Wybierz arkusz · '+esc(topic)+'"></select></label><div></div>';
    list.append(block);
  }
  const files=by('praktyczny').querySelector('.pc-guide a[href="#pr-cke"]');
  files.querySelector('b').textContent='Pobierz pliki PDF z CKE';
  files.querySelector('span').textContent='Arkusze i klucze do wydruku';
  const footer=document.createElement('section');footer.className='pc-guide';by('praktyczny').append(footer);
  const links=document.createElement('div');
  links.className='lk';links.append(files);footer.append(links);
  field.addEventListener('input',filterTopics);
  by('pc-clear').onclick=()=>{field.value='';filterTopics();field.focus()};
  filterTopics();
  const dlg=document.createElement('dialog');
  dlg.id='exDialog';
  dlg.setAttribute('aria-labelledby','exTitle');
  document.body.append(dlg);
  let id,qs,key,answers,done;
  const saveAttempt=()=>{
    try{localStorage.setItem(key,JSON.stringify({answers,done}))}
    catch{dlg.querySelector('output').textContent='Próba nie została zapisana na urządzeniu.'}
  };
  by('exOpen').onclick=()=>{
    const hit=window.exactExam(by('exSearch').value);
    if(hit)launch(hit);else window.openWritten(picker.value);
  };
  window.openWritten=selected=>{
    if(!loaded)run();
    id=selected;
    qs=T[id].q;
    key='frk04-sheet-v1:'+id;
    let prev;
    try{prev=JSON.parse(localStorage.getItem(key))}catch{}
    answers=prev?.answers||{};
    done=!!prev?.done;
    render();
    dlg.showModal();
    dlg.scrollTop=0;
  };
  const requested=window.exactExam(new URLSearchParams(location.search).get('arkusz')||'');
  if(requested)window.addEventListener('load',()=>launch(requested),{once:true});
  function render(){
    const x=meta[id],score=qs.filter(q=>answers[q.n]===q.key).length;
    dlg.innerHTML='<header><b id="exTitle">'+esc(x.t)+'</b><button data-close>Zamknij</button></header>'+
      '<p>'+note(id)+' Odpowiedzi zapisują się oddzielnie od nauki pojedynczych pytań.</p><output></output>'+
      (done?'<h2 tabindex="-1">Wynik '+score+' / '+qs.length+' · '+Math.round(100*score/qs.length)+'%</h2>'+
      '<button data-reset>Nowa próba</button> '+(x.k?'<a target="_blank" rel="noopener" href="'+esc(x.k)+'">Klucz PDF</a>':''):'')+
      (x.u?' <a target="_blank" rel="noopener" href="'+esc(x.u)+'">Źródło</a>':'')+
      qs.map(q=>{
        const a=answers[q.n];
        return '<fieldset><legend>'+q.n+'. '+esc(q.stem)+'</legend>'+media(id,q.n)+
          q.opts.map((op,i)=>{
            const l='ABCD'[i],mark=done?(q.key===l?'good':a===l?'bad':''):'';
            return '<label class="'+mark+'"><input type="radio" name="ans'+q.n+'" value="'+l+'" '+(a===l?'checked ':'')+(done?'disabled':'')+'><span>'+l+'. '+esc(op)+'</span></label>';
          }).join('')+(done?'<p><b>'+(a===q.key?'Dobrze':a?'Błąd · wybrano '+a:'Brak odpowiedzi')+'. Poprawna odpowiedź: '+q.key+'</b></p>'+
            (q.uw?'<p>'+esc(q.uw)+'</p>':'')+'<details><summary>Wyjaśnienia</summary>'+q.exp.map((v,i)=>'<p>'+ 'ABCD'[i]+'. '+esc(v)+'</p>').join('')+'</details>':'')+'</fieldset>';
      }).join('')+'<footer><span aria-live="polite"></span><button '+(done?'data-close>Zamknij':'data-check>Sprawdź arkusz')+'</button></footer>';
    progress();
  }
  function progress(){dlg.querySelector('footer span').textContent='Zaznaczono '+Object.keys(answers).length+' / '+qs.length}
  dlg.onchange=e=>{
    if(done||!e.target.matches('input[type=radio]'))return;
    answers[e.target.name.slice(3)]=e.target.value;
    progress();saveAttempt();
  };
  dlg.onclick=e=>{
    if(e.target.matches('[data-close]'))return dlg.close();
    if(e.target.matches('[data-check]')){
      const left=qs.length-Object.keys(answers).length;
      if(left&&!confirm('Pozostało pytań bez odpowiedzi: '+left+'. Sprawdzić teraz?'))return;
      done=true;
    }else if(e.target.matches('[data-reset]')){
      if(!confirm('Usunąć wynik tej próby i zacząć od początku?'))return;
      answers={};done=false;
    }else return;
    render();saveAttempt();dlg.scrollTop=0;
    dlg.querySelector('h2, [data-close]')?.focus();
  };
}
