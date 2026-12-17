
"use client";

import { useActionState } from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import TombolKirim from "@/components/TombolKirim";

export default function FormProyek({
  aksi,
  proyek,
  teksTombol,
}) {
  const [state, formAction] = useActionState(
    aksi,
    { error: "", proyek: proyek ?? {} }
  );

  const data = state.proyek ?? proyek ?? {};

  return (
    <form action={formAction} className="space-y-4">

      <input
        type="hidden"
        name="id"
        value={data.id ?? ""}
      />

      <div className="space-y-2">
        <Label htmlFor="judul">Judul</Label>
        <Input
          id="judul"
          name="judul"
          defaultValue={data.judul ?? ""}
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="slug">Slug</Label>
        <Input
          id="slug"
          name="slug"
          defaultValue={data.slug ?? ""}
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="kategori">Kategori</Label>
        <select
          id="kategori"
          name="kategori"
          defaultValue={data.kategori ?? "HTML"}
          className="w-full rounded-md border p-2"
        >
          <option value="HTML">HTML</option>
          <option value="CSS">CSS</option>
          <option value="JavaScript">JavaScript</option>
          <option value="Next.js">Next.js</option>
        </select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="minggu">Minggu</Label>
        <Input
          id="minggu"
          name="minggu"
          defaultValue={data.minggu ?? ""}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="deskripsi">Deskripsi</Label>
        <Textarea
          id="deskripsi"
          name="deskripsi"
          defaultValue={data.deskripsi ?? ""}
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="fitur">Fitur</Label>
        <Textarea
          id="fitur"
          name="fitur"
          defaultValue={
            Array.isArray(data.fitur)
              ? data.fitur.join("\n")
              : data.fitur ?? ""
          }
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="gambar_url">Alamat Gambar</Label>
        <Input
          id="gambar_url"
          name="gambar_url"
          defaultValue={data.gambar_url ?? ""}
          required
        />
      </div>

      {state.error && (
        <p className="text-sm text-red-500">
          {state.error}
        </p>
      )}

      <TombolKirim teks={teksTombol} />

    </form>
  );
}
