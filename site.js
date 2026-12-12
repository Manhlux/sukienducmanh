/* Ảnh lấy từ Supabase (nếu đã cấu hình config.json), không được thì dùng data.json. */
const E=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const fig=a=>'<figure><img src="'+E(a.f)+'" alt="'+E(a.alt)+'" loading="lazy"><figcaption>'+E(a.alt)+'</figcaption></figure>';
const gal=document.getElementById('gal'),wk=document.getElementById('works');
const fromDB=C=>fetch(C.url+'/rest/v1/photos?select=*&order=pos.asc',{headers:{apikey:C.key}}).then(r=>{if(!r.ok)throw 0;return r.json()}).then(R=>({gallery:R.filter(x=>x.kind=='gallery').map(x=>({f:x.src,alt:x.alt,cat:x.cat||'Khác'})),works:R.filter(x=>x.kind=='works').map(x=>({f:x.src,alt:x.alt}))}));
fetch('config.json',{cache:'no-cache'}).then(r=>r.json()).catch(()=>({}))
.then(C=>C.url?fromDB(C):Promise.reject()).catch(()=>fetch('data.json',{cache:'no-cache'}).then(r=>r.json()))
.then(D=>{
if(wk)wk.innerHTML=D.works.length?D.works.map(fig).join(''):'<p class="empty">Đang cập nhật công trình mới.</p>';
if(gal){const cs=['Tất cả',...new Set(D.gallery.map(x=>x.cat))],ch=document.getElementById('chips'),grid=document.getElementById('grid');
const show=c=>{grid.innerHTML=D.gallery.filter(x=>c=='Tất cả'||x.cat==c).map(fig).join('');[...ch.children].forEach(b=>b.setAttribute('aria-pressed',b.textContent==c))};
cs.forEach(c=>{const b=document.createElement('button');b.textContent=c;b.onclick=()=>show(c);ch.appendChild(b)});show('Tất cả')}
}).catch(()=>{});

/* Ảnh trang chủ, dịch vụ, giới thiệu đã đổi trong admin */
fetch('config.json',{cache:'no-cache'}).then(r=>r.json()).then(C=>fetch(C.url+'/rest/v1/photos?kind=eq.site&select=*',{headers:{apikey:C.key},cache:'no-cache'})).then(r=>r.ok?r.json():[]).then(R=>R.forEach(x=>{
const i=document.querySelector('img[data-s="'+x.cat+'"]');if(!i)return;i.src=x.src;
const t=i.parentNode.querySelector('span');if(t&&x.alt){t.textContent=x.alt;i.alt=x.alt}})).catch(()=>{});
