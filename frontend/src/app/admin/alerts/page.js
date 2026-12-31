'use client';

import { useCallback, useEffect, useState } from 'react';
import { BellRing, Search } from 'lucide-react';
import toast from 'react-hot-toast';
import { alertAPI } from '@/lib/api';

export default function AdminAlertsPage() {
  const [setup, setSetup] = useState(null);
  const [failed, setFailed] = useState(false);
  const [search, setSearch] = useState(null); // { bot, found }
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => alertAPI.get()
    .then(({ data }) => { setSetup(data); setFailed(false); })
    .catch(() => setFailed(true)), []);
  useEffect(() => { load(); }, [load]);

  async function run(action, done) {
    setBusy(true);
    try {
      const { data } = await action();
      if (data.chats) setSetup((current) => ({ ...current, chats: data.chats }));
      if (done) toast.success(done);
      return data;
    } catch (error) {
      toast.error(error.response?.data?.message || 'Please try again.', { duration: 5000 });
      return null;
    } finally {
      setBusy(false);
    }
  }

  async function find() {
    const data = await run(alertAPI.find);
    if (data) setSearch(data);
  }

  const chats = setup?.chats || [];
  const others = (search?.found || []).filter((chat) => !chats.some((entry) => entry.chatId === chat.chatId));

  return (
    <div className="page-enter max-w-2xl">
      <h1 className="text-2xl font-bold font-[family-name:var(--font-heading)]">Phone alerts</h1>
      <p className="text-sm text-text-secondary mb-4">Get a Telegram message for every new order and request.</p>

      {!setup && !failed && <div className="skeleton h-40 rounded-2xl" role="status" aria-label="Loading" />}
      {failed && (
        <div className="admin-none" role="alert">
          <p>The shop server is not answering. It may be waking up.</p>
          <button type="button" className="btn-primary mt-3" onClick={() => { setFailed(false); load(); }}>Try again</button>
        </div>
      )}

      {setup && !setup.ready && (
        <div className="admin-steps">
          <h2 className="font-bold">Create your bot (once)</h2>
          <ol>
            <li>Install Telegram and open <a href="https://t.me/BotFather" target="_blank" rel="noopener noreferrer">@BotFather</a>, the official bot maker.</li>
            <li>Send <b>/newbot</b>, then choose a name and a username ending in “bot”.</li>
            <li>BotFather sends you a long key. Keep it secret, like a password.</li>
            <li>On Render, open your server’s <b>Environment</b> page. Add <b>TELEGRAM_BOT_TOKEN</b> with that key and save, then deploy.</li>
            <li>Come back here to connect your phone.</li>
          </ol>
          <button type="button" className="btn-secondary" onClick={load}>I’ve done this, check again</button>
        </div>
      )}

      {setup?.ready && (
        <>
          {chats.length > 0 && (
            <section className="mb-6" aria-label="Connected phones">
              <h2 className="font-bold mb-2">Alerts are on for</h2>
              <div className="grid gap-2 mb-3">
                {chats.map((chat) => (
                  <div className="admin-chat" key={chat.chatId}>
                    <BellRing size={18} aria-hidden="true" /><span>{chat.name || 'Telegram user'}</span>
                    <button type="button" disabled={busy} onClick={() => run(() => alertAPI.remove(chat.chatId), 'Alerts stopped')}>Stop</button>
                  </div>
                ))}
              </div>
              <button type="button" className="btn-secondary" disabled={busy} onClick={() => run(alertAPI.test, 'Sent. Check your phone.')}>Send a test alert</button>
            </section>
          )}
          <div className="admin-steps">
            <h2 className="font-bold">{chats.length ? 'Add another phone' : 'Connect your phone'}</h2>
            <ol>
              <li>In Telegram, open the bot you made{search?.bot && <> (<a href={`https://t.me/${search.bot}`} target="_blank" rel="noopener noreferrer">@{search.bot}</a>)</>} and tap <b>Start</b>.</li>
              <li>Tap the button below, then choose your name.</li>
            </ol>
            <button type="button" className="btn-primary inline-flex items-center justify-center gap-2" disabled={busy} onClick={find}><Search size={17} aria-hidden="true" /> Find my phone</button>
            {search && !others.length && <p role="status">{search.found.length ? 'Everyone who messaged the bot is already connected.' : 'Nobody has messaged the bot yet. Open it in Telegram, tap Start, then try again.'}</p>}
            {others.map((chat) => (
              <div className="admin-chat" key={chat.chatId}>
                <span>{chat.name}</span>
                <button type="button" disabled={busy} onClick={() => run(() => alertAPI.add(chat), 'Connected')}>Send alerts here</button>
              </div>
            ))}
            {others.length > 0 && <p className="text-sm text-text-secondary">Only choose people you trust. Alerts include customers’ names and phone numbers.</p>}
          </div>
        </>
      )}
    </div>
  );
}
