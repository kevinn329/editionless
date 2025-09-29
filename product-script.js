function supportsAvif() {
  const canvas = document.createElement("canvas");
  if (!canvas.getContext) return false;
  return canvas.toDataURL("image/avif").indexOf("data:image/avif") === 0;
}

const menuIcon = document.querySelector('.menu-icon');
const sideMenu = document.getElementById('sideMenu');

menuIcon.addEventListener('click', () => {
  sideMenu.classList.toggle('open');
});

function toggleDropdown(id) {
  const content = document.getElementById(id);
  if (content.style.display === 'block') {
    content.style.display = 'none';
  } else {
    content.style.display = 'block';
  }
}

// Carousel logic using data attributes
const carouselImage = document.getElementById('carouselImage');
const nextButton = document.getElementById('nextBtn');
const prevButton = document.getElementById('prevBtn');

if (carouselImage && nextButton && prevButton) {
  let imageList = carouselImage.getAttribute('data-images');
  if (!supportsAvif()) {
    imageList = imageList.replaceAll('.avif', '.jpg');
  }
  const images = imageList ? imageList.split(',') : [];
  let currentIndex = 0;

  function updateImage() {
    carouselImage.src = images[currentIndex].trim();
  }


  if (images.length > 0) {
    updateImage();

    // Dot functionality
    const dots = document.querySelectorAll(".carousel-dots .dot");

    function updateDots(activeIndex) {
      dots.forEach((dot, index) => {
        dot.classList.toggle("active", index === activeIndex);
      });
    }

    function handleImageUpdate() {
      updateImage();
      updateDots(currentIndex);
    }

    // Replace updateImage() calls with handleImageUpdate()
    nextButton.addEventListener('click', () => {
      currentIndex = (currentIndex + 1) % images.length;
      handleImageUpdate();
    });

    prevButton.addEventListener('click', () => {
      currentIndex = (currentIndex - 1 + images.length) % images.length;
      handleImageUpdate();
    });

    dots.forEach((dot, index) => {
      dot.addEventListener('click', () => {
        currentIndex = index;
        handleImageUpdate();
      });
    });

    handleImageUpdate(); // Initial load

    // Swipe functionality
    let touchStartX = 0;
    let touchEndX = 0;

    carouselImage.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].screenX;
    });

    carouselImage.addEventListener('touchend', (e) => {
      touchEndX = e.changedTouches[0].screenX;
      handleSwipe();
    });

    function handleSwipe() {
      if (touchEndX < touchStartX - 50) {
        currentIndex = (currentIndex + 1) % images.length;
        handleImageUpdate();
      } else if (touchEndX > touchStartX + 50) {
        currentIndex = (currentIndex - 1 + images.length) % images.length;
        handleImageUpdate();
      }
    }
  }
}
document.addEventListener("DOMContentLoaded", () => {
  const carouselImages = document.querySelectorAll(".carousel-image");
  const lightbox = document.getElementById("lightbox-overlay");
  const lightboxImage = document.getElementById("lightbox-image");
  const prevBtn = document.querySelector(".lightbox-prev");
  const nextBtn = document.querySelector(".lightbox-next");

  let currentImageIndex = 0;
  let currentImageSet = [];

  // Attach click listeners with global image order
  let globalImagesRaw = carouselImage.getAttribute("data-images");
  if (!supportsAvif()) {
    globalImagesRaw = globalImagesRaw.replaceAll(".avif", ".jpg");
  }
  const globalImages = globalImagesRaw.split(",").map(img => img.trim());

  globalImages.forEach((src) => {
    const img = new Image();
    img.src = src;
  });

  function openLightbox(index, imageSet) {
    currentImageIndex = index;
    currentImageSet = imageSet;
    lightboxImage.src = imageSet[index];
    lightboxImage.onerror = () => {
      lightboxImage.src = "img/fallback-image.webp";
    };
    lightbox.style.display = "flex";
    lightboxImage.style.cursor = "default";
  }

  function closeLightbox() {
    lightbox.style.display = "none";
    lightboxImage.src = "";
    isZoomed = false;
    currentX = 0;
    currentY = 0;
    scale = 1;
    lightboxImage.style.transform = "scale(1)";
    lightboxImage.style.cursor = "default";
  }

  function showNextImage() {
    currentImageIndex = (currentImageIndex + 1) % currentImageSet.length;
    lightboxImage.src = currentImageSet[currentImageIndex];
  }

  function showPrevImage() {
    currentImageIndex = (currentImageIndex - 1 + currentImageSet.length) % currentImageSet.length;
    lightboxImage.src = currentImageSet[currentImageIndex];
  }

  carouselImages.forEach((img) => {
    img.addEventListener("click", () => {
      const currentSrc = carouselImage.getAttribute("src").trim();
      const index = globalImages.findIndex((src) => currentSrc.endsWith(src));
      openLightbox(index !== -1 ? index : 0, globalImages);
    });
  });

  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) {
      closeLightbox();
    }
  });

  nextBtn.addEventListener("click", showNextImage);
  prevBtn.addEventListener("click", showPrevImage);

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowRight") showNextImage();
    if (e.key === "ArrowLeft") showPrevImage();
  });

  // Swipe support for lightbox on mobile
  let lightboxTouchStartX = 0;
  let lightboxTouchEndX = 0;

  lightbox.addEventListener("touchstart", (e) => {
    lightboxTouchStartX = e.changedTouches[0].screenX;
  });

  lightbox.addEventListener("touchend", (e) => {
    lightboxTouchEndX = e.changedTouches[0].screenX;
    handleLightboxSwipe();
  });

  function handleLightboxSwipe() {
    const swipeThreshold = 50;
    if (lightboxTouchEndX < lightboxTouchStartX - swipeThreshold) {
      showNextImage();
    } else if (lightboxTouchEndX > lightboxTouchStartX + swipeThreshold) {
      showPrevImage();
    }
  }

  // Zoom config

  let isZoomed = false;
  let isDragging = false;
  let dragJustEnded = false;
  let startX, startY;
  let currentX = 0;
  let currentY = 0;
  let scale = 1;

  lightboxImage.addEventListener("dblclick", (e) => {
    e.preventDefault();
    isZoomed = !isZoomed;
    if (!isZoomed) {
      scale = 1;
      currentX = 0;
      currentY = 0;
      lightboxImage.style.transform = "scale(1)";
      lightboxImage.style.cursor = isDragging ? "grabbing" : "default";
    } else {
      scale = 2;
      lightboxImage.style.transform = `scale(${scale}) translate(${currentX}px, ${currentY}px)`;
      lightboxImage.style.cursor = isDragging ? "grabbing" : "default";
    }
  });

  lightboxImage.addEventListener("wheel", (e) => {
    e.preventDefault();
    const zoomSpeed = 0.0012;
    scale *= 1 - e.deltaY * zoomSpeed;
    scale = Math.min(Math.max(1, scale), 5);
    isZoomed = scale > 1;
    if (scale === 1) {
      currentX = 0;
      currentY = 0;
    }
    lightboxImage.style.transform = `scale(${scale}) translate(${currentX}px, ${currentY}px)`;
    lightboxImage.style.cursor = isDragging ? "grabbing" : "default";
  });

  // Pan (drag) functionality when zoomed
  lightboxImage.addEventListener("mousedown", (e) => {
    if (!isZoomed) return;
    isDragging = true;
    startX = e.clientX - currentX;
    startY = e.clientY - currentY;
    lightboxImage.style.cursor = "grabbing";
    e.preventDefault();
  });

  let animationFrameId;

  document.addEventListener("mousemove", (e) => {
    if (!isDragging) return;
    currentX = e.clientX - startX;
    currentY = e.clientY - startY;
    if (animationFrameId) cancelAnimationFrame(animationFrameId);
    animationFrameId = requestAnimationFrame(() => {
      lightboxImage.style.transform = `scale(${scale}) translate(${currentX}px, ${currentY}px)`;
    });
  });

  document.addEventListener("mouseup", () => {
    if (!isDragging) return;
    isDragging = false;
    dragJustEnded = true;
    lightboxImage.style.cursor = "default";
    if (animationFrameId) cancelAnimationFrame(animationFrameId);
  });
});