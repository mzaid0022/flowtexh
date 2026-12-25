document.querySelectorAll('.menu-toggle').forEach(button => {
  const header = button.closest('.w');
  const nav = document.getElementById(button.getAttribute('aria-controls'));

  function closeMenu() {
    header.classList.remove('nav-open');
    button.setAttribute('aria-expanded', 'false');
    button.setAttribute('aria-label', 'Open navigation menu');
  }

  button.addEventListener('click', () => {
    const isOpen = button.getAttribute('aria-expanded') !== 'true';
    header.classList.toggle('nav-open', isOpen);
    button.setAttribute('aria-expanded', String(isOpen));
    button.setAttribute('aria-label', isOpen ? 'Close navigation menu' : 'Open navigation menu');
  });

  nav.addEventListener('click', event => {
    if (event.target.closest('a')) closeMenu();
  });

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && button.getAttribute('aria-expanded') === 'true') {
      closeMenu();
      button.focus();
    }
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth > 760) closeMenu();
  });
});

const navQuoteLink = document.querySelector('header .w > a.b[href="index.html#quote"]');
let navQuoteCount;

function updateNavQuoteCount(count) {
  if (!navQuoteLink) return;
  if (!navQuoteCount) {
    navQuoteCount = document.createElement('span');
    navQuoteCount.className = 'quote-count';
    navQuoteCount.setAttribute('aria-live', 'polite');
    navQuoteCount.setAttribute('aria-atomic', 'true');
    navQuoteLink.append(navQuoteCount);
  }

  navQuoteCount.textContent = String(count);
  navQuoteCount.hidden = count === 0;
  navQuoteLink.setAttribute(
    'aria-label',
    count === 0 ? 'Get a quote' : `Get a quote for ${count} selected product${count === 1 ? '' : 's'}`
  );
}

const productCatalogue = document.getElementById('product-catalogue');
if (productCatalogue) {
  const cards = [...productCatalogue.querySelectorAll('.card')];
  const availableProducts = new Set(cards.map(card => card.querySelector('h3').textContent.trim()));
  const selectedProducts = new Set(
    new URLSearchParams(location.search)
      .getAll('product')
      .filter(productName => availableProducts.has(productName))
  );
  const quoteLinks = document.querySelectorAll('a[href="index.html#quote"]');
  function updateQuoteLinks() {
    const params = new URLSearchParams();
    selectedProducts.forEach(productName => params.append('product', productName));
    const query = params.toString();
    quoteLinks.forEach(link => {
      link.href = `index.html${query ? `?${query}` : ''}#quote`;
    });
  }

  function updateProductButton(button, productName) {
    const isSelected = selectedProducts.has(productName);
    button.classList.toggle('is-selected', isSelected);
    button.setAttribute('aria-pressed', String(isSelected));
    button.setAttribute('aria-label', isSelected ? `Remove ${productName} from quote` : `Add ${productName} to quote`);
    button.textContent = isSelected ? 'Added' : 'Add to Quote';
  }

  function updateSelectionUrl() {
    const url = new URL(location.href);
    url.searchParams.delete('product');
    selectedProducts.forEach(productName => url.searchParams.append('product', productName));
    history.replaceState(null, '', `${url.pathname}${url.search}${url.hash}`);
  }

  cards.forEach(card => {
    const productName = card.querySelector('h3').textContent.trim();
    const button = document.createElement('button');
    button.className = 'b add-to-quote';
    button.type = 'button';
    updateProductButton(button, productName);
    button.addEventListener('click', () => {
      if (selectedProducts.has(productName)) {
        selectedProducts.delete(productName);
      } else {
        selectedProducts.add(productName);
      }

      updateProductButton(button, productName);
      updateSelectionUrl();
      updateQuoteLinks();
      updateNavQuoteCount(selectedProducts.size);
    });
    card.append(button);
  });

  updateQuoteLinks();
  updateNavQuoteCount(selectedProducts.size);
}

const homeProductList = document.getElementById('list');
const homeProductCount = document.getElementById('n');
if (homeProductList && homeProductCount) {
  updateNavQuoteCount(Number(homeProductCount.textContent));
  homeProductList.addEventListener('click', event => {
    if (event.target.closest('button[data-p]')) {
      updateNavQuoteCount(Number(homeProductCount.textContent));
    }
  });
}
