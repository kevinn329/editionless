const mainArt = document.querySelector(".main-art");
const magnifier = document.querySelector(".magnifier");

function updateMagnifier(e) {
  const rect = mainArt.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;

  const xPercent = (x / rect.width) * 100;
  const yPercent = (y / rect.height) * 100;

  magnifier.style.backgroundImage = `url(${mainArt.src})`;
  magnifier.style.backgroundPosition = `${xPercent}% ${yPercent}%`;
  magnifier.style.backgroundSize = `${rect.width * 3}px ${rect.height * 3}px`;
}
/*
// Always show magnifier and update on mouse move
mainArt.addEventListener("mousemove", updateMagnifier);
window.addEventListener("load", () => {
  const rect = mainArt.getBoundingClientRect();
  const fakeEvent = {
    clientX: rect.left + rect.width * 0.22, // fine-tuned to hit your target
    clientY: rect.top + rect.height * 0.83
  };
  updateMagnifier(fakeEvent);
});
*/

// Toggle side menu
const menuIcon = document.querySelector('.menu-icon');
const sideMenu = document.getElementById('sideMenu');

menuIcon.addEventListener('click', () => {
  sideMenu.classList.toggle('open');
});

// Shrinking header effect on scroll (mobile only)
function adjustHeaderHeight() {
  const header = document.querySelector(".header-inner");
  if (window.innerWidth <= 768) {
    const maxHeight = 55;
    const minHeight = 50;
    const scrollRange = 200;

    let scrollY = Math.min(window.scrollY, scrollRange);
    let newHeight = maxHeight - ((maxHeight - minHeight) * (scrollY / scrollRange));
    header.style.height = `${newHeight}px`;
  }
}

window.addEventListener("scroll", adjustHeaderHeight);
window.addEventListener("load", adjustHeaderHeight);
