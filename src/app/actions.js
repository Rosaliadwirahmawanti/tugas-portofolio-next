
"use server";

import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { sudahMasuk } from "@/lib/pin";
import { revalidatePath } from "next/cache";
import { supabaseAdmin } from "@/lib/supabase-admin";

// =====================================
// LOGIN ADMIN
// =====================================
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

// =====================================
// LOGOUT ADMIN
// =====================================
export async function keluarKelola() {
  const cookieStore = await cookies();

  cookieStore.delete("pin_admin");

  redirect("/kelola");
}

// =====================================
// KIRIM PESAN BUKU TAMU
// =====================================
export async function kirimPesan(prevState, formData) {
  const nama = String(formData.get("nama") ?? "").trim();
  const pesan = String(formData.get("pesan") ?? "").trim();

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

// =====================================
// SEMATKAN PESAN
// =====================================
export async function sematkanPesan(formData) {
  if (!(await sudahMasuk())) {
    return;
  }

  const id = formData.get("id");
  const sematkan = formData.get("sematkan") === "ya";

  if (!id) return;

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

// =====================================
// HAPUS PESAN BUKU TAMU
// =====================================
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
  revalidatePath("/buku-tamu");
}

// =====================================
// KATEGORI PROYEK
// =====================================
const daftarKategori = [
  "HTML",
  "CSS",
  "JavaScript",
  "Next.js",
];

// =====================================
// MEMBACA DATA PROYEK
// =====================================
function bacaProyek(formData) {
  return {
    judul: String(formData.get("judul") ?? "").trim(),
    slug: String(formData.get("slug") ?? "").trim(),
    kategori: String(formData.get("kategori") ?? "").trim(),
    minggu: String(formData.get("minggu") ?? "").trim(),
    deskripsi: String(formData.get("deskripsi") ?? "").trim(),

    fitur: String(formData.get("fitur") ?? "")
      .split("\n")
      .map((f) => f.trim())
      .filter((f) => f !== ""),

    gambar_url: String(formData.get("gambar_url") ?? "").trim(),
  };
}

// =====================================
// VALIDASI DATA PROYEK
// =====================================
function cekProyek(proyek) {
  if (
    proyek.judul === "" ||
    proyek.slug === "" ||
    proyek.deskripsi === ""
  ) {
    return "Judul, slug, dan deskripsi wajib diisi.";
  }

  if (proyek.slug.includes(" ")) {
    return "Slug tidak boleh memakai spasi. Gunakan tanda hubung, contoh: buku-tamu.";
  }

  if (!daftarKategori.includes(proyek.kategori)) {
    return "Kategori harus HTML, CSS, JavaScript, atau Next.js.";
  }

  if (!proyek.gambar_url.startsWith("/proyek/")) {
    return "Alamat gambar harus diawali /proyek/, contoh: /proyek/proyek-buku-tamu.png.";
  }

  return "";
}

// =====================================
// MEMPERBARUI HALAMAN
// =====================================
function perbaruiHalaman(slug) {
  revalidatePath("/");
  revalidatePath("/proyek");
  revalidatePath("/kelola");

  if (slug) {
    revalidatePath(`/proyek/${slug}`);
  }
}

// =====================================
// TAMBAH PROYEK
// =====================================
export async function tambahProyek(stateSebelum, formData) {
  const proyek = bacaProyek(formData);

  if (!(await sudahMasuk())) {
    return {
      error: "Masukkan PIN dulu di halaman Kelola.",
      proyek,
    };
  }

  const error = cekProyek(proyek);

  if (error !== "") {
    return {
      error,
      proyek,
    };
  }

  const hasil = await supabaseAdmin
    .from("projects")
    .insert(proyek);

  if (hasil.error) {
    if (hasil.error.code === "23505") {
      return {
        error: "Slug sudah dipakai proyek lain.",
        proyek,
      };
    }

    return {
      error: `Proyek gagal disimpan: ${hasil.error.message}`,
      proyek,
    };
  }

  perbaruiHalaman(proyek.slug);

  redirect("/kelola");
}

// =====================================
// UBAH PROYEK
// =====================================
export async function ubahProyek(stateSebelum, formData) {
  if (!(await sudahMasuk())) {
    return {
      error: "Masukkan PIN dulu di halaman Kelola.",
    };
  }

  const id = formData.get("id");
  const slugLama = String(formData.get("slug_lama") ?? "");

  const proyek = bacaProyek(formData);

  if (!id) {
    return {
      error: "ID proyek tidak ditemukan.",
      proyek,
    };
  }

  const error = cekProyek(proyek);

  if (error !== "") {
    return {
      error,
      proyek,
    };
  }

  const hasil = await supabaseAdmin
    .from("projects")
    .update(proyek)
    .eq("id", id);

  if (hasil.error) {
    if (hasil.error.code === "23505") {
      return {
        error: "Slug sudah dipakai proyek lain.",
        proyek,
      };
    }

    return {
      error: `Proyek gagal diubah: ${hasil.error.message}`,
      proyek,
    };
  }

  perbaruiHalaman(slugLama);
  perbaruiHalaman(proyek.slug);

  redirect("/kelola");
}

// =====================================
// HAPUS PROYEK
// =====================================
export async function hapusProyek(formData) {
  if (!(await sudahMasuk())) {
    return;
  }

  const id = formData.get("id");
  const slug = String(formData.get("slug") ?? "");

  if (!id) {
    return;
  }

  const { error } = await supabaseAdmin
    .from("projects")
    .delete()
    .eq("id", id);

  if (error) {
    throw new Error(error.message);
  }

  perbaruiHalaman(slug);

  redirect("/kelola");
}
