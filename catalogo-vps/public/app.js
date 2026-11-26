const byId = (id) => document.getElementById(id);
function el(tag, content, className) {
  const node = document.createElement(tag);
  if (content) node.textContent = content;
  if (className) node.className = className;
  return node;
}
const norm = (value) => value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
const catalogUrl = new URL(document.querySelector('meta[name="catalog-api"]').content, location.href);
const photoBase = new URL('../', catalogUrl);
const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const formatPrice = (cents) => currency.format(cents / 100);
const discountPercent = 20;
const salePrice = (cents) => Math.round(cents * (100 - discountPercent) / 100);
const paymentTerms = 'Black Friday: 20% de desconto à vista ou parcelamento em até 3x no cartão pelo preço de tabela.';
const whatsappUrl = (message) => 'https://wa.me/5567992664462?text=' + encodeURIComponent(message);
byId('summer-order').href = whatsappUrl('Olá! Vim pelo catálogo Maissa e gostaria de encomendar peças da coleção Verão 2027 da DiCorpo. Podem me ajudar com modelos, cores, tamanhos e prazo de entrega?');

function carousel(product) {
  const photos = product.photos ?? (product.photo ? [product.photo] : []);
  const gallery = el('div', '', 'carousel');
  gallery.setAttribute('role', 'group');
  gallery.setAttribute('aria-roledescription', 'carrossel');
  gallery.setAttribute('aria-label', 'Fotos de ' + product.name);
  if (!photos.length) {
    gallery.append(el('div', 'Foto em breve', 'photo-placeholder'));
    return gallery;
  }
  const track = el('div', '', 'carousel-track');
  track.id = 'fotos-' + product.ref;
  track.tabIndex = 0;
  track.setAttribute('aria-label', 'Deslize para ver as fotos de ' + product.name);
  photos.forEach((photo, index) => {
    const slide = el('div', '', 'carousel-slide');
    const img = el('img');
    img.src = new URL(photo, photoBase).href;
    img.alt = product.name + ' · foto ' + (index + 1) + ' de ' + photos.length;
    img.loading = 'lazy';
    img.addEventListener('error', () => slide.replaceChildren(el('div', 'Foto indisponível', 'photo-placeholder')));
    slide.append(img);
    track.append(slide);
  });
  gallery.append(track);
  if (photos.length > 1) {
    const controls = el('div', '', 'carousel-controls');
    const previous = el('button', '←');
    const next = el('button', '→');
    const count = el('span');
    count.setAttribute('aria-live', 'polite');
    let index = 0;
    function update() {
      index = Math.max(0, Math.min(photos.length - 1, Math.round(track.scrollLeft / (track.clientWidth || 1))));
      count.textContent = (index + 1) + ' / ' + photos.length;
      previous.disabled = index === 0;
      next.disabled = index === photos.length - 1;
    }
    for (const [button, label, direction] of [[previous, 'Foto anterior', -1], [next, 'Próxima foto', 1]]) {
      button.type = 'button';
      button.setAttribute('aria-label', label + ' de ' + product.name);
      button.setAttribute('aria-controls', track.id);
      button.addEventListener('click', () => track.scrollTo({ left: (index + direction) * track.clientWidth, behavior: 'smooth' }));
    }
    track.addEventListener('scroll', update, { passive: true });
    controls.append(previous, count, next);
    gallery.append(controls);
    update();
  }
  return gallery;
}

fetch(catalogUrl).then((response) => {
  if (!response.ok) throw new Error();
  return response.json();
}).then((products) => {
  const lastCategories = new Set(['Meias', 'Masculino']);
  products.sort((a, b) => Number(lastCategories.has(a.category)) - Number(lastCategories.has(b.category)));
  const category = byId('categoria');
  const size = byId('tamanho');
  const search = byId('busca');
  const grade = byId('grade');
  for (const name of [...new Set(products.map((p) => p.category))].sort()) {
    category.add(new Option(name, name));
  }
  function render() {
    grade.replaceChildren();
    const query = norm(search.value.trim());
    let count = 0;
    for (const product of products) {
      if (category.value && category.value !== product.category) continue;
      const variants = product.variants.filter(({ color, size: variantSize }) =>
        (!size.value || size.value === variantSize) &&
        norm([product.name, product.ref, product.category, color].join(' ')).includes(query));
      if (!variants.length) continue;
      count++;
      const card = el('article', '', 'card');
      const gallery = carousel(product);
      gallery.append(el('span', 'BLACK FRIDAY · 20% OFF à vista', 'black-friday-badge'));
      card.append(gallery);
      const info = el('section');
      info.append(el('p', 'REF. ' + product.ref, 'eyebrow'), el('h3', product.name));
      if (product.readyToShip) info.append(el('p', 'Pronta entrega', 'availability'));
      const prices = variants.map((variant) => variant.priceCents);
      const lowestPrice = Math.min(...prices);
      const startingAt = prices.every((price) => price === lowestPrice) ? '' : 'A partir de ';
      const originalPrice = el('p', startingAt + 'De ', 'price-original');
      originalPrice.append(el('s', formatPrice(lowestPrice)));
      const discountedPrice = el('p', startingAt + 'Por ' + formatPrice(salePrice(lowestPrice)), 'price');
      discountedPrice.append(el('small', ' à vista'));
      info.append(originalPrice, discountedPrice);
      info.append(el('p', paymentTerms, 'payment-terms'));
      if (product.description) info.append(el('p', product.description));
      if (product.photos?.length || product.photo) info.append(el('p', 'Confira as cores e os tamanhos disponíveis abaixo.', 'caption'));
      const list = el('ul');
      for (const variant of variants) {
        const row = el('li');
        const variantPrice = el('span', formatPrice(salePrice(variant.priceCents)) + ' à vista', 'variant-price');
        variantPrice.append(el('small', formatPrice(variant.priceCents) + ' no cartão'));
        row.append(el('span', variant.color), el('strong', variant.size === 'U' ? 'Único' : variant.size), variantPrice);
        list.append(row);
      }
      info.append(list);
      const order = el('a', 'Pedir no WhatsApp ↗', 'button order-button');
      const options = variants.map((variant) => variant.color + ' · tamanho ' + (variant.size === 'U' ? 'único' : variant.size) + ' · ' + formatPrice(salePrice(variant.priceCents)) + ' à vista na Black Friday (preço de tabela: ' + formatPrice(variant.priceCents) + ')');
      order.href = whatsappUrl(['Olá! Vim pelo catálogo Maissa e tenho interesse nesta peça:', product.name, 'Referência: ' + product.ref, 'Pronta entrega', '', 'Opções que estou vendo:', ...options, '', 'Pagamento: ' + paymentTerms, '', 'Pode confirmar a disponibilidade e me ajudar a finalizar o pedido?'].join('\n'));
      order.target = '_blank';
      order.rel = 'noopener noreferrer';
      order.setAttribute('aria-label', 'Pedir ' + product.name + ', referência ' + product.ref + ', pelo WhatsApp');
      info.append(order);
      card.append(info);
      grade.append(card);
    }
    byId('total').textContent = count === 0 ? 'Nenhuma peça encontrada com esses filtros.' :
      count === 1 ? '1 referência' : count + ' referências';
  }
  for (const field of [search, category, size]) field.addEventListener('input', render);
  render();
}).catch(() => { byId('total').textContent = 'Não foi possível carregar o catálogo. Atualize a página para tentar novamente.'; });
