'use strict';
const toggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('#navigation');
const header=toggle.closest('header');
function setMenu(open){
 nav.classList.toggle('open',open);
 toggle.setAttribute('aria-expanded',String(open));
 toggle.querySelector('.menu-label').textContent=open?'閉じる':'メニュー';
 toggle.lastElementChild.textContent=open?'×':'☰';
}
function closeMenu(){if(nav.classList.contains('open'))setMenu(false);}
toggle.addEventListener('click',()=>setMenu(!nav.classList.contains('open')));
header.addEventListener('click',event=>{if(event.target.closest('a'))closeMenu();});
for(const type of ['click','focusin']){
 document.addEventListener(type,event=>{if(!header.contains(event.target))closeMenu();});
}
const activeSearch=new URL(canonical.href).search;
for(const link of document.querySelectorAll('#navigation a, .footer-main nav a')){
 if(!link.hash && link.search===activeSearch)link.setAttribute('aria-current','page');
}
document.addEventListener('keydown',event=>{if(event.key==='Escape' && nav.classList.contains('open')){closeMenu();toggle.focus();}});
window.matchMedia('(min-width:851px)').addEventListener('change',event=>{if(event.matches)closeMenu();});
const form=document.querySelector('#contact-form');
const fields=document.querySelector('#contact-fields');
const notice=document.querySelector('.form-notice');
const status=document.querySelector('.form-result');
const review=document.querySelector('#form-review');
const submit=form.querySelector('.submit');
let confirmed=false,token='';
function showStatus(message){status.textContent=message;status.hidden=false;status.focus();}
function edit(){confirmed=false;review.hidden=true;submit.textContent='入力内容を確認する →';}
document.querySelector('#edit-message').addEventListener('click',edit);
form.addEventListener('input',()=>{edit();status.hidden=true;});
const endpoint='/contact.php';
async function prepareContact(){
 if(!['ichigo-nagi.com','www.ichigo-nagi.com'].includes(location.hostname))return;
 try{
  const response=await fetch(endpoint,{cache:'no-store'});
  if(!response.ok)return;
  const data=await response.json();
  if(!data.ok || !/^[a-f0-9]{48}$/.test(data.token))return;
  token=data.token;
  form.querySelector('.privacy p').textContent='入力内容は株式会社壱期の問い合わせ担当2名へメールで通知し、ご相談への回答・連絡のために使用します。病歴や服薬などの詳しい情報はフォームには記入しないでください。';
  notice.hidden=true;
  fields.disabled=false;
 }catch{/* Remain disabled until the server is available. */}
}
prepareContact();
form.addEventListener('submit',async event=>{
 event.preventDefault();if(submit.disabled||fields.disabled||!form.reportValidity())return;
 if(!confirmed){
  const dl=review.querySelector('dl');dl.replaceChildren();
  for(const [key,label] of [['kind','種類'],['name','お名前'],['email','メール'],['phone','電話'],['message','内容']]){const dt=document.createElement('dt');dt.textContent=label;const dd=document.createElement('dd');dd.textContent=form.elements[key].value||'未入力';dl.append(dt,dd);}
  confirmed=true;review.hidden=false;submit.textContent='この内容で送信する →';review.scrollIntoView({block:'center'});return;
 }

 if(!token){submit.disabled=true;await prepareContact();submit.disabled=false;if(!confirmed)return;}
 if(!token){showStatus('ページを再読み込みしてから、もう一度お試しください。');return;}
 const data=Object.fromEntries(new FormData(form));
 data.consent=form.elements.consent.checked;
 data.token=token;
 submit.disabled=true;
 fields.disabled=true;
 submit.textContent='送信中…';
 try{
  const response=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
  if(response.status===429)return showStatus('送信回数の上限に達しました。1時間ほどおいてお試しください。');
  if(response.status===422)return showStatus('入力内容とメールアドレスをご確認ください。');
  if(response.status===403)return showStatus('送信できませんでした。Cookieを有効にして、もう一度お試しください。');
  if(!response.ok || !(await response.json()).ok)throw new Error();
  form.reset();edit();
  showStatus('お問い合わせを受け付けました。担当者からのご連絡をお待ちください。');
 }catch{
  showStatus('送信を確認できませんでした。時間をおいてもう一度お試しください。');
 }finally{
  token='';
  fields.disabled=false;
  submit.disabled=false;
  submit.textContent=confirmed?'この内容で送信する →':'入力内容を確認する →';
 }
});
