const R='Manhlux/sukienducmanh',API='https://api.github.com/repos/'+R+'/contents/',$=i=>document.getElementById(i);
let T=localStorage.getItem('gh_token')||'',D={gallery:[],works:[]},sha=null,cur='gallery',dirty=false;
const H=()=>({Authorization:'Bearer '+T,Accept:'application/vnd.github+json','Content-Type':'application/json'});
const st=(m)=>$('msg').textContent=m;
async function gh(p,o){const r=await fetch(API+p,o);if(!r.ok){let t='';try{t=(await r.json()).message}catch(e){}throw new Error(r.status+(t?': '+t:''))}return r.json()}
async function load(){st('Đang tải...');const j=await gh('data.json?ref=main&t='+Date.now(),{headers:H()});sha=j.sha;D=JSON.parse(decodeURIComponent(escape(atob(j.content.replace(/\n/g,'')))));D.gallery=D.gallery||[];D.works=D.works||[];dirty=false;$('lg').hidden=true;$('ap').hidden=false;$('sv').disabled=false;draw();st('Đã kết nối')}
async function save(){const body={message:'Cập nhật ảnh website',content:btoa(unescape(encodeURIComponent(JSON.stringify(D,null,1)))),sha,branch:'main'};const j=await gh('data.json',{method:'PUT',headers:H(),body:JSON.stringify(body)});sha=j.content.sha;dirty=false;st('Đã lưu. Website cập nhật sau khoảng 1 phút.')}
function shrink(f){return new Promise((ok,no)=>{const i=new Image();i.onload=()=>{const s=Math.min(1,1600/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=Math.round(i.width*s);c.height=Math.round(i.height*s);c.getContext('2d').drawImage(i,0,0,c.width,c.height);ok(c.toDataURL('image/jpeg',.88).split(',')[1])};i.onerror=()=>no(new Error('Không đọc được ảnh'));i.src=URL.createObjectURL(f)})}
const slug=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/\.[^.]+$/,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,30)||'anh';
function cats(){return [...new Set(D.gallery.map(x=>x.cat))]}
function draw(){
$('cl').innerHTML=cats().map(c=>'<option value="'+c.replace(/"/g,'&quot;')+'">').join('');
$('cw').hidden=cur!='gallery';$('tg').className=$('lg1').className=cur=='gallery'?'on':'';$('tw').className=$('lw1').className=cur=='works'?'on':'';
const L=D[cur];$('ls').innerHTML=L.length?'':'<small>Chưa có ảnh.</small>';
L.forEach((x,n)=>{const d=document.createElement('div');d.className='it';
d.innerHTML='<img src="'+x.f+'" alt=""><div><input type="text" value="" data-k="alt" placeholder="Mô tả">'+(cur=='gallery'?'<input type="text" value="" data-k="cat" list="cl" placeholder="Danh mục">':'')+'<div class="r"><button class="s" data-a="u">Lên</button><button class="s" data-a="d">Xuống</button><button class="d" data-a="x">Xóa</button></div></div>';
d.querySelectorAll('input').forEach(i=>{i.value=x[i.dataset.k]||'';i.oninput=()=>{x[i.dataset.k]=i.value;dirty=true;st('Có thay đổi chưa lưu')}});
d.querySelectorAll('button').forEach(b=>b.onclick=()=>{const a=b.dataset.a;if(a=='x'){if(!confirm('Bỏ ảnh này khỏi website?'))return;L.splice(n,1)}else{const m=a=='u'?n-1:n+1;if(m<0||m>=L.length)return;[L[n],L[m]]=[L[m],L[n]]}dirty=true;st('Có thay đổi chưa lưu');draw()});
$('ls').appendChild(d)})}
$('cn').onclick=async()=>{T=$('tk').value.trim()||T;if(!T){st('Hãy dán mã truy cập');return}try{await load();localStorage.setItem('gh_token',T)}catch(e){st('Lỗi kết nối: '+e.message)}};
$('ex').onclick=()=>{localStorage.removeItem('gh_token');T='';$('tk').value='';st('Đã thoát')};
$('tg').onclick=$('lg1').onclick=()=>{cur='gallery';draw()};$('tw').onclick=$('lw1').onclick=()=>{cur='works';draw()};
$('sv').onclick=async()=>{try{st('Đang lưu...');await save()}catch(e){st('Lỗi lưu: '+e.message)}};
$('up').onclick=async()=>{const fs=[...$('fl').files];if(!fs.length){st('Chưa chọn ảnh');return}
const cat=$('ct').value.trim();if(cur=='gallery'&&!cat){st('Hãy nhập danh mục');return}
$('up').disabled=true;try{let k=0;for(const f of fs){st('Đang tải ảnh '+(++k)+'/'+fs.length+'...');const name=slug(f.name)+'-'+Date.now().toString(36)+'.jpg';
const content=await shrink(f);await gh(name,{method:'PUT',headers:H(),body:JSON.stringify({message:'Thêm ảnh '+name,content,branch:'main'})});
const it={f:name,alt:$('cp').value.trim()||'Công trình Sự Kiện Đức Mạnh'};if(cur=='gallery')it.cat=cat;D[cur].unshift(it)}
await save();$('fl').value='';$('cp').value='';draw()}catch(e){st('Lỗi tải: '+e.message)}$('up').disabled=false};
window.onbeforeunload=e=>{if(dirty){e.preventDefault();return''}};
if(T){$('tk').value=T;$('cn').click()}
