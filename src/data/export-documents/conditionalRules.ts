export type ConditionalRule = {
  category: string;
  country: string;
  documents: string[];
};

export const CONDITIONAL_RULES: ConditionalRule[] = [
  {
    category: "Food",
    country: "UAE",
    documents: ["Halal Certificate"],
  },
  {
    category: "Pharma",
    country: "USA",
    documents: ["US FDA Drug Approval"],
  },
  {
    category: "Chemicals",
    country: "EU",
    documents: ["REACH Registration"],
  },
];