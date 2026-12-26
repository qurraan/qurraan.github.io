// Keep the native selection as the player state, with a bilingual picker for the UI.
{
 const trigger=document.createElement('button')
 trigger.className='reciterTrigger'
 trigger.setAttribute('aria-haspopup','dialog')
 trigger.setAttribute('aria-controls','reciterPanel')
 const nativeWrap=chooser.closest('label')
 nativeWrap.after(trigger)
 nativeWrap.hidden=true
 function updateTrigger(){
  trigger.innerHTML='<span class="sound">'+icon('audio-lines')+'</span><span><small>'+t('Reciter')+'</small><strong>'+reciterName()+'</strong></span>'+icon('chevron-down')
 }
 updateTrigger()
 const panel=document.createElement('dialog')
 panel.id='reciterPanel'
 panel.setAttribute('aria-labelledby','readerHeading')
 panel.innerHTML='<div class="scenery"><h2 id="readerHeading">Choose a reciter</h2><button title="Close" aria-label="Close reciter list">'+icon('chevron-down')+'</button></div><label class="filterReaders">'+icon('search')+'<input type="search" autocomplete="off" dir="auto" aria-label="Search reciters" placeholder="Search in English or Arabic"></label><div class="readerOptions"></div>'
 document.body.append(panel)
 const input=panel.querySelector('input'), options=panel.querySelector('.readerOptions')
 function translatePicker(){
  updateTrigger()
  panel.querySelector('h2').textContent=t('Choose a reciter')
  const close=panel.querySelector('button')
  close.setAttribute('aria-label',close.title=t('Close reciter list'))
  input.placeholder=t('Search in English or Arabic')
  input.setAttribute('aria-label',t('Search reciters'))
 }
 translatePicker()
 document.addEventListener('localechange',translatePicker)
 const normalize=clean
 function listReaders(){
  const term=normalize(input.value)
  options.replaceChildren()
  readers.forEach((r,i)=>{
   if(!normalize(r.name+' '+arabicNames[i]).includes(term))return
   const row=document.createElement('button')
   row.className='readerOption'
   row.setAttribute('aria-pressed',String(i===readerId))
   row.innerHTML='<span class="readerMark">'+(i===readerId?icon('audio-lines'):String(i+1).padStart(2,'0'))+'</span><span class="latin">'+r.name+'</span><span lang="ar" dir="rtl">'+arabicNames[i]+'</span><span class="selectedMark">'+(i===readerId?icon('check'):'')+'</span>'
   row.onclick=()=>{
    if(i!==readerId){
     chooser.value=i
     chooser.dispatchEvent(new Event('change'))
     updateTrigger()
    }
    panel.close()
   }
   options.append(row)
  })
  if(!options.children.length)options.textContent=t('No matching reciters.')
  options.scrollTop=0
 }
 trigger.onclick=()=>{
  input.value=''
  listReaders()
  panel.showModal()
  panel.querySelector('[aria-pressed=true]').scrollIntoView({block:'nearest'})
 }
 panel.querySelector('.scenery button').onclick=()=>panel.close()
 panel.onclick=e=>{
  const b=panel.getBoundingClientRect()
  if(e.target===panel&&(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom))panel.close()
 }
 panel.onkeydown=e=>{
  const items=[...options.querySelectorAll('button')]
  if(!items.length)return
  if(e.key==='Enter'&&e.target===input){e.preventDefault();items[0].click()}
  if(e.key!=='ArrowDown'&&e.key!=='ArrowUp')return
  e.preventDefault()
  const next=items.indexOf(e.target)+(e.key==='ArrowDown'?1:-1)
  if(next<0)input.focus()
  else items[Math.min(next,items.length-1)].focus()
 }
 input.oninput=listReaders
}
