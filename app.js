const $=id=>document.getElementById(id),num=String,dirs=['North','Northeast','East','Southeast','South','Southwest','West','Northwest'],fmt=n=>tr(dirs[Math.round(n/45)%8])
document.querySelectorAll('dialog').forEach(d=>d.insertAdjacentHTML('beforeend','<button aria-label="Close" class="close" onclick="this.parentElement.close()"><i data-i="X"></i></button>'))
function svg([tag,attrs,kids=[]]){let e=document.createElementNS('http://www.w3.org/2000/svg',tag);for(let a in attrs)e.setAttribute(a,attrs[a]);kids.forEach(k=>e.append(svg(k)));return e}
document.querySelectorAll('i').forEach(i=>i.append(svg(icons[i.dataset.i])))
const labels=[],atts=[]
const walk=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT)
while(walk.nextNode()){
 const n=walk.currentNode,k=n.nodeValue.trim()
 if(words[k]&&!n.parentElement.closest('option'))labels.push([n,k])
}
for(const el of document.querySelectorAll('[placeholder],[aria-label]'))for(const a of ['placeholder','aria-label'])if(el.hasAttribute(a))atts.push([el,a,el.getAttribute(a)])
let cityKey='Kolkata',unwrapped=0,geoFix=null,toastTimer,mode='example',report=null
const norm=a=>(a%360+360)%360,delta=(a,b)=>norm(a-b+180)-180
function setHeading(n){unwrapped+=delta(n,unwrapped);heading=norm(n)}
let x=22.5726,y=88.3639,heading=0,clock=false,offset=330,t=new Date(),active=false,received=0
function local(d){return new Date(+d+offset*60000).toISOString().slice(0,16)}
t=new Date(Date.parse(local(t).slice(0,10)+'T15:30Z')-offset*60000)
function statusMsg(s){$('note').textContent=tr(s)}
function alertUser(s){
 s=tr(s);statusMsg(s)
 const out=$('journey').open?$('planMsg'):$('direction').open?$('dirNote'):$('toast')
 out.textContent=s;out.hidden=false
 if(out===$('toast')){clearTimeout(toastTimer);toastTimer=setTimeout(()=>out.hidden=true,5000)}
}
function showGuide(back=false){
 const {a,alt}=window.light,side=Math.sin(a),night=alt<=0,straight=Math.abs(side)<.15
 const left=side<0,angle=straight?(Math.cos(a)>0?0:180):left?-90:90
 const result=window.decision||$('result').textContent
 $('quick').classList.toggle('bothLit',result==='Sun on both sides')
 const paired=result==='Sit on the left'||result==='Sit on the right'
 $('choice').textContent=paired?(back?'Shade':result.replace('on the ','')):result==='Sun on both sides'?'Both lit':'Either side'
 $('quick').style.setProperty('--from',(angle+(back?180:0))+'deg')
 $('quick').classList.toggle('reverse',!straight&&left===back)
 $('quick').classList.toggle('noSeat',!paired)
 $('quick').classList.toggle('dark',night)
 $('quick').classList.toggle('behind',back)
 $('quick').classList.toggle('axial',straight)
 $('sunSide').textContent=night?'No sun':back?'Sun':straight?'Sun '+(Math.cos(a)>0?'ahead':'behind'):'Sun '+(left?'left':'right')
 for(const id of ['sunSide','choice'])$(id).textContent=tr($(id).textContent)
}
function translateResult(){
 window.decision=$('result').textContent
 showGuide($('quick').classList.contains('behind'))
 for(const id of ['why','result'])$(id).textContent=tr($(id).textContent)
}
function update(){
$('city').textContent=tr(cityKey)
if(clock)t=new Date()
let p=SunCalc.getPosition(t,x,y),az=(p.azimuth*180/Math.PI+540)%360,alt=p.altitude*180/Math.PI,r=(az-heading+360)%360,a=r*Math.PI/180,side=Math.sin(a),night=alt<=0,straight=Math.abs(side)<.15
window.light={a,alt,heading,mode}
sunTime("sync")
$('sunSide').textContent=night?'No direct sun':straight?'Sun '+(Math.cos(a)>0?'ahead':'behind'):'Sun on the '+(side>0?'right':'left')
$('tripLabel').textContent=($('note').dataset.changed?'':tr('Example')+' · ')+$('city').textContent+' · '+(clock?tr('Now'):local(t).slice(11,16))
$('solar').textContent=night?tr('Below horizon'):fmt(az)
$('result').textContent=night?'Either side':straight?'Either side':side>0?'Sit on the left':'Sit on the right'
$('why').textContent=night?'The sun is below the horizon.':straight?'The sun is almost directly '+(Math.cos(a)>0?'ahead.':'behind you.'):'Sunlight falls on the '+(side>0?'right':'left')+' windows.'
window.dispatchEvent(new Event('light-update'));translateResult()
$('bearing').textContent=fmt(heading)
let [date,time]=local(t).split('T'),h=+time.slice(0,2)
$('when').textContent=(clock?tr('Now')+' · ':date!=local(new Date()).slice(0,10)?date.slice(5).split('-').reverse().join('/')+' · ':'')+(h%12||12)+time.slice(2)+(h>=12?' PM':' AM')
$('summary').textContent='Travelling '+dirs[Math.round(heading/45)%8].toLowerCase()
$('sky').style.filter=night?'brightness(.29) saturate(.55) hue-rotate(25deg)':alt<12?'sepia(.26) saturate(1.32)':'none'
$('sun').style.top=Math.max(17,33-alt*.38)+'%'
$('needle').style.transform='rotate('+unwrapped+'deg)'
$('degrees').textContent=Math.round(heading)%360+'°'
$('rose').querySelector('span').style.transform='rotate('+az+'deg)'
$('rose').querySelector('span').hidden=night
$('sun').hidden=night
$('sun').style.left=(50+side*32)+'%'
$('sun').style.transform='translateX(-50%)'
$('sun').style.setProperty('--ray',side*47+'deg')
document.querySelector('main').classList.toggle('night',night)
if(!$('timeBox').open)$('moment').value=local(t)
$('zone').textContent=tr('Date and time')+' (UTC'+(offset>=0?'+':'−')+Math.floor(Math.abs(offset)/60)+':'+String(Math.abs(offset)%60).padStart(2,'0')+')'
}
function locate(name,u,v,z){report=null;$('report').hidden=true;let old=local(t);x=u;y=v;offset=z;t=new Date(Date.parse(old+'Z')-offset*60000);cityKey=name;$('place').close();update();message();}
function message(){$('note').dataset.changed='yes';update();statusMsg((clock?tr('Live time'):tr('Selected time'))+' • '+(active?tr('Point the top of your phone forward'):tr('Left and right assume you face forward')))}
function choices(id,obj,cb){Object.entries(obj).forEach(([k,v])=>{let b=document.createElement('button');b.textContent=tr(k);labels.push([b.firstChild,k]);b.onclick=()=>cb(k,v);$(id).append(b)})}
choices('cities',{'Kolkata':[22.57,88.36,330],'Dhaka':[23.81,90.41,360],'Siliguri':[26.73,88.43,330],'Chattogram':[22.36,91.78,360],'Delhi':[28.61,77.21,330],'Mumbai':[19.08,72.88,330]},(k,v)=>locate(k,...v))
$('coordinates').onsubmit=e=>{e.preventDefault();locate('Custom',+$('lat').value,+$('lon').value,-new Date().getTimezoneOffset())}
$('now').onclick=()=>{clock=true;update();message()}
$('schedule').onsubmit=e=>{e.preventDefault();clock=false;t=new Date(Date.parse($('moment').value+'Z')-offset*60000);$('timeBox').close();update();message()}
function preview(v){$('range').value=Math.round(v)%360;$('angle').textContent=fmt(v)+' '+Math.round(v)+'°'}
choices('points',Object.fromEntries(dirs.map((d,i)=>[d,i*45])),(_,v)=>preview(v))
$('range').oninput=e=>preview(+e.target.value)
document.querySelector('[onclick="direction.showModal()"]').onclick=()=>{preview(heading);$('direction').showModal()}
$('setDir').onclick=()=>{stopCompass();mode='manual';setHeading(+$('range').value);$('direction').close();update();message()}
$('dawn').onclick=()=>{
let noon=new Date(Date.parse($('moment').value.slice(0,10)+'T12:00Z')-offset*60000)
let rise=SunCalc.getTimes(noon,x,y).sunrise
if(!Number.isFinite(+rise)){statusMsg('No sunrise on this date.');$('timeBox').close();return}
$('moment').value=local(new Date(+rise+15*60000))
$('schedule').requestSubmit();window.scrollTo(0,0)
}


function sunTime(key){
 const noon=Date.parse(local(t).slice(0,10)+'T12:00Z')-offset*60000
 const times=SunCalc.getTimes(new Date(noon),x,y)
 const base=noon-43200000
 if(!Number.isFinite(+times.sunrise)||!Number.isFinite(+times.sunset)){
 $('hours').min=0;$('hours').max=1439
 }else{
 $('hours').min=Math.max(0,Math.floor((times.sunrise-base)/60000))
 $('hours').max=Math.min(1439,Math.ceil((times.sunset-base)/60000))
 }
 if(key==='sync'){
 const h=$('hours'),bar=$('daybar')
 h.value=Math.round((t-base)/60000)
 const pct=100*(h.value-h.min)/Math.max(1,h.max-h.min)
 bar.style.setProperty('--pct',pct+'%')
 bar.style.setProperty('--spin',pct*2+'deg')
 bar.style.setProperty('--lift',Math.sin(Math.PI*pct/100)*14+'px')
 bar.style.setProperty('--day',Math.sin(Math.PI*pct/100))
 bar.classList.toggle('late',pct>50)
 h.setAttribute('aria-valuetext',local(t).slice(11,16))
 return
 }
 clock=false
 if(key==='range')t=new Date(base+60000*Number($('hours').value))
 else{
 if(!Number.isFinite(+times[key])){alertUser('No sunrise on this date.');return}
 t=new Date(+times[key]+(key==='sunrise'?1:-1)*1000*60*20)
 }
 update()

}
$('hours').oninput=()=>sunTime('range')
$('rise').onclick=()=>sunTime('sunrise')
$('setSun').onclick=()=>sunTime('sunset')
$('dial').onclick=()=>$('bearing').click()
$('tripLabel').onclick=()=>$('when').click()
$('hours').onpointerdown=()=> $('daybar').classList.add('sliding')
for(let name of ['pointerup','pointercancel','lostpointercapture'])$('hours').addEventListener(name,()=>$('daybar').classList.remove('sliding'))
let compassWatch,compassSession=0,hasHeading=false,prevTime=0
function compassUI(){
 for(const key of ['sensor','sensor2','prefCompass','startCompass'])$(key).lastChild.textContent=tr(active?'Stop compass':'Use compass')
 $('dial').classList.toggle('tracking',active&&hasHeading)
}
function stopCompass(){
 active=false;hasHeading=false;clearTimeout(orient.timer);compassSession++;clearTimeout(compassWatch);compassUI()
 if(mode==='compass')mode='manual'
}
function failCompass(reason){
 stopCompass();preview(heading)
 if(!document.querySelector('dialog[open]'))$('direction').showModal()
 alertUser(reason)
}
function orient(e){
 if(!active||document.hidden)return
 let n=Number.isFinite(e.webkitCompassHeading)&&e.webkitCompassHeading>=0?e.webkitCompassHeading:
 (e.absolute===true||e.type==='deviceorientationabsolute')&&Number.isFinite(e.alpha)?360-e.alpha:null
 if(n==null)return
 const now=performance.now()
 if(hasHeading&&now-prevTime<70){
 clearTimeout(orient.timer)
 orient.timer=setTimeout(()=>orient(e),75)
 return
 }
 clearTimeout(orient.timer)
 prevTime=now
 n=norm(n+(screen.orientation?.angle??window.orientation??0))
 const diff=delta(n,heading)
 if(hasHeading&&Math.abs(diff)<.7)return
 setHeading(n)
 if(!hasHeading){hasHeading=true;clearTimeout(compassWatch);compassUI();mode='compass';alertUser('Point the top of your phone forward')}
 update()
}
for(const key of ['deviceorientationabsolute','deviceorientation'])window.addEventListener(key,orient)
async function startCompass(){
 if(active){stopCompass();message();return}
 const token=++compassSession
 const D=window.DeviceOrientationEvent
 if(!window.isSecureContext||!D)return failCompass('Compass unavailable. Choose your heading.')
 try{
  if(typeof D.requestPermission==='function'){
  let permission
  try{permission=await D.requestPermission(true)}catch(e){if(!(e instanceof TypeError))throw e;permission=await D.requestPermission()}
  if(permission!=='granted')return failCompass('Allow motion access in browser settings.')
  }
 }catch{return failCompass('Allow motion access in browser settings.')}
 if(token!==compassSession)return
 active=true;compassUI();$('direction').close();$('preferences').close();$('journey').close()
 alertUser('Point the top of your phone forward')
 compassWatch=setTimeout(()=>{if(active&&!hasHeading)failCompass('Compass unavailable. Choose your heading.')},6500)
}
for(const key of ['sensor','sensor2','prefCompass','startCompass'])$(key).onclick=startCompass
let geoId=0
async function getFix(forPlan){
 const token=++geoId
 alertUser('Finding location…')
 const ask=high=>new Promise((resolve,reject)=>navigator.geolocation.getCurrentPosition(resolve,reject,{enableHighAccuracy:high,maximumAge:high?0:60000,timeout:high?12000:8000}))
 try{
 if(!window.isSecureContext||!navigator.geolocation)throw {code:1}
 const {coords:c}=await ask(true).catch(e=>e.code===1?Promise.reject(e):ask(false))
 if(token!==geoId)return
 geoFix={name:'My location',lat:c.latitude,lon:c.longitude,tz:-new Date().getTimezoneOffset()}
 const msg=tr('Accuracy')+' ±'+Math.ceil(c.accuracy)+' m'
 if(forPlan){setStop('origin',geoFix);alertUser(msg);return}
 clock=true
 report=null;$('report').hidden=true
 locate(geoFix.name,geoFix.lat,geoFix.lon,geoFix.tz)
 if(!active){
  preview(heading);$('direction').showModal()
 }
 alertUser(msg+' · '+tr('My location'))
 }catch(e){if(token===geoId)alertUser(e.code===1?'Location blocked. Allow location in browser and phone settings.':'No GPS fix. Try outdoors or enter your city.')}
}
$('geo').onclick=$('live').onclick=()=>getFix(false)
$('here').onclick=()=>getFix(true)
const places=[
 ['Kolkata',22.5726,88.3639,330,'Calcutta'],['Howrah',22.59,88.31,330,'হাওড়া','हावड़ा'],['Delhi',28.61,77.21,330,'New Delhi'],['Mumbai',19.08,72.88,330,'Bombay'],['Siliguri',26.73,88.43,330],['Dhaka',23.81,90.41,360],['Chattogram',22.36,91.78,360,'Chittagong'],['Durgapur',23.52,87.31,330,'দুর্গাপুর'],['Asansol',23.68,86.98,330,'আসানসোল'],['Bardhaman',23.23,87.86,330,'Burdwan','বর্ধমান'],['Digha',21.63,87.51,330,'দিঘা','দীঘা'],['Darjeeling',27.04,88.26,330,'দার্জিলিং'],['Puri',19.81,85.83,330,'পুরী'],['Kharagpur',22.35,87.23,330,'খড়গপুর'],['Bengaluru',12.97,77.59,330,'Bangalore'],['Chennai',13.08,80.27,330],['Hyderabad',17.385,78.49,330],['Patna',25.59,85.14,330],['Bhubaneswar',20.29,85.82,330],['New Jalpaiguri',26.68,88.44,330,'NJP'],['Pune',18.52,73.86,330],['Jaipur',26.91,75.79,330],['Varanasi',25.32,82.97,330],['Barasat',22.72,88.48,330],['Malda',25.01,88.14,330]
].map(([name,lat,lon,tz,...aliases])=>({name,lat,lon,tz,aliases:[name,...aliases,...Object.values(words[name]||{})].map(v=>v.toLowerCase())}))
const stops={}, matches=$('matches')
let queryVersion=0, searchTimer, pendingSearch, activeStop, highlighted=-1
function clearChoices(){
 queryVersion++;clearTimeout(searchTimer);pendingSearch?.abort()
 if(activeStop){
  $(activeStop).setAttribute('aria-expanded','false')
  $(activeStop).removeAttribute('aria-activedescendant')
 }
 activeStop=null;highlighted=-1
 matches.replaceChildren();$('planMsg').textContent=''
}
function setStop(k,v){clearChoices();stops[k]=v;$(k).value=tr(v.name)}
function suggestions(k,list,status=''){
 activeStop=k;highlighted=-1
 $(k).removeAttribute('aria-activedescendant')
 $(k).setAttribute('aria-expanded',String(!!list.length))
 $(k).closest('.cityField').append(matches)
 matches.replaceChildren()
 for(const item of list.slice(0,6)){
  const btn=document.createElement('button')
  btn.id='cityOption'+matches.childElementCount
  btn.type='button';btn.tabIndex=-1;btn.setAttribute('role','option')
  btn.textContent=tr(item.name)
  btn.onmousedown=e=>e.preventDefault()
  btn.onclick=()=>setStop(k,item)
  matches.append(btn)
 }
 if(status){const msg=document.createElement('small');msg.textContent=tr(status);matches.append(msg)}
 matches.scrollTop=0
}
async function searchCities(name){
 const controller=pendingSearch=new AbortController()
 const timeout=setTimeout(()=>controller.abort(),8500)
 try{
  const resp=await fetch('https://geocoding-api.open-meteo.com/v1/search?count=8&language='+lang+'&name='+encodeURIComponent(name),{signal:controller.signal})
  if(!resp.ok)throw Error()
  return ((await resp.json()).results||[]).map(p=>({name:[p.name,p.admin1,p.country_code].filter(Boolean).join(', '),lat:p.latitude,lon:p.longitude,zone:p.timezone}))
 }finally{clearTimeout(timeout)}
}
function autocomplete(k){
 clearChoices()
 const name=$(k).value.trim().toLowerCase(), version=queryVersion
 if(!name||stops[k])return
 const local=places.filter(p=>p.aliases.some(a=>a.startsWith(name)))
 suggestions(k,local,!local.length&&name.length>=3?'Searching…':'')
 if(name.length<3)return
 searchTimer=setTimeout(async()=>{
  try{
   const remote=await searchCities(name)
   if(version!==queryVersion||highlighted>=0)return
   const all=[...local]
   for(const p of remote)if(!all.some(q=>Math.abs(q.lat-p.lat)<.05&&Math.abs(q.lon-p.lon)<.05&&q.name.split(',')[0].toLowerCase()===p.name.split(',')[0].toLowerCase()))all.push(p)
   suggestions(k,all,all.length?'':'No places found. Try another name.')
  }catch{
   if(version===queryVersion&&!local.length)suggestions(k,[],'Try another city name or check your connection.')
  }
 },280)
}
for(const k of ['origin','dest']){
 const input=$(k)
 input.oninput=e=>{
  if(k==='origin')geoId++
  delete stops[k]
  if(e.isComposing)clearChoices();else autocomplete(k)
 }
 input.oncompositionend=()=>autocomplete(k)
 input.onfocus=()=>{if(!$('submitTrip').disabled)autocomplete(k)}
 input.onclick=()=>{if(!activeStop&&!$('submitTrip').disabled)autocomplete(k)}
 input.onkeydown=e=>{
  if(activeStop!==k||e.isComposing)return
  const options=matches.querySelectorAll('button')
  if(e.key==='Escape'){e.preventDefault();clearChoices();return}
  if(!options.length)return
  if(e.key==='Enter'&&highlighted>=0){e.preventDefault();options[highlighted].click();return}
  if(!['ArrowDown','ArrowUp'].includes(e.key))return
  e.preventDefault()
  highlighted=e.key==='ArrowDown'?(highlighted+1)%options.length:(highlighted<=0?options.length:highlighted)-1
  options.forEach((o,i)=>o.setAttribute('aria-selected',String(i===highlighted)))
  input.setAttribute('aria-activedescendant',options[highlighted].id)
  options[highlighted].scrollIntoView({block:'nearest'})
 }
}
function dismissCities(e){
 if(activeStop&&!matches.contains(e.target)&&e.target!==$(activeStop))clearChoices()
}
$('journey').addEventListener('pointerdown',dismissCities)
$('journey').addEventListener('focusin',dismissCities)
$('swap').onclick=()=>{clearChoices();[stops.origin,stops.dest]=[stops.dest,stops.origin];[$('origin').value,$('dest').value]=[$('dest').value,$('origin').value]}
async function find(k){
 if(stops[k])return stops[k]
 const name=$(k).value.trim(),version=queryVersion
 const localPlace=places.find(p=>p.aliases.includes(name.toLowerCase()))
 if(localPlace)return stops[k]=localPlace
 if(!name||name.length<2)throw Error()
 const list=await searchCities(name)
 if(version!==queryVersion)return null
 if(!list.length)throw Error()
 if(list.length===1)return stops[k]=list[0]
 suggestions(k,list);$('planMsg').textContent=tr('Choose a city');return null
}
function utcOffset(p,time){
 if(Number.isFinite(p.tz))return p.tz
 if(!p.zone)return -new Date(time).getTimezoneOffset()
 const stamp=new Intl.DateTimeFormat('sv-SE',{timeZone:p.zone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(time)
 return Math.round((Date.parse(stamp.replace(' ','T')+'Z')-time)/60000)
}
const rad=Math.PI/180
function directionOf(p,q){
 const d=(q.lon-p.lon)*rad,u=p.lat*rad,v=q.lat*rad
 return norm(Math.atan2(Math.sin(d)*Math.cos(v),Math.cos(u)*Math.sin(v)-Math.sin(u)*Math.cos(v)*Math.cos(d))/rad)
}
function estimate(p,q,start,hours){
 const n=Math.max(60,Math.ceil(hours*12)),dl=delta(q.lon,p.lon)
 let left=0,right=0
 for(let i=0;i<n;i++){
 const f=(i+.5)/n,at={lat:p.lat+f*(q.lat-p.lat),lon:p.lon+f*dl}
 const sun=SunCalc.getPosition(new Date(start+f*hours*3600000),at.lat,at.lon)
 if(sun.altitude<=0)continue
 const cross=Math.sin(sun.azimuth+Math.PI-directionOf(at,q)*rad)
 if(Math.abs(cross)<.1)continue
 if(cross>0)right++;else left++
 }
 return {p,q,left:Math.round(left*60*hours/n),right:Math.round(right*60*hours/n)}
}
function showReport(){
 if(!report)return
 const {p,q,left,right}=report
 const title=tr(left===right?'Either side':left<right?'Sit on the left':'Sit on the right')
 for(let k of ['report','tripSummary']){
 const el=$(k);el.hidden=false;el.replaceChildren()
 for(const [tag,text] of [['small',tr('Direct trip')+' · '+tr(p.name)+' → '+tr(q.name)],['strong',title],['div',tr('Left')+' '+left+' · '+tr('Right')+' '+right+' '+tr('min of sun')],['small',tr('Approximate daylight exposure')]]){
  let node=document.createElement(tag);node.textContent=text;el.append(node)
 }
 }
}
$('plan').onsubmit=async e=>{
 e.preventDefault();clearChoices();const version=queryVersion;$('submitTrip').disabled=true;$('planMsg').textContent=tr('Searching…')
 try{
 const p=await find('origin');if(!p)return
 const q=await find('dest');if(!q)return
 if(p.lat===q.lat&&p.lon===q.lon){$('planMsg').textContent=tr('Choose two different places.');return}
 if(!$('journey').open)return
 const wall=Date.parse($('departure').value+'Z')
 let z=utcOffset(p,wall);z=utcOffset(p,wall-z*60000)
 report=estimate(p,q,wall-z*60000,+$('duration').value)
 stopCompass();mode='route';clock=false;offset=z;t=new Date(wall-z*60000)
 x=p.lat;y=p.lon;cityKey=p.name;setHeading(directionOf(p,q));message()
 showReport();$('plan').hidden=true;$('tripDone').hidden=false
 }catch{if(version===queryVersion)$('planMsg').textContent=tr('Try another city name or check your connection.')}
 finally{$('submitTrip').disabled=false}
}
function openJourney(){
 clearChoices();$('tripDone').hidden=true;$('plan').hidden=false
 if(!$('departure').value)$('departure').value=new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,16)
 $('journey').showModal()
}
$('journey').onclose=()=>{clearChoices();geoId++}
function openSettings(){$('preferences').showModal()}
function translate(l){
 lang=l;try{localStorage.setItem('sunLang',l)}catch{}
 document.documentElement.lang=l
 for(let [n,key] of labels)n.nodeValue=tr(key)+(key==='Developed and maintained by'?' ':'')
 for(let [el,k,v] of atts)el.setAttribute(k,tr(v))
 $('language').value=$('helpLanguage').value=l
 $('langBtn').lastChild.textContent={en:'English',hi:'हिन्दी',bn:'বাংলা'}[l]
 for(const k of ['origin','dest'])if(stops[k])$(k).value=tr(stops[k].name)
 clearChoices();compassUI();update();showReport();preview(heading)
 $('note').textContent=tr('Choose your location, time and direction.')
}
$('language').onchange=$('helpLanguage').onchange=e=>translate(e.target.value)
$('langBtn').onclick=openSettings
translate(lang);openJourney()
setInterval(()=>{if(clock&&!document.hidden)update()},15000)
