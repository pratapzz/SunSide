const $=id=>document.getElementById(id),num=String,dirs=['North','Northeast','East','Southeast','South','Southwest','West','Northwest'],fmt=n=>dirs[Math.round(n/45)%8]
document.querySelectorAll('dialog').forEach(d=>d.insertAdjacentHTML('beforeend','<button aria-label="Close" class="close" onclick="this.parentElement.close()"><i data-i="X"></i></button>'))
function svg([tag,attrs,kids=[]]){let e=document.createElementNS('http://www.w3.org/2000/svg',tag);for(let a in attrs)e.setAttribute(a,attrs[a]);kids.forEach(k=>e.append(svg(k)));return e}
document.querySelectorAll('i').forEach(i=>i.append(svg(icons[i.dataset.i])))
let x=22.5726,y=88.3639,heading=0,clock=false,offset=330,t=new Date(),active=false,received=0
function local(d){return new Date(+d+offset*60000).toISOString().slice(0,16)}
t=new Date(Date.parse(local(t).slice(0,10)+'T15:30Z')-offset*60000)
function statusMsg(s){$('note').textContent=s}
function showGuide(back=false){
 const {a,alt}=window.light,side=Math.sin(a),night=alt<=0,straight=Math.abs(side)<.15
 const left=side<0,angle=straight?(Math.cos(a)>0?0:180):left?-90:90
 const result=$('result').textContent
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
}
function update(){
if(clock)t=new Date()
let p=SunCalc.getPosition(t,x,y),az=(p.azimuth*180/Math.PI+540)%360,alt=p.altitude*180/Math.PI,r=(az-heading+360)%360,a=r*Math.PI/180,side=Math.sin(a),night=alt<=0,straight=Math.abs(side)<.15
window.light={a,alt}
sunTime("sync")
$('sunSide').textContent=night?'No direct sun':straight?'Sun '+(Math.cos(a)>0?'ahead':'behind'):'Sun on the '+(side>0?'right':'left')
$('tripLabel').textContent=($('note').dataset.changed?'':'Example · ')+$('city').textContent+' · '+(clock?'Now':local(t).slice(11,16))
$('solar').textContent=night?'Below horizon':fmt(az)
$('result').textContent=night?'Either side':straight?'Either side':side>0?'Sit on the left':'Sit on the right'
$('why').textContent=night?'The sun is below the horizon.':straight?'The sun is almost directly '+(Math.cos(a)>0?'ahead.':'behind you.'):'Sunlight falls on the '+(side>0?'right':'left')+' windows.'
window.dispatchEvent(new Event('light-update'));showGuide($('quick').classList.contains('behind'))
$('bearing').textContent=fmt(heading)
let [date,time]=local(t).split('T'),h=+time.slice(0,2)
$('when').textContent=(clock?'Now · ':date!=local(new Date()).slice(0,10)?date.slice(5).split('-').reverse().join('/')+' · ':'')+(h%12||12)+time.slice(2)+(h>=12?' PM':' AM')
$('summary').textContent='Travelling '+dirs[Math.round(heading/45)%8].toLowerCase()
$('sky').style.filter=night?'brightness(.29) saturate(.55) hue-rotate(25deg)':alt<12?'sepia(.26) saturate(1.32)':'none'
$('sun').style.top=Math.max(17,33-alt*.38)+'%'
$('rose').style.transform='rotate('+(-heading)+'deg)'
$('rose').style.setProperty('--rev',heading+'deg')
$('rose').querySelector('span').style.transform='rotate('+az+'deg)'
$('rose').querySelector('span').hidden=night
$('sun').hidden=night
$('sun').style.left=(50+side*32)+'%'
$('sun').style.transform='translateX(-50%)'
$('sun').style.setProperty('--ray',side*47+'deg')
document.querySelector('main').classList.toggle('night',night)
if(!$('timeBox').open)$('moment').value=local(t)
$('zone').textContent='Date and time (UTC'+(offset>=0?'+':'−')+Math.floor(Math.abs(offset)/60)+':'+String(Math.abs(offset)%60).padStart(2,'0')+')'
}
function locate(name,u,v,z){let old=local(t);x=u;y=v;offset=z;t=new Date(Date.parse(old+'Z')-offset*60000);$('city').textContent=name;$('place').close();update();message();if(clock&&!active){preview(heading);$('direction').showModal()}}
function message(){$('note').dataset.changed='yes';update();statusMsg((clock?'Live time':'Selected time')+' • '+(active?'Point the top of your phone forward':'Left and right assume you face forward'))}
function choices(id,obj,cb){Object.entries(obj).forEach(([k,v])=>{let b=document.createElement('button');b.textContent=k;b.onclick=()=>cb(k,v);$(id).append(b)})}
choices('cities',{'Kolkata':[22.57,88.36,330],'Dhaka':[23.81,90.41,360],'Siliguri':[26.73,88.43,330],'Chattogram':[22.36,91.78,360],'Delhi':[28.61,77.21,330],'Mumbai':[19.08,72.88,330]},(k,v)=>locate(k,...v))
$('coordinates').insertAdjacentHTML('afterbegin','<p>Or enter coordinates using your device time zone</p>')
$('coordinates').onsubmit=e=>{e.preventDefault();locate('Custom',+$('lat').value,+$('lon').value,-new Date().getTimezoneOffset())}
$('geo').onclick=()=>{statusMsg('Finding location…');let fail=()=>{statusMsg('Location unavailable. Choose a place.');$('place').showModal()};if(!navigator.geolocation)return fail();navigator.geolocation.getCurrentPosition(({coords:c})=>{clock=true;locate('My location',c.latitude,c.longitude,-new Date().getTimezoneOffset())},fail,{enableHighAccuracy:true,maximumAge:0,timeout:15000})}
$('now').onclick=()=>{clock=true;update();message()}
$('schedule').onsubmit=e=>{e.preventDefault();clock=false;t=new Date(Date.parse($('moment').value+'Z')-offset*60000);$('timeBox').close();update();message()}
function preview(v){$('range').value=Math.round(v)%360;$('angle').textContent=fmt(v)+' '+Math.round(v)+'°'}
choices('points',Object.fromEntries(dirs.map((d,i)=>[d,i*45])),(_,v)=>preview(v))
$('range').oninput=e=>preview(+e.target.value)
document.querySelector('[onclick="direction.showModal()"]').onclick=()=>{preview(heading);$('direction').showModal()}
$('setDir').onclick=()=>{stopCompass();heading=+$('range').value;$('direction').close();update();message()}
function stopCompass(){active=false;$('sensor').lastChild.textContent='Use compass';message()}
function orient(e){if(!active)return;let n=e.webkitCompassHeading??(e.absolute&&e.alpha!=null?360-e.alpha:null);if(!Number.isFinite(n))return;received=Date.now();heading=(n+360)%360;update()}
for(let k of ['deviceorientationabsolute','deviceorientation'])window.addEventListener(k,orient)
$('sensor').onclick=async()=>{if(active)return stopCompass();try{if(typeof DeviceOrientationEvent==='undefined'||(DeviceOrientationEvent.requestPermission&&await DeviceOrientationEvent.requestPermission(true)!=='granted'))throw Error();active=true;received=Date.now();$('sensor').lastChild.textContent='Stop compass';message()}catch{fallback()}}
function fallback(){stopCompass();statusMsg('Compass unavailable. Choose your heading.');preview(heading);if(!document.querySelector('dialog[open]'))$('direction').showModal()}
setInterval(()=>{if(active&&Date.now()-received>4500)fallback();if(clock)update()},1000)
update()

$('dawn').onclick=()=>{
let noon=new Date(Date.parse($('moment').value.slice(0,10)+'T12:00Z')-offset*60000)
let rise=SunCalc.getTimes(noon,x,y).sunrise
if(!Number.isFinite(+rise)){statusMsg('No sunrise on this date.');$('timeBox').close();return}
$('moment').value=local(new Date(+rise+15*60000))
$('schedule').requestSubmit();window.scrollTo(0,0)
}

$('live').onclick=()=>{$('geo').click();$('scroll').click()}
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
 h.setAttribute('aria-valuetext',local(t).slice(11,16))
 return
 }
 clock=false
 if(key==='range')t=new Date(base+60000*Number($('hours').value))
 else{
 if(!Number.isFinite(+times[key])){statusMsg('No '+key+' on this date.');return}
 t=new Date(+times[key]+(key==='sunrise'?1:-1)*1000*60*20)
 }
 update()

}
$('hours').oninput=()=>sunTime('range')
$('rise').onclick=()=>sunTime('sunrise')
$('setSun').onclick=()=>sunTime('sunset')
sunTime('sync')

$('dial').onclick=()=>$('bearing').click()
$('tripLabel').onclick=()=>$('when').click()
$('hours').onpointerdown=()=> $('daybar').classList.add('sliding')
for(let name of ['pointerup','pointercancel','lostpointercapture'])$('hours').addEventListener(name,()=>$('daybar').classList.remove('sliding'))
