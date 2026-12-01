"use client";

import { useState } from "react";

/** Email sign-up. Wire `onSubmit` to the mailing provider when chosen. */
export function Newsletter() {
  const [done, setDone] = useState(false);
  return (
    <section className="container-x pt-14 md:pt-24">
      <div data-reveal className="bg-sand px-6 py-12 text-center md:px-12 md:py-16">
        <h2 className="text-[22px] font-semibold tracking-[-0.01em] md:text-[28px]">Get 10% off your first order</h2>
        <p className="mx-auto mt-2 max-w-md text-[14px] leading-relaxed text-muted md:text-[15px]">
          Sign up for new arrivals, restocks and members-only offers. No spam — unsubscribe any time.
        </p>
        {done ? (
          <p className="mt-8 text-[15px] font-medium" role="status">
            Thanks — check your inbox for your code.
          </p>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setDone(true);
            }}
            className="mx-auto mt-8 flex max-w-md flex-col gap-3 sm:flex-row sm:gap-0"
          >
            <label htmlFor="newsletter-email" className="sr-only">
              Email address
            </label>
            <input
              id="newsletter-email"
              type="email"
              required
              autoComplete="email"
              placeholder="Your email address"
              className="h-12 min-w-0 flex-1 border border-ink/20 bg-white px-4 text-[14px] outline-none focus:border-ink"
            />
            <button
              type="submit"
              className="h-12 bg-ink px-7 text-[13px] font-semibold tracking-[0.06em] text-white uppercase hover:bg-black/80"
            >
              Sign up
            </button>
          </form>
        )}
      </div>
    </section>
  );
}
