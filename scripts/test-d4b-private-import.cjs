'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'../demos/d4b-quiz'),read=f=>fs.readFileSync(path.join(root,f),'utf8'),js=read('quiz.js');
for(const f of ['index.html','innovation-flashcards.html','dtr-lecturer-flashcards.html','dtr-revision.html']){
 const content=read(f);
 assert.doesNotMatch(content,/<input\b[^>]*\btype\s*=\s*['"]file['"]/i,f+' exposes file input');
 assert.doesNotMatch(content,/id="importFile"|id="officialImport"|import JSON file/i,f+' exposes import UI');
}
assert.doesNotMatch(js,/officialImport|exportOfficialTemplate|clearOfficial|importStatus/, 'Old import callbacks remain');
const cardPage=read('dtr-lecturer-flashcards.html');
assert.equal(JSON.parse(cardPage.match(/const CARDS = (\[[^\n]+\]);/)[1]).length,72);
assert.equal(JSON.parse(cardPage.match(/const QUIZ = (\[[^\n]+\]);/)[1]).length,34);
const item={id:'official-aib-w5-example-001',module:'AIB',week:5,topic:'Oversight',stem:'What is one responsibility of effective AI oversight?',choices:['Review and intervene','Ignore decisions','Disable audits','Discard evidence'],correct:0,explanation:'An effective reviewer can examine and intervene.',source:'AIB course quiz W5',origin:'official-moodle',verification:'key-pending'};
const store=new Map([['d4b-private-moodle-quiz-v1',JSON.stringify([item])],['d4b-evidence-quiz-progress-v1',JSON.stringify({historic:{attempts:3,correct:2,due:0}})]]),elements=new Map(),opened=[];
function get(id){if(elements.has(id))return elements.get(id);const x={id,value:id==='source'?'moodle':'all',textContent:'',disabled:false,children:[],options:[],style:{},handlers:{},classList:{add(){},remove(){},toggle(){}},addEventListener(event,fn){this.handlers[event]=fn},replaceChildren(...children){this.children=children},setAttribute(){},scrollIntoView(){}};if(id==='source'){x.options=['moodle','cram','practice','full','mock-A','mock-B','mock-C'].map(value=>({value,remove(){x.options=x.options.filter(o=>o!==this)}}));x.add=o=>{o.remove=()=>{x.options=x.options.filter(v=>v!==o)};x.options.push(o)}}elements.set(id,x);return x}
const env={window:{addEventListener(){},open(...args){opened.push(args)},D4B_QUESTIONS:[],D4B_CURRICULUM:{GEN:['One'],AIB:['One','Two','Three','Four','Five'],INN:['One'],DTR:['One']}},document:{getElementById:get,addEventListener(){}},localStorage:{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,String(v)),removeItem:k=>store.delete(k)},Option:function(label,value){return{label,value}},console,Date,Math,JSON,Set,Map,Number,String,Array,confirm:()=>true};
vm.runInNewContext(js,env,{filename:'quiz.js'});
assert.equal(get('bank').textContent,1,'Old saved questions missing');
assert.equal(JSON.parse(store.get('d4b-evidence-quiz-progress-v1')).historic.attempts,3);
assert.equal(get('officialImport').handlers.change,undefined);
get('module').value='DTR';get('module').handlers.change();
assert.ok(get('source').options.some(o=>o.value==='revision-DTR-LECTURER'));
assert.equal(get('source').options.filter(o=>o.value.startsWith('revision-DTR')).length,1,'Only one DTR revision option allowed');
assert.ok(!get('source').options.some(o=>o.value==='revision-DTR'),'Independent cram should not compete in dropdown');
get('source').value='revision-DTR-LECTURER';get('source').handlers.change();
assert.equal(opened[0][0],'./dtr-lecturer-flashcards.html');
get('module').value='INN';get('module').handlers.change();
assert.ok(get('source').options.some(o=>o.value==='revision-INN'));
console.log('PASS: no upload controls, 72 lecturer flashcards, 34 self-check questions, progress retained, navigation intact.');
