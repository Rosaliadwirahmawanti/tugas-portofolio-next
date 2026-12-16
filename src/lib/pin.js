import { cookies } from "next/headers";

export async function sudahMasuk() {
  const kue = await cookies();
  const pin = kue.get("pin_admin");
  const pinBenar = String(process.env.ADMIN_PIN ?? "").trim();

  return pin !== undefined && pinBenar !== "" && pin.value === pinBenar;
}