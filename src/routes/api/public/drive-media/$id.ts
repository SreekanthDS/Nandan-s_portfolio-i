import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/public/drive-media/$id")({
  server: {
    handlers: {
      GET: async ({ params, request }) => {
        const { isAllowedMediaId, driveFetch, getThumbnailUrl } = await import(
          "@/lib/drive.server"
        );
        const id = params.id;
        if (!/^[A-Za-z0-9_-]{10,}$/.test(id)) {
          return new Response("Bad id", { status: 400 });
        }
        const allowed = await isAllowedMediaId(id);
        if (!allowed) return new Response("Not found", { status: 404 });

        const url = new URL(request.url);
        const isThumb = url.searchParams.get("thumb") === "1";

        if (isThumb) {
          try {
            const thumbUrl = await getThumbnailUrl(id);
            if (thumbUrl) {
              const t = await fetch(thumbUrl);
              if (t.ok && t.body) {
                return new Response(t.body, {
                  status: 200,
                  headers: {
                    "Content-Type": t.headers.get("Content-Type") ?? "image/jpeg",
                    "Cache-Control": "public, max-age=3600",
                  },
                });
              }
            }
          } catch {
            // ignore and fallback
          }
          return Response.redirect(`https://lh3.googleusercontent.com/d/${id}=s800`, 302);
        }

        try {
          const range = request.headers.get("Range");
          const upstream = await driveFetch(`/drive/v3/files/${id}?alt=media`, {
            headers: range ? { Range: range } : undefined,
          });
          if (upstream.ok || upstream.status === 206) {
            const headers = new Headers();
            for (const h of [
              "Content-Type",
              "Content-Length",
              "Content-Range",
              "Accept-Ranges",
              "ETag",
              "Last-Modified",
            ]) {
              const v = upstream.headers.get(h);
              if (v) headers.set(h, v);
            }
            if (!headers.has("Accept-Ranges")) headers.set("Accept-Ranges", "bytes");
            headers.set("Cache-Control", "public, max-age=3600");
            return new Response(upstream.body, { status: upstream.status, headers });
          }
        } catch {
          // ignore and fallback to direct public link
        }

        return Response.redirect(`https://lh3.googleusercontent.com/d/${id}=s1600`, 302);
      },
    },
  },
});
