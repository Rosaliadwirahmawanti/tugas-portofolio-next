import Link from "next/link";

import FormPin from "@/components/FormPin";
import KonfirmasiHapus from "@/components/KonfirmasiHapus";

import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import { sudahMasuk } from "@/lib/pin";
import { supabaseAdmin } from "@/lib/supabase-admin";

import {
  hapusPesan,
  hapusProyek,
  keluarKelola,
  sematkanPesan,
} from "../actions";

export const metadata = {
  title: "Kelola Data",
  description: "Halaman pengelolaan buku tamu dan proyek.",
};

export default async function KelolaPage() {
  const sudahLogin = await sudahMasuk();

  if (!sudahLogin) {
    return <FormPin />;
  }

  // MENGAMBIL DAFTAR PESAN BUKU TAMU
  const { data: daftarPesan, error: errorPesan } =
    await supabaseAdmin
      .from("buku_tamu")
      .select("*")
      .order("created_at", { ascending: false });

  if (errorPesan) {
    console.log("Gagal mengambil pesan:", errorPesan.message);
  }

  // KODE 6.10: MENGAMBIL DAFTAR PROYEK
  const { data: daftarProyek, error: errorProyek } =
    await supabaseAdmin
      .from("projects")
      .select("*")
      .order("created_at", { ascending: false });

  if (errorProyek) {
    console.log("Gagal mengambil proyek:", errorProyek.message);
  }

  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-10">

      {/* JUDUL DAN TOMBOL KELUAR */}
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-primary">
          Kelola Data
        </h1>

        <form action={keluarKelola}>
          <Button type="submit" variant="outline">
            Keluar
          </Button>
        </form>
      </div>

      {/* KODE 6.11: DAFTAR PROYEK */}
      <div className="mt-8 flex items-center justify-between">
        <h2 className="text-2xl font-bold text-primary">
          Daftar Proyek
        </h2>

        <Link
          href="/kelola/proyek/baru"
          className={buttonVariants()}
        >
          Tambah Proyek
        </Link>
      </div>

      <div className="mt-4 space-y-3">
        {daftarProyek?.map((item) => (
          <Card key={item.id} size="sm">
            <CardHeader>
              <CardTitle>{item.judul}</CardTitle>

              <CardDescription>
                {item.kategori} · {item.minggu}
              </CardDescription>
            </CardHeader>

            <CardContent className="flex gap-2">

              {/* TOMBOL UBAH */}
              <Link
                href={`/kelola/proyek/${item.id}`}
                className={buttonVariants({
                  variant: "outline",
                  size: "sm",
                })}
              >
                Ubah
              </Link>

              {/* TOMBOL HAPUS */}
              <KonfirmasiHapus
                id={item.id}
                slug={item.slug}
                aksi={hapusProyek}
                judul="Hapus proyek ini?"
                keterangan={`Proyek ${item.judul} akan hilang dari halaman Proyek dan Beranda.`}
              />

            </CardContent>
          </Card>
        ))}

        {(!daftarProyek || daftarProyek.length === 0) && (
          <p className="text-sm text-muted-foreground">
            Belum ada proyek yang ditambahkan.
          </p>
        )}
      </div>

      {/* DAFTAR PESAN BUKU TAMU */}
      <h2 className="mt-10 text-2xl font-bold text-primary">
        Pesan Buku Tamu
      </h2>

      <div className="mt-4 space-y-4">
        {daftarPesan?.map((item) => (
          <Card key={item.id}>
            <CardHeader>
              <CardTitle>{item.nama}</CardTitle>

              <CardDescription>
                {item.pesan}
              </CardDescription>

              {item.disematkan && (
                <Badge>Disematkan</Badge>
              )}
            </CardHeader>

            <CardContent className="flex gap-2">

              {/* TOMBOL SEMATKAN */}
              <form action={sematkanPesan}>
                <input
                  type="hidden"
                  name="id"
                  value={item.id}
                />

                <input
                  type="hidden"
                  name="sematkan"
                  value={item.disematkan ? "tidak" : "ya"}
                />

                <Button
                  type="submit"
                  variant="outline"
                  size="sm"
                >
                  {item.disematkan
                    ? "Lepas Sematan"
                    : "Sematkan"}
                </Button>
              </form>

              {/* TOMBOL HAPUS PESAN */}
              <KonfirmasiHapus
                id={item.id}
                aksi={hapusPesan}
                judul="Hapus pesan ini?"
                keterangan={`Pesan dari ${item.nama} akan dihapus permanen dari buku tamu.`}
              />

            </CardContent>
          </Card>
        ))}
      </div>

    </main>
  );
}
