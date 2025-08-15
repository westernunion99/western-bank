// register & login logic
function createAccount(){
  const u = document.getElementById('su_user').value.trim();
  const p = document.getElementById('su_pass').value;
  const q = document.getElementById('su_q').value.trim() || 'What is your favorite color?';
  const a = document.getElementById('su_a').value.trim();
  if(!u||!p||!a){ document.getElementById('regMsg').textContent='Fill all fields'; return; }
  const users = getUsers();
  if(users.find(x=>x.username===u)){ document.getElementById('regMsg').textContent='Username exists'; return; }
  const secret = randomSecret(16);
  users.push({ username:u, password:p, question:q, answer:a, totpSecret:secret, balance:1000 });
  setUsers(users); pushLog('User created:'+u);
  const issuer = encodeURIComponent('SecureAuthDemo');
  const otpauth = `otpauth://totp/${issuer}:${encodeURIComponent(u)}?secret=${secret}&issuer=${issuer}&algorithm=SHA1&digits=6&period=30`;
  document.getElementById('qr') && (document.getElementById('qr').src = 'https://chart.googleapis.com/chart?cht=qr&chs=240x240&chld=M|0&chl=' + encodeURIComponent(otpauth));
  document.getElementById('secretText') && (document.getElementById('secretText').textContent = secret);
  document.getElementById('otpauth') && (document.getElementById('otpauth').value = otpauth);
  document.getElementById('qrArea') && document.getElementById('qrArea').classList.remove('hidden');
  document.getElementById('regMsg') && (document.getElementById('regMsg').textContent = 'Account created — scan QR and then login');
}

function loginUser(){
  const u = document.getElementById('loginUser').value.trim();
  const p = document.getElementById('loginPass').value;
  const users = getUsers();
  const found = users.find(x=>x.username===u && x.password===p);
  if(!found){ document.getElementById('loginMsg').textContent='Invalid credentials'; return; }
  // create attempt pending admin approval
  const atts = getAttempts();
  const at = { id:'A'+Date.now(), username:u, status:'pending', createdAt:Date.now(), steps:{ totp:false, question:false, biometric:false } };
  atts.unshift(at); setAttempts(atts);
  pushLog('Login attempt:'+u);
  sessionStorage.setItem('sa_user', u);
  location.href = 'dashboard.html';
}
