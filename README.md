# L09 Class Exercise — The Restaurant

A Hebrew agent card and restaurant menu backed by a Cloudflare Worker. A separate page demonstrates serving a local file through a Cloudflare Quick Tunnel.

## Deployment links

| Component | URL |
| --- | --- |
| Public agent card and menu | [agent-card-yonti.yonti32.workers.dev](https://agent-card-yonti.yonti32.workers.dev/) |
| Chef API Worker | [chef-kitchen.yonti32.workers.dev](https://chef-kitchen.yonti32.workers.dev/?dish=1) |

Keep both deployments live for grading. See [the request diagram](diagram.md) for how the browser reaches the chef API.

## B1–B3 · Publish the site and chef API

1. In Cloudflare **Workers & Pages**, choose **Create application** and upload `site/` as a static site. Open the resulting public URL on your phone over cellular data.
2. Create a separate Worker from **Hello World**. In **Edit code**, replace the template with [`worker/worker.js`](worker/worker.js) and deploy. Open the Worker URL with `?dish=1` and `?dish=2` to verify the JSON responses and different `nuts` values.
3. In [`site/index.html`](site/index.html), set the `content` of the `chef-api-url` meta tag to the public base URL of the chef Worker. Upload `site/` again to the same site deployment. On your phone, tap each `יש בזה אגוזים?` button and verify that the answer appears beside the correct dish. [Cloudflare dashboard deployment guide](https://developers.cloudflare.com/workers/get-started/dashboard/)

## B4 · Tunnel

From the repository root, start the local server in a PowerShell terminal:

```powershell
python3.12.exe -m http.server 8080 --bind 127.0.0.1 --directory local
```

Open `http://127.0.0.1:8080/hello.html` and check the clock. In a second terminal, start the Quick Tunnel:

```powershell
cloudflared tunnel --url http://127.0.0.1:8080
```

On your phone over cellular, open the generated `trycloudflare.com` URL with `/hello.html` appended and take a screenshot. Stop `cloudflared` with Ctrl+C, reload the same URL, and capture the unavailable page. Record the tunnel URL and test time here after the run. [Cloudflare Quick Tunnel guide](https://developers.cloudflare.com/tunnel/get-started/quick-tunnels/)

The local page passed its loopback check. On the original network, the default tunnel transport and HTTP/2 both timed out on outbound port 7844. Switching the laptop to a phone hotspot allowed `cloudflared` to register over QUIC. [Cloudflare tunnel troubleshooting](https://developers.cloudflare.com/tunnel/troubleshooting/)

During the first hotspot check, the temporary hostname returned `NXDOMAIN` on the phone and from two public DNS resolvers while the tunnel was open. A second tunnel registered successfully and was stopped after the monitoring window without a reachable public URL. The before-and-after captures are pending. [Cloudflare Quick Tunnel DNS issue](https://github.com/cloudflare/cloudflared/issues/1835)

I would never expose my home directory through a tunnel because it could contain credentials and private files.

## Issue and fix

On this Windows machine, `py -3 --version` reported `No installed Python found!`. The installed `python3.12.exe` reported version 3.12.16 and loaded `http.server`, so the local command above uses that executable. On a machine where Python is available as `python`, the same `-m http.server` arguments apply.

## Screenshot evidence

The chef Worker response below was captured from its live URL. The site and tunnel captures from the phone are pending.

![Live chef Worker response for dish 1](screens/02-worker-json.png)

Local Chromium checks passed at 320 × 568 and 390 × 844 in portrait and 844 × 390 in landscape. The checks covered horizontal overflow, touch target size, all three menu answers across different HTTP origins, a failed API request, and the clock. All three buttons also returned their expected answers in the live deployment.

| Filename | What to capture |
| --- | --- |
| `01-public-site-mobile.png` | The public agent card on the phone |
| `02-worker-json.png` | The deployed chef Worker's JSON response |
| `03-nuts-button.png` | The public menu showing the chef's answer after a tap |
| `04-tunnel-open-mobile.png` | The local page and clock reached from the phone through the tunnel |
| `05-tunnel-closed-mobile.png` | The same tunnel URL unavailable after shutdown |
