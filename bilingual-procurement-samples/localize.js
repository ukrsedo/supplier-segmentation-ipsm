(function(){
const native=document.documentElement.lang.startsWith('uk')?'uk':'en';
let language=native;
const dict=DICTIONARIES[native], keys=Object.keys(dict).filter(k=>k.length>=18).sort((a,b)=>b.length-a.length);
const textState=new WeakMap(),attrState=new WeakMap(),inputState=new WeakMap();
function translate(s){
 if(language===native)return s;
 if(Object.hasOwn(dict,s))return dict[s];
 let result=s;
 // Replace complete phrases in dynamic status messages, longest first.
 const exact=keys.find(k=>result.includes(k));
 if(exact)result=result.replaceAll(exact,dict[exact]);
 const fragments=native==='en'?
  [['Selected:','Обрано:'],[' / 4 selected',' / 4 обрано'],[' mapped.',' зіставлено.'],['Wrong. ','Неправильно. '],[' wrong mapping',' помилкових зіставлень'],[' group',' груп'],[' saving',' економії'],['/month','/місяць'],['Reset','Скинути'],['Original source','Першоджерело']]:
  [['Сума ваг:','Total weight:'],['Оцінку змінено. Натисніть «Розрахувати рейтинг».','Rating changed. Select Calculate ranking.'],['Рейтинг розраховано. Після зміни ваг або оцінок натисніть кнопку повторно.','Ranking calculated. Recalculate after changing weights or ratings.'],['Оберіть важливість, залежність і ризики для кожного постачальника, потім натисніть кнопку ще раз.','Select importance, dependence and risk for each supplier, then calculate again.'],['Загалом','Total'],[' бала.',' points.'],[' балів.',' points.'],['Локальна сесія','Local session'],['Група ','Group '],['Скинути','Reset']];
 for(const [a,b] of fragments)if(result.includes(a))result=result.replaceAll(a,b);
 if(native==='uk'&&language==='en')result=result.replace(/(\d),(\d)/g,'$1.$2');
 return result;
}
function translated(s){const m=s.match(/^(\s*)([\s\S]*?)(\s*)$/);return m[1]+translate(m[2])+m[3]}
function scan(){
 const walker=document.createTreeWalker(document.documentElement,NodeFilter.SHOW_TEXT);
 let node;while(node=walker.nextNode()){
  if(!node.parentElement||node.parentElement.closest('script,style,noscript,textarea'))continue;
  let st=textState.get(node);
  if(!st||node.data!==st.last){st={original:node.data,last:node.data};textState.set(node,st)}
  const value=translated(st.original);
  if(node.data!==value)node.data=value;
  st.last=value;
 }
 for(const el of document.querySelectorAll('[aria-label],[placeholder],[title]')){
  let st=attrState.get(el);if(!st){st={};attrState.set(el,st)}
  for(const a of ['aria-label','placeholder','title']){
   if(!el.hasAttribute(a))continue;
   let current=el.getAttribute(a),record=st[a];
   if(!record||current!==record.last)record=st[a]={original:current,last:current};
   let value=translated(record.original);if(current!==value)el.setAttribute(a,value);record.last=value;
  }
 }
 for(const el of document.querySelectorAll('input:not([type=number]):not([type=checkbox]),textarea')){
  let st=inputState.get(el);
  if(!st){st={original:el.defaultValue,last:el.defaultValue};inputState.set(el,st)}
  // Preserve text entered by the student while translating the supplied defaults.
  if(el.value===st.last){
   const value=translated(st.original);
   if(el.value!==value){el.value=value;el.defaultValue=value}
   st.last=value;
  }
 }
 document.documentElement.lang=language;
}
let pending=false;
function schedule(){if(pending)return;pending=true;requestAnimationFrame(()=>{pending=false;scan()})}
new MutationObserver(schedule).observe(document.documentElement,{subtree:true,childList:true,characterData:true});
window.addEventListener('message',e=>{
 if(e.source!==parent||e.data?.type!=='procurement-language'||!['en','uk'].includes(e.data.language))return;
 language=e.data.language;scan();
});
scan();
})();
window.addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey||e.target.closest?.('input,textarea,select,[contenteditable]'))return;
 if(['ArrowLeft','ArrowRight','PageUp','PageDown'].includes(e.key)){
  e.preventDefault();parent.postMessage({type:'procurement-navigation',direction:['ArrowRight','PageDown'].includes(e.key)?1:-1},'*');
 }
});
