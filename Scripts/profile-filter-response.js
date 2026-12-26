(function () {
  try {
    const status = String($response.status || $response.statusCode || "");
    if (!/\b200\b/.test(status)) return $done({});

    const headers = ($request && $request.headers) || {};
    const key = Object.keys(headers).find(
      (k) => k.toLowerCase() === "authorization"
    );

    if (!key || typeof atob !== "function") return $done({});

    const token = String(headers[key]).replace(/^Bearer\s+/i, "");
    const part = token.split(".")[1];
    if (!part) return $done({});

    const payload = JSON.parse(
      atob(part.replace(/-/g, "+").replace(/_/g, "/"))
    );

    const uid = String(payload.sub || payload.user_id || payload.uid || "");
    if (!uid) return $done({});

    const body = JSON.parse($response.body);
    const candidates = [
      body,
      body.data,
      body.result,
      body.user,
      body.profile,
      body.data && body.data.user,
      body.data && body.data.profile,
      body.result && body.result.user
    ];

    let changed = false;

    for (const profile of candidates) {
      if (!profile || typeof profile !== "object" || Array.isArray(profile)) {
        continue;
      }

      const profileUid = String(
        profile.uid || profile.user_id || profile.id || ""
      );

      if (profileUid !== uid) continue;

      profile.badge = "locket_gold";
      profile.badge_tier = "gold";
      profile.show_badge = true;
      changed = true;
    }

    if (changed) {
      return $done({ body: JSON.stringify(body) });
    }
  } catch (e) {
    // Giữ nguyên phản hồi nếu không đọc được dữ liệu.
  }

  $done({});
})();
