// storage, TOTP helpers, CSV
const LS = {USERS:'sa_users_v5', ATT:'sa_attempts_v5', LOGS:'sa_logs_v5'};
if(!localStorage.getItem(LS.USERS)) localStorage.setItem(LS.USERS, JSON.stringify([]));
if(!localStorage.getItem(LS.ATT)) localStorage.setItem(LS.ATT, JSON.stringify([]));
if(!localStorage.getItem(LS.LOGS)) localStorage.setItem(LS.LOGS, JSON.stringify([]));
function getUsers(){ return JSON.parse(localStorage.getItem(LS.USERS)||'[]'); }
function setUsers(u){ localStorage.setItem(LS.USERS, JSON.stringify(u)); }
function getAttempts(){ return JSON.parse(localStorage.getItem(LS.ATT)||'[]'); }
function setAttempts(a){ localStorage.setItem(LS.ATT, JSON.stringify(a)); }
function pushLog(evt){ const l = JSON.parse(localStorage.getItem(LS.LOGS)||'[]'); l.unshift({evt, ts: Date.now()}); localStorage.setItem(LS.LOGS, JSON.stringify(l)); }

const B32 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
function bytesToBase32(bytes){ let bits=0,val=0,out=''; for(let i=0;i<bytes.length;i++){ val=(val<<8)|bytes[i]; bits+=8; while(bits>=5){ out += B32[(val>>(bits-5)) & 31]; bits -= 5; } } if(bits>0) out += B32[(val << (5-bits)) & 31]; return out; }
function randomSecret(len=16){ const b = crypto.getRandomValues(new Uint8Array(len)); return bytesToBase32(b); }

async function hmacSha1(keyBytes, msgBytes){ const key = await crypto.subtle.importKey('raw', keyBytes, { name:'HMAC', hash:'SHA-1' }, false, ['sign']); const sig = await crypto.subtle.sign('HMAC', key, msgBytes); return new Uint8Array(sig); }
function intToBytes(num){ const buf = new ArrayBuffer(8); const dv = new DataView(buf); dv.setUint32(4, num >>> 0); dv.setUint32(0, Math.floor(num / 2**32)); return new Uint8Array(buf); }
function base32ToBytes(s){ s = s.replace(/=+$/,'').toUpperCase(); let bits=0,val=0,out=[]; for(let i=0;i<s.length;i++){ const idx = B32.indexOf(s[i]); if(idx===-1) continue; val=(val<<5)|idx; bits+=5; if(bits>=8){ out.push((val>>(bits-8)) & 0xFF); bits-=8; } } return new Uint8Array(out); }
async function generateTOTP(secretBase32, forTime = Date.now(), step=30, digits=6){ const key = base32ToBytes(secretBase32); const counter = Math.floor(Math.floor(forTime/1000) / step); const counterBytes = intToBytes(counter); const hmac = await hmacSha1(key, counterBytes); const offset = hmac[hmac.length - 1] & 0x0f; const code = ((hmac[offset] & 0x7f) << 24) | ((hmac[offset+1] & 0xff) << 16) | ((hmac[offset+2] & 0xff) << 8) | (hmac[offset+3] & 0xff); return (code % (10 ** digits)).toString().padStart(digits, '0'); }

function downloadCSV(filename, rows){ const csv = rows.map(r=>r.map(c=>`"${String(c).replace(/"/g,'""')}"`).join(',')).join('\n'); const blob = new Blob([csv], { type:'text/csv' }); const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = filename; document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url); }
