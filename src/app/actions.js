"use server";

import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { sudahMasuk } from "@/lib/pin";
import { revalidatePath } from "next/cache";
import { supabaseAdmin } from "@/lib/supabase-admin";

// LOGIN ADMIN
export async function masukKelola(prevState, formData) {
  const pin = String(formData.get("pin") ?? "").trim();
  const pinBenar = String(process.env.ADMIN_PIN ?? "").trim();

  if (!pinBenar || pin !== pinBenar) {
    return {
      error: "PIN yang kamu masukkan salah!",
    };
  }

  const cookieStore = await cookies();

  cookieStore.set("pin_admin", pinBenar, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
  });

  redirect("/kelola");
}

// LOGOUT ADMIN
export async function keluarKelola() {
  const cookieStore = await cookies();

  cookieStore.delete("pin_admin");

  redirect("/kelola");
}

// KIRIM PESAN BUKU TAMU
export async function kirimPesan(prevState, formData) {
  const nama = formData.get("nama");
  const pesan = formData.get("pesan");

  if (!nama || !pesan) {
    return {
      error: "Nama dan pesan harus diisi!",
    };
  }

  const { error } = await supabaseAdmin
    .from("buku_tamu")
    .insert([{ nama, pesan }]);

  if (error) {
    console.log("Gagal menyimpan:", error.message);

    return {
      error: "Gagal mengirim pesan!",
    };
  }

  revalidatePath("/kelola");
  revalidatePath("/buku-tamu");

  return {
    berhasil: "Pesan berhasil dikirim!",
    nama: "",
    pesan: "",
  };
}

// SEMATKAN PESAN
export async function sematkanPesan(formData) {
  if (!(await sudahMasuk())) {
    return;
  }

  const id = formData.get("id");
  const sematkan = formData.get("sematkan") === "ya";

  const { error } = await supabaseAdmin
    .from("buku_tamu")
    .update({
      disematkan: sematkan,
    })
    .eq("id", id);

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/kelola");
  revalidatePath("/buku-tamu");
}

// HAPUS PESAN
export async function hapusPesan(formData) {
  if (!(await sudahMasuk())) {
    return;
  }

  const id = formData.get("id");

  if (!id) return;

  const { error } = await supabaseAdmin
    .from("buku_tamu")
    .delete()
    .eq("id", id);

  if (error) {
    console.log("Gagal menghapus:", error.message);
    return;
  }

  revalidatePath("/kelola");
}