// admin dashboard: approve/deny attempts, export logs, seed demo user
function adminLogin(){ const u = document.getElementById('admUser').value.trim(); const p = document.getElementById('admPass').value; if(u==='admin' && p==='admin123'){ location.href='admin-dashboard.html'; } else document.getElementById('admMsg').textContent='Invalid credentials'; }

document.addEventListener('DOMContentLoaded', ()=>{
  if(!location.pathname.endsWith('admin-dashboard.html')) return;
  renderAdmin();
  document.getElementById('exportLogs').addEventListener('click', ()=>{ const logs = JSON.parse(localStorage.getItem('sa_logs_v5')||'[]'); const rows = logs.map(l=>[l.evt, new Date(l.ts).toISOString()]); downloadCSV('logs.csv', rows); });
  document.getElementById('backToUser').addEventListener('click', ()=> location.href='index.html');
  document.getElementById('seedDemo').addEventListener('click', seedDemo);
});

function renderAdmin(){
  const at = getAttempts();
  const tbody = document.querySelector('#adminTable tbody');
  tbody.innerHTML = at.map(a=>`<tr><td>${a.username}</td><td>${a.status}</td><td>${new Date(a.createdAt).toLocaleString()}</td><td><button data-id="${a.id}" data-act="approve">Approve</button> <button data-id="${a.id}" data-act="deny">Deny</button></td></tr>`).join('') || '<tr><td colspan="4">No attempts</td></tr>';
  tbody.querySelectorAll('button').forEach(b=> b.addEventListener('click', ()=>{
    const id = b.dataset.id, act = b.dataset.act; const arr = getAttempts(); const i = arr.findIndex(x=>x.id===id); if(i<0) return;
    arr[i].status = act === 'approve' ? 'approved' : 'denied'; setAttempts(arr); pushLog('Admin '+act+':'+arr[i].username); renderAdmin();
  }));
  const users = getUsers(); document.getElementById('userList').innerHTML = users.map(u=>`<li>${u.username} — ₦${(u.balance||0).toFixed(2)}</li>`).join('') || '<li>No users</li>';
}

function seedDemo(){ const users = getUsers(); if(!users.find(u=>u.username==='test')){ users.unshift({ username:'test', password:'1234', question:'What is your favorite color?', answer:'blue', totpSecret: randomSecret(16), balance:1000 }); setUsers(users); setAttempts([]); pushLog('Seeded demo user'); alert('Seeded demo user: test / 1234'); renderAdmin(); } else { alert('Demo user already present'); } }
