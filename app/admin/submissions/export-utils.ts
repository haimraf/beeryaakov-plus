export const CSV_ROW_LIMIT = 500;

type CsvCell = string | number | boolean | null | undefined;

export type SubmissionExportRow = {
  id: string;
  created_at: string;
  updated_at: string;
  status: string;
  submitter_type: string;
  submitter_name: string;
  contact_info: string;
  request_details: string;
  suggested_business_name: string | null;
  suggested_category: string | null;
  city: string;
  source: string;
  consent_given: boolean;
  admin_notes: string | null;
  business_address: string | null;
  neighborhood: string | null;
  service_area_type: string | null;
  service_mode: string | null;
  service_area_note: string | null;
  public_phone: string | null;
  public_whatsapp: string | null;
  opening_hours_text: string | null;
  website_url: string | null;
  social_url: string | null;
};

export type BusinessExportRow = {
  id: string;
  created_at: string;
  updated_at: string;
  status: string;
  name: string;
  slug: string;
  category: string;
  city: string;
  neighborhood: string | null;
  address: string | null;
  public_phone: string | null;
  public_whatsapp: string | null;
  website_url: string | null;
  social_url: string | null;
  is_founder_business: boolean;
  founder_position: number | null;
  verified_at: string | null;
  published_at: string | null;
  last_reviewed_at: string | null;
};

export type LaunchEventExportRow = {
  id: string;
  created_at: string;
  event_name: string;
  business_id: string | null;
  business_slug: string | null;
  category: string | null;
  source: string | null;
  ref: string | null;
};

function escapeCsvCell(value: CsvCell): string {
  if (value === null || value === undefined) {
    return "";
  }
  const text = String(value);
  if (/[,"\n\r]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

function rowsToCsv(
  headers: ReadonlyArray<string>,
  rows: ReadonlyArray<ReadonlyArray<CsvCell>>
): string {
  const lines = [headers.map(escapeCsvCell).join(",")];
  for (const row of rows) {
    lines.push(row.map(escapeCsvCell).join(","));
  }
  return `\uFEFF${lines.join("\n")}`;
}

export function buildSubmissionsCsv(
  submissions: ReadonlyArray<SubmissionExportRow>
): string {
  const headers = [
    "id",
    "created_at",
    "updated_at",
    "status",
    "submitter_type",
    "submitter_name",
    "contact_info",
    "request_details",
    "suggested_business_name",
    "suggested_category",
    "city",
    "source",
    "consent_given",
    "admin_notes",
    "business_address",
    "neighborhood",
    "service_area_type",
    "service_mode",
    "service_area_note",
    "public_phone",
    "public_whatsapp",
    "opening_hours_text",
    "website_url",
    "social_url",
  ];
  const rows = submissions.slice(0, CSV_ROW_LIMIT).map((submission) => [
    submission.id,
    submission.created_at,
    submission.updated_at,
    submission.status,
    submission.submitter_type,
    submission.submitter_name,
    submission.contact_info,
    submission.request_details,
    submission.suggested_business_name,
    submission.suggested_category,
    submission.city,
    submission.source,
    submission.consent_given,
    submission.admin_notes,
    submission.business_address,
    submission.neighborhood,
    submission.service_area_type,
    submission.service_mode,
    submission.service_area_note,
    submission.public_phone,
    submission.public_whatsapp,
    submission.opening_hours_text,
    submission.website_url,
    submission.social_url,
  ]);
  return rowsToCsv(headers, rows);
}

export function buildBusinessesCsv(
  businesses: ReadonlyArray<BusinessExportRow>
): string {
  const headers = [
    "id",
    "created_at",
    "updated_at",
    "status",
    "name",
    "slug",
    "category",
    "city",
    "neighborhood",
    "address",
    "public_phone",
    "public_whatsapp",
    "website_url",
    "social_url",
    "is_founder_business",
    "founder_position",
    "verified_at",
    "published_at",
    "last_reviewed_at",
  ];
  const rows = businesses.slice(0, CSV_ROW_LIMIT).map((business) => [
    business.id,
    business.created_at,
    business.updated_at,
    business.status,
    business.name,
    business.slug,
    business.category,
    business.city,
    business.neighborhood,
    business.address,
    business.public_phone,
    business.public_whatsapp,
    business.website_url,
    business.social_url,
    business.is_founder_business,
    business.founder_position,
    business.verified_at,
    business.published_at,
    business.last_reviewed_at,
  ]);
  return rowsToCsv(headers, rows);
}

export function buildLaunchEventsCsv(
  events: ReadonlyArray<LaunchEventExportRow>
): string {
  const headers = [
    "id",
    "created_at",
    "event_name",
    "business_id",
    "business_slug",
    "category",
    "source",
    "ref",
  ];
  const rows = events.slice(0, CSV_ROW_LIMIT).map((event) => [
    event.id,
    event.created_at,
    event.event_name,
    event.business_id,
    event.business_slug,
    event.category,
    event.source,
    event.ref,
  ]);
  return rowsToCsv(headers, rows);
}
