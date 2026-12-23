
const P="https://images.pexels.com/photos/",Q="?auto=compress&cs=tinysrgb&w=700";
const halls=[
 {n:"Mlimani Grand Hall",cap:500,price:2500000,img:P+"35143280/pexels-photo-35143280/free-photo-of-elegant-wedding-table-setup-with-reserved-sign.jpeg"+Q},
 {n:"Bahari Garden Hall",cap:250,price:1500000,img:P+"7248005/pexels-photo-7248005.jpeg"+Q},
 {n:"Kijitonyama Suite",cap:100,price:700000,img:P+"17294687/pexels-photo-17294687/free-photo-of-decorated-table-in-restaurant.jpeg"+Q}
];
const $=id=>document.getElementById(id);
const tsh=n=>"TSh "+n.toLocaleString("en-US");
const iso=d=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
const esc=s=>String(s).replace(/[&<>"]/g,c=>"&#"+c.charCodeAt(0)+";");
const today=iso(new Date());
let bookings=[],view=new Date(),current;view.setDate(1);
try{bookings=JSON.parse(localStorage.getItem("bookings"))||[]}catch(e){}
const find=(h,d)=>bookings.find(b=>b.hall==h&&b.date==d);

function render(){
  try{localStorage.setItem("bookings",JSON.stringify(bookings))}catch(e){}
if($("hallGrid")){
  const d=$("checkDate").value;
  $("hallGrid").innerHTML=halls.map((h,i)=>`<article class="hall"><img src="${h.img}" alt="${h.n}"><div><h3>${h.n}</h3><p>Up to ${h.cap} guests<br>${tsh(h.price)} per day</p><p class="${find(i,d)?"busy":"free"}">${find(i,d)?"Taken":"Available"} on ${d}</p><button ${find(i,d)?"disabled style='opacity:.4'":""} onclick="pick(${i},'${d}')">Book this hall</button></div></article>`).join("");

}
if($("cal")){
  const y=view.getFullYear(),m=view.getMonth(),h=+$("calHall").value;
  $("month").textContent=view.toLocaleString("en",{month:"long",year:"numeric"});
  let c=["Su","Mo","Tu","We","Th","Fr","Sa"].map(x=>`<b>${x}</b>`).join("")+"<span></span>".repeat(view.getDay());
  for(let i=1;i<=new Date(y,m+1,0).getDate();i++){
    const day=iso(new Date(y,m,i)),b=find(h,day);
    c+=`<button class="${b?b.status:""}" ${b||day<today?"disabled":""} style="${b?"opacity:1":""}" aria-label="${day} ${b?b.status:"free"}" onclick="pick(${h},'${day}')">${i}</button>`;
  }
  $("cal").innerHTML=c;

}
if($("list")){
  $("list").innerHTML=bookings.length?`<table><tr><th>Ref</th><th>Hall</th><th>Date</th><th>Name</th><th>Paid</th><th>Status</th><th></th></tr>${bookings.map((b,i)=>`<tr><td>${b.ref}</td><td>${halls[b.hall].n}</td><td>${b.date}</td><td>${esc(b.name)}</td><td>${tsh(b.paid)}</td><td>${b.status=="Paid"?(b.paid<halls[b.hall].price?"Deposit paid":"Fully paid"):"Awaiting payment"}</td><td>${b.paid<halls[b.hall].price?`<button class="ghost" onclick="openPay(${i})">Pay</button> `:""}<button class="ghost" onclick="cancelB(${i},this)">Cancel</button></td></tr>`).join("")}</table>`:"No bookings yet. Pick a date above to make your first one.";

}
if($("form")){
  const s=halls[$("hall").value];
  $("price").innerHTML=`Price: <b>${tsh(s.price)}</b>. Deposit (30%): <b>${tsh(s.price*.3)}</b>`;
  $("guests").max=s.cap;
}
}
function pick(h,d){location.href="book.html?hall="+h+"&date="+d}
function openPay(i){
  current=bookings[i];
  const price=halls[current.hall].price,left=price-current.paid;
  $("payInfo").textContent=current.ref+", "+halls[current.hall].n+", "+current.date;
  $("amount").innerHTML=(current.paid?"":`<option value="${price*.3}">Deposit ${tsh(price*.3)}</option>`)+`<option value="${left}">Balance in full ${tsh(left)}</option>`;
  $("pay").showModal();
}
function cancelB(i,btn){
  if(!btn.dataset.sure){btn.dataset.sure=1;btn.textContent="Tap again to cancel";return}
  bookings.splice(i,1);render();
}
if($("form"))$("form").onsubmit=e=>{
  e.preventDefault();
  const h=+$("hall").value,d=$("date").value;
  if(find(h,d)){$("msg").textContent="That hall is already taken on "+d+". Choose another date or hall.";return}
  bookings.push({ref:"UH"+Date.now().toString().slice(-6),hall:h,date:d,name:$("name").value,phone:$("phone").value,type:$("type").value,guests:$("guests").value,paid:0,status:"Pending"});
  e.target.reset();$("hall").value=h;$("msg").textContent="Hall reserved. Pay the deposit to confirm it.";
  render();openPay(bookings.length-1);
};
if($("payForm"))$("payForm").onsubmit=e=>{
  e.preventDefault();
  current.paid+=+$("amount").value;current.status="Paid";
  e.target.reset();$("pay").close();$("msg").textContent="Payment received. Booking "+current.ref+" is confirmed.";render();
};
["hall","calHall"].forEach(i=>{if($(i))$(i).innerHTML=halls.map((h,n)=>`<option value="${n}">${h.n}</option>`).join("")});
if($("checkDate"))$("checkDate").value=$("checkDate").min=today;
if($("date")){
  $("date").min=today;
  const q=new URLSearchParams(location.search);
  if(halls[q.get("hall")])$("hall").value=q.get("hall");
  if(q.get("date"))$("date").value=q.get("date");
}
["checkDate","calHall","hall"].forEach(i=>{if($(i))$(i).onchange=render});
if($("prev"))$("prev").onclick=()=>{view.setMonth(view.getMonth()-1);render()};
if($("next"))$("next").onclick=()=>{view.setMonth(view.getMonth()+1);render()};
if($("cform"))$("cform").onsubmit=e=>{e.preventDefault();e.target.reset();$("cmsg").textContent="Message received (demo only, nothing was sent)."};
render();
document.querySelector(".menu").onclick=function(){
  const open=$("links").classList.toggle("open");
  this.setAttribute("aria-expanded",open);
  this.textContent=open?"\u2715 Close":"\u2630 Menu";
};
