const $=i=>document.getElementById(i),st=m=>$('msg').textContent=m;
let C={},S=null,rows=[],cur='gallery';
const hdr=(h)=>({apikey:C.key,Authorization:'Bearer '+(S?S.access_token:C.key),'Content-Type':'application/json',...(h||{})});
async function auth(body,g){const r=await fetch(C.url+'/auth/v1/token?grant_type='+g,{method:'POST',headers:{apikey:C.key,'Content-Type':'application/json'},body:JSON.stringify(body)});const j=await r.json();if(!r.ok)throw new Error(j.error_description||j.msg||'Sai email hoặc mật khẩu');S=j;localStorage.setItem('adm_rt',j.refresh_token);return j}
async function call(p,o={}){let r=await fetch(C.url+p,{...o,headers:hdr(o.headers)});if(r.status==401&&S){await auth({refresh_token:S.refresh_token},'refresh_token');r=await fetch(C.url+p,{...o,headers:hdr(o.headers)})}
if(!r.ok){let t='';try{t=(await r.json()).message}catch(e){}throw new Error(r.status+(t?': '+t:''))}return r}
async function load(){rows=await(await call('/rest/v1/photos?select=*&order=pos.asc')).json();$('login').classList.add('hide');$('app').classList.remove('hide');draw();st('Đã đăng nhập')}
const list=()=>rows.filter(x=>x.kind==cur);
function draw(){
drawSlots();
$('cl').innerHTML=[...new Set(rows.filter(x=>x.kind=='gallery').map(x=>x.cat))].map(c=>'<option value="'+String(c).replace(/"/g,'&quot;')+'">').join('');
$('cw').classList.toggle('hide',cur!='gallery');$('tg').className=$('lg1').className=cur=='gallery'?'on':'';$('tw').className=$('lw1').className=cur=='works'?'on':'';
const L=list();$('ls').innerHTML=L.length?'':'<p class="muted">Chưa có ảnh.</p>';
L.forEach((x,n)=>{const d=document.createElement('div');d.className='it';
d.innerHTML='<img src="'+x.src+'" alt=""><div><input data-k="alt" placeholder="Mô tả">'+(cur=='gallery'?'<input data-k="cat" list="cl" placeholder="Danh mục">':'')+'<div class="r"><button data-a="u">Lên</button><button data-a="d">Xuống</button><button class="bad" data-a="x">Xóa</button></div></div>';
d.querySelectorAll('input').forEach(i=>{i.value=x[i.dataset.k]||'';i.onchange=async()=>{x[i.dataset.k]=i.value;try{await call('/rest/v1/photos?id=eq.'+x.id,{method:'PATCH',headers:{Prefer:'return=minimal'},body:JSON.stringify({alt:x.alt,cat:x.cat})});st('Đã lưu')}catch(e){st('Lỗi: '+e.message)}}});
d.querySelectorAll('button').forEach(b=>b.onclick=()=>act(b.dataset.a,x,n));
$('ls').appendChild(d)})}
async function act(a,x,n){const L=list();try{
if(a=='x'){if(!confirm('Xóa ảnh này khỏi website?'))return;await call('/rest/v1/photos?id=eq.'+x.id,{method:'DELETE'});
const m=String(x.src).split('/object/public/photos/')[1];if(m)await call('/storage/v1/object/photos/'+m,{method:'DELETE'}).catch(()=>{});rows=rows.filter(r=>r!==x)}
else{const y=L[a=='u'?n-1:n+1];if(!y)return;const p=x.pos;x.pos=y.pos;y.pos=p;
await Promise.all([x,y].map(z=>call('/rest/v1/photos?id=eq.'+z.id,{method:'PATCH',headers:{Prefer:'return=minimal'},body:JSON.stringify({pos:z.pos})})));rows.sort((p,q)=>p.pos-q.pos)}
draw();st('Đã lưu')}catch(e){st('Lỗi: '+e.message)}}
const slug=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/\.[^.]+$/,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,30)||'anh';
const shrink=f=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>{const s=Math.min(1,1600/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=Math.round(i.width*s);c.height=Math.round(i.height*s);c.getContext('2d').drawImage(i,0,0,c.width,c.height);c.toBlob(b=>b?ok(b):no(new Error('Không xử lý được ảnh')),'image/jpeg',.88)};i.onerror=()=>no(new Error('Không đọc được ảnh'));i.src=URL.createObjectURL(f)});
$('up').onclick=async()=>{const fs=[...$('fl').files];if(!fs.length)return st('Chưa chọn ảnh');const cat=$('ct').value.trim();if(cur=='gallery'&&!cat)return st('Hãy nhập danh mục');
$('up').disabled=true;try{let k=0;for(const f of fs){st('Đang tải ảnh '+(++k)+'/'+fs.length+'...');const name=slug(f.name)+'-'+Date.now().toString(36)+'.jpg';
await call('/storage/v1/object/photos/'+name,{method:'POST',headers:{'Content-Type':'image/jpeg'},body:await shrink(f)});
const pos=Math.min(0,...rows.map(r=>r.pos))-1;
const r=await(await call('/rest/v1/photos',{method:'POST',headers:{Prefer:'return=representation'},body:JSON.stringify({kind:cur,cat:cur=='gallery'?cat:null,alt:$('cp').value.trim()||'Công trình Sự Kiện Đức Mạnh',src:C.url+'/storage/v1/object/public/photos/'+name,pos})})).json();rows.unshift(r[0])}
$('fl').value='';$('cp').value='';draw();st('Đã đăng ảnh, web cập nhật ngay')}catch(e){st('Lỗi: '+e.message)}$('up').disabled=false};
$('tg').onclick=$('lg1').onclick=()=>{cur='gallery';draw()};$('tw').onclick=$('lw1').onclick=()=>{cur='works';draw()};
$('go').onclick=async()=>{$('err').textContent='';try{await auth({email:$('em').value.trim(),password:$('pw').value},'password');$('pw').value='';await load()}catch(e){$('err').textContent=e.message}};
$('pw').onkeydown=e=>{if(e.key=='Enter')$('go').click()};
$('out').onclick=()=>{localStorage.removeItem('adm_rt');S=null;location.reload()};
fetch('config.json',{cache:'no-cache'}).then(r=>r.json()).then(async c=>{C=c;if(!C.url){$('err').textContent='Chưa điền config.json (url, key).';$('go').disabled=true;return}
const rt=localStorage.getItem('adm_rt');if(rt){try{await auth({refresh_token:rt},'refresh_token');await load()}catch(e){localStorage.removeItem('adm_rt')}}}).catch(()=>{$('err').textContent='Không đọc được config.json'});

const SL=[['i2','Trang chủ: ô Rạp cưới','hall','Rạp cưới'],['i3','Trang chủ: ô Bàn ghế','chairs','Bàn ghế'],['i4','Trang chủ: ô Sân khấu','stage','Sân khấu'],['i5','Trang chủ: ô Màn LED','led','Màn LED'],
['i1','Trang chủ: ảnh bìa lớn','hero'],['i6','Trang chủ: mẫu rạp 1','g1'],['i7','Trang chủ: mẫu rạp 2','g2'],['i8','Trang chủ: mẫu rạp 3','grass'],
['d1','Dịch vụ: Rạp cưới 1','hall'],['d2','Dịch vụ: Rạp cưới 2','truss2'],['d3','Dịch vụ: Bàn ghế 1','chairs'],['d4','Dịch vụ: Bàn ghế 2','tables'],['d5','Dịch vụ: Sân khấu 1','stage'],['d6','Dịch vụ: Sân khấu 2','cong'],['d7','Dịch vụ: Màn LED 1','led'],['d8','Dịch vụ: Màn LED 2','g3'],['g1','Giới thiệu: ảnh lớn','g4']];
async function saveSlot(id,data){const x=rows.find(r=>r.kind=='site'&&r.cat==id);
const r=await(await call('/rest/v1/photos'+(x?'?id=eq.'+x.id:''),{method:x?'PATCH':'POST',headers:{Prefer:'return=representation'},body:JSON.stringify({kind:'site',cat:id,pos:0,...data})})).json();
if(x)Object.assign(x,r[0]);else rows.push(r[0])}
const dropFile=async src=>{const m=String(src).split('/object/public/photos/')[1];if(m)await call('/storage/v1/object/photos/'+m,{method:'DELETE'}).catch(()=>{})};
function drawSlots(){$('sl').innerHTML='';SL.forEach(([id,label,file,title])=>{
const x=rows.find(r=>r.kind=='site'&&r.cat==id),def=file+'.jpg',src=x?x.src:def,d=document.createElement('div');d.className='it';
d.innerHTML='<img src="'+src+'" alt="" loading="lazy"><div><b>'+label+'</b>'+(title?'<input placeholder="Tên ô">':'')+'<input type="file" accept="image/*">'+(x?'<div class="r"><button class="bad">Xóa, về ảnh gốc</button></div>':'')+'</div>';
const f=d.querySelector('[type=file]'),n=d.querySelector('[placeholder]'),del=d.querySelector('button');
const run=async fn=>{try{st('Đang lưu...');await fn();draw();st('Đã lưu')}catch(e){st('Lỗi: '+e.message)}};
f.onchange=()=>run(async()=>{const name=id+'-'+Date.now().toString(36)+'.jpg';
await call('/storage/v1/object/photos/'+name,{method:'POST',headers:{'Content-Type':'image/jpeg'},body:await shrink(f.files[0])});
await saveSlot(id,{src:C.url+'/storage/v1/object/public/photos/'+name,alt:n?n.value:null});await dropFile(src)});
if(n){n.value=(x&&x.alt)||title;n.onchange=()=>run(()=>saveSlot(id,{src,alt:n.value}))}
if(del)del.onclick=()=>{if(confirm('Bỏ ảnh/tên đã đổi, về ảnh gốc?'))run(async()=>{await call('/rest/v1/photos?id=eq.'+x.id,{method:'DELETE'});await dropFile(x.src);rows=rows.filter(r=>r!==x)})};
$('sl').appendChild(d)})}
