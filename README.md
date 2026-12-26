# L09 · The Restaurant

[Open the Hebrew agent card and menu](https://agent-card-yonti.yonti32.workers.dev/) · [View the chef API response](https://chef-kitchen.yonti32.workers.dev/?dish=1) · [Request diagram](diagram.md) · [AI usage](ai-usage.md)

## Try the menu

Scroll to **התפריט** and select **יש בזה אגוזים?** beside any dish. The browser requests that dish from the chef Worker and displays its Hebrew answer next to the button. The menu uses fictional ingredients for this exercise.

| Dish | API request | Expected result |
| --- | --- | --- |
| עוגת גזר | [Dish 1](https://chef-kitchen.yonti32.workers.dev/?dish=1) | Contains walnuts |
| סלט ירקות | [Dish 2](https://chef-kitchen.yonti32.workers.dev/?dish=2) | Contains no nuts |
| עוגיות שיבולת שועל | [Dish 3](https://chef-kitchen.yonti32.workers.dev/?dish=3) | Contains hazelnuts |
| Unknown dish | [Dish 99](https://chef-kitchen.yonti32.workers.dev/?dish=99) | HTTP 404 with a Hebrew error |

Cloudflare serves [the static page](site/index.html) and [the chef Worker](worker/worker.js) independently. The Worker returns JSON and permits cross-origin reads. Both deployments stay available when the laptop is offline.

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

Check `http://127.0.0.1:8080/hello.html`, then run the following in another terminal.

```powershell
cloudflared tunnel --url http://127.0.0.1:8080
```

Append `/hello.html` to the new address. Open it on a phone over cellular data, stop the tunnel with Ctrl+C, and refresh the same URL. Each run generates a new address.

### Issue and fix

The first network timed out on outbound port 7844. Switching to a phone hotspot allowed the tunnel to register. One early address still returned `NXDOMAIN` on the phone. On the successful run, Windows blocked the Python executable, so I served only `/hello.html` with Node's built-in HTTP server on the same loopback port and verified the public response before testing on the phone.

## Public site and API screenshots

### Agent card on a phone

<img src="screens/01-public-site-mobile.jpg" width="300" alt="Hebrew agent card and three tools on a phone using 5G">

### Chef API response

![The deployed chef Worker returns a Hebrew answer and nuts set to true for carrot cake](screens/02-worker-json.png)

### Connected menu

The public site returned all three answers in Chrome. The layout also passed narrow-screen checks at 320 and 390 pixels wide.

![The three dishes with answers from the live Worker](screens/03-nuts-button.png)
