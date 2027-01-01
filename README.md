# L09 · קלמנטינה

[Open the Hebrew agent card and menu](https://agent-card-yonti.yonti32.workers.dev/) · [View the chef API response](https://chef-kitchen.yonti32.workers.dev/?dish=1) · [Request diagram](diagram.md) · [AI usage](ai-usage.md)

## הסברים, ניתוחים ותובנות

<div dir="rtl">

### מה קורה כשלוחצים על הכפתור?

לדוגמה, בחרתי בסלט הירקות. כשהדף נטען, הדפדפן מקבל את התפריט ואת התמונות בקובץ HTML אחד. לחיצה על ״יש בזה אגוזים?״ שולחת בקשת <code dir="ltr">GET /?dish=2</code> לשרת של השף. השרת מחפש את המנה לפי המספר ומחזיר תשובה בפורמט JSON.

</div>

```json
{"dish":"סלט ירקות","nuts":false,"answer":"לא — אין בו אגוזים."}
```

<div dir="rtl">

השרת מרכז את המידע על האגוזים בכל מנה. כך אפשר לעדכן מתכון במקום אחד. מכיוון שלאתר ולשרת יש שמות מתחם שונים, הדפדפן בודק את כותרת ה־CORS בתגובה. בתרגיל הזה המידע ציבורי, ולכן השרת מאפשר לכל אתר לקרוא את התשובה באמצעות <code dir="ltr">Access-Control-Allow-Origin: *</code>.

### איך יודעים שהתשובה שייכת למנה הנכונה?

בקשה למנה 99 החזירה שגיאה 404. לעומת זאת, הבקשה לסלט הצליחה והחזירה ערך שלילי בשדה האגוזים. ההבדל חשוב כי כשאין מידע על מנה, אי אפשר להסיק שאין בה אגוזים. בבדיקה נוספת דימיתי תשובה תקינה מבחינת מבנה הנתונים עם שם מנה שגוי. הדף זיהה את חוסר ההתאמה, הציג הודעת שגיאה ואפשר ניסיון חוזר.

### מה למדתי מסגירת המנהרה?

בניסיון מוקדם הטלפון הציג <code>NXDOMAIN</code> עוד כשהמנהרה הייתה פתוחה. בשלב הזה הדפדפן לא הצליח למצוא את כתובת השרת. לכן בניסוי החוזר וידאתי קודם שדף השעון נפתח בטלפון. לאחר הסגירה התקבלה שגיאה 1033 באותה כתובת. הפעם הבקשה הגיעה ל־Cloudflare, אך החיבור למחשב המקומי כבר נסגר. התפריט ושרת השף המשיכו לעבוד מפני ששניהם פועלים בענן.

</div>

## Try the menu

Under **תפריט היום**, select **יש בזה אגוזים?** for any dish. The chef Worker’s answer appears below that button. Select **הסוכן שלי** at the top to jump to the personal agent card and its three tools. All dishes and allergen data are fictional.

| Dish | API request | Expected result |
| --- | --- | --- |
| עוגת גזר | [Dish 1](https://chef-kitchen.yonti32.workers.dev/?dish=1) | Contains walnuts |
| סלט ירקות | [Dish 2](https://chef-kitchen.yonti32.workers.dev/?dish=2) | Contains no nuts |
| עוגיות שיבולת שועל | [Dish 3](https://chef-kitchen.yonti32.workers.dev/?dish=3) | Contains hazelnuts |
| Unknown dish | [Dish 99](https://chef-kitchen.yonti32.workers.dev/?dish=99) | HTTP 404 with a Hebrew error |

Cloudflare serves [the static page](site/index.html) and [the chef Worker](worker/worker.js) independently. The Worker returns JSON and permits cross-origin reads. Both deployments stay available when the laptop is offline.

### Check the Worker locally

Run `node --test tests/chef.test.mjs` from the repository root with Node.js 24. The six offline tests check each dish’s name, nut flag and Hebrew answer, missing and unknown dishes, and a request using an unsupported method. Use the live menu above to check the browser connection separately.

## Tunnel

On 26 December 2026 at 13:55 UTC, Cloudflare registered the temporary address `https://represented-uni-doug-metabolism.trycloudflare.com/hello.html`. An HTTPS request returned HTTP 200 and the contents of [the local clock page](local/hello.html). JavaScript displays the time on the visiting device.

After the phone displayed the clock, the tunnel was stopped at 13:58 UTC. The same address returned HTTP 530 with Cloudflare error 1033. The public menu still returned HTTP 200, and the chef API still answered the salad query.

| Tunnel open · 15:57 local time | Tunnel closed · 15:58 local time |
| --- | --- |
| <img src="screens/04-tunnel-open-mobile.jpg" width="270" alt="Clock page open on a phone over 5G"> | <img src="screens/05-tunnel-closed-mobile.jpg" width="270" alt="Cloudflare error 1033 on the same phone after shutdown"> |

I would never expose my home directory through a tunnel because it contains private files and may contain credentials.

### Reproduce the test

From the repository root, serve the dedicated folder on loopback. With Python 3 installed, run the following in one terminal.

```powershell
python -m http.server 8080 --bind 127.0.0.1 --directory local
```

If Python is unavailable, this Node.js alternative serves only the clock page. Run it from the repository root in PowerShell.

```powershell
node -e "const page = require('node:fs').readFileSync('local/hello.html'); require('node:http').createServer((req, res) => { if (req.url === '/hello.html') res.writeHead(200, {'Content-Type':'text/html; charset=utf-8'}).end(page); else res.writeHead(404).end(); }).listen(8080, '127.0.0.1')"
```

Check `http://127.0.0.1:8080/hello.html`, then run the following in another terminal.

```powershell
cloudflared tunnel --url http://127.0.0.1:8080
```

Append `/hello.html` to the new address. Open it on a phone over cellular data, stop the tunnel with Ctrl+C, and refresh the same URL. Check that the clock still works on loopback, then stop the local server with Ctrl+C in the first terminal. Each run generates a new address.

### Issue and fix

The first network timed out on outbound port 7844. Switching to a phone hotspot allowed the tunnel to register. One early address still returned `NXDOMAIN` on the phone. On the successful run, Windows blocked the Python executable, so I served only `/hello.html` with Node's built-in HTTP server on the same loopback port and verified the public response before testing on the phone.

## Public site and API screenshots

### Live site on a phone over 5G

| Menu | Personal agent and its three tools |
| :---: | :---: |
| <img src="screens/01-public-site-mobile.jpg" width="270" alt="Clementine menu showing the carrot cake and its nut question on a phone"> | <img src="docs/agent-card-mobile.jpg" width="270" alt="Yonti’s Hebrew agent card and three testing tools below the menu"> |

### Chef API response

![The deployed chef Worker returns a Hebrew answer and nuts set to true for carrot cake](screens/02-worker-json.png)

### Connected menu

The public site returned all three answers in Chrome. The layout also passed narrow-screen checks at 320 and 390 pixels wide.

![The three dishes with answers from the live Worker](screens/03-nuts-button.png)
