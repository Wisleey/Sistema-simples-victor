import { NextResponse, type NextRequest } from "next/server";
import { NOME_COOKIE, opcoesCookie } from "@/lib/cookie";
import { verificar } from "@/lib/token";

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(NOME_COOKIE)?.value;
  const sessao = token ? await verificar(token) : null;

  if (pathname === "/api/auth/login" || pathname === "/api/auth/cadastro") {
    return NextResponse.next();
  }

  if (pathname === "/login") {
    return NextResponse.next();
  }

  if (!sessao) {
    if (pathname.startsWith("/api/")) {
      return NextResponse.json(
        { erro: "Sessão expirada. Entre de novo." },
        { status: 401, headers: { "Cache-Control": "no-store" } },
      );
    }
    const destino = new URL("/login", request.url);
    const resposta = NextResponse.redirect(destino);
    if (token) {
      resposta.cookies.set(NOME_COOKIE, "", { ...opcoesCookie(), maxAge: 0 });
    }
    return resposta;
  }

  if (pathname.startsWith("/recepcao") && sessao.papel !== "RECEPCAO") {
    return NextResponse.redirect(new URL("/medico", request.url));
  }
  if (pathname.startsWith("/medico") && sessao.papel !== "MEDICO") {
    return NextResponse.redirect(new URL("/recepcao", request.url));
  }
  if (pathname === "/api/pacientes" && request.method === "POST" && sessao.papel !== "RECEPCAO") {
    return NextResponse.json(
      { erro: "Você não tem acesso a esta ação." },
      { status: 403, headers: { "Cache-Control": "no-store" } },
    );
  }
  if (pathname.endsWith("/mover") && sessao.papel !== "RECEPCAO") {
    return NextResponse.json(
      { erro: "Você não tem acesso a esta ação." },
      { status: 403, headers: { "Cache-Control": "no-store" } },
    );
  }
  if (pathname.endsWith("/chamar") && sessao.papel !== "MEDICO") {
    return NextResponse.json(
      { erro: "Você não tem acesso a esta ação." },
      { status: 403, headers: { "Cache-Control": "no-store" } },
    );
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)"],
};
