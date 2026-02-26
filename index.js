export default async function handler(req, res) {

  // ===== WEBSITE SHOW =====
  if (req.method === "GET") {
    res.setHeader("Content-Type", "text/html");
    return res.status(200).send(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Educational Consent Logger</title>
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <style>
          body {
            font-family: Arial;
            text-align: center;
            margin-top: 100px;
          }
          button {
            padding: 12px 25px;
            font-size: 16px;
            cursor: pointer;
            background: green;
            color: white;
            border: none;
            border-radius: 5px;
          }
        </style>
      </head>
      <body>

        <h2>Educational Visit Logger</h2>

        <p>
          ⚠️ এই বাটনে ক্লিক করলে আপনার IP ও Browser তথ্য 
          শুধুমাত্র শিক্ষামূলক উদ্দেশ্যে সংরক্ষণ করা হবে।
        </p>

        <button onclick="sendData()">I Agree & Send My Info</button>

        <script>
          async function sendData() {
            const response = await fetch("/", { method: "POST" });
            const data = await response.json();

            if (data.success) {
              alert("Information sent successfully ✅");
            } else {
              alert("Failed ❌");
            }
          }
        </script>

      </body>
      </html>
    `);
  }

  // ===== SEND TO TELEGRAM =====
  if (req.method === "POST") {

    const BOT_TOKEN = process.env.BOT_TOKEN;
    const CHAT_ID = process.env.CHAT_ID;

    if (!BOT_TOKEN || !CHAT_ID) {
      return res.status(500).json({ success: false });
    }

    const ip =
      req.headers["x-forwarded-for"]?.split(",")[0] ||
      req.socket?.remoteAddress ||
      "Unknown";

    const userAgent = req.headers["user-agent"] || "Unknown";

    const message = `
New Consent Visit:

IP: ${ip}
User-Agent: ${userAgent}
Time: ${new Date().toLocaleString()}
`;

    try {
      await fetch(\`https://api.telegram.org/bot\${BOT_TOKEN}/sendMessage\`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: CHAT_ID,
          text: message
        })
      });

      return res.status(200).json({ success: true });

    } catch (error) {
      return res.status(500).json({ success: false });
    }
  }

  return res.status(405).end();
}
