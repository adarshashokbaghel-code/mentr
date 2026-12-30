import app from "./app";
import { config } from "./config";
import { enableDevPremium } from "./lib/dev-premium";

enableDevPremium();

app.listen(config.port, () => {
  console.log(`Mentr API running on http://localhost:${config.port}`);
});
