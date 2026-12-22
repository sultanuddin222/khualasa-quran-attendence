import { cookies } from "next/headers";
import { PAGE_SIZE_COOKIE, validSize } from "./paging";

// The page size last chosen on this device, shared by every Ahbab list.
export async function savedSize() {
  return validSize((await cookies()).get(PAGE_SIZE_COOKIE)?.value);
}
