import { store } from '@/lib/store';

export const metadata = {
  title: 'Privacy | Neerza Amul Ice Cream Parlour, Jaipur',
  description: 'What Neerza Amul Ice Cream Parlour saves when you order, ask for a product or sign in, and how to have it deleted.',
  alternates: { canonical: '/privacy' },
};

export default function PrivacyPage() {
  return (
    <div className="shop-shell shop-section privacy-page">
      <p className="shop-kicker">Neerza</p>
      <h1 className="account-title">Your privacy</h1>
      <p>We keep only what we need to run the shop. We don’t sell your details or show you ads.</p>

      <h2>When you order or ask for a product</h2>
      <p>We save your name, phone number and what you asked for, so we can get it ready and contact you. You send the order itself on WhatsApp, which has its own privacy policy.</p>

      <h2>When you sign in with Google</h2>
      <p>Signing in is optional. Google gives us your name, your email address and an ID number for your Google account. We never see your password, your contacts or your emails. We use this only to show your own orders, wishlist and phone number when you sign in.</p>

      <h2>On your phone or computer</h2>
      <p>Your browser remembers your cart, wishlist, name, phone number and sign-in, so you don’t have to type them again. Signing out removes your sign-in, wishlist, name and number from that device.</p>

      <h2>Who can see it</h2>
      <p>The people who run the shop can see orders and requests. The companies that run our website, database and order alerts store or pass on this information for us.</p>

      <h2>Deleting your details</h2>
      <p>To delete your account, sign in, open My account and choose <strong>Delete my account</strong>. Your past orders are no longer linked to you, but the shop keeps its record of them. To have those deleted, or to ask what we have saved, contact us:</p>
      <p>
        <a href="mailto:neerzicecreamparlour@gmail.com">neerzicecreamparlour@gmail.com</a><br />
        <a href={store.phoneHref}>{store.phone}</a><br />
        {store.name}, {store.address}
      </p>
      <p className="privacy-date">Last updated: 1 January 2027</p>
    </div>
  );
}
