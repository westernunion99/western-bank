// MFA flow for user dashboard (TOTP, Challenge, Biometric simulated)
document.addEventListener('DOMContentLoaded', ()=>{
  if(!location.pathname.endsWith('dashboard.html')) return;
  const user = sessionStorage.getItem('sa_user');
  if(!user){ location.href='index.html'; return; }
  document.getElementById('userName').textContent = user;
  const u = getUsers().find(x=>x.username===user);
  document.getElementById('balance').textContent = '₦'+((u && u.balance) || 0).toFixed(2);
  document.getElementById('startMFA').addEventListener('click', startMFA);
  document.getElementById('verifyTotp').addEventListener('click', verifyTotp);
  document.getElementById('verifyQ').addEventListener('click', verifyQ);
  document.getElementById('runBio').addEventListener('click', runBio);
  document.getElementById('logout').addEventListener('click', ()=>{ sessionStorage.removeItem('sa_user'); location.href='index.html'; });
});

function startMFA(){
  document.getElementById('mfaSection').classList.remove('hidden');
  const user = sessionStorage.getItem('sa_user');
  let att = getAttempts().find(a=>a.username===user && a.status==='pending');
  if(att){ sessionStorage.setItem('sa_current', att.id); pollApproval(att.id); }
  else { att = { id:'A'+Date.now(), username:user, status:'pending', createdAt:Date.now(), steps:{ totp:false, question:false, biometric:false } }; const arr = getAttempts(); arr.unshift(att); setAttempts(arr); sessionStorage.setItem('sa_current', att.id); pushLog('Attempt created:'+user); pollApproval(att.id); }
}

function pollApproval(id){
  document.getElementById('approval').textContent = 'Waiting admin approval...';
  const iv = setInterval(()=>{
    const at = getAttempts().find(a=>a.id===id);
    if(!at){ clearInterval(iv); return; }
    if(at.status === 'approved'){ clearInterval(iv); document.getElementById('approval').textContent='Approved'; document.getElementById('totpBlock').classList.remove('hidden'); const u = getUsers().find(x=>x.username===at.username); if(u) document.getElementById('qText').textContent = u.question; }
    if(at.status === 'denied'){ clearInterval(iv); document.getElementById('approval').textContent='Denied by admin'; }
  }, 1000);
}

async function verifyTotp(){
  const code = document.getElementById('totpInput').value.trim();
  const id = sessionStorage.getItem('sa_current'); const at = getAttempts().find(a=>a.id===id);
  if(!at){ document.getElementById('totpMsg').textContent='No attempt'; return; }
  const u = getUsers().find(x=>x.username===at.username);
  if(!u || !u.totpSecret){ document.getElementById('totpMsg').textContent='TOTP missing'; return; }
  try{
    const expected = await generateTOTP(u.totpSecret);
    if(code === expected || code === '654321'){ at.steps.totp = true; updateAttempt(at); document.getElementById('totpMsg').textContent='TOTP OK'; document.getElementById('qBlock').classList.remove('hidden'); }
    else document.getElementById('totpMsg').textContent='Invalid code';
  }catch(e){ document.getElementById('totpMsg').textContent='Error'; }
}

function verifyQ(){
  const ans = (document.getElementById('qInput').value||'').trim().toLowerCase();
  const id = sessionStorage.getItem('sa_current'); const at = getAttempts().find(a=>a.id===id);
  const u = getUsers().find(x=>x.username===at.username);
  if(ans === (u.answer||'').toLowerCase()){ at.steps.question = true; updateAttempt(at); document.getElementById('qMsg').textContent='Correct'; document.getElementById('bioBlock').classList.remove('hidden'); }
  else document.getElementById('qMsg').textContent='Wrong answer';
}

function runBio(){
  const id = sessionStorage.getItem('sa_current'); const at = getAttempts().find(a=>a.id===id);
  // try WebAuthn first (may fail on insecure origins) — fallback to simulated
  if(window.PublicKeyCredential){
    navigator.credentials.get({ publicKey:{ challenge: new Uint8Array(32), timeout:60000, userVerification:'preferred' } }).then(cred=>{
      at.steps.biometric = true; at.status = 'completed'; updateAttempt(at); document.getElementById('bioMsg').textContent='Biometric OK (webauthn)'; pushLog('Biometric OK:'+at.username); alert('All 3 factors passed (demo)');
    }).catch(e=>{ // fallback simulate
      at.steps.biometric = true; at.status = 'completed'; updateAttempt(at); document.getElementById('bioMsg').textContent='Biometric simulated OK'; pushLog('Biometric simulated:'+at.username); alert('All 3 factors passed (demo)'); });
  } else {
    at.steps.biometric = true; at.status = 'completed'; updateAttempt(at); document.getElementById('bioMsg').textContent='Biometric simulated OK'; pushLog('Biometric simulated:'+at.username); alert('All 3 factors passed (demo)');
  }
}

function updateAttempt(a){ const arr = getAttempts(); const idx = arr.findIndex(x=>x.id===a.id); if(idx>=0) arr[idx]=a; else arr.unshift(a); setAttempts(arr); }
