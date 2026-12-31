import { store } from './store';
import { getDiscountedPrice } from './utils';

export function whatsappLink(message) {
  return `https://wa.me/${store.whatsappNumber}${message ? `?text=${encodeURIComponent(message)}` : ''}`;
}

/** A chat with a customer. wa.me needs the country code; ten digits is an Indian mobile number. */
export function customerChatLink(phone, message) {
  const digits = phone.replace(/\D/g, '');
  const number = digits.length === 10 ? `91${digits}` : digits.replace(/^0(?=\d{10}$)/, '91');
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

export function requestLink(product) {
  const params = new URLSearchParams({ item: product.name });
  if (product.quantity) params.set('size', product.quantity);
  return `/request?${params}`;
}

export function requestMessage({ productName, packSize, note, customerName, phone }) {
  return [
    `Hi Neerza! Can you get ${productName}${packSize ? ` (${packSize})` : ''} for me?`,
    note && `Note: ${note}`,
    customerName && `Name: ${customerName}`,
    phone && `Phone: ${phone}`,
  ].filter(Boolean).join('\n');
}

export function generateOrderMessage(cartItems, customerName, customerPhone, code) {
  const lines = cartItems.map((item) => {
    const price = getDiscountedPrice(item.price, item.discount);
    const pack = item.quantity ? ` (${item.quantity})` : '';
    return `- ${item.name}${pack} × ${item.qty} = ₹${price * item.qty}`;
  });
  const total = cartItems.reduce((sum, item) => sum + getDiscountedPrice(item.price, item.discount) * item.qty, 0);

  return [
    'Hi Neerza! I would like to request pickup from your Mansarovar shop.',
    code && `Order number: ${code}`,
    '',
    ...lines,
    '',
    `Cart total: ₹${total}`,
    `Name: ${customerName}`,
    `Phone: ${customerPhone}`,
    '',
    'Please confirm the items, total and pickup time. Thank you!',
  ].filter((line) => line !== undefined).join('\n');
}

export function openWhatsAppOrder(cartItems, customerName, customerPhone, code) {
  const url = whatsappLink(generateOrderMessage(cartItems, customerName, customerPhone, code));
  window.open(url, '_blank', 'noopener,noreferrer');
  return url;
}

export function openWhatsAppChat(message = 'Hi Neerza! I have a question about your products.') {
  window.open(whatsappLink(message), '_blank', 'noopener,noreferrer');
}
