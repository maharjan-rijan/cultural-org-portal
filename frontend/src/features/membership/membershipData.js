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
  { title: "Fill in the form", text: "Choose your branch and fill up the membership form." },
  { title: "Branch officer", text: "The membership officer of your branch receives it." },
  { title: "Interview", text: "The officer sets an interview date and time. You get an email." },
  { title: "Decision", text: "After the interview the officer approves or rejects your application." },
];
