const $=id=>document.getElementById(id);
const screens=['welcomeScreen','tutorialScreen','mainApp'];
function showScreen(id){screens.forEach(s=>$(s).hidden=s!==id);}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function initial(name){return (String(name||'?').trim()[0]||'?').toUpperCase();}

const tutorialSteps=[
 {eyebrow:'YOUR CHATS',title:'Your chats',desc:'Your conversations with the contacts you added live here. Open a chat from the list to continue it.',callout:'Your chat list',nav:'Chats'},
 {eyebrow:'PERSONAL STATUS',title:'Personal statuses',desc:'Post a personal status here. It stays completely separate from shared spaces.',callout:'Personal statuses',nav:'Status'},
 {eyebrow:'SHARED STATUS',title:'Shared spaces',desc:'Create a space and invite up to three more people. Each person approves the invitation, then approved participants can post photos or short videos in the same space.',callout:'Create a shared space here',nav:'Status'},
 {eyebrow:'CONTACTS',title:'Contacts',desc:'In the full version, people will be added securely after phone verification. In this demo, use display names and usernames only.',callout:'Manage contacts',nav:'Chats'},
 {eyebrow:'TOGETHER',title:'Shared experiences',desc:'Listening Together and Living Chats live here. Requests start only after the other person approves.',callout:'Shared experiences',nav:'Together'}
];
let step=0;
function renderTutorial(){
 const s=tutorialSteps[step];
 $('tutorialCounter').textContent=`${step+1} / ${tutorialSteps.length}`;
 $('tutorialProgress').style.width=`${(step+1)/tutorialSteps.length*100}%`;
 $('tutorialEyebrow').textContent=s.eyebrow;
 $('tutorialTitle').textContent=s.title;
 $('tutorialDescription').textContent=s.desc;
 $('tutorialCallout').textContent=s.callout;
 document.querySelectorAll('.mock-nav span').forEach(x=>x.classList.toggle('highlight',x.textContent===s.nav));
 $('tutorialBack').disabled=step===0;
 $('tutorialNext').textContent=step===tutorialSteps.length-1?'Finish and continue →':'Next →';
}
function startTutorial(){step=0;renderTutorial();showScreen('tutorialScreen');}
function finishTutorial(){showScreen('mainApp');}
$('demoContinue').addEventListener('click',startTutorial);
$('skipAuth').addEventListener('click',startTutorial);
$('tutorialBack').addEventListener('click',()=>{if(step>0){step--;renderTutorial();}});
$('tutorialNext').addEventListener('click',()=>{if(step<tutorialSteps.length-1){step++;renderTutorial();}else finishTutorial();});
$('tutorialSkip').addEventListener('click',finishTutorial);

const tabs=[...document.querySelectorAll('.tab')];
const panels={chats:$('chatsPanel'),status:$('statusPanel'),together:$('togetherPanel'),contacts:$('contactsPanel')};
function openTab(name){tabs.forEach(t=>t.classList.toggle('active',t.dataset.tab===name));Object.entries(panels).forEach(([k,p])=>p.hidden=k!==name);}
tabs.forEach(t=>t.addEventListener('click',()=>openTab(t.dataset.tab)));

const spaces=[];const contacts=[];const personalStatuses=[];let activeSpace=null;let activeContact=null;let livingChats=false;

function renderSpaces(){
 const box=$('spacesList');box.innerHTML='';
 if(!spaces.length){box.innerHTML='<div class="empty-state">No shared spaces yet. Create a demo space.</div>';return;}
 spaces.forEach(sp=>{
  const approved=sp.participants.filter(p=>p.status==='approved');
  const pending=sp.participants.filter(p=>p.status==='pending');
  const b=document.createElement('button');b.className='space-card';
  b.innerHTML=`<div class="space-avatars">${approved.map(p=>`<span class="mini-avatar">${esc(initial(p.name))}</span>`).join('')}</div><div class="space-info"><strong>${esc(sp.name)}</strong><span>${approved.length} approved · ${pending.length} pending · ${sp.posts.length} posts</span></div><span class="arrow">→</span>`;
  b.addEventListener('click',()=>openSpace(sp.id));box.appendChild(b);
 });
}
function renderParticipants(){
 const box=$('participantsBox');box.innerHTML='';
 if(!activeSpace)return;
 activeSpace.participants.forEach(p=>{
  const row=document.createElement('div');row.className='participant-row';
  row.innerHTML=`<span class="mini-avatar">${esc(initial(p.name))}</span><span class="participant-copy"><strong>${esc(p.name)}</strong><small>${p.status==='approved'?'Approved participant':'Invitation pending'}</small></span>`;
  if(p.status==='pending'){
   const actions=document.createElement('span');actions.className='participant-actions';
   const approve=document.createElement('button');approve.className='small-button primary-small';approve.textContent='Approve';
   approve.addEventListener('click',()=>{p.status='approved';renderParticipants();renderSpaces();});
   const decline=document.createElement('button');decline.className='small-button';decline.textContent='Decline';
   decline.addEventListener('click',()=>{activeSpace.participants=activeSpace.participants.filter(x=>x!==p);renderParticipants();renderSpaces();});
   actions.append(approve,decline);row.appendChild(actions);
  }
  box.appendChild(row);
 });
}
function mediaElement(post){
 if(!post.url)return null;
 const media=document.createElement(post.type.startsWith('video/')?'video':'img');
 media.className='post-media';media.src=post.url;media.alt=post.caption||'Shared media';
 if(media.tagName==='VIDEO'){media.controls=true;media.playsInline=true;}
 return media;
}
function renderPosts(){
 const feed=$('postsFeed');feed.innerHTML='';
 if(!activeSpace.posts.length){feed.innerHTML='<div class="empty-state">No posts in this space yet.</div>';return;}
 activeSpace.posts.forEach(p=>{
  const card=document.createElement('article');card.className='post-card';
  const meta=document.createElement('div');meta.className='post-meta';
  meta.innerHTML=`<span class="mini-avatar">${esc(initial(p.author))}</span><strong>${esc(p.author)}</strong><span>${esc(p.time)}</span>`;
  card.appendChild(meta);
  const media=mediaElement(p);if(media)card.appendChild(media);
  if(p.caption){const cap=document.createElement('div');cap.className='post-caption';cap.textContent=p.caption;card.appendChild(cap);}
  feed.appendChild(card);
 });
}
function openSpace(id){
 activeSpace=spaces.find(x=>x.id===id);if(!activeSpace)return;
 $('viewTitle').textContent=activeSpace.name;renderParticipants();renderPosts();$('viewDialog').showModal();
}
$('createSpace').addEventListener('click',()=>$('spaceDialog').showModal());
$('spaceForm').addEventListener('submit',e=>{
 e.preventDefault();
 const name=$('spaceName').value.trim();
 const invited=[...new Set($('spaceMembers').value.split(',').map(x=>x.trim()).filter(Boolean))].slice(0,3);
 if(!name)return;
 spaces.push({id:crypto.randomUUID(),name,participants:[{name:'You',status:'approved'},...invited.map(n=>({name:n,status:'pending'}))],posts:[]});
 renderSpaces();$('spaceDialog').close();e.target.reset();
});
$('addPost').addEventListener('click',()=>{
 if(!activeSpace)return;
 const approved=activeSpace.participants.filter(p=>p.status==='approved');
 $('authorName').innerHTML=approved.map(p=>`<option value="${esc(p.name)}">${esc(p.name)}</option>`).join('');
 $('postDialog').showModal();
});
$('postForm').addEventListener('submit',e=>{
 e.preventDefault();if(!activeSpace)return;
 const author=$('authorName').value;
 if(!activeSpace.participants.some(p=>p.name===author&&p.status==='approved'))return;
 const f=$('mediaFile').files[0];
 activeSpace.posts.push({author,caption:$('postCaption').value.trim(),time:'Now',url:f?URL.createObjectURL(f):'',type:f?f.type:''});
 renderPosts();renderSpaces();$('postDialog').close();e.target.reset();
});
$('leaveSpace').addEventListener('click',()=>{
 if(!activeSpace)return;
 if(!confirm(`Leave “${activeSpace.name}”? In this demo, the space will disappear from your list.`))return;
 const index=spaces.indexOf(activeSpace);if(index>=0)spaces.splice(index,1);
 activeSpace=null;renderSpaces();$('viewDialog').close();
});

function renderPersonalStatuses(){
 const box=$('personalStatusList');box.innerHTML='';
 personalStatuses.forEach(post=>{
  const card=document.createElement('article');card.className='post-card personal-post';
  const meta=document.createElement('div');meta.className='post-meta';
  meta.innerHTML=`<span class="mini-avatar">Y</span><strong>You</strong><span>${esc(post.time)}</span>`;
  card.appendChild(meta);
  const media=mediaElement(post);if(media)card.appendChild(media);
  if(post.caption){const cap=document.createElement('div');cap.className='post-caption';cap.textContent=post.caption;card.appendChild(cap);}
  box.appendChild(card);
 });
}
$('newStatus').addEventListener('click',()=>$('personalStatusDialog').showModal());
$('personalStatusForm').addEventListener('submit',e=>{
 e.preventDefault();const f=$('personalMediaFile').files[0];
 personalStatuses.push({caption:$('personalCaption').value.trim(),time:'Now',url:f?URL.createObjectURL(f):'',type:f?f.type:''});
 renderPersonalStatuses();$('personalStatusDialog').close();e.target.reset();
});

function renderContacts(){
 const box=$('contactsList');box.innerHTML='';
 if(!contacts.length){box.innerHTML='<div class="empty-state">No contacts added yet.</div>';}
 contacts.forEach(c=>{
  const el=document.createElement('button');el.className='contact-card contact-button';
  el.innerHTML=`<div class="person-avatar">${esc(initial(c.name))}</div><div class="chat-copy"><strong>${esc(c.name)}</strong><small>${esc(c.username)}</small></div><span class="arrow">→</span>`;
  el.addEventListener('click',()=>openChat(c));box.appendChild(el);
 });
 renderChats();
}
function renderChats(){
 const box=$('chatList');box.innerHTML='';
 if(!contacts.length){box.innerHTML='<div class="empty-state">No chats yet. Add a contact to start.</div>';return;}
 contacts.forEach(c=>{
  const last=c.messages[c.messages.length-1];
  const el=document.createElement('button');el.className='chat-card contact-button';
  el.innerHTML=`<div class="person-avatar">${esc(initial(c.name))}</div><div class="chat-copy"><strong>${esc(c.name)}</strong><span>${esc(last?last.text:'Start a demo chat')}</span></div><time>${last?'Now':''}</time>`;
  el.addEventListener('click',()=>openChat(c));box.appendChild(el);
 });
}
function renderChatMessages(){
 const box=$('chatMessages');box.innerHTML='';
 if(!activeContact||!activeContact.messages.length){box.innerHTML='<div class="empty-state">No messages yet. Say hello.</div>';return;}
 activeContact.messages.forEach(m=>{
  const bubble=document.createElement('div');bubble.className=`message-bubble ${m.from==='you'?'mine':'theirs'}${livingChats?' living':''}`;
  bubble.textContent=m.text;box.appendChild(bubble);
 });
 box.scrollTop=box.scrollHeight;
}
function openChat(contact){activeContact=contact;$('chatTitle').textContent=contact.name;renderChatMessages();$('chatDialog').showModal();}
$('addContact').addEventListener('click',()=>$('contactDialog').showModal());
$('newChat').addEventListener('click',()=>{openTab('contacts');$('contactDialog').showModal();});
$('contactForm').addEventListener('submit',e=>{
 e.preventDefault();
 const name=$('contactName').value.trim();let username=$('contactUsername').value.trim();
 if(!name||!username)return;if(!username.startsWith('@'))username='@'+username;
 contacts.push({name,username,messages:[]});renderContacts();$('contactDialog').close();e.target.reset();openTab('chats');
});
$('chatForm').addEventListener('submit',e=>{
 e.preventDefault();if(!activeContact)return;
 const text=$('chatInput').value.trim();if(!text)return;
 activeContact.messages.push({from:'you',text});$('chatInput').value='';renderChatMessages();renderChats();
});

let listeningPlaying=false;
$('listeningRequest').addEventListener('click',()=>{
 $('listeningState').textContent='Request sent — waiting for approval';
 $('listeningRequest').hidden=true;$('listeningApprove').hidden=false;
});
$('listeningApprove').addEventListener('click',()=>{
 $('listeningState').textContent='Approved — ready to listen together';
 $('listeningApprove').hidden=true;$('listeningPlay').hidden=false;
});
$('listeningPlay').addEventListener('click',()=>{
 listeningPlaying=!listeningPlaying;
 $('listeningPlay').textContent=listeningPlaying?'⏸ Pause demo':'▶ Play demo';
 $('listeningState').textContent=listeningPlaying?'Listening together in the demo':'Paused';
});
$('livingToggle').addEventListener('click',()=>{
 livingChats=!livingChats;
 $('livingToggle').textContent=livingChats?'Turn off':'Turn on';
 $('livingToggle').setAttribute('aria-pressed',String(livingChats));
 $('livingState').textContent=livingChats?'On':'Off';
 $('livingPreview').hidden=!livingChats;
 if(activeContact)renderChatMessages();
});

$('profileButton').addEventListener('click',()=>$('profileDialog').showModal());
let installPrompt=null;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;});
async function installApp(){
 if(installPrompt){installPrompt.prompt();await installPrompt.userChoice;installPrompt=null;return;}
 $('installDialog').showModal();
}
$('installApp').addEventListener('click',installApp);
$('installAppProfile').addEventListener('click',()=>{$('profileDialog').close();installApp();});

document.querySelectorAll('[data-close]').forEach(b=>b.addEventListener('click',()=>$(b.dataset.close).close()));
renderSpaces();renderContacts();renderPersonalStatuses();
if('serviceWorker'in navigator&&location.protocol==='https:')addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
