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
