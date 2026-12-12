import { provinces } from "@/features/committee/committeeData";

export const provinceChoices = [
  { value: "", label: "Select province" },
  ...provinces.map((p) => ({ value: p, label: p })),
  { value: "Overseas", label: "Overseas" },
];

export const branchChoices = [
  { value: "", label: "Select branch" },
  ...provinces.map((p) => ({ value: p, label: p })),
  { value: "Overseas", label: "Overseas" },
];

export const steps = [
  { title: "Fill in the form", text: "It takes about five minutes." },
  {
    title: "Branch review",
    text: "The branch admin of your chosen branch checks the application.",
  },
  {
    title: "Approval",
    text: "You get an email with a link to set your password.",
  },
  { title: "Welcome", text: "Sign in to see your member number and profile." },
];
