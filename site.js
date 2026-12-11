/* Ảnh được quản lý trong data.json (chỉnh bằng trang admin.html). */
const E=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const fig=a=>'<figure><img src="'+E(a.f)+'" alt="'+E(a.alt)+'" loading="lazy"><figcaption>'+E(a.alt)+'</figcaption></figure>';
const gal=document.getElementById('gal'),wk=document.getElementById('works');
fetch('data.json',{cache:'no-cache'}).then(r=>r.json()).then(D=>{
if(wk)wk.innerHTML=D.works.length?D.works.map(fig).join(''):'<p class="empty">Đang cập nhật công trình mới.</p>';
if(gal){const cs=['Tất cả',...new Set(D.gallery.map(x=>x.cat))],ch=document.getElementById('chips'),grid=document.getElementById('grid');
const show=c=>{grid.innerHTML=D.gallery.filter(x=>c=='Tất cả'||x.cat==c).map(fig).join('');[...ch.children].forEach(b=>b.setAttribute('aria-pressed',b.textContent==c))};
cs.forEach(c=>{const b=document.createElement('button');b.textContent=c;b.onclick=()=>show(c);ch.appendChild(b)});show('Tất cả')}
}).catch(()=>{});
