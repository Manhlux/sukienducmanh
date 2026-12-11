/* Thêm ảnh mới: tải file .jpg lên repo, rồi thêm 1 dòng vào danh sách bên dưới. */
const G=[
["hero.jpg","Rạp cưới rèm đỏ, trần đèn lấp lánh","Rạp rèm đỏ"],
["g1.jpg","Rạp cưới trang trí rèm và đèn","Rạp rèm đỏ"],
["g2.jpg","Dãy bàn tiệc dưới trần rèm đỏ","Rạp rèm đỏ"],
["hall.jpg","Rạp cưới sàn gạch hoa, trần rèm trắng đỏ","Rạp rèm trắng"],
["grass.jpg","Rạp cưới dựng trên sân cỏ","Rạp rèm trắng"],
["truss2.jpg","Khung rạp cưới thi công ngoài trời","Rạp rèm trắng"],
["den.jpg","Đèn chùm pha lê trang trí trần rạp","Rạp rèm trắng"],
["g3.jpg","Sân khấu cưới màn LED","Sân khấu & LED"],
["led.jpg","Sân khấu ánh sáng laser xanh","Sân khấu & LED"],
["stage.jpg","Sân khấu cưới có màn LED và bàn tiệc","Sân khấu & LED"],
["cong.jpg","Cổng cưới nơ đỏ và hoa","Cổng & bàn ghế"],
["g4.jpg","Cổng cưới trước nhà","Cổng & bàn ghế"],
["tables.jpg","Bàn tiệc cưới ghế trắng","Cổng & bàn ghế"],
["chairs.jpg","Ghế tiệc cưới màu trắng","Cổng & bàn ghế"]];
const W=[
["g1.jpg","Rạp cưới trang trí rèm và đèn"],
["g2.jpg","Dãy bàn tiệc dưới trần rèm đỏ"],
["g3.jpg","Sân khấu cưới màn LED"],
["g4.jpg","Cổng cưới trước nhà"],
["grass.jpg","Rạp cưới trên sân cỏ"],
["tables.jpg","Bàn tiệc cưới ghế trắng"]];
const fig=a=>'<figure><img src="'+a[0]+'" alt="'+a[1]+'" loading="lazy"><figcaption>'+a[1]+'</figcaption></figure>';
const gal=document.getElementById('gal'),wk=document.getElementById('works');
if(wk)wk.innerHTML=W.map(fig).join('');
if(gal){const cs=['Tất cả',...new Set(G.map(x=>x[2]))],ch=document.getElementById('chips'),grid=document.getElementById('grid');
const show=c=>{grid.innerHTML=G.filter(x=>c=='Tất cả'||x[2]==c).map(fig).join('');[...ch.children].forEach(b=>b.setAttribute('aria-pressed',b.textContent==c))};
cs.forEach(c=>{const b=document.createElement('button');b.textContent=c;b.onclick=()=>show(c);ch.appendChild(b)});show('Tất cả')}
