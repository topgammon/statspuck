import type { Metadata } from "next";
import { ContactForm } from "@/components/contact-form";
import { SocialLinks } from "@/components/social-links";

export const metadata: Metadata = {
  title: "Contact",
  description: "Get in touch with StatsPuck: feedback, data corrections, front office and consulting inquiries, media and partnership questions.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <div className="max-w-2xl">
      <p className="text-sm font-semibold tracking-[0.2em] text-[#E11D48] uppercase">Contact</p>
      <h1 className="display mt-2 text-4xl font-bold sm:text-5xl">Get in touch</h1>
      <p className="mt-2 text-[#94A3B8]">
        Spotted a wrong number, have an idea for a tool, or want to work together? Send us a note. Front offices, agencies and media: pick your topic below.
      </p>
      <ContactForm />
      <div className="mt-6 flex flex-wrap items-center gap-3 text-sm text-[#94A3B8]">
        <span>Or find StatsPuck&apos;s founder on</span>
        <SocialLinks />
      </div>
    </div>
  );
}
