import { headerLogos } from "@/config/headerLogos";

const [phone, tablet, desktop] = headerLogos.size;

/** One of the two header logos. side: "left" | "right". The size comes from config/headerLogos.js and grows with the screen. */
export default function HeaderLogo({ side }) {
  const logo = headerLogos[side];
  return (
    <img
      src={logo.src}
      alt={logo.alt}
      loading="eager"
      className="h-(--logo-phone) w-(--logo-phone) shrink-0 rounded-full object-contain drop-shadow-md sm:h-(--logo-tablet) sm:w-(--logo-tablet) lg:h-(--logo-desktop) lg:w-(--logo-desktop)"
      style={{ "--logo-phone": `${phone}px`, "--logo-tablet": `${tablet}px`, "--logo-desktop": `${desktop}px` }}
    />
  );
}
