import { ButtonLink } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <main className="container-x py-24 text-center md:py-32">
      <p className="eyebrow text-muted">404</p>
      <h1 className="mt-3 text-[28px] font-semibold tracking-[-0.02em] md:text-[36px]">This page isn’t available yet</h1>
      <p className="mx-auto mt-3 max-w-md text-[15px] text-muted">
        It may have moved, or it’s still being built. Try one of these instead.
      </p>
      <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
        <ButtonLink href="/shop/new-in">Shop New In</ButtonLink>
        <ButtonLink href="/" variant="outline">
          Back to home
        </ButtonLink>
      </div>
    </main>
  );
}
