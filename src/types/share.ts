export type ShareResourceType = "canvas" | "note";
export type ShareAccess = "view" | "edit";

export interface ShareRecord {
  id: string;
  token: string;
  resourceType: ShareResourceType;
  resourceId: string;
  access: ShareAccess;
  createdAt: string;
  updatedAt: string;
}

export interface ActiveShareItem extends ShareRecord {
  resourceTitle: string;
  resourceExists: boolean;
}
