"use client";

import Link from "next/link";
import TombolTema from "./TombolTema";

const menu = [
  { href: "/", label: "Beranda" },
  { href: "/tentang", label: "Tentang" },
  { href: "/proyek", label: "Proyek" },
  { href: "/buku-tamu", label: "Buku Tamu" },
  { href: "/kontak", label: "Kontak" },
];

export default function Navbar() {
  return (
    <header className="bg-utama text-white">
      <nav className="mx-auto flex max-w-5xl flex-col gap-3 px-4 py-4 md:flex-row md:items-center md:justify-between">

        <Link href="/" className="text-2xl font-bold">
          Rosalia Dwi Rahmawanti
        </Link>

        <div className="flex flex-wrap gap-4">
          {menu.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="hover:underline"
            >
              {item.label}
            </Link>
          ))}

          <TombolTema />
        </div>

      </nav>
    </header>
  );
}
