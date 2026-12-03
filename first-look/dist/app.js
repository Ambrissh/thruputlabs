(()=>{

const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const nav=document.querySelector('nav'),menu=document.querySelector('.menu');menu.onclick=()=>{const open=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(open));menu.textContent=open?'Close':'Menu';};
function closeMenu(){nav.classList.remove('open');menu.setAttribute('aria-expanded','false');menu.textContent='Menu';}
document.querySelectorAll('[data-page]').forEach(button=>button.onclick=event=>{
 event.preventDefault();
 const target={services:'about',contact:'contact'}[button.dataset.page],element=document.getElementById(target);if(!element)return;
 if(window.thruputScroll)window.thruputScroll.to(element);else element.scrollIntoView({behavior:reduced?'instant':'smooth'});
 history.replaceState(null,'','#'+target);if(target==='contact')window.dispatchEvent(new Event('contact:open'));closeMenu();
});
nav.querySelectorAll('a').forEach(link=>link.addEventListener('click',closeMenu));
})();
