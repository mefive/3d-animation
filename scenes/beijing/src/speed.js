// 手动倍速独立于巡游进度及播放倍速。F 可在常速和最近一次选定的倍速间切换。
export function speedMenu(nav,button,menu){
 const input=menu.querySelector('input')
 const value=button.querySelector('span')
 const presets=menu.querySelectorAll('[data-multiple]')
 const minus=menu.querySelector('[data-step="-1"]')
 const plus=menu.querySelector('[data-step="1"]')
 const min=Number(input.min),max=Number(input.max)
 let previous=nav.multiple
 function set(n,editing=false){
  if(!Number.isFinite(n))return
  nav.multiple=Math.max(min,Math.min(max,Math.round(n*1000)/1000))
  const x=nav.multiple
  if(x!==1)previous=x
  if(!editing)input.value=x
  value.textContent=x+'×'
  button.title='移动速度 '+value.textContent
  button.setAttribute('aria-label',button.title)
  menu.querySelector('output').textContent=Number(nav.moveSpeed.toFixed(2))+' 米/秒'
  for(const b of presets)b.setAttribute('aria-pressed',Number(b.dataset.multiple)===x)
  minus.disabled=x===min
  plus.disabled=x===max
 }
 function close(){
  if(menu.hidden)return
  input.blur()
  menu.hidden=true
  button.setAttribute('aria-expanded','false')
 }
 button.onclick=()=>{
  if(!menu.hidden)return close()
  document.getElementById('panel').hidden=true
  menu.hidden=false
  button.setAttribute('aria-expanded','true')
 }
 for(const b of presets)b.onclick=()=>set(Number(b.dataset.multiple))
 for(const b of [minus,plus])b.onclick=()=>{
  const sign=Number(b.dataset.step)
  const x=nav.multiple
  const delta=(sign>0?x:x-.001)
  set(x+sign*(delta<1 ? .125 : delta<8 ? .25 : 1))
 }
 input.oninput=()=>{
  if(input.validity.valid&&input.value!=='')set(input.valueAsNumber,true)
 }
 input.onblur=()=>set(Number.isFinite(input.valueAsNumber)?input.valueAsNumber:nav.multiple)
 input.onkeydown=e=>{
  if(e.key==='Enter'){e.preventDefault();input.blur()}
 }
 document.addEventListener('pointerdown',e=>{
  if(!button.contains(e.target)&&!menu.contains(e.target))close()
 },true)
 set(nav.multiple)
 return {close,toggle:()=>set(nav.multiple===1?previous:1),scale:factor=>set(nav.multiple*factor)}
}
