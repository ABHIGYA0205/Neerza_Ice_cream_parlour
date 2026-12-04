import { store } from './store';
import { getDiscountedPrice } from './utils';

export function whatsappLink(message) {
  return `https://wa.me/${store.whatsappNumber}${message ? `?text=${encodeURIComponent(message)}` : ''}`;
}

export function productEnquiryLink(product) {
  const pack = product.quantity ? ` (${product.quantity})` : '';
  return whatsappLink(`Hi Neerza! Could you confirm pickup availability and price for ${product.name}${pack}?`);
}

export function generateOrderMessage(cartItems, customerName, customerPhone) {
  const lines = cartItems.map((item) => {
    const price = getDiscountedPrice(item.price, item.discount);
    const pack = item.quantity ? ` (${item.quantity})` : '';
    return `- ${item.name}${pack} × ${item.qty} = ₹${price * item.qty}`;
  });
  const total = cartItems.reduce((sum, item) => sum + getDiscountedPrice(item.price, item.discount) * item.qty, 0);

  return [
    'Hi Neerza! I would like to request pickup from your Mansarovar shop.',
    '',
    ...lines,
    '',
    `Cart total: ₹${total}`,
    `Name: ${customerName}`,
    `Phone: ${customerPhone}`,
    '',
    'Please confirm stock, total and pickup time. Thank you!',
  ].join('\n');
}

export function openWhatsAppOrder(cartItems, customerName, customerPhone) {
  const url = whatsappLink(generateOrderMessage(cartItems, customerName, customerPhone));
  window.open(url, '_blank', 'noopener,noreferrer');
  return url;
}

export function openWhatsAppChat(message = 'Hi Neerza! I have a question about your products.') {
  window.open(whatsappLink(message), '_blank', 'noopener,noreferrer');
}
