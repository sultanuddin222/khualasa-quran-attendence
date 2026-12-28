// What has to be typed before a delete goes ahead. Small letters are fine too.
export const DELETE_WORD = "DELETE";
export const typedDelete = (v: unknown) => String(v ?? "").trim().toUpperCase() === DELETE_WORD;
