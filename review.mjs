// Patch only model values, preserving field IDs, saved attempts and the marking criteria.
export function reviseModels(papers){
 for(const id of [74,75,76,77,78,79]) papers.e212AG.fields.find(t=>t.i===id).l=["Czynność","Technika wykonania","Czas"][(id-74)%3];
 edit("e252SG",81,"Napinam skórę","Zakładam rękawiczki. Napinam skórę");
 function field(code,id){
  const item=papers[code].fields.find(x=>x.i===id);
  if(!item) throw Error(code+' field '+id);
  return item;
 }
 function edit(code,id,from,to){
  const item=field(code,id);
  if(!item.v.includes(from))throw Error(code+' '+id+' '+from);
  item.v=item.v.replaceAll(from,to);
 }
 function omit(code,id,why){
  const item=field(code,id);
  if(item.s!=='neu'||item.v!=='X')throw Error('Check criteria '+code);
  item.v='';item.w=why;
 }
 omit('inf',60,'W tym wariancie klient leży na brzuchu. Odzież przy pasie osłaniam ręcznikiem papierowym. Peniuar nie jest używany.');
 omit('e221SG',28,'Ten wariant kończy się kremem normalizującym na twarz, szyję i dekolt. Nie pobieram niewykorzystanego żelu pod oczy. To pozycja niepunktowana osobno.');
 field('e232SG',48).w='W tym wariancie peniuarem osłaniam odzież, pozostawiając podudzia odkryte. Klucz nie wymaga konkretnie peniuaru.';
 edit('e241SG',71,'Z miski nakładam','Ze szklanej miski nakładam');
 for(const code of ['e212AG','e212SG','e222SD']){
  for(const item of papers[code].fields){
   if(item.k==='t')item.v=item.v.replace(/wodą i chustą( kosmetyczną)?/g,'płatkami zwilżonymi wodą');
  }
 }
 for(const code of ['e212AG','e212SG']){
  edit(code,72,'przemywam skórę, oglądam','przemywam skórę, osuszam ją chusteczką i oglądam');
  edit(code,75,'Nakładam peeling','Pędzlem nakładam peeling');
 }
 edit('e221SG',65,'zmywam go wodą płatkami','zmywam go płatkami');
 edit('e221SG',65,'dekolt. Oceniam','dekolt. Osuszam skórę chusteczką. Oceniam');
 edit('e222SD',67,'tonizuję skórę.','tonizuję skórę, osuszam jednorazowym ręcznikiem.');
 edit('e231SD',67,'antybakteryjnym. Pod','antybakteryjnym. Osuszam skórę. Pod');
 edit('e231SG',63,'B5. Oglądam','B5. Osuszam skórę. Oglądam');
 edit('e232SD',64,'liftingującym. W świetle','liftingującym i osuszam skórę. W świetle');
 for(const code of ['e252SG','e252AG'])edit(code,79,'kompleksem nawilżającym.','kompleksem nawilżającym i osuszam skórę.');
 edit('inf',91,'preparatem z łopianem.','preparatem z łopianem i osuszam plecy.');
 for(const code of ['e242SD','e251SD']){
  edit(code,80,'Chronię odzież','Na fotel zakładam pokrowiec. Chronię odzież');
  edit(code,82,'3. Ochrona i farbowanie rzęs.','3. Ochrona i farbowanie rzęs. Zakładam rękawiczki.');
  edit(code,82,'czystymi wilgotnymi płatkami','osobnymi płatkami zwilżonymi solą fizjologiczną');
 }
 for(const code of ['e222SG','sample','e242SG']){
  const id=code==='e242SG'?76:68;
  edit(code,id,'Wmasowuję krem regenerujący','Czystą plastikową szpatułką pobieram porcję kremu. Wmasowuję dłońmi krem regenerujący');
 }
}

// Scope school examples to each task. A lesson is not a list of mandatory exam items.
export function studyMap(topics){
 const material={
  'Cellulit':'cellulit oklady',
  'Depilacja woskiem':'przeciwwskazania bhp',
  'Cera tłusta i trądzikowa':'pr-temat-2-7 zj-tradzik zj-surowce',
  'Manicure i stylizacja paznokci':'pr-temat-1-1 bhp',
  'Pielęgnacja dłoni':'pr-temat-1-1 zj-surowce',
  'Pedicure i pielęgnacja stóp':'stopy bhp',
  'Brwi i rzęsy':'pr-temat-4 typy-urody',
  'Pielęgnacja biustu':'biust pr-temat-3-1',
  'Przebarwienia':'pr-temat-2-5 pr-temat-3-2 zj-skora',
  'Cera sucha i odwodniona':'pr-temat-2-1 pr-temat-2-2 zj-przenikanie',
  'Mikrodermabrazja':'pr-temat-2-5 zj-skora',
  'Cera naczyniowa i rumień':'zabieg-cera zj-surowce',
  'Pielęgnacja pleców':'plecy-cialo zj-tradzik',
  'Skóra palacza':'pr-temat-2-4 pr-temat-3-1 pr-temat-3-2',
  'Pielęgnacja okolic oczu':'pr-temat-7 okolica-oczu',
  'Cera dojrzała i utrata jędrności':'pr-temat-3-1 pr-temat-3-2 pr-temat-3-6',
  'Pielęgnacja dekoltu':'pr-temat-2-3 zj-surowce',
  'Makijaż':'rodzaje-makijazu typy-urody',
  'Ujędrnianie skóry ud':'oklady zj-skora',
  'Zabiegi na twarz z ultradźwiękami':'pr-temat-2-4 zj-przenikanie'
 };
 const cases=[
  [/^AU?\.61-01-(21\.06|24\.01)/,'pr-temat-2-8 pr-temat-2-9 pr-temat-3-3','Klientka ma pełny makijaż i alergię na aloes. Wybierz preparaty bez aloesu. Maskę z lipą pobierz szpatułką, a kaolin rozrób w gumowej miseczce. Zapisz osobno rozpulchnienie, oczyszczanie i postępowanie po nim.'],
  [/^AU?\.61-01-19\.01/,'pr-temat-3-4 pr-temat-2-9 pr-temat-2-4','Klientka jest bez makijażu. Zacznij od żelu i toniku z szałwią i D-pantenolem. Wskaż, kiedy używasz maski borowinowej, peloty i głowicy do sonoforezy.'],
  [/^AU?\.61-01-21\.01/,'pr-temat-2-1','Makijaż dzienny uwzględnij w demakijażu. Odróżnij lampę lupę do diagnozy od lampy Sollux do naświetlania. Wymień ochronę oczu.'],
  [/^AU?\.61-01-22\.01/,'pr-temat-2-2','Opis nie podaje makijażu. Nie dopisuj tuszu ani pomadki. Ultradźwięków używasz do kawitacji, serum jest do aplikacji manualnej.'],
  [/^AU?\.61-01-24\.06|^au61$/,'pr-temat-2-1','U Joanny uwzględnij pełny makijaż. Rozdziel płyn do kawitacji, preparat do masażu i serum do aplikacji manualnej.'],
  [/^A\.61-01-15\.05/,'pr-temat-2-4','W tym kluczu diagnoza następuje bezpośrednio po demakijażu. Zachowaj tę kolejność, nawet jeśli w ogólnym schemacie z zajęć wcześniej występuje tonizacja.'],
  [/^A\.61-01-17\.06/,'pr-temat-5 pr-temat-2-6','To eksfoliacja kwasem migdałowym. W tym zadaniu uwzględnij ochronę ust, neutralizator i jego zmycie oraz SPF. Nie dopisuj oczyszczania manualnego.'],
  [/^A\.61-01-(23\.06|16\.08)|^e222SD$/,'pr-temat-6','Rozróżnij jonoforezę i sonoforezę. Przy jonach wapnia wskaż anodę, podkłady i kontrolę odczuć. Czas odczytaj z właściwego arkusza.'],
  [/^A\.61-01-(14\.08|13\.10)/,'pr-temat-6','Biegun dobierz do jonu w konkretnym preparacie. Nie przepisuj go z zadania z inną ampułką.'],
  [/^e212(SG|AG)$|^A\.61-01-18\.01/,'pr-temat-3-5 pr-temat-7','Maska gipsowa wymaga warstwy ochronnej i wilgotnej gazy. Wskaż kolejność zabezpieczeń, rozrobienie maski i sposób zdjęcia.'],
  [/^e221SG$/,'pr-temat-2-4 pr-temat-3-2','Uwzględnij twarz, szyję i dekolt. Sprawdź preparat do sonoterapii, sposób prowadzenia głowicy i czas pracy. Wzór kończy się kremem normalizującym.'],
  [/^e261SG$/,'pr-temat-2-4 pr-temat-3-2','Sprawdź alergię na azuleny. Rozróżnij serum przeznaczone do ultradźwięków i maskę alginatową. Podaj preparat pod oczy oraz krem z filtrem.'],
  [/^e232SD$/,'pr-temat-3-5','Oddziel krem do masażu, warstwę ochronną pod gips i preparat końcowy. Dostosuj obszar do polecenia.'],
  [/^e241SG$/,'pr-temat-2-4','Rozróżnij serum, żel do ultradźwięków i maskę błotną. Szklana miska ma tu zastosowanie, bo z niej pobierasz maskę.'],
  [/^e262SG$/,'','W tym zadaniu sprawdź sposób prowadzenia bańki i zastosowanie kremu do masażu. Nie przenoś sprzętu z zadania o ultradźwiękach.'],
  [/^e232SG$/,'','Podudzia i wosk miękki. Wymień paski, kierunek nakładania i usuwania oraz sposób usunięcia resztek wosku.'],
  [/^e262SD$/,'','Pachy i wosk twardy. Oceń kierunek wzrostu włosów dla każdego fragmentu. Nie przenoś pasków z depilacji woskiem miękkim.'],
  [/^inf$|^A\.61-01-16\.05/,'pr-temat-2-8 pr-temat-2-9','Rozróżnij rozpulchnienie, oczyszczenie, antyseptykę i darsonwalizację. Każdy z tych etapów ma inny cel.']
 ];
 return Object.fromEntries(Object.entries(topics).map(([id,title])=>{
  if(!material[title])throw Error('Missing course topic '+title);
  const [,extra='',note='']=cases.find(([re])=>re.test(id))||[];
  const sources=[...new Set((extra+' '+material[title]+' pr-temat-1-2 pr-temat-1-5').trim().split(/ +/))];
  return [id,{note,sources}];
 }));
}

// Match the question itself, never the answer key.
export function writtenSources(text){
 const routes=[
 [/langerhans|nask[oó]r|keratynocyt|melanocyt|warstw. (skór|rogow)|skór. właściw/i,'zj-skora'],
 [/przenikan|penetracj|barier. (nask|skór)|resorpcj/i,'zj-przenikanie'],
 [/trądzik|zaskórnik|łojotok/i,'zj-tradzik'],
 [/kolczystokomórkow/i,'zj-rak'],
 [/układ|mięśni|naczy[nń] (chłon|krwion)|limfatycz/i,'zj-uklady'],
 [/surow|składnik|substancj|emulg|humekt|emolient|konserwan|olejk|parafin|ekstrakt/i,'zj-surowce'],
 [/jonofore|galwaniz|prąd. stał|prądem stał/i,'pr-temat-6'],
 [/sonofore|ultradźwięk|kawitac/i,'pr-temat-2-4'],
 [/darson|arsonwal|oczyszczani. (manual|skór|twarz)|pelot/i,'pr-temat-2-9'],
 [/rozpulch|wapozon/i,'pr-temat-2-8'],
 [/mikroderm/i,'pr-temat-2-5'],
 [/eksfoliac|kwasami|peeling. chemiczn/i,'pr-temat-5'],
 [/peeling|złuszcza/i,'pr-temat-2-3'],
 [/demakija/i,'pr-temat-2-1'],
 [/henn|farbowani. (brwi|rzęs)|regulacj. brwi/i,'pr-temat-4'],
 [/mask. (gips|termomodel)/i,'pr-temat-3-5'],
 [/mask. (alg|algin)/i,'pr-temat-3-2'],
 [/typ. urody|kolorystyczn/i,'typy-urody'],
 [/makijaż|korektor/i,'rodzaje-makijazu'],
 [/cellulit/i,'cellulit'],[/biust|piersi/i,'biust'],[/pedicur|st[oó]p|pięt[ayę]/i,'stopy'],
 [/dezynfek|steryliz|odpad|pierwszej pomocy|higien/i,'bhp'],
 [/przeciwwskaz/i,'przeciwwskazania'],[/wywiad|stanowisk|gabinet kosmetyczn/i,'przygotowanie'],
 [/oblicz|stężeni|koszt/i,'obliczenia'],[/skład|inci|etykie/i,'kosmetyk']
 ];
 return routes.filter(([re])=>re.test(text)).slice(0,3).map(([,id])=>id);
}
