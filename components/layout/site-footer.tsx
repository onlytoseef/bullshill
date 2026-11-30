import Image from "next/image";
import Link from "next/link";

import { FooterStrategyForm } from "@/components/layout/footer-strategy-form";
import { FooterMap } from "@/components/motion/footer-map";
import { Parallax } from "@/components/motion/parallax";
import { Reveal } from "@/components/motion/reveal";
import { SocialIcon } from "@/components/ui/social-icons";
import { Container } from "@/components/ui/section";
import { Wordmark } from "@/components/ui/wordmark";
import { footer } from "@/lib/content";
import logo from "../../app/assets/images/logo.svg";

export function SiteFooter() {
  return (
    <footer className="site-footer bg-blue-light text-blue-darker">
      <FooterMap />
      <Container>
        <div className="flex flex-col items-center text-center">
          <div className="footer-brand">
            <Image src={logo} alt="" width={64} height={64} />
            <Wordmark className="footer-wordmark text-blue-darker" />
          </div>

          <p className="footer-description mt-4 max-w-2xl">
            {footer.description}
          </p>

          <ul className="footer-socials mt-5 flex items-center">
            {footer.socials.map((social) => (
              <li key={social.label}>
                <Link
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.label}
                  className="footer-social-link grid place-items-center rounded-full bg-white text-blue-darker transition-colors hover:bg-[#e8750a] hover:text-white"
                >
                  <SocialIcon name={social.label} />
                </Link>
              </li>
            ))}
          </ul>

          <FooterStrategyForm copy={footer.strategyRequest} />
        </div>
      </Container>

      <Reveal y={40} duration={0.9} className="mt-10">
        <Parallax amount={6}>
          <div aria-hidden className="overflow-hidden px-6">
            <p className="footer-oversized-wordmark text-center select-none">
              BULLSHILL<span className="text-blue-light-active">.</span>
            </p>
          </div>
        </Parallax>
      </Reveal>

      <Container>
        <div className="flex flex-col items-center gap-4 border-t border-blue-light-active/50 py-6 text-xs text-blue-dark/70 sm:flex-row sm:justify-between">
          <p>{footer.legal}</p>

          <ul className="flex w-full flex-wrap items-center justify-center gap-x-6 gap-y-2 sm:w-auto">
            {footer.legalLinks.map((link) => (
              <li key={link.label}>
                <Link
                  href={link.href}
                  className="transition-colors hover:text-blue-darker"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </footer>
  );
}
