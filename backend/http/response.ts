import "server-only";

import { NextResponse } from "next/server";

export const noStoreHeaders = { "Cache-Control": "no-store" };

export function jsonError(message: string, status: number) {
  return NextResponse.json({ error: message }, { status });
}

export function jsonNoStoreError(message: string, status: number) {
  return NextResponse.json(
    { error: message },
    { status, headers: noStoreHeaders },
  );
}

export function jsonNoStore(data: unknown, status?: number) {
  return NextResponse.json(data, {
    ...(status ? { status } : {}),
    headers: noStoreHeaders,
  });
}
