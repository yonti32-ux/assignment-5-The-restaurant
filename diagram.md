# How an answer reaches the diner

```mermaid
sequenceDiagram
    participant Phone as Phone browser
    participant Site as Cloudflare static site
    participant Chef as Cloudflare chef Worker
    Phone->>Site: GET /
    Site-->>Phone: Agent card and menu HTML
    Note over Phone: The diner taps a dish's nut question
    Phone->>Chef: GET /?dish=1
    Chef-->>Phone: JSON with dish, nuts, and answer
    Note over Phone: The browser shows the answer beside the dish
```

## The temporary tunnel experiment

```mermaid
sequenceDiagram
    participant Phone as Phone on 5G
    participant Edge as Cloudflare
    participant Tunnel as cloudflared on laptop
    participant Local as Local server on port 8080
    Tunnel->>Edge: Establish outbound connection
    Phone->>Edge: GET /hello.html
    Edge->>Tunnel: Forward request through tunnel
    Tunnel->>Local: GET /hello.html
    Local-->>Tunnel: Clock page
    Tunnel-->>Edge: HTML
    Edge-->>Phone: HTTP 200
    Note over Tunnel: Stop cloudflared
    Phone->>Edge: Reload the same URL
    Edge-->>Phone: HTTP 530 with error 1033
```
