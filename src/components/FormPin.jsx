"use client";

import { useActionState } from "react";
import { masukKelola } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";

export default function FormPin() {
  const [state, formAction] = useActionState(masukKelola, {});

  return (
    <main className="mx-auto w-full max-w-md px-4 py-10">
      <h1 className="text-3xl font-bold text-primary">Kelola Data</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Halaman ini khusus pemilik portofolio.
      </p>

      <Card className="mt-6">
        <CardContent className="pt-6">
          <form action={formAction} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="pin">PIN admin</Label>
              <Input
                id="pin"
                name="pin"
                type="password"
                placeholder="Masukkan PIN"
                autoComplete="new-password"
                data-lpignore="true"
                required
              />
            </div>

            <Button type="submit">Masuk</Button>

            {state?.error && (
              <p className="text-sm text-red-600">{state.error}</p>
            )}
          </form>
        </CardContent>
      </Card>
    </main>
  );
}