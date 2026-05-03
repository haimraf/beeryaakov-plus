export const submissionCategories = [
  "קפה ואוכל",
  "סופרים ומכולות",
  "בריאות וטיפוח",
  "שירותים ומקצוענים",
  "בית ותיקונים",
  "משפחה וילדים",
  "חינוך וחוגים",
  "כושר ותנועה",
  "רכב ותחבורה",
  "חיות מחמד",
  "יופי וטיפוח",
  "אירועים ופנאי",
  "אחר",
] as const;

export type SubmitterType = "resident" | "business";

export type SubmissionStatus = "pending" | "needs_info" | "approved" | "rejected";

export type SubmissionCategory = (typeof submissionCategories)[number];

export type BusinessSubmissionFormState = {
  submitter_type: SubmitterType;
  submitter_name: string;
  contact_info: string;
  request_details: string;
  suggested_business_name: string;
  suggested_category: SubmissionCategory | "";
  consent_given: boolean;
};

export type BusinessSubmissionInsert = {
  submitter_type: SubmitterType;
  submitter_name: string;
  contact_info: string;
  request_details: string;
  suggested_business_name: string | null;
  suggested_category: SubmissionCategory | null;
  city: "באר יעקב";
  status: "pending";
  source: "homepage";
  consent_given: boolean;
};

export const initialBusinessSubmissionFormState: BusinessSubmissionFormState = {
  submitter_type: "resident",
  submitter_name: "",
  contact_info: "",
  request_details: "",
  suggested_business_name: "",
  suggested_category: "",
  consent_given: false,
};
