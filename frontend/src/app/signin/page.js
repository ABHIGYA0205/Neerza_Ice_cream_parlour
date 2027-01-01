import Link from 'next/link';
import SignIn from '@/components/account/SignIn';

export const metadata = {
  title: 'Sign in | Neerza Amul Ice Cream Parlour, Jaipur',
  robots: 'noindex',
};

export default async function SignInPage({ searchParams }) {
  const { from } = await searchParams;
  return (
    <div className="shop-shell shop-section request-page">
      <div className="request-intro">
        <p className="shop-kicker">Your account</p>
        <h1>Sign in to order faster.</h1>
        <ol>
          <li><span>1</span> See your orders and when they’re ready</li>
          <li><span>2</span> Order the same things again in one tap</li>
          <li><span>3</span> Keep your wishlist on every phone</li>
        </ol>
        <p className="mt-5">You don’t need an account to order. <Link href="/products" className="font-semibold underline">Keep shopping</Link></p>
      </div>
      <SignIn next={from === 'cart' ? '/cart' : '/account'} />
    </div>
  );
}
