
export default async (req: Request) => {
  if (req.method !== "POST") {
    return new Response("Method not allowed", { status: 405 });
  }

  try {
    const apiKey = Netlify.env.get("DEEPSEEK_API_KEY");

    if (!apiKey) {
      return new Response(
        JSON.stringify({ error: "API-ключ DeepSeek не настроен" }),
        {
          status: 500,
          headers: { "Content-Type": "application/json; charset=utf-8" }
        }
      );
    }

    const { message } = await req.json();

    if (typeof message !== "string" || !message.trim()) {
      return new Response(
        JSON.stringify({ error: "Введите сообщение" }),
        {
          status: 400,
          headers: { "Content-Type": "application/json; charset=utf-8" }
        }
      );
    }

    const upstream = await fetch(
      "https://api.deepseek.com/chat/completions",
      {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${apiKey}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: "deepseek-flash",
          messages: [
            { role: "user", content: message.trim() }
          ],
          stream: false
        })
      }
    );

    if (!upstream.ok) {
      return new Response(
        JSON.stringify({
          error: "DeepSeek временно не смог обработать запрос"
        }),
        {
          status: 502,
          headers: { "Content-Type": "application/json; charset=utf-8" }
        }
      );
    }

    const result = await upstream.json();
    const reply = result?.choices?.[0]?.message?.content;

    if (typeof reply !== "string" || !reply.trim()) {
      return new Response(
        JSON.stringify({ error: "DeepSeek не вернул ответ" }),
        {
          status: 502,
          headers: { "Content-Type": "application/json; charset=utf-8" }
        }
      );
    }

    return new Response(
      JSON.stringify({ reply }),
      {
        status: 200,
        headers: { "Content-Type": "application/json; charset=utf-8" }
      }
    );

  } catch {
    return new Response(
      JSON.stringify({ error: "Ошибка подключения к DeepSeek" }),
      {
        status: 500,
        headers: { "Content-Type": "application/json; charset=utf-8" }
      }
    );
  }
};
