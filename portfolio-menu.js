const menu = document.querySelector('header .menu');
const navigation = document.querySelector('header nav');
if (menu && navigation) {
  navigation.id = 'main-navigation';
  menu.setAttribute('aria-controls', navigation.id);
  function setMenu(open) {
    menu.setAttribute('aria-expanded', String(open));
    navigation.classList.toggle('is-open', open);
  }
  setMenu(false);
  menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
  navigation.addEventListener('click', () => setMenu(false));
  window.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
      setMenu(false);
      menu.focus();
    }
  });
}
