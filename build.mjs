// Build the standalone page, keeping the large original and progress keys intact.
import { readFileSync, mkdirSync, writeFileSync, readdirSync } from 'node:fs';
let html = readFileSync('index.html','utf8');
function replaceOnce(anchor, value) {
  if (html.indexOf(anchor)<0 || html.indexOf(anchor)!==html.lastIndexOf(anchor))
    throw Error('Unexpected page structure: '+anchor);
  html=html.replace(anchor,()=>value);
}
const archive=JSON.parse(readFileSync('archive.json','utf8'));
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
replaceOnce(' IX=A}'," for(const r of window.practiceIndex)add('p','solve-'+r[3],r[3],r[1]+' '+r[0]+' '+r[3].replace(/[^a-z0-9]/gi,''),'Wypełnij arkusz praktyczny'); IX=A}");
replaceOnce(" if(/^uqc", " if(id.startsWith('solve-')){window.openPractice(id.slice(6));return}\n if(/^uqc");
replaceOnce('</body>', '<script>'+work+'</script></body>');
const anchor='function inScope(id){';
replaceOnce(anchor,'('+install.toString()+')('+JSON.stringify(archive)+');\n'+anchor);
replaceOnce("if(!stand)s.push('<a href=\"#ark-","if(!stand&&by('ark-'+id))s.push('<a href=\"#ark-");
replaceOnce('</head>', '<style>'+readFileSync('exams.css','utf8')+readFileSync('practice.css','utf8')+'</style></head>');
mkdirSync('dist',{recursive:true});
writeFileSync('dist/index.html',html);

function install({practical:archive,written}){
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
    const words=searchText(e.target.value).split(/\s+/);
    const list=ids.filter(id=>words.every(w=>searchText(meta[id].t+(written[id]?'':' FRK.04')).includes(w)));
    picker.innerHTML=groups.map(g=>{const part=list.filter(id=>group(id)===g);return part.length?'<optgroup label="'+g+'">'+options(part)+'</optgroup>':''}).join('');
    by('exOpen').disabled=!list.length;
    if(list.length)refresh();
    else by('exNote').textContent='Brak arkusza pisemnego. Sprawdź kod lub wybierz zakładkę Arkusze dla części praktycznej.';
  };
  by('praktyczny').querySelector('.pc-filter').insertAdjacentHTML('afterend',
    '<details class="exArchive" id="exArchive"><summary>Starsze kwalifikacje · archiwum sesji ('+archive.length+')</summary>'+
    '<p>Wybierz kod, aby wypełnić arkusz w aplikacji. Zapis na tym urządzeniu. Do wczytania arkusza potrzebny jest internet.</p>'+
    groups.slice(1).map(g=>{
      const rows=archive.filter(a=>a[0]===g);
      return '<details><summary>'+g+' ('+rows.length+')</summary><div>'+rows.map(([,date,url,code])=>
        '<a href="#solve-'+esc(code)+'" data-solve="'+esc(code)+'">'+'<b>'+esc(code)+'</b><br>'+esc(date)+' · Wypełnij</a>').join('')+'</div></details>';
    }).join('')+'</details>');
  window.practiceIndex=archive;
  const panel=by('exArchive');
  function filterArchive(){
    const term=searchText(by('examfilter').value);
    const words=term.split(/\s+/);
    let count=0;
    for(const section of panel.querySelectorAll('details')){
      let hits=0;
      for(const a of section.querySelectorAll('a')){
        a.hidden=!words.every(w=>searchText(a.textContent+' '+a.dataset.solve.replace(/[^a-z0-9]/gi,'')).includes(w));
        if(!a.hidden)hits++;
      }
      section.querySelector('summary').textContent=section.querySelector('summary').textContent.split(' ')[0]+' ('+hits+')';
      section.hidden=!hits;
      section.open=!!term&&!!hits;
      count+=hits;
    }
    panel.hidden=!count;
    panel.open=!!term&&!!count;
    panel.querySelector('summary').textContent='Starsze arkusze praktyczne ('+count+')';
    if(term&&count){
      by('pc-empty').hidden=true;
      by('sheetscount').textContent+= ' + '+count+' w archiwum';
    }
  }
  by('examfilter').addEventListener('input',filterArchive);
  by('pc-clear').addEventListener('click',filterArchive);
  filterArchive();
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
    if(!loaded)run();
    id=picker.value;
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
