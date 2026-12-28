import organizationLogo from "@/assets/image/organization.png";
export default function Logo({ size = 64, light = false }) {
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
