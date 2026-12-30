const $=id=>document.getElementById(id);
const screens=['welcomeScreen','tutorialScreen','mainApp'];
function showScreen(id){screens.forEach(s=>$(s).hidden=s!==id);}
const tutorialSteps=[
 {eyebrow:'YOUR CHATS',title:'השיחות שלך',desc:'כאן נמצאות השיחות עם אנשי הקשר שהוספת. אפשר לפתוח שיחה מתוך הרשימה.',callout:'רשימת השיחות שלך',nav:'שיחות'},
 {eyebrow:'PERSONAL STATUS',title:'הסטטוסים האישיים',desc:'כאן אפשר לפרסם סטטוס אישי. הוא נפרד לחלוטין מהמרחבים המשותפים.',callout:'הסטטוסים האישיים',nav:'סטטוסים'},
 {eyebrow:'SHARED STATUS',title:'מרחבים משותפים',desc:'יוצרים מרחב ומזמינים עד שלושה אנשים נוספים. כל משתתף יכול לפרסם תמונה או סרטון קצר, וכל פרסום מציג מי העלה אותו.',callout:'כאן יוצרים מרחב משותף',nav:'סטטוסים'},
 {eyebrow:'CONTACTS',title:'אנשי קשר',desc:'בגרסה המלאה מוסיפים אנשים לפי מספר הטלפון שלהם. אפשר להתחיל שיחה עם אנשי קשר שהוספת בלבד.',callout:'ניהול אנשי קשר',nav:'אנשי קשר'},
 {eyebrow:'TOGETHER',title:'חוויות משותפות',desc:'כאן נמצאות תכונות מיוחדות כמו בקשת האזנה משותפת למוזיקה. כל בקשה דורשת אישור מהאדם השני.',callout:'תכונות משותפות',nav:'ביחד'}
];
let step=0;
function renderTutorial(){
 const s=tutorialSteps[step];$('tutorialCounter').textContent=`${step+1} / ${tutorialSteps.length}`;$('tutorialProgress').style.width=`${(step+1)/tutorialSteps.length*100}%`;
 $('tutorialEyebrow').textContent=s.eyebrow;$('tutorialTitle').textContent=s.title;$('tutorialDescription').textContent=s.desc;$('tutorialCallout').textContent=s.callout;
 document.querySelectorAll('.mock-nav span').forEach(x=>x.classList.toggle('highlight',x.textContent===s.nav));
 $('tutorialBack').disabled=step===0;$('tutorialNext').textContent=step===tutorialSteps.length-1?'סיום והמשך →':'קדימה →';
}
function finishTutorial(){showScreen('mainApp');}
$('demoContinue').addEventListener('click',()=>{if(!$('phoneNumber').value.trim()){alert('להדגמה אפשר להשתמש בכפתור כניסה בלי מספר טלפון.');return;}alert('לא נשלח SMS בגרסת ההדגמה. אין להזין מספר אמיתי.');});
$('skipAuth').addEventListener('click',()=>{step=0;renderTutorial();showScreen('tutorialScreen');});
$('tutorialBack').addEventListener('click',()=>{if(step>0){step--;renderTutorial();}});
$('tutorialNext').addEventListener('click',()=>{if(step<tutorialSteps.length-1){step++;renderTutorial();}else finishTutorial();});
$('tutorialSkip').addEventListener('click',finishTutorial);

const tabs=[...document.querySelectorAll('.tab')];
const panels={chats:$('chatsPanel'),status:$('statusPanel'),together:$('togetherPanel'),contacts:$('contactsPanel')};
tabs.forEach(t=>t.addEventListener('click',()=>{tabs.forEach(x=>x.classList.toggle('active',x===t));Object.entries(panels).forEach(([k,p])=>p.hidden=k!==t.dataset.tab);}));
const spaces=[];const contacts=[];let activeSpace=null;
function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function renderSpaces(){const box=$('spacesList');box.innerHTML='';if(!spaces.length){box.innerHTML='<div class="empty-state">עדיין אין מרחבים משותפים. אפשר ליצור מרחב הדגמה.</div>';return;}spaces.forEach(sp=>{const b=document.createElement('button');b.className='space-card';b.innerHTML=`<div class="space-avatars">${sp.members.map(m=>`<span class="mini-avatar">${esc(m[0]||'?')}</span>`).join('')}</div><div class="space-info"><strong>${esc(sp.name)}</strong><span>${sp.members.length} משתתפים · ${sp.posts.length} פרסומים</span></div><span class="arrow">←</span>`;b.addEventListener('click',()=>openSpace(sp.id));box.appendChild(b);});}
function renderContacts(){const box=$('contactsList');box.innerHTML='';if(!contacts.length){box.innerHTML='<div class="empty-state">עדיין לא הוספת אנשי קשר.</div>';return;}contacts.forEach(c=>{const el=document.createElement('div');el.className='contact-card';el.innerHTML=`<div class="person-avatar">${esc(c.name[0])}</div><div class="chat-copy"><strong>${esc(c.name)}</strong><small>${esc(c.phone)}</small></div>`;box.appendChild(el);});}
$('createSpace').addEventListener('click',()=>$('spaceDialog').showModal());
$('spaceForm').addEventListener('submit',e=>{e.preventDefault();const name=$('spaceName').value.trim();const others=$('spaceMembers').value.split(',').map(x=>x.trim()).filter(Boolean).slice(0,3);if(!name)return;spaces.push({id:crypto.randomUUID(),name,members:['אתה',...others],posts:[]});renderSpaces();$('spaceDialog').close();e.target.reset();});
function openSpace(id){activeSpace=spaces.find(x=>x.id===id);if(!activeSpace)return;$('viewTitle').textContent=activeSpace.name;renderPosts();$('viewDialog').showModal();}
function renderPosts(){const feed=$('postsFeed');feed.innerHTML='';if(!activeSpace.posts.length){feed.innerHTML='<div class="empty-state">עדיין אין פרסומים במרחב הזה.</div>';return;}activeSpace.posts.forEach(p=>{const card=document.createElement('article');card.className='post-card';const meta=document.createElement('div');meta.className='post-meta';meta.innerHTML=`<strong>${esc(p.author)}</strong><span>${esc(p.time)}</span>`;card.appendChild(meta);if(p.url){const media=document.createElement(p.type.startsWith('video/')?'video':'img');media.className='post-media';media.src=p.url;if(media.tagName==='VIDEO'){media.controls=true;media.playsInline=true;}card.appendChild(media);}if(p.caption){const cap=document.createElement('div');cap.className='post-caption';cap.textContent=p.caption;card.appendChild(cap);}feed.appendChild(card);});}
$('addPost').addEventListener('click',()=>$('postDialog').showModal());
$('newStatus').addEventListener('click',()=>{if(spaces.length){openSpace(spaces[0].id);$('postDialog').showModal();}else $('spaceDialog').showModal();});
$('postForm').addEventListener('submit',e=>{e.preventDefault();if(!activeSpace)return;const f=$('mediaFile').files[0];activeSpace.posts.push({author:$('authorName').value.trim()||'משתתף',caption:$('postCaption').value.trim(),time:'עכשיו',url:f?URL.createObjectURL(f):'',type:f?f.type:''});renderPosts();renderSpaces();$('postDialog').close();e.target.reset();$('authorName').value='אתה';});
$('addContact').addEventListener('click',()=>$('contactDialog').showModal());
$('contactForm').addEventListener('submit',e=>{e.preventDefault();contacts.push({name:$('contactName').value.trim(),phone:$('contactPhone').value.trim()});renderContacts();$('contactDialog').close();e.target.reset();});
document.querySelectorAll('[data-close]').forEach(b=>b.addEventListener('click',()=>$(b.dataset.close).close()));
$('newChat').addEventListener('click',()=>{tabs.find(t=>t.dataset.tab==='contacts').click();$('contactDialog').showModal();});
renderSpaces();renderContacts();
if('serviceWorker'in navigator&&location.protocol==='https:')addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
