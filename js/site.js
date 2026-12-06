/* Header menu and booking popup, taken from index.html */
(function(){
document.querySelectorAll('img.brand').forEach(function(i){
 function f(){var w=document.createElement('span');w.className='wordmark '+i.className;w.innerHTML='<b>H</b><span>HOLDEN<small>HEATING &amp; COOLING</small></span>';i.replaceWith(w)}
 i.onerror=f;if(i.complete&&!i.naturalWidth)f();
});
// Paste your EmailJS keys here (copy them from your old js/booking.js)
var EMAILJS = { publicKey:'', serviceId:'', templateId:'' };

var SERVICES = {
 'Air Conditioner':['Repair','Tune-Up & Maintenance','New Installation','Free Estimate'],
 'Heater - Furnace':['Repair','Tune-Up & Maintenance','New Installation','Free Estimate'],
 'Heat Pump':['Repair','Tune-Up & Maintenance','New Installation','Free Estimate'],
 'Commercial HVAC':['Repair','Maintenance','New Installation','Estimate'],
 'Indoor Air Quality':['Filtration','Air Purification','Assessment']
};
var $ = function(id){return document.getElementById(id)};
var cart = [], category = '', lastFocus, startX = null, step = 1;

function el(tag, cls, text){var e=document.createElement(tag);e.className=cls;e.textContent=text;return e}
function option(text, fn){var b=el('button','opt',text);b.type='button';b.appendChild(el('span','','›'));b.onclick=fn;return b}
function go(n){
 step=n;
 document.querySelectorAll('.step').forEach(function(s){s.classList.toggle('active',+s.dataset.step===n)});
 $('progress').style.width=n*25+'%';$('modal').scrollTop=0;
}
Object.keys(SERVICES).forEach(function(c){
 $('categories').appendChild(option(c,function(){
  category=c;$('serviceList').textContent='';
  SERVICES[c].forEach(function(s){$('serviceList').appendChild(option(s,function(){
   var item=category+': '+s;if(cart.indexOf(item)<0)cart.push(item);drawCart();go(3);
  }))});
  go(2);
 }));
});
function drawCart(){
 $('cart').textContent='';
 cart.forEach(function(item,i){
  var row=el('div','chip',item),b=el('button','','×');b.type='button';b.setAttribute('aria-label','Remove '+item);
  b.onclick=function(){cart.splice(i,1);drawCart();if(!cart.length)go(1)};
  row.appendChild(b);$('cart').appendChild(row);
 });
}
function open(){lastFocus=document.activeElement;$('overlay').classList.add('open');document.body.style.overflow='hidden';go(cart.length?3:1);$('close').focus()}
function close(){
 $('overlay').classList.remove('open');document.body.style.overflow='';
 if(step===4){cart=[];$('form').reset();$('thumbs').textContent='';drawCart()}
 if(lastFocus)lastFocus.focus();
}
document.querySelectorAll('[data-book]').forEach(function(b){b.addEventListener('click',open)});
document.querySelectorAll('[data-go]').forEach(function(b){b.addEventListener('click',function(){go(+b.dataset.go)})});
$('close').onclick=$('done').onclick=close;
$('overlay').addEventListener('click',function(e){if(e.target===this)close()});
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&$('overlay').classList.contains('open'))close()});
$('modal').addEventListener('touchstart',function(e){startX=e.touches[0].clientX},{passive:true});
$('modal').addEventListener('touchend',function(e){if(step===4&&startX!==null&&e.changedTouches[0].clientX-startX>80)close()});

$('photos').addEventListener('change',function(){
 $('thumbs').textContent='';
 Array.from(this.files).forEach(function(f){var i=new Image();i.alt=f.name;i.onload=function(){URL.revokeObjectURL(i.src)};i.src=URL.createObjectURL(f);$('thumbs').appendChild(i)});
});

function finish(title,text){$('doneTitle').textContent=title;$('doneText').textContent=text;go(4)}
$('form').addEventListener('submit',function(e){
 e.preventDefault();$('error').textContent='';
 var data={};new FormData(this).forEach(function(v,k){data[k]=v});
 data.services=cart.join(', ');
 var photoNote=$('photos').files.length?' Please text your photos to 971-677-0201.':'';
 if(window.emailjs&&EMAILJS.publicKey&&EMAILJS.serviceId&&EMAILJS.templateId){
  $('submit').disabled=true;
  emailjs.send(EMAILJS.serviceId,EMAILJS.templateId,data,{publicKey:EMAILJS.publicKey})
   .then(function(){finish('Request sent!',"We'll contact you to confirm your appointment."+photoNote)})
   .catch(function(){$('error').textContent='Your request did not send. Please try again or call 971-677-0201.'})
   .finally(function(){$('submit').disabled=false});
 }else{
  var body=Object.keys(data).map(function(k){return k.replace('_',' ')+': '+data[k]}).join('\n');
  location.href='mailto:support@callholden.com?subject='+encodeURIComponent('Service request')+'&body='+encodeURIComponent(body);
  finish('One more step','Press send in your email app to submit the request. If no email opened, call 971-677-0201.'+photoNote);
 }
});

var nav=$('siteNav'),toggle=$('navToggle');
function menu(show){nav.classList.toggle('open',show);toggle.setAttribute('aria-expanded',show);toggle.innerHTML=show?'&times;':'&#9776;'}
toggle.onclick=function(){menu(!nav.classList.contains('open'))};
nav.addEventListener('click',function(e){if(e.target.closest('a,button'))menu(false)});

function hideBadge(){document.querySelectorAll('[data-netlify-badge],.netlify-badge').forEach(function(x){x.style.display='none'})}
hideBadge();setTimeout(hideBadge,1500);
})();
