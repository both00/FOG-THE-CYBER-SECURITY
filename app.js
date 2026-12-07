const paths = [
 {id:'foundations',num:'01',icon:'◈',title:'Cyber Foundations',tag:'START HERE',desc:'Understand the digital world, how computers communicate, and the core principles behind security.',lessons:['The Cybersecurity Mindset','How the Internet Works','CIA Triad: The Core Principles','Threats, Vulnerabilities & Risk']},
 {id:'networking',num:'02',icon:'⌁',title:'Network Security',tag:'CORE SKILL',desc:'Explore networks, protocols, ports, firewalls, and the architecture that keeps data moving.',lessons:['Networking Essentials','IP Addresses & DNS','Ports and Common Protocols','Firewalls & Network Defense']},
 {id:'web-security',num:'03',icon:'⌘',title:'Web Security',tag:'CORE SKILL',desc:'Learn how websites work and how developers protect applications from common weaknesses.',lessons:['How Web Apps Work','Authentication & Sessions','OWASP Top 10 Overview','Secure Coding Principles']},
 {id:'linux',num:'04',icon:'▤',title:'Linux & Command Line',tag:'PRACTICAL',desc:'Build confidence with terminals, permissions, processes, and essential system administration.',lessons:['Meet the Linux Terminal','Files & Permissions','Users, Groups & Processes','System Logs & Hardening']},
 {id:'defense',num:'05',icon:'⬡',title:'Defensive Security',tag:'BLUE TEAM',desc:'Practice the defender mindset: monitoring, incident response, backups, and threat awareness.',lessons:['Security Monitoring Basics','Recognizing Phishing','Incident Response Lifecycle','Backups & Recovery']},
 {id:'cryptography',num:'06',icon:'⛨',title:'Cryptography',tag:'ADVANCED',desc:'Discover encryption, hashing, digital signatures, and the math protecting modern information.',lessons:['Encryption vs Hashing','Symmetric & Asymmetric Keys','Digital Signatures','Certificates & TLS']}
];
const lessons = {
 'The Cybersecurity Mindset':['Cybersecurity is the practice of protecting systems, networks, and data from unauthorized access, disruption, or damage. A strong security mindset is curious, skeptical, and responsible.','Think in assets, threats, vulnerabilities, likelihood, and impact. Security is not one magic tool: it is a continuous process of reducing risk.','Always practice on systems you own or have explicit permission to test. Unauthorized access is harmful and may be illegal.'],
 'How the Internet Works':['The internet is a network of networks. Devices communicate by sending packets using shared protocols. Routers move packets between networks while DNS translates human-friendly domain names into IP addresses.','When you visit a website, your device resolves a domain, establishes a connection, negotiates encryption when HTTPS is used, and requests resources from a server.','Key terms: client, server, packet, router, IP address, DNS, HTTP, HTTPS.'],
 'CIA Triad: The Core Principles':['Confidentiality means information is accessible only to authorized people. Integrity means data remains accurate and unaltered. Availability means systems and data are accessible when needed.','Security controls often support more than one pillar. Encryption supports confidentiality; checksums and signatures help integrity; redundancy and backups support availability.','Use the CIA triad as a simple framework when evaluating a security decision.'],
 'Threats, Vulnerabilities & Risk':['A threat is something that could cause harm. A vulnerability is a weakness that could be exploited. Risk combines the likelihood of an event with its potential impact.','A patch reduces a known vulnerability. Multi-factor authentication can reduce account takeover risk. Backups reduce the impact of destructive incidents.','Prioritize fixes based on real-world risk, not just the number of alerts.'],
 'Networking Essentials':['A network connects devices so they can exchange information. A LAN covers a limited area; a WAN spans larger distances. Network devices include switches, routers, and access points.','The OSI model has seven conceptual layers: physical, data link, network, transport, session, presentation, and application. TCP/IP is the practical protocol suite used on the internet.','Understanding the layers helps you troubleshoot and reason about where a problem or control belongs.'],
 'IP Addresses & DNS':['An IP address identifies a network interface. IPv4 uses 32-bit addresses; IPv6 uses 128-bit addresses. Private IPv4 ranges are commonly used inside local networks.','DNS is a distributed naming system. It maps domain names to records such as A (IPv4), AAAA (IPv6), and MX (mail exchange).','Protect DNS with trusted resolvers, secure configuration, and monitoring for suspicious changes.'],
 'Ports and Common Protocols':['A port helps a device direct network traffic to the correct service. TCP provides reliable, ordered delivery; UDP is connectionless and has lower overhead.','Common examples include HTTPS (443), HTTP (80), SSH (22), DNS (53), and SMTP submission (587). Actual service exposure should be intentional and limited.','Only expose services that are required. Keep them updated and restrict access where possible.'],
 'Firewalls & Network Defense':['A firewall applies rules to network traffic. Rules may consider source, destination, protocol, and port. A default-deny approach blocks traffic unless it is explicitly allowed.','Network segmentation limits how far an intruder can move. Monitoring and carefully maintained rules help detect and prevent unwanted connections.','Review rules periodically and remove obsolete access.'],
 'How Web Apps Work':['A web application typically has a browser-based client, a server, and a data store. The client sends requests; the server validates them and returns responses.','HTML describes structure, CSS controls presentation, and JavaScript adds behavior. APIs allow different software components to communicate.','Never trust input simply because it came from your own interface. Validate on the server.'],
 'Authentication & Sessions':['Authentication verifies identity. Authorization determines what an authenticated identity is allowed to do. They are related but different security controls.','Use long unique passwords, password managers, and multi-factor authentication. Applications should store password hashes using a dedicated password-hashing algorithm with unique salts.','Sessions should use unpredictable tokens and secure cookie settings. Never store plaintext passwords.'],
 'OWASP Top 10 Overview':['The OWASP Top 10 is an awareness document highlighting important web application security risks. It helps teams understand common classes of weaknesses.','Examples include broken access control, cryptographic failures, injection, insecure design, security misconfiguration, and vulnerable components.','Use the official OWASP materials to study each category and learn prevention patterns in authorized labs.'],
 'Secure Coding Principles':['Validate input on the server, encode output for its context, use parameterized database queries, and apply least privilege.','Keep dependencies updated, handle errors without leaking secrets, and avoid hard-coded credentials. Security review should be part of the development lifecycle.','Prefer well-maintained libraries over custom cryptography.'],
 'Meet the Linux Terminal':['A shell accepts commands and runs programs. The current directory, user identity, and permissions influence what a command can access.','Useful read-only commands include pwd (current directory), ls (list files), whoami (current user), and man (manual pages).','Understand a command before running it, especially when it modifies or deletes files.'],
 'Files & Permissions':['Linux permissions define read, write, and execute access for the owner, group, and others. The principle of least privilege means granting only what is needed.','Use ls -l to inspect permissions. Be cautious with broad permissions; making sensitive files readable by everyone can expose secrets.','Prefer targeted permission changes and verify ownership and access after changes.'],
 'Users, Groups & Processes':['User accounts identify people or services. Groups make it easier to manage shared permissions. Processes are running instances of programs.','System administrators should disable unused accounts, avoid shared admin credentials, and monitor unexpected processes.','Use least privilege for service accounts and separate everyday work from administrative tasks.'],
 'System Logs & Hardening':['Logs provide records of system and application events. They help investigate incidents, understand failures, and detect suspicious activity.','Hardening includes removing unused services, applying updates, configuring access controls, and enabling appropriate logging.','Protect logs from tampering and avoid recording passwords, tokens, or other secrets.'],
 'Security Monitoring Basics':['Monitoring combines logs, alerts, endpoint telemetry, and network signals to help identify suspicious behavior.','A useful alert has context: what happened, which asset was involved, how severe it may be, and what action is recommended.','Tune alerts to reduce noise while preserving visibility into meaningful threats.'],
 'Recognizing Phishing':['Phishing messages try to trick people into revealing information, opening malicious files, or approving fraudulent requests.','Watch for unexpected urgency, mismatched sender addresses, unusual links, unexpected attachments, and requests to bypass normal procedures.','Verify sensitive requests through a separate trusted channel. Report suspicious messages rather than forwarding them.'],
 'Incident Response Lifecycle':['Incident response commonly includes preparation, identification, containment, eradication, recovery, and lessons learned.','Preserve evidence, document actions, and follow the organization response plan. Avoid making changes that destroy useful forensic information.','After recovery, review root causes and improve controls to reduce recurrence.'],
 'Backups & Recovery':['Backups help restore data after accidental deletion, hardware failure, ransomware, or other incidents.','Keep multiple copies, use separate or offline protection, restrict backup access, and test restoration regularly.','A backup that has never been tested may not be recoverable when it matters.'],
 'Encryption vs Hashing':['Encryption is reversible with the correct key and protects confidentiality. Hashing is designed to produce a fixed-size digest and is generally one-way.','Passwords should be stored using a password-hashing function such as scrypt, Argon2, or bcrypt, with unique salts. General-purpose hashes alone are not ideal for password storage.','Do not confuse encoding, hashing, and encryption: they solve different problems.'],
 'Symmetric & Asymmetric Keys':['Symmetric encryption uses the same secret key to encrypt and decrypt. It is efficient for large amounts of data but requires secure key exchange.','Asymmetric cryptography uses a public/private key pair. Public keys can be shared; private keys must remain protected.','Modern protocols often combine asymmetric methods for setup with symmetric encryption for data transfer.'],
 'Digital Signatures':['A digital signature uses a private key to sign data and a corresponding public key to verify it. It can provide authenticity and integrity.','A valid signature helps show that data has not changed since signing and that the signer controlled the corresponding private key.','Protect private keys carefully and have a plan for rotation and revocation.'],
 'Certificates & TLS':['TLS protects data in transit. Certificates bind a public key to an identity and are validated through a chain of trust.','HTTPS uses TLS to help protect web traffic against eavesdropping and tampering. Certificate warnings should never be ignored casually.','Use modern TLS configurations, renew certificates, and protect private keys.']
};
let user=null, activeLesson=null, authMode='register';
const $=s=>document.querySelector(s);
const slug=value=>String(value).toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const api=async(url,data)=>{
 const r=await fetch(url,{method:data?'POST':'GET',headers:data?{'Content-Type':'application/json'}:{},body:data?JSON.stringify(data):undefined,credentials:'same-origin'});
 const contentType=r.headers.get('content-type')||'';
 const raw=await r.text();
 let j;
 try { j=JSON.parse(raw); }
 catch {
  if (contentType.includes('text/html') || /^\s*<!doctype html|^\s*<html/i.test(raw)) {
   throw new Error('The website returned a webpage instead of its account API. Start the FOG THE CYBER Node.js server with `npm start` (do not open index.html directly or use static-only hosting).');
  }
  throw new Error('The server returned an invalid response. Please restart the website server and try again.');
 }
 if(!r.ok)throw Error(j.error||'Request failed');
 return j;
};
function showToast(msg){const t=$('#toast');t.textContent=msg;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2600)}

let selectedPathId = 'foundations';
function renderPaths(){
 const done=user?.completed||[];
 $('#pathGrid').innerHTML=paths.map(p=>{
  const count=p.lessons.filter(x=>done.includes(slug(x))).length;
  return `<article class="path-card ${selectedPathId===p.id?'selected':''}" data-path="${p.id}" tabindex="0" role="button" aria-label="Explore ${p.title}">
   <div class="path-top"><span>LEVEL / ${p.num}</span><span class="path-tag">${p.tag}</span></div>
   <div class="path-icon">${p.icon}</div><h3>${p.title}</h3><p>${p.desc}</p>
   <div class="path-bottom"><span>${p.lessons.length} LESSONS</span><b>${count}/${p.lessons.length} COMPLETE ↗</b></div>
  </article>`;
 }).join('');
 document.querySelectorAll('.path-card').forEach(el=>{
  const choose=()=>selectPath(el.dataset.path);
  el.addEventListener('click',choose);
  el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();choose()}});
 });
 renderPathLessons();
}
function selectPath(id){
 selectedPathId=id;
 renderPaths();
 const section=$('#pathLessons');
 section.classList.remove('hidden');
 section.scrollIntoView({behavior:'smooth',block:'start'});
}
function renderPathLessons(){
 const p=paths.find(x=>x.id===selectedPathId)||paths[0];
 const done=user?.completed||[];
 $('#selectedPathTitle').textContent=p.title;
 $('#selectedPathDescription').textContent=p.desc;
 $('#selectedPathMeta').textContent=`LEVEL ${p.num} · ${p.lessons.length} LESSONS`;
 $('#pathLessonList').innerHTML=p.lessons.map((l,i)=>{
  const id=slug(l),isDone=done.includes(id);
  return `<article class="lesson-card ${isDone?'done':''}">
   <div class="lesson-card-num">${String(i+1).padStart(2,'0')}</div>
   <div class="lesson-card-copy"><h3>${l}</h3><p>${isDone?'COMPLETED':'LEARNING TOPIC'} · APPROX. 5–8 MIN</p></div>
   <button class="lesson-open" data-lesson="${id}">${isDone?'REVIEW LESSON ↗':'START LESSON ↗'}</button>
  </article>`;
 }).join('');
 document.querySelectorAll('[data-lesson]').forEach(b=>b.addEventListener('click',()=>openLesson(b.dataset.lesson)));
}
function renderUser(){const logged=!!user;$('#navLogin').classList.toggle('hidden',logged);$('#navJoin').classList.toggle('hidden',logged);$('#userChip').classList.toggle('hidden',!logged);$('#dashboard').classList.toggle('hidden',!logged);if(logged){$('#navUsername').textContent=user.username;$('#avatar').textContent=user.username[0].toUpperCase();$('#welcomeName').textContent=user.username.toUpperCase()+'.';$('#levelBadge').textContent='LVL '+String(user.level).padStart(2,'0');const within=user.xp%100;$('#xpText').textContent=`${within} / 100 XP TO NEXT LEVEL`;$ ('#xpBar').style.width=within+'%';$('#xpCount').textContent=String(user.xp).padStart(3,'0');$('#completedCount').textContent=String(user.completed.length).padStart(2,'0')}renderPaths();renderPathLessons()}
function openAuth(mode='register'){authMode=mode;$('#authModal').classList.remove('hidden');setAuthMode(mode);$('#formError').textContent=''}
function closeAuth(){$('#authModal').classList.add('hidden')}
function setAuthMode(mode){authMode=mode;document.querySelectorAll('.auth-tabs button').forEach(b=>b.classList.toggle('active',b.dataset.mode===mode));const reg=mode==='register';$('#usernameLabel').classList.toggle('hidden',!reg);$('#identityLabel').classList.toggle('hidden',reg);$('#authForm [name="username"]').required=reg;$('#authForm [name="email"]').required=reg;$('#authForm [name="identity"]').required=!reg;$('#emailLabel').classList.toggle('hidden',!reg);$('#modalTitle').innerHTML=reg?'CREATE YOUR<br>OPERATIVE ID.':'WELCOME<br>BACK, AGENT.';$('#modalSub').textContent=reg?'Join the academy. Your training starts here.':'Enter your credentials to continue training.';$('#submitAuth').textContent=reg?'CREATE ACCOUNT ↗':'ACCESS THE GRID ↗';$('#authForm [name="password"]').autocomplete=reg?'new-password':'current-password'}
async function openLesson(id){const all=paths.flatMap(p=>p.lessons.map((l,i)=>({l,p,i})));const item=all.find(x=>slug(x.l)===id);if(!item)return;activeLesson={id,...item};$('#lessonKicker').textContent=`${item.p.title.toUpperCase()} / LESSON ${String(item.i+1).padStart(2,'0')}`;$('#lessonTitle').textContent=item.l.toUpperCase();const content=lessons[item.l]||[];$('#lessonContent').innerHTML=`<p>${content[0]}</p><h3>CORE CONCEPTS</h3><p>${content[1]}</p><div class="callout">${content[2]}</div><h3>FIELD NOTES</h3><ul><li>Take your time and understand the concepts.</li><li>Practice only in environments where you have permission.</li><li>Revisit this lesson whenever you need a refresher.</li></ul>`;const completed=!!user && user.completed.includes(id);$('#completeLesson').textContent=completed?'LESSON ALREADY CLEARED ✓':'MARK COMPLETE +25 XP ↗';$('#completeLesson').disabled=completed;$('#completeLesson').style.opacity=completed?'.55':'1';$('#lessonModal').classList.remove('hidden')}
async function completeLesson(){if(!activeLesson)return;if(!user){openAuth('register');showToast('CREATE AN ACCOUNT TO SAVE YOUR PROGRESS');return}try{const r=await api('/api/progress',{lessonId:activeLesson.id});user=r.user;renderUser();$('#completeLesson').textContent='LESSON CLEARED ✓';$('#completeLesson').disabled=true;$('#completeLesson').style.opacity='.55';showToast('LESSON COMPLETED · +25 XP');}catch(e){showToast(e.message)}}
$('#authForm').addEventListener('submit',async e=>{e.preventDefault();$('#formError').textContent='';const f=new FormData(e.currentTarget);const payload=authMode==='register'?{username:f.get('username'),email:f.get('email'),password:f.get('password')}:{identity:f.get('identity'),password:f.get('password')};try{const r=await api('/api/'+authMode,payload);user=r.user;closeAuth();renderUser();showToast(authMode==='register'?'OPERATIVE ID CREATED. WELCOME TO THE GRID.':'ACCESS GRANTED. WELCOME BACK.')}catch(err){$('#formError').textContent=err.message}});
$('#navJoin').onclick=$('#bottomJoin').onclick=()=>openAuth('register');
$('#heroStart').onclick=()=>$('#academy').scrollIntoView({behavior:'smooth'});
$('#navLogin').onclick=()=>openAuth('login');$('#closeModal').onclick=closeAuth;$('#authModal').addEventListener('click',e=>{if(e.target===$('#authModal'))closeAuth()});document.querySelectorAll('.auth-tabs button').forEach(b=>b.onclick=()=>setAuthMode(b.dataset.mode));$('#logoutBtn').onclick=async()=>{try{await api('/api/logout',{});user=null;renderUser();showToast('SESSION CLOSED')}catch(e){showToast(e.message)}};$('#closeLesson').onclick=()=>$('#lessonModal').classList.add('hidden');$('#completeLesson').onclick=completeLesson;$('#lessonModal').addEventListener('click',e=>{if(e.target===$('#lessonModal'))$('#lessonModal').classList.add('hidden')});$('#mobileMenu').onclick=()=>{const n=document.querySelector('nav');n.style.display=n.style.display==='flex'?'none':'flex';n.style.position='absolute';n.style.top='70px';n.style.left='0';n.style.right='0';n.style.padding='25px';n.style.background='#090a0d';n.style.flexDirection='column'};
(async()=>{try{const r=await api('/api/me');user=r.user}catch{user=null}renderUser()})();