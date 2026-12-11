import organizationLogo from "@/assets/image/national_newa_organization_logo.webp";
export default function Logo({ size = 48, light = false }) {
  return (
   <img
      src={organizationLogo}
      alt="National Newa Language, Script and Cultural Preservation Organization"
      width={size}
      height={size}
      className="object-contain rounded-full drop-shadow-md"
      loading="eager"
    />
  );
}
