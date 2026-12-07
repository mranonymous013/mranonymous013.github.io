document.documentElement.classList.add('js');

const menuButton = document.querySelector('.nav-toggle');
const mainNavigation = document.querySelector('#site-nav');

menuButton.addEventListener('click', () => {
  const open = menuButton.getAttribute('aria-expanded') !== 'true';
  menuButton.setAttribute('aria-expanded', String(open));
  mainNavigation.classList.toggle('is-open', open);
  menuButton.textContent = open ? 'Close menu' : 'Menu';
});

mainNavigation.addEventListener('click', event => {
  if (event.target.closest('a')) {
    mainNavigation.classList.remove('is-open');
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.textContent = 'Menu';
  }
});

const viewer = document.querySelector('#photo-viewer');
const enlargedPhoto = document.querySelector('#photo-enlarged');
const photoCaption = document.querySelector('#photo-caption');
const photoPosition = document.querySelector('#photo-position');
const originalPhotoLink = document.querySelector('#photo-original');
const previousPhoto = document.querySelector('#photo-previous');
const nextPhoto = document.querySelector('#photo-next');
let galleryLinks = [];
let currentPhoto = 0;
let photoTrigger = null;

function showPhoto() {
  const link = galleryLinks[currentPhoto];
  const caption = link.dataset.caption || link.querySelector('img')?.alt || 'CAD view';
  enlargedPhoto.src = link.href;
  enlargedPhoto.alt = caption;
  photoCaption.textContent = caption;
  photoPosition.textContent = `${currentPhoto + 1} of ${galleryLinks.length}`;
  originalPhotoLink.href = link.href;
  previousPhoto.hidden = galleryLinks.length < 2;
  nextPhoto.hidden = galleryLinks.length < 2;
}

function changePhoto(direction) {
  currentPhoto = (currentPhoto + direction + galleryLinks.length) % galleryLinks.length;
  showPhoto();
}

document.addEventListener('click', event => {
  const link = event.target.closest('a[data-lightbox]');
  if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
  event.preventDefault();
  photoTrigger = link;
  galleryLinks = [...document.querySelectorAll('a[data-lightbox]')].filter(item => item.dataset.gallery === link.dataset.gallery && !item.closest('[hidden]'));
  currentPhoto = galleryLinks.indexOf(link);
  showPhoto();
  viewer.showModal();
});

previousPhoto.addEventListener('click', () => changePhoto(-1));
nextPhoto.addEventListener('click', () => changePhoto(1));
document.querySelector('[data-close-photo]').addEventListener('click', () => viewer.close());

viewer.addEventListener('click', event => {
  if (event.target === viewer) {
    const bounds = viewer.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) viewer.close();
  }
});

viewer.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft') {
    event.preventDefault();
    changePhoto(-1);
  }
  if (event.key === 'ArrowRight') {
    event.preventDefault();
    changePhoto(1);
  }
});

viewer.addEventListener('close', () => {
  enlargedPhoto.removeAttribute('src');
  photoTrigger?.focus({ preventScroll: true });
});

document.querySelectorAll('.cad-views').forEach(group => {
  const buttons = [...group.querySelectorAll('.cad-view-button')];
  buttons.forEach(button => {
    button.addEventListener('click', () => {
      buttons.forEach(view => {
        const selected = button === view;
        view.setAttribute('aria-pressed', String(selected));
        document.getElementById(view.getAttribute('aria-controls')).hidden = !selected;
      });
    });
  });
});

const credentialFilters = document.querySelectorAll('[data-credential-filter]');
const credentialCards = [...document.querySelectorAll('[data-credential-category]')];

credentialFilters.forEach(button => {
  button.addEventListener('click', () => {
    const selected = button.dataset.credentialFilter;
    credentialFilters.forEach(filter => filter.setAttribute('aria-pressed', String(filter === button)));
    let visible = 0;
    credentialCards.forEach(card => {
      card.hidden = selected !== 'all' && card.dataset.credentialCategory !== selected;
      if (!card.hidden) visible++;
    });
    document.querySelector('#credential-results').textContent = `${visible} ${visible === 1 ? 'credential' : 'credentials'}`;
  });
});

// Support links shared before the portfolio moved to individual pages.
if (document.body.dataset.page === 'index.html') {
  const legacyPages = {
    '#project-archive': 'projects.html#work',
    '#washer-details': 'projects.html#washer-details',
    '#visits': 'experience.html#visits',
    '#leadership': 'experience.html#leadership',
    '#research': 'research.html'
  };
  if (legacyPages[location.hash]) location.replace(legacyPages[location.hash]);
}
