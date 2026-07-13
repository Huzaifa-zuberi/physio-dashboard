// Google Gemini bridge: drafts the Assessment and Plan sections of a SOAP
// note from the session's measured data. The API key comes from the
// therapist's browser storage and the call goes directly to Google.
const MODEL = "gemini-2.5-flash";

export function draftSoap(apiKey, payload, onOk, onErr) {
  const url =
    "https://generativelanguage.googleapis.com/v1beta/models/" +
    MODEL +
    ":generateContent?key=" +
    encodeURIComponent(apiKey);

  const body = {
    contents: [{ parts: [{ text: payload }] }],
    generationConfig: {
      temperature: 0.4,
      responseMimeType: "application/json",
      responseSchema: {
        type: "OBJECT",
        properties: {
          assessment: { type: "STRING" },
          plan: { type: "STRING" },
        },
        required: ["assessment", "plan"],
      },
    },
  };

  fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  })
    .then(async (r) => {
      if (!r.ok) {
        const t = await r.text();
        let msg = "HTTP " + r.status;
        try {
          const j = JSON.parse(t);
          if (j.error && j.error.message) msg = j.error.message;
        } catch (_e) { /* keep the HTTP status */ }
        throw new Error(msg);
      }
      return r.json();
    })
    .then((j) => {
      const text =
        (j.candidates &&
          j.candidates[0] &&
          j.candidates[0].content &&
          j.candidates[0].content.parts &&
          j.candidates[0].content.parts[0] &&
          j.candidates[0].content.parts[0].text) ||
        "";
      const parsed = JSON.parse(text);
      onOk(parsed.assessment || "", parsed.plan || "");
    })
    .catch((e) => onErr(e && e.message ? e.message : String(e)));
}
