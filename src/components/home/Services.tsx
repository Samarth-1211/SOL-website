import { ChatIcon, CheckIcon, PinIcon, WhatsAppIcon } from "@/components/icons/UiIcons";
import { services } from "@/data/home";

const icons = [CheckIcon, WhatsAppIcon, ChatIcon, PinIcon];

export function Services() {
  return (
    <section className="container-x pt-14 md:pt-24">
      <ul data-reveal-stagger className="grid grid-cols-2 gap-px overflow-hidden border border-line bg-line lg:grid-cols-4">
        {services.map((s, i) => {
          const Icon = icons[i % icons.length];
          return (
            <li key={s.title} className="flex flex-col items-start gap-3 bg-white p-5 md:flex-row md:items-center md:gap-4 md:p-7">
              <Icon className="size-7 shrink-0" />
              <div>
                <p className="text-[14px] font-semibold">{s.title}</p>
                <p className="mt-0.5 text-[13px] leading-snug text-muted">{s.body}</p>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
