export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { name, contact, service, date, comment } = req.body || {};

  if (!name || !contact || !service) {
    return res.status(400).json({ error: "Заповніть обовʼязкові поля" });
  }

  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;

  if (!token || !chatId) {
    return res
      .status(500)
      .json({ error: "Сервер не налаштований (немає токенів)" });
  }

  const text = [
    "💅 *Нова заявка на манікюр!*",
    "",
    `👤 *Імʼя:* ${name}`,
    `📱 *Контакт:* ${contact}`,
    `✨ *Послуга:* ${service}`,
    `📅 *Дата / час:* ${date || "Не вказано"}`,
    comment ? `💬 *Коментар:* ${comment}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  try {
    const tgResponse = await fetch(
      `https://api.telegram.org/bot${token}/sendMessage`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: chatId,
          text,
          parse_mode: "Markdown",
        }),
      },
    );

    if (!tgResponse.ok) {
      throw new Error("Telegram API error");
    }

    return res.status(200).json({ success: true });
  } catch (error) {
    return res.status(500).json({ error: "Помилка відправки в Telegram" });
  }
}
